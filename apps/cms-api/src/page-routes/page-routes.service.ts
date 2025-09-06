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
import {
  getPgCode,
  getPgConstraint,
  PG_UNIQUE_VIOLATION,
} from '@velo/pg-helpers';
import { ViewRedirectDto } from '../redirects/dto/view-redirect.dto';

@Injectable()
export class PageRoutesService {
  constructor(
    @InjectRepository(PageRoute)
    private readonly routesRepo: Repository<PageRoute>,
    @InjectRepository(Redirect)
    private readonly redirectsRepo: Repository<Redirect>,
  ) {}

  private toViewDto(r: PageRoute): ViewPageRouteDto {
    return {
      id: r.id,
      language: r.language,
      path: r.path,
      pageId: r.pageId,
    };
  }

  private toRedirectViewDto(r: Redirect): ViewRedirectDto {
    return {
      id: r.id,
      language: r.language,
      path: r.path,
      url: r.url,
      httpCode: r.httpCode,
    };
  }

  async create(dto: CreatePageRouteDto): Promise<ViewPageRouteDto> {
    const clash = await this.redirectsRepo.findOne({
      where: { language: dto.language, path: dto.path },
    });
    if (clash) {
      throw new ConflictException(
        'A redirect already exists for this language and path.',
      );
    }

    const entity = this.routesRepo.create({
      language: dto.language,
      path: dto.path,
      pageId: dto.pageId,
    });

    try {
      const saved = await this.routesRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);
      if (code === PG_UNIQUE_VIOLATION) {
        if (constraint === 'uq_cms_page_routes_per_lang_page') {
          throw new ConflictException(
            'A page route already exists for this language and path.',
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
          'A redirect already exists for this language and path.',
        );
      }
      const routeClash = await this.routesRepo.findOne({
        where: { language: lang, path },
      });
      if (routeClash && routeClash.id !== id) {
        throw new ConflictException(
          'A page route already exists for this language and path.',
        );
      }
    }

    if (dto.language !== undefined) entity.language = dto.language;
    if (dto.path !== undefined) entity.path = dto.path;
    if (dto.pageId !== undefined) entity.pageId = dto.pageId;

    try {
      const saved = await this.routesRepo.save(entity);
      return this.toViewDto(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      const constraint = getPgConstraint(err);

      if (
        code === PG_UNIQUE_VIOLATION &&
        constraint === 'uq_cms_page_routes_lang_path'
      ) {
        throw new ConflictException(
          'A page route already exists for this language and path.',
        );
      }
      throw err;
    }
  }

  /** NEW: delete route + create 301 redirect in a single transaction */
  async deleteWithRedirect(id: string, url: string): Promise<ViewRedirectDto> {
    return this.routesRepo.manager.transaction(async (em) => {
      const routesRepo = em.getRepository(PageRoute);
      const redirectsRepo = em.getRepository(Redirect);

      const route = await routesRepo.findOne({ where: { id } });
      if (!route) {
        throw new NotFoundException(`Page route with ID ${id} not found`);
      }

      // Prevent duplicate redirect at same lang+path
      const existingRedirect = await redirectsRepo.findOne({
        where: { language: route.language, path: route.path },
      });
      if (existingRedirect) {
        throw new ConflictException(
          'A redirect already exists for this language and path.',
        );
      }

      // Create permanent redirect first, then delete the route
      const redirect = redirectsRepo.create({
        language: route.language,
        path: route.path,
        url,
        httpCode: 301, // permanent
      });

      try {
        const savedRedirect = await redirectsRepo.save(redirect);
        await routesRepo.delete(id);
        return this.toRedirectViewDto(savedRedirect);
      } catch (err: unknown) {
        const code = getPgCode(err);
        const constraint = getPgConstraint(err);
        if (
          code === PG_UNIQUE_VIOLATION &&
          constraint === 'uq_cms_redirects_lang_path'
        ) {
          throw new ConflictException(
            'A redirect already exists for this language and path.',
          );
        }
        throw err;
      }
    });
  }
}
