import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Menu } from './entities/menu.entity';
import { InsertMenusDto } from './dto/insert-menus.dto';

@Injectable()
export class MenusService {
  constructor(
    @InjectRepository(Menu) private menuRepository: Repository<Menu>,
  ) {}

  async insertFromEvent(dto: InsertMenusDto): Promise<{ inserted: number; skipped: number }> {
    // Check if we already have this content hash for this slug/language
    const existing = await this.menuRepository.findOne({
      where: { 
        slug: dto.slug, 
        language: dto.language,
        contentHash: dto.contentHash
      },
      order: { publishedAt: 'DESC', updatedAt: 'DESC' }
    });

    if (existing) {
      console.log(`[menus] skipped eventId=${dto.eventId} (content hash exists)`);
      return { inserted: 0, skipped: 1 };
    }

    // Insert new row (retaining history)
    const menu = this.menuRepository.create({
      slug: dto.slug,
      language: dto.language,
      name: dto.name,
      items: dto.items,
      contentHash: dto.contentHash,
      publishedAt: new Date(dto.publishedAt),
      occurredAt: new Date(dto.occurredAt),
    });

    await this.menuRepository.save(menu);
    console.log(`[menus] inserted eventId=${dto.eventId}`);
    return { inserted: 1, skipped: 0 };
  }

  async resolveLatest(slug: string, language: string): Promise<Menu | null> {
    return this.menuRepository.findOne({
      where: { slug, language },
      order: { publishedAt: 'DESC', updatedAt: 'DESC' }
    });
  }

  async list(): Promise<{ items: Array<{ slug: string; language: string; name: string; updatedAt: string }> }> {
    // Get latest row for each (slug, language) pair
    const subquery = this.menuRepository
      .createQueryBuilder('m1')
      .select('m1.slug, m1.language, MAX(m1.published_at) as max_published_at')
      .groupBy('m1.slug, m1.language');

    const results = await this.menuRepository
      .createQueryBuilder('m')
      .innerJoin(`(${subquery.getQuery()})`, 'latest', 
        'm.slug = latest.slug AND m.language = latest.language AND m.published_at = latest.max_published_at')
      .setParameters(subquery.getParameters())
      .select(['m.slug', 'm.language', 'm.name', 'm.updated_at'])
      .orderBy('m.updated_at', 'DESC')
      .getMany();

    return {
      items: results.map(menu => ({
        slug: menu.slug,
        language: menu.language,
        name: menu.name,
        updatedAt: menu.updatedAt.toISOString(),
      }))
    };
  }
}