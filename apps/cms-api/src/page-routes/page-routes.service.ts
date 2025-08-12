import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { ViewPageRouteDto } from './dto/view-page-route.dto';
import { PageRoute } from '../common/entities/page-route.entity';
import { Redirect } from '../common/entities/redirect.entity';
import { getPgCode } from '../common/pg/getPgCode';
import { PG_UNIQUE_VIOLATION } from '../common/pg/pg.constants';
import { getPgConstraint } from '../common/pg/getPgConstraint';

@Injectable()
export class PageRoutesService {
  constructor(
    @InjectRepository(PageRoute)
    private readonly routesRepo: Repository<PageRoute>,
    @InjectRepository(Redirect)
    private readonly redirectsRepo: Repository<Redirect>
  ) {}

  private toViewDto(r: PageRoute): ViewPageRouteDto {
    return {
      id: r.id,
      language: r.language,
      path: r.path,
      pageId: r.pageId,
      isCanonical: !!r.isCanonical,
    };
  }

  async create(dto: CreatePageRouteDto): Promise<ViewPageRouteDto> {
    const clash = await this.redirectsRepo.findOne({
      where: { language: dto.language, path: dto.path },
    });
    if (clash) {
      throw new ConflictException(
        'A redirect already exists for this language and path.'
      );
    }

    const entity = this.routesRepo.create({
      language: dto.language,
      path: dto.path,
      pageId: dto.pageId,
      isCanonical: dto.isCanonical ?? false,
    });

    try {
      const saved = await this.routesRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (code === PG_UNIQUE_VIOLATION) {
        if (constraint === 'uq_cms_page_routes_lang_path') {
          throw new ConflictException(
            'A page route already exists for this language and path.'
          );
        }
        if (constraint === 'uq_cms_page_routes_canonical_per_lang_page') {
          throw new ConflictException(
            'Canonical route already exists for this language and page.'
          );
        }
      }
      throw err;
    }
  }

  async findAll(): Promise<
    Array<{
      id: string;
      language: string;
      path: string;
      pageId: string;
      isCanonical: boolean;
    }>
  > {
    const rows = await this.routesRepo.find({
      order: { language: 'ASC', path: 'ASC' },
    });
    return rows.map((r) => ({
      id: r.id,
      language: r.language,
      path: r.path,
      pageId: r.pageId,
      isCanonical: !!r.isCanonical,
    }));
  }

  async findOneById(id: string): Promise<ViewPageRouteDto> {
    const row = await this.routesRepo.findOne({ where: { id } });
    if (!row) throw new NotFoundException(`Page route with ID ${id} not found`);
    return this.toViewDto(row);
  }

  async update(id: string, dto: UpdatePageRouteDto): Promise<ViewPageRouteDto> {
    const entity = await this.routesRepo.findOne({ where: { id } });
    if (!entity)
      throw new NotFoundException(`Page route with ID ${id} not found`);

    if (dto.language !== undefined || dto.path !== undefined) {
      const lang = dto.language ?? entity.language;
      const path = dto.path ?? entity.path;
      const redirectClash = await this.redirectsRepo.findOne({
        where: { language: lang, path },
      });
      if (redirectClash) {
        throw new ConflictException(
          'A redirect already exists for this language and path.'
        );
      }
      const routeClash = await this.routesRepo.findOne({
        where: { language: lang, path },
      });
      if (routeClash && routeClash.id !== id) {
        throw new ConflictException(
          'A page route already exists for this language and path.'
        );
      }
    }

    if (dto.language !== undefined) entity.language = dto.language;
    if (dto.path !== undefined) entity.path = dto.path;
    if (dto.pageId !== undefined) entity.pageId = dto.pageId;
    if (dto.isCanonical !== undefined) entity.isCanonical = dto.isCanonical;

    try {
      const saved = await this.routesRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (
        code === PG_UNIQUE_VIOLATION &&
        constraint === 'uq_cms_page_routes_canonical_per_lang_page'
      ) {
        throw new ConflictException(
          'Canonical route already exists for this language and page.'
        );
      }
      if (
        code === PG_UNIQUE_VIOLATION &&
        constraint === 'uq_cms_page_routes_lang_path'
      ) {
        throw new ConflictException(
          'A page route already exists for this language and path.'
        );
      }
      throw err;
    }
  }
}
