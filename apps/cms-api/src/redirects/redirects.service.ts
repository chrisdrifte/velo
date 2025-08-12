import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRedirectDto } from './dto/create-redirect.dto';
import { UpdateRedirectDto } from './dto/update-redirect.dto';
import { ViewRedirectDto } from './dto/view-redirect.dto';
import { PageRoute } from '../common/entities/page-route.entity';
import { Redirect } from '../common/entities/redirect.entity';
import { getPgCode } from '../common/pg/getPgCode';
import { PG_UNIQUE_VIOLATION } from '../common/pg/pg.constants';
import { getPgConstraint } from '../common/pg/getPgConstraint';

@Injectable()
export class RedirectsService {
  constructor(
    @InjectRepository(Redirect)
    private readonly redirectsRepo: Repository<Redirect>,
    @InjectRepository(PageRoute)
    private readonly routesRepo: Repository<PageRoute>
  ) {}

  private toViewDto(r: Redirect): ViewRedirectDto {
    return {
      id: r.id,
      language: r.language,
      path: r.path,
      url: r.url ?? null,
      httpCode: r.httpCode,
    };
  }

  async create(dto: CreateRedirectDto): Promise<ViewRedirectDto> {
    const clash = await this.routesRepo.findOne({
      where: { language: dto.language, path: dto.path },
    });
    if (clash) {
      throw new ConflictException(
        'A page route already exists for this language and path.'
      );
    }

    const entity = this.redirectsRepo.create({
      language: dto.language,
      path: dto.path,
      url: dto.url,
      httpCode: (dto.httpCode ?? 302) as 301 | 302,
    });

    try {
      const saved = await this.redirectsRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (
        code === PG_UNIQUE_VIOLATION &&
        constraint === 'uq_cms_redirects_lang_path'
      ) {
        throw new ConflictException(
          'A redirect already exists for this language and path.'
        );
      }
      throw err;
    }
  }

  async findAll(): Promise<
    Array<{
      id: string;
      language: string;
      path: string;
      url: string | null;
      httpCode: 301 | 302;
    }>
  > {
    const rows = await this.redirectsRepo.find({
      order: { language: 'ASC', path: 'ASC' },
    });
    return rows.map((r) => ({
      id: r.id,
      language: r.language,
      path: r.path,
      url: r.url ?? null,
      httpCode: r.httpCode,
    }));
  }

  async findOneById(id: string): Promise<ViewRedirectDto> {
    const row = await this.redirectsRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Redirect with ID ${id} not found`);
    return this.toViewDto(row);
  }

  async update(id: string, dto: UpdateRedirectDto): Promise<ViewRedirectDto> {
    const entity = await this.redirectsRepo.findOne({ where: { id } });
    if (!entity)
      throw new NotFoundException(`Redirect with ID ${id} not found`);

    if (dto.language !== undefined || dto.path !== undefined) {
      const lang = dto.language ?? entity.language;
      const path = dto.path ?? entity.path;
      const routeClash = await this.routesRepo.findOne({
        where: { language: lang, path },
      });
      if (routeClash) {
        throw new ConflictException(
          'A page route already exists for this language and path.'
        );
      }
      const redirectClash = await this.redirectsRepo.findOne({
        where: { language: lang, path },
      });
      if (redirectClash && redirectClash.id !== id) {
        throw new ConflictException(
          'A redirect already exists for this language and path.'
        );
      }
    }

    if (dto.language !== undefined) entity.language = dto.language;
    if (dto.path !== undefined) entity.path = dto.path;
    if (dto.url !== undefined) entity.url = dto.url;
    if (dto.httpCode !== undefined) entity.httpCode = dto.httpCode as 301 | 302;

    try {
      const saved = await this.redirectsRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (
        code === PG_UNIQUE_VIOLATION &&
        constraint === 'uq_cms_redirects_lang_path'
      ) {
        throw new ConflictException(
          'A redirect already exists for this language and path.'
        );
      }
      throw err;
    }
  }
}
