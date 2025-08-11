import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShippingZone } from '../common/entities/shipping-zone.entity';
import { CreateShippingZoneDto } from './dto/create-shipping-zone.dto';
import { UpdateShippingZoneDto } from './dto/update-shipping-zone.dto';
import { ViewShippingZoneDto } from './dto/view-shipping-zone.dto';
import { PG_UNIQUE_VIOLATION } from '../common/config/pg.constants';
import { toDto } from '../common/utils/toDto';
import { toDtoArray } from '../common/utils/toDtoArray';

type PgErrorLike = { code?: string; driverError?: { code?: string } };
const getPgCode = (err: unknown): string | undefined =>
  (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;

@Injectable()
export class ShippingZonesService {
  constructor(
    @InjectRepository(ShippingZone)
    private readonly repo: Repository<ShippingZone>
  ) {}

  private toView(row: ShippingZone): ViewShippingZoneDto {
    return toDto(ViewShippingZoneDto, {
      shipping_zone: row.shipping_zone,
      name: row.name,
    });
  }

  async create(dto: CreateShippingZoneDto): Promise<ViewShippingZoneDto> {
    try {
      await this.repo.insert({
        shipping_zone: dto.shipping_zone,
        name: dto.name,
      });

      const created = await this.repo.findOneOrFail({
        where: { shipping_zone: dto.shipping_zone },
      });
      return this.toView(created);
    } catch (err: unknown) {
      const code = getPgCode(err);
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          `Shipping zone '${dto.shipping_zone}' already exists.`
        );
      }
      throw err;
    }
  }

  async findAll(): Promise<ViewShippingZoneDto[]> {
    const rows = await this.repo.find({ order: { shipping_zone: 'ASC' } });
    return toDtoArray(
      ViewShippingZoneDto,
      rows.map((r) => ({ ...r }))
    );
  }

  async findOne(code: string): Promise<ViewShippingZoneDto | null> {
    const row = await this.repo.findOne({ where: { shipping_zone: code } });
    return row ? this.toView(row) : null;
  }

  async update(
    code: string,
    dto: UpdateShippingZoneDto
  ): Promise<ViewShippingZoneDto | null> {
    const row = await this.repo.findOne({ where: { shipping_zone: code } });
    if (!row) return null;

    if ('name' in dto && dto.name !== undefined) row.name = dto.name;

    try {
      const saved = await this.repo.save(row);
      return this.toView(saved);
    } catch (err: unknown) {
      const code = getPgCode(err);
      if (code === PG_UNIQUE_VIOLATION) {
        throw new BadRequestException('Unique constraint violated.');
      }
      throw err;
    }
  }
}
