// src/pim/tax-groups.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { TaxGroup } from '../common/entities/tax-group.entity';
import { CreateTaxGroupDto } from './dto/create-tax-group.dto';
import { UpdateTaxGroupDto } from './dto/update-tax-group.dto';
import { ViewTaxGroupDto } from './dto/view-tax-group.dto';
import { toDto } from '../common/utils/toDto';
import { PG_FOREIGN_KEY_VIOLATION } from '../common/config/pg.constants';

// optional: if you want to treat NOT NULL as a 400 too
const PG_NOT_NULL_VIOLATION = '23502';

@Injectable()
export class TaxGroupsService {
  constructor(
    @InjectRepository(TaxGroup)
    private readonly repo: Repository<TaxGroup>
  ) {}

  private toView(row: TaxGroup): ViewTaxGroupDto {
    // PG numeric comes back as string by default
    const rate =
      typeof (row as any).rate === 'string'
        ? Number((row as any).rate)
        : (row as any).rate;

    return toDto(ViewTaxGroupDto, {
      id: row.id,
      shipping_zone:
        (row as any).shippingZoneCode ?? (row as any).shipping_zone, // be tolerant
      name: row.name,
      rate,
    });
  }

  async create(dto: CreateTaxGroupDto): Promise<ViewTaxGroupDto> {
    const entity = this.repo.create({
      // set BOTH the FK column and the relation; this works regardless of how the entity is defined
      shippingZoneCode: dto.shipping_zone,
      shippingZone: { shipping_zone: dto.shipping_zone } as any,
      name: dto.name,
      rate: dto.rate,
    });

    try {
      const saved = await this.repo.save(entity);
      return this.toView(saved);
    } catch (err: any) {
      const code = err?.code ?? err?.driverError?.code;
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          `Invalid shipping_zone '${dto.shipping_zone}': zone does not exist.`
        );
      }
      if (code === PG_NOT_NULL_VIOLATION) {
        throw new BadRequestException('Missing required fields.');
      }
      throw err;
    }
  }

  async findAll(): Promise<ViewTaxGroupDto[]> {
    const rows = await this.repo.find({ order: { id: 'ASC' } });
    return rows.map((r) => this.toView(r));
  }

  async findOneById(id: number): Promise<ViewTaxGroupDto | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? this.toView(row) : null;
  }

  async update(
    id: number,
    dto: UpdateTaxGroupDto
  ): Promise<ViewTaxGroupDto | null> {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) return null;

    if ('shipping_zone' in dto && dto.shipping_zone !== undefined) {
      (row as any).shippingZoneCode = dto.shipping_zone;
      (row as any).shippingZone = { shipping_zone: dto.shipping_zone } as any;
    }
    if ('name' in dto && dto.name !== undefined) row.name = dto.name;
    if ('rate' in dto && dto.rate !== undefined) (row as any).rate = dto.rate;

    try {
      const saved = await this.repo.save(row);
      return this.toView(saved);
    } catch (err: any) {
      const code = err?.code ?? err?.driverError?.code;
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          `Invalid shipping_zone: zone does not exist.`
        );
      }
      if (code === PG_NOT_NULL_VIOLATION) {
        throw new BadRequestException('Missing required fields.');
      }
      throw err;
    }
  }
}
