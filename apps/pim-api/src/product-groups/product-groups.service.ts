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
      data: (entity as any).data ?? {},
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

    const entity = this.groupsRepo.create(draft); // -> ProductGroup (not array)
    const saved = await this.groupsRepo.save(entity); // -> ProductGroup
    return this.toView(saved);
  }

  async findAllSummaries(): Promise<GroupSummary[]> {
    const rows = await this.groupsRepo.find({
      select: ['id', 'type', 'name'],
      order: { createdAt: 'ASC' },
    });
    return rows as GroupSummary[];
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
    if (dto.data !== undefined) (group as any).data = dto.data;
    if (dto.type !== undefined) group.type = dto.type;

    try {
      const saved = await this.groupsRepo.save(group);
      return this.toView(saved);
    } catch (err: any) {
      if (err?.code === PG_UNIQUE_VIOLATION) {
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
    const existing = await this.itemsRepo.findOne({
      where: {
        group: { id: groupId } as any,
        product: { id: productId } as any,
      },
      relations: [],
    });
    if (existing) return { added: false };

    try {
      const item = this.itemsRepo.create({
        group: { id: groupId } as any,
        product: { id: productId } as any,
      } as any);
      await this.itemsRepo.save(item);
      return { added: true };
    } catch (err: any) {
      if (
        err?.code === PG_FOREIGN_KEY_VIOLATION ||
        err?.driverError?.code === PG_FOREIGN_KEY_VIOLATION
      ) {
        throw new BadRequestException(
          'Invalid groupId or productId: related record does not exist.'
        );
      }
      if (
        err?.code === PG_UNIQUE_VIOLATION ||
        err?.driverError?.code === PG_UNIQUE_VIOLATION
      ) {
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
    const res = await this.itemsRepo.delete({
      group: { id: groupId } as any,
      product: { id: productId } as any,
    } as any);
    return { removed: (res.affected ?? 0) > 0 };
  }

  async listItems(
    groupId: string
  ): Promise<Array<{ id: string; ean: string | null; name: string }>> {
    const items = await this.itemsRepo.find({
      where: { group: { id: groupId } as any },
      relations: ['product'],
      order: { product: { createdAt: 'ASC' } as any },
    });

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
