import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from '../common/entities/products.entity';
import {
  PG_UNIQUE_VIOLATION,
  PG_FOREIGN_KEY_VIOLATION,
} from '../common/config/pg.constants';

type ViewProduct = {
  id: string;
  ean: string | null;
  name: string;
  data: Record<string, unknown>;
  taxGroupId: number;
  createdAt: Date;
  updatedAt: Date | null;
  publishedAt: Date;
};

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>
  ) {}

  private toView(entity: Product): ViewProduct {
    return {
      id: entity.id,
      ean: entity.ean ?? null,
      name: entity.name,
      data: (entity as any).data ?? {},
      taxGroupId: entity.taxGroup?.id as number,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt ?? null,
      publishedAt: entity.publishedAt,
    };
  }

  async createProduct(dto: CreateProductDto): Promise<ViewProduct> {
    const entity = this.productsRepository.create({
      ean: dto.ean ?? null,
      name: dto.name,
      data: dto.data ?? {},
      taxGroup: { id: dto.taxGroupId } as any,
    });

    try {
      const saved = await this.productsRepository.save(entity);
      const withRel = await this.productsRepository.findOne({
        where: { id: saved.id },
        relations: ['taxGroup'],
      });
      return this.toView(withRel ?? saved);
    } catch (err: any) {
      if (
        err?.code === PG_UNIQUE_VIOLATION &&
        String(err.detail || '').includes('ean')
      ) {
        throw new ConflictException('A product with this EAN already exists.');
      }
      if (
        err?.code === PG_FOREIGN_KEY_VIOLATION &&
        String(err.detail || '').includes('pim_tax_groups')
      ) {
        throw new BadRequestException(
          'Invalid taxGroupId: tax group does not exist.'
        );
      }
      throw err;
    }
  }

  async findAllSummaries(): Promise<
    Array<{ id: string; name: string; ean: string | null }>
  > {
    return this.productsRepository.find({
      select: ['id', 'ean', 'name'],
      order: { createdAt: 'ASC' },
    }) as any;
  }

  async findOneById(id: string): Promise<ViewProduct | null> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['taxGroup'],
    });
    return product ? this.toView(product) : null;
  }

  async findOneByEan(ean: string): Promise<ViewProduct | null> {
    const product = await this.productsRepository.findOne({
      where: { ean },
      relations: ['taxGroup'],
    });
    return product ? this.toView(product) : null;
  }

  async updateProduct(
    id: string,
    dto: UpdateProductDto
  ): Promise<ViewProduct | null> {
    const entity = await this.productsRepository.findOne({
      where: { id },
      relations: ['taxGroup'],
    });
    if (!entity) return null;

    if ('name' in dto && dto.name !== undefined) entity.name = dto.name;
    if ('ean' in dto) entity.ean = dto.ean ?? null;
    if ('data' in dto && dto.data !== undefined) {
      (entity as any).data = dto.data as any;
    }
    if ('taxGroupId' in dto && dto.taxGroupId !== undefined) {
      entity.taxGroup = { id: dto.taxGroupId } as any;
    }

    try {
      const saved = await this.productsRepository.save(entity);
      if (!saved.taxGroup?.id) {
        const reloaded = await this.productsRepository.findOne({
          where: { id: saved.id },
          relations: ['taxGroup'],
        });
        return reloaded ? this.toView(reloaded) : null;
      }
      return this.toView(saved);
    } catch (err: any) {
      if (
        err?.code === PG_UNIQUE_VIOLATION &&
        String(err.detail || '').includes('ean')
      ) {
        throw new ConflictException('A product with this EAN already exists.');
      }
      if (
        err?.code === PG_FOREIGN_KEY_VIOLATION &&
        String(err.detail || '').includes('pim_tax_groups')
      ) {
        throw new BadRequestException(
          'Invalid taxGroupId: tax group does not exist.'
        );
      }
      throw err;
    }
  }
}
