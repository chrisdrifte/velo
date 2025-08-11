import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';

import { TaxGroup } from '../common/entities/tax-group.entity';
import { CreateTaxGroupDto } from './dto/create-tax-group.dto';
import { UpdateTaxGroupDto } from './dto/update-tax-group.dto';
import { ViewTaxGroupDto } from './dto/view-tax-group.dto';
import { toDto } from '../common/utils/toDto';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_NOT_NULL_VIOLATION,
} from '../common/config/pg.constants';
import { ShippingZone } from '../common/entities/shipping-zone.entity';

type PgErrorLike = { code?: string; driverError?: { code?: string } };

@Injectable()
export class TaxGroupsService {
  constructor(
    @InjectRepository(TaxGroup)
    private readonly repo: Repository<TaxGroup>
  ) {}

  private toView(row: TaxGroup): ViewTaxGroupDto {
    // PG numeric often arrives as string; coerce defensively.
    const rate = Number((row as unknown as { rate: unknown }).rate);

    const zoneCode =
      (row as unknown as { shippingZoneCode?: string }).shippingZoneCode ??
      (row as unknown as { shipping_zone?: string }).shipping_zone ??
      (row as unknown as { shippingZone?: { shipping_zone?: string } })
        .shippingZone?.shipping_zone ??
      '';

    return toDto(ViewTaxGroupDto, {
      id: row.id,
      shipping_zone: zoneCode,
      name: row.name,
      rate,
    });
  }

  async create(dto: CreateTaxGroupDto): Promise<ViewTaxGroupDto> {
    const entity = this.repo.create({
      shippingZoneCode: dto.shipping_zone,
      // set relation by PK without using `any`
      shippingZone: { shipping_zone: dto.shipping_zone } as Pick<
        ShippingZone,
        'shipping_zone'
      > as ShippingZone,
      name: dto.name,
      rate: dto.rate,
    });

    try {
      const saved = await this.repo.save(entity);
      return this.toView(saved);
    } catch (err: unknown) {
      const code =
        (err as PgErrorLike).code ?? (err as PgErrorLike).driverError?.code;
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
    const exists = await this.repo.exist({ where: { id } });
    if (!exists) return null;

    const patch: DeepPartial<TaxGroup> = {
      id,
      ...(dto.shipping_zone !== undefined && {
        shippingZoneCode: dto.shipping_zone,
        shippingZone: { shipping_zone: dto.shipping_zone } as Pick<
          ShippingZone,
          'shipping_zone'
        > as ShippingZone,
      }),
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.rate !== undefined && { rate: dto.rate }),
    };

    try {
      await this.repo.save(patch); // don’t trust the returned partial
      const fresh = await this.repo.findOne({ where: { id } });
      return fresh ? this.toView(fresh) : null;
    } catch (err) {
      const code =
        (err as { code?: string; driverError?: { code?: string } }).code ??
        (err as { code?: string; driverError?: { code?: string } }).driverError
          ?.code;
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          'Invalid shipping_zone: zone does not exist.'
        );
      }
      if (code === '23502') {
        throw new BadRequestException('Missing required fields.');
      }
      throw err;
    }
  }
}
