import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Menu } from '../common/entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';
import { toDto } from '@velo/nest-helpers';

import { RabbitClient } from '@velo/rabbitmq';
import { RABBIT_CLIENT } from './rabbit.tokens';

import { randomUUID } from 'node:crypto';
import { sha256Hex, stableStringify } from '@velo/helpers';
import { CmsMenuPublishedV1Data } from '@velo/cms-events';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu) private menusRepository: Repository<Menu>,
    @Inject(RABBIT_CLIENT) private rabbit: RabbitClient,
  ) {}

  async createMenu(dto: CreateMenuDto): Promise<ViewMenuDto> {
    // Check uniqueness of (slug, language) 
    const existing = await this.menusRepository.findOne({
      where: { slug: dto.slug, language: dto.language },
    });

    if (existing) {
      throw new Error(`Menu with slug '${dto.slug}' and language '${dto.language}' already exists`);
    }

    const menu = this.menusRepository.create({
      name: dto.name,
      slug: dto.slug,
      language: dto.language,
      data: dto.data,
    });

    const saved = await this.menusRepository.save(menu);
    return this.toDtoView(saved);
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
    return this.toDtoView(menu);
  }

  async updateMenu(id: string, dto: UpdateMenuDto): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    if (!menu) return null;

    // If language is being changed, check uniqueness of (slug, new_language)
    if (dto.language && dto.language !== menu.language) {
      const existing = await this.menusRepository.findOne({
        where: { slug: menu.slug, language: dto.language },
      });
      if (existing) {
        throw new Error(`Menu with slug '${menu.slug}' and language '${dto.language}' already exists`);
      }
    }

    // Apply updates (slug is immutable, so never update it)
    if (dto.name !== undefined) menu.name = dto.name;
    if (dto.language !== undefined) menu.language = dto.language;
    if (dto.data !== undefined) menu.data = dto.data;

    const saved = await this.menusRepository.save(menu);
    return this.toDtoView(saved);
  }

  async publishMenu(id: string): Promise<CmsMenuPublishedV1Data> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    if (!menu) throw new NotFoundException(`Menu with ID ${id} not found`);

    const payloadBase = {
      slug: menu.slug,
      language: menu.language,
      name: menu.name,
      items: menu.data,
    };

    const canonical = stableStringify(payloadBase);
    const contentHash = await sha256Hex(canonical);

    const event: CmsMenuPublishedV1Data = {
      type: 'CmsMenuPublished@v1',
      eventId: randomUUID(),
      ...payloadBase,
      contentHash,
      publishedAt: new Date().toISOString(),
      occurredAt: new Date().toISOString(),
    };

    await this.rabbit.publishJson(
      'cms.events',
      'cms.menu.published.v1',
      event,
      {
        headers: {
          'x-menu-id': id,
          'x-content-hash': contentHash,
        },
      },
    );

    return event;
  }

  async deleteMenu(id: string): Promise<boolean> {
    const result = await this.menusRepository.delete(id);
    return result.affected !== 0;
  }

  private toDtoView(menu: Menu): ViewMenuDto {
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