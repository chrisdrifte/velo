import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Page } from './pages.entity';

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
}
