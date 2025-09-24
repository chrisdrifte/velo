import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';

import { Menu } from '../common/entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';
import { toDto } from '@velo/nest-helpers';

import { RabbitClient } from '@velo/rabbitmq';
import { sha256Hex, stableStringify } from '@velo/helpers';
import { CmsMenuPublishedV1, routingKey } from '@velo/cms-events';
import { RABBIT_CLIENT } from '../pages/rabbit.tokens';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove non-alphanumeric chars except spaces and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu) private menusRepository: Repository<Menu>,
    @Inject(RABBIT_CLIENT) private rabbit: RabbitClient,
  ) {}

  async createMenu(dto: CreateMenuDto): Promise<ViewMenuDto> {
    let slug = dto.slug;
    if (!slug) {
      slug = slugify(dto.name);
    }

    // Ensure slug+language uniqueness
    let finalSlug = slug;
    let counter = 1;
    while (await this.menusRepository.findOne({ where: { slug: finalSlug, language: dto.language } })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    const menu = this.menusRepository.create({
      name: dto.name,
      slug: finalSlug,
      language: dto.language,
      data: dto.data,
    });

    const saved = await this.menusRepository.save(menu);
    return this.toViewDto(saved);
  }

  async findAllSummaries(): Promise<{ id: string; name: string; slug: string; language: string; updatedAt: string }[]> {
    const menus = await this.menusRepository.find({
      select: ['id', 'name', 'slug', 'language', 'updatedAt'],
      order: { updatedAt: 'DESC' },
    });

    return menus.map(menu => ({
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      language: menu.language,
      updatedAt: menu.updatedAt.toISOString(),
    }));
  }

  async findOneById(id: string): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    if (!menu) return null;
    return this.toViewDto(menu);
  }

  async updateMenu(id: string, dto: UpdateMenuDto): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    if (!menu) return null;

    let slug = menu.slug;
    const language = dto.language || menu.language;
    
    // If name changed and slug not explicitly set, regenerate slug
    if (dto.name && dto.name !== menu.name && !dto.slug) {
      const newSlug = slugify(dto.name);
      // Ensure uniqueness with language (but skip current menu)
      let finalSlug = newSlug;
      let counter = 1;
      while (true) {
        const existing = await this.menusRepository.findOne({ where: { slug: finalSlug, language } });
        if (!existing || existing.id === id) break;
        finalSlug = `${newSlug}-${counter}`;
        counter++;
      }
      slug = finalSlug;
    } else if (dto.slug) {
      // Explicit slug provided, ensure uniqueness with language
      let finalSlug = dto.slug;
      let counter = 1;
      while (true) {
        const existing = await this.menusRepository.findOne({ where: { slug: finalSlug, language } });
        if (!existing || existing.id === id) break;
        finalSlug = `${dto.slug}-${counter}`;
        counter++;
      }
      slug = finalSlug;
    }

    await this.menusRepository.update(id, {
      name: dto.name,
      slug,
      language,
      data: dto.data as any, // TypeORM typing issue with JSONB
    });

    const updated = await this.menusRepository.findOne({ where: { id } });
    return updated ? this.toViewDto(updated) : null;
  }

  async deleteMenu(id: string): Promise<boolean> {
    const result = await this.menusRepository.delete(id);
    return result.affected != null && result.affected > 0;
  }

  /** Build and publish CmsMenuPublished@v1; returns the emitted event */
  async publishMenu(id: string): Promise<CmsMenuPublishedV1> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    if (!menu) throw new NotFoundException(`Menu with ID ${id} not found`);

    const payloadBase = {
      slug: menu.slug,
      name: menu.name,
      language: menu.language,
      items: menu.data,
    };

    const contentHash = await sha256Hex(stableStringify(payloadBase));
    const eventId = randomUUID();
    const nowIso = new Date().toISOString();

    const event: CmsMenuPublishedV1 = {
      type: 'CmsMenuPublished@v1',
      eventId,
      slug: payloadBase.slug,
      name: payloadBase.name,
      language: payloadBase.language,
      items: payloadBase.items,
      contentHash,
      publishedAt: nowIso,
      occurredAt: nowIso,
    };

    await this.rabbit.publishJson(
      'cms.events',
      routingKey,
      event,
      {
        messageId: eventId,
        headers: {
          'x-event-type': 'CmsMenuPublished',
          'x-event-version': 1,
          'x-menu-id': id,
          'x-content-hash': contentHash,
        },
      },
    );

    return event;
  }

  private toViewDto(menu: Menu): ViewMenuDto {
    return toDto(ViewMenuDto, {
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      language: menu.language,
      data: menu.data,
      updatedAt: menu.updatedAt.toISOString(),
    });
  }
}