import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
} from '../common/config/pg.constants';

import { Product } from '../common/entities/products.entity';

import { CreateProductGroupDto } from './dto/create-product-group.dto';
import { UpdateProductGroupDto } from './dto/update-product-group.dto';
import { AddGroupItemDto } from './dto/add-group-item.dto';
import { ViewProductGroupDto } from './dto/view-product-group.dto';
import { ProductGroupItem } from '../common/entities/product-group-item.entity';
import { ProductGroup } from '../common/entities/product-group.entity';
import { PimProductType } from '../common/enums/PimProductType';

type GroupSummary = { id: string; type: PimProductType; name: string };
type PgErrorLike = { code?: string; driverError?: { code?: string } };

@Injectable()
export class ProductGroupsService {
  constructor(
    @InjectRepository(ProductGroup)
    private readonly groupsRepo: Repository<ProductGroup>,
    @InjectRepository(ProductGroupItem)
    private readonly itemsRepo: Repository<ProductGroupItem>,
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>
  ) {}

  private toView(entity: ProductGroup): ViewProductGroupDto {
    return {
      id: entity.id,
      type: entity.type,
      name: entity.name,
      data: entity.data as Record<string, unknown>,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt ?? null,
      publishedAt: entity.publishedAt,
    };
  }

  async create(dto: CreateProductGroupDto): Promise<ViewProductGroupDto> {
    const draft: DeepPartial<ProductGroup> = {
      type: dto.type,
      name: dto.name,
      data: (dto.data ?? {}) as unknown,
    };

    const entity = this.groupsRepo.create(draft);
    const saved = await this.groupsRepo.save(entity);
    return this.toView(saved);
  }

  async findAllSummaries(): Promise<GroupSummary[]> {
    const rows = await this.groupsRepo.find({
      select: ['id', 'type', 'name'],
      order: { createdAt: 'ASC' },
    });
    return rows.map((r) => ({ id: r.id, type: r.type, name: r.name }));
  }

  async findOneById(id: string): Promise<ViewProductGroupDto | null> {
    const row = await this.groupsRepo.findOne({ where: { id } });
    return row ? this.toView(row) : null;
  }

  async update(
    id: string,
    dto: UpdateProductGroupDto
  ): Promise<ViewProductGroupDto | null> {
    const group = await this.groupsRepo.findOne({ where: { id } });
    if (!group) return null;

    if (dto.name !== undefined) group.name = dto.name;
    if (dto.data !== undefined) {
      (group as unknown as { data?: unknown }).data = dto.data;
    }
    if (dto.type !== undefined) group.type = dto.type;

    try {
      const saved = await this.groupsRepo.save(group);
      return this.toView(saved);
    } catch (err: unknown) {
      const code =
        (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          'One or more products already belong to a different variant group.'
        );
      }
      throw err;
    }
  }

  async addItem(
    groupId: string,
    { productId }: AddGroupItemDto
  ): Promise<{ added: boolean }> {
    // Check existence with QueryBuilder to avoid awkward nested where typing
    const existing = await this.itemsRepo
      .createQueryBuilder('i')
      .where('i.group_id = :groupId AND i.product_id = :productId', {
        groupId,
        productId,
      })
      .getOne();
    if (existing) return { added: false };

    try {
      const item = this.itemsRepo.create({
        group: { id: groupId } as ProductGroup,
        product: { id: productId } as Product,
      });
      await this.itemsRepo.save(item);
      return { added: true };
    } catch (err: unknown) {
      const code =
        (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          'Invalid groupId or productId: related record does not exist.'
        );
      }
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          'Product already belongs to another variant group.'
        );
      }
      throw err;
    }
  }

  async removeItem(
    groupId: string,
    productId: string
  ): Promise<{ removed: boolean }> {
    const res = await this.itemsRepo
      .createQueryBuilder()
      .delete()
      .from(ProductGroupItem)
      .where('group_id = :groupId AND product_id = :productId', {
        groupId,
        productId,
      })
      .execute();

    return { removed: (res.affected ?? 0) > 0 };
  }

  async listItems(
    groupId: string
  ): Promise<Array<{ id: string; ean: string | null; name: string }>> {
    const items = await this.itemsRepo
      .createQueryBuilder('i')
      .leftJoinAndSelect('i.product', 'p')
      .where('i.group_id = :groupId', { groupId })
      .orderBy('p.created_at', 'ASC')
      .getMany();

    return items.map((it) => ({
      id: it.product.id,
      ean: it.product.ean ?? null,
      name: it.product.name,
    }));
  }

  async ensureGroup(id: string): Promise<ProductGroup> {
    const g = await this.groupsRepo.findOne({ where: { id } });
    if (!g) throw new NotFoundException(`Group ${id} not found`);
    return g;
  }

  async ensureProduct(id: string): Promise<Product> {
    const p = await this.productsRepo.findOne({ where: { id } });
    if (!p) throw new NotFoundException(`Product ${id} not found`);
    return p;
  }
}
