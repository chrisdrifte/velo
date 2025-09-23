import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from '../common/entities/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';
import { ViewMenuSummaryDto } from './dto/view-menu-summary.dto';
import { RABBIT_CLIENT } from './rabbit.tokens';
import { RabbitClient } from '@velo/rabbitmq';
import { CmsMenuPublishedV1Data } from '@velo/cms-events';
import { sha256Hex, stableStringify } from '@velo/helpers';
import { randomUUID } from 'crypto';
import {
  getPgCode,
  getPgConstraint,
  PG_UNIQUE_VIOLATION,
} from '@velo/pg-helpers';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu) private menusRepository: Repository<Menu>,
    @Inject(RABBIT_CLIENT) private rabbit: RabbitClient,
  ) {}

  async createMenu(dto: CreateMenuDto): Promise<ViewMenuDto> {
    // Generate slug from name if not provided
    const slug = dto.slug || this.generateSlug(dto.name);
    
    const entity = this.menusRepository.create({
      name: dto.name,
      slug,
      language: dto.language,
      data: dto.data,
    });

    try {
      const saved = await this.menusRepository.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (code === PG_UNIQUE_VIOLATION && constraint?.includes('slug_language')) {
        throw new ConflictException('A menu with this slug and language already exists.');
      }
      throw err;
    }
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  }

  async findAllSummaries(): Promise<ViewMenuSummaryDto[]> {
    const menus = await this.menusRepository.find({
      select: ['id', 'name', 'slug', 'language'],
      order: { name: 'ASC' },
    });
    return menus.map((menu) => ({
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      language: menu.language,
    }));
  }

  async findOneById(id: string): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({ where: { id } });
    return menu ? this.toViewDto(menu) : null;
  }

  async updateMenu(id: string, dto: UpdateMenuDto): Promise<ViewMenuDto | null> {
    const entity = await this.menusRepository.findOne({ where: { id } });
    if (!entity) return null;

    if (dto.name !== undefined) entity.name = dto.name;
    if (dto.slug !== undefined) entity.slug = dto.slug;
    if (dto.language !== undefined) entity.language = dto.language;
    if (dto.data !== undefined) entity.data = dto.data;
    entity.updatedAt = new Date();

    try {
      const saved = await this.menusRepository.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (code === PG_UNIQUE_VIOLATION && constraint?.includes('slug_language')) {
        throw new ConflictException('A menu with this slug and language already exists.');
      }
      throw err;
    }
  }

  async deleteMenu(id: string): Promise<boolean> {
    const result = await this.menusRepository.delete(id);
    return result.affected !== 0;
  }

  /** Build and publish CmsMenuPublished@v1; returns the emitted event */
  async publishMenu(id: string): Promise<CmsMenuPublishedV1Data> {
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

    const event: CmsMenuPublishedV1Data = {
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
      'cms.menu.published.v1',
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
    return {
      id: menu.id,
      name: menu.name,
      slug: menu.slug,
      language: menu.language,
      data: menu.data,
      createdAt: menu.createdAt,
      updatedAt: menu.updatedAt,
    };
  }
}