import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Page } from '../common/entities/page.entity';
import { InsertPagesDto } from './dto/insert-pages.dto';

@Injectable()
export class PagesService {
  constructor(
    @InjectRepository(Page) private readonly repo: Repository<Page>,
  ) {}

  async insertFromEvent(
    dto: InsertPagesDto,
  ): Promise<{ inserted: number; skipped: number }> {
    let inserted = 0,
      skipped = 0;

    for (const r of dto.rows) {
      const latest = await this.repo
        .createQueryBuilder('p')
        .where('p.language = :language AND p.path = :path', {
          language: r.language,
          path: r.path,
        })
        .orderBy('p.publishedAt', 'DESC')
        .getOne();

      if (latest && latest.contentHash === r.contentHash) {
        skipped += 1;
      } else {
        const row = this.repo.create({
          language: r.language,
          path: r.path,
          name: r.name,
          data: r.data,
          contentHash: r.contentHash,
          publishedAt: new Date(r.publishedAt),
        });
        await this.repo.save(row);
        inserted += 1;
      }
    }

    return { inserted, skipped };
  }

  async resolveLatest(
    language: string,
    path: string,
  ): Promise<{
    language: string;
    path: string;
    name: string;
    data: Record<string, unknown>;
    contentHash: string;
    publishedAt: string;
  }> {
    const row = await this.repo
      .createQueryBuilder('p')
      .where('p.path = :path', { path })
      .andWhere('p.language IN (:...langs)', { langs: [language, '**'] })
      .orderBy('p.publishedAt', 'DESC')
      .getOne();

    // custom 404
    if (!row) {
      return {
        language: language,
        path: path,
        name: '404',
        data: {
          content: [
            {
              type: 'HeadingBlock',
              props: { children: 'Not found', id: 'h1' },
            },
          ],
          root: {},
        },
        contentHash: 'not-found',
        publishedAt: new Date(0).toISOString(),
      };
    }

    return {
      language: row.language,
      path: row.path,
      name: row.name,
      data: (row as unknown as { data?: Record<string, unknown> }).data ?? {},
      contentHash: row.contentHash,
      publishedAt: row.publishedAt.toISOString(),
    };
  }

  async list(language: string): Promise<Array<{ path: string; name: string }>> {
    const rows = await this.repo
      .createQueryBuilder('p')
      .where('p.language = :language', { language })
      .select([
        'p.path AS path',
        'p.name AS name',
        'p.publishedAt AS publishedAt',
      ])
      .orderBy('p.publishedAt', 'DESC')
      .getRawMany<{ path: string; name: string; publishedat: Date }>();

    // Keep latest per path
    const seen = new Set<string>();
    const out: Array<{ path: string; name: string }> = [];
    for (const r of rows) {
      if (!seen.has(r.path)) {
        seen.add(r.path);
        out.push({ path: r.path, name: r.name });
      }
    }
    return out;
  }
}
