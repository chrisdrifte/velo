import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Menu } from '../common/entities/menu.entity';
import { InsertMenuDto } from './dto/insert-menu.dto';
import { ViewMenuDto } from './dto/view-menu.dto';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu) private menusRepository: Repository<Menu>,
  ) {}

  async insertFromEvent(
    dto: InsertMenuDto,
  ): Promise<{ inserted: number; skipped: number }> {
    // Check if we already have this content hash to avoid duplicates
    const existing = await this.menusRepository.findOne({
      where: { slug: dto.slug, contentHash: dto.contentHash },
    });

    if (existing) {
      return { inserted: 0, skipped: 1 };
    }

    // Upsert by slug
    await this.menusRepository.upsert(
      {
        id: dto.id,
        slug: dto.slug,
        name: dto.name,
        items: dto.items as any, // MenuItemV1[]
        contentHash: dto.contentHash,
        publishedAt: new Date(dto.publishedAt),
        occurredAt: new Date(dto.occurredAt),
      },
      ['slug'],
    );

    return { inserted: 1, skipped: 0 };
  }

  async findBySlug(slug: string): Promise<ViewMenuDto | null> {
    const menu = await this.menusRepository.findOne({
      where: { slug },
      order: { publishedAt: 'DESC' },
    });

    if (!menu) {
      return null;
    }

    return {
      slug: menu.slug,
      name: menu.name,
      items: menu.items,
      publishedAt: menu.publishedAt.toISOString(),
      contentHash: menu.contentHash,
    };
  }
}