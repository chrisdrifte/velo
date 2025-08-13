import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Page } from '../common/entities/page.entity';
import { PageRoute } from '../common/entities/page-route.entity';

import { UpdatePageDto } from './dto/update-page.dto';
import { ViewPageDto } from './dto/view-page.dto';
import { toDto } from '../common/utils/toDto';

import { RabbitClient } from '@velo/rabbitmq';

import type { CmsPagePublishedV1 } from '@velo/cms-events';
import { randomUUID } from 'node:crypto';
import { sha256Hex, stableStringify } from '@velo/helpers';
import { RABBIT_CLIENT } from './rabbit.tokens';

@Injectable()
export class PagesService {
  constructor(
    @InjectRepository(Page) private pagesRepository: Repository<Page>,
    @InjectRepository(PageRoute)
    private routesRepository: Repository<PageRoute>,
    @Inject(RABBIT_CLIENT) private rabbit: RabbitClient
  ) {}

  createPage(name: string, data: object): Promise<Page> {
    const newPage = this.pagesRepository.create({ name, data });
    return this.pagesRepository.save(newPage);
  }

  async findAllSummaries(): Promise<{ id: string; name: string }[]> {
    return this.pagesRepository.find({ select: ['id', 'name'] });
  }

  async findOneById(id: string): Promise<ViewPageDto | null> {
    const row = await this.pagesRepository.findOne({
      where: { id },
      select: ['name', 'data'],
    });
    if (!row) return null;
    const dataValue = (row as unknown as { data?: unknown }).data ?? {};
    return toDto(ViewPageDto, { name: row.name, data: dataValue });
  }

  async updatePage(
    id: string,
    dto: UpdatePageDto
  ): Promise<ViewPageDto | null> {
    const entity = await this.pagesRepository.findOne({ where: { id } });
    if (!entity) return null;

    if ('name' in dto && dto.name !== undefined) {
      entity.name = dto.name;
    }
    if ('data' in dto && dto.data !== undefined) {
      (entity as unknown as { data?: unknown }).data = dto.data;
    }

    const saved = await this.pagesRepository.save(entity);
    const dataValue = (saved as unknown as { data?: unknown }).data ?? {};
    return toDto(ViewPageDto, { name: saved.name, data: dataValue });
  }

  /** Build and publish CmsPagePublished@v1; returns the emitted event */
  async publishPage(id: string): Promise<CmsPagePublishedV1> {
    const page = await this.pagesRepository.findOne({ where: { id } });
    if (!page) throw new NotFoundException(`Page with ID ${id} not found`);

    const routes = await this.routesRepository.find({
      where: { pageId: id },
      select: ['language', 'path', 'isCanonical', 'pageId'],
      order: { language: 'ASC', path: 'ASC' },
    });

    // Minimal guard: you can choose to allow empty routes, but most storefronts need at least one.
    if (routes.length === 0) {
      // you could throw, or proceed with empty array. Here we proceed.
    }

    const payloadBase = {
      name: page.name,
      data: (page as unknown as { data?: unknown }).data ?? {},
      routes: routes.map((r) => ({
        language: r.language,
        path: r.path,
        isCanonical: r.isCanonical,
      })),
    };

    const contentHash = sha256Hex(stableStringify(payloadBase));
    const eventId = randomUUID();
    const nowIso = new Date().toISOString();

    const event: CmsPagePublishedV1 = {
      type: 'CmsPagePublished@v1',
      eventId,
      pageId: id,
      pageVersion: 1,
      name: payloadBase.name,
      data: payloadBase.data as Record<string, unknown>,
      routes: payloadBase.routes,
      contentHash,
      publishedAt: nowIso,
      occurredAt: nowIso,
    };

    await this.rabbit.publishJson(
      'cms.events',
      'cms.page.published.v1',
      event,
      {
        messageId: eventId,
        headers: {
          'x-event-type': 'CmsPagePublished',
          'x-event-version': 1,
          'x-page-id': id,
          'x-content-hash': contentHash,
        },
      }
    );

    return event;
  }
}
