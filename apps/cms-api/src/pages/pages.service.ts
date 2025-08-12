import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Page } from '../common/entities/page.entity';
import { UpdatePageDto } from './dto/update-page.dto';
import { ViewPageDto } from './dto/view-page.dto';
import { toDto } from '../common/utils/toDto';

@Injectable()
export class PagesService {
  constructor(
    @InjectRepository(Page)
    private pagesRepository: Repository<Page>
  ) {}

  createPage(name: string, data: object): Promise<Page> {
    const newPage = this.pagesRepository.create({ name, data });
    return this.pagesRepository.save(newPage);
  }

  async findAllSummaries(): Promise<{ id: string; name: string }[]> {
    return this.pagesRepository.find({
      select: ['id', 'name'],
    });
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
}
