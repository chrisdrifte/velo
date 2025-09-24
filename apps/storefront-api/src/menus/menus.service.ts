import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { StorefrontMenu } from '../common/entities/storefront-menu.entity';
import { ViewMenuDto } from './dto/view-menu.dto';
import { toDto } from '@velo/nest-helpers';

// Type definition for insertMenus payload (matches storefront-worker)
type InsertMenusDto = {
  eventId: string;
  occurredAt: string;
  rows: Array<{
    slug: string;
    name: string;
    items: any[];
    contentHash: string;
    publishedAt: string;
  }>;
};

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(StorefrontMenu) private menusRepository: Repository<StorefrontMenu>,
  ) {}

  async findBySlug(slug: string): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({ 
      where: { slug },
      order: { updatedAt: 'DESC' }
    });
    if (!menu) return null;
    return this.toViewDto(menu);
  }

  async findAllSlugs(): Promise<{ slugs: string[] }> {
    const menus = await this.menusRepository.find({
      select: ['slug'],
      order: { slug: 'ASC' },
    });
    return { slugs: menus.map(menu => menu.slug) };
  }

  async insertMenus(dto: InsertMenusDto): Promise<{ inserted: number; skipped: number }> {
    let inserted = 0;
    let skipped = 0;

    for (const row of dto.rows) {
      // Check if menu already exists with same content hash
      const existing = await this.menusRepository.findOne({
        where: { slug: row.slug },
        select: ['contentHash'],
      });

      if (existing && existing.contentHash === row.contentHash) {
        skipped++;
        continue;
      }

      // Upsert by slug
      await this.menusRepository.upsert({
        slug: row.slug,
        name: row.name,
        items: row.items as any, // TypeORM typing issue with JSONB
        contentHash: row.contentHash,
        publishedAt: new Date(row.publishedAt),
        occurredAt: new Date(dto.occurredAt),
      }, ['slug']);

      inserted++;
    }

    return { inserted, skipped };
  }

  private toViewDto(menu: StorefrontMenu): ViewMenuDto {
    return toDto(ViewMenuDto, {
      slug: menu.slug,
      name: menu.name,
      items: menu.items,
      contentHash: menu.contentHash,
      publishedAt: menu.publishedAt.toISOString(),
      updatedAt: menu.updatedAt.toISOString(),
    });
  }
}