import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Sellable } from '../common/entities/sellable.entity';
import { Price } from '../common/entities/price.entity';
import { Availability } from '../common/entities/availability.entity';
import { Product } from '../common/entities/products.entity';
import { ProductGroup } from '../common/entities/product-group.entity';
import type { SellableType } from '../common/enums/SellableType';
import type { PriceType } from '../common/enums/PriceType';
import type { AvailabilityType } from '../common/enums/AvailabilityType';
import { ViewSellableSummaryDto } from './dto/view-sellable-summary.dto';
import { ListSellablesQueryDto } from './dto/list-sellables.query.dto';
import { CreatePriceDto } from './dto/create-price.dto';
import {
  PG_FOREIGN_KEY_VIOLATION,
  PG_UNIQUE_VIOLATION,
} from '../common/config/pg.constants';
import { CreateAvailabilityDto } from './dto/create-availability.dto';
import { GetAvailabilityQueryDto } from './dto/get-availability.query.dto';
import { GetPricesQueryDto } from './dto/get-prices.query.dto';
import { ShippingZone } from '../common/entities/shipping-zone.entity';

type PgErrorLike = { code?: string; driverError?: { code?: string } };
const getPgCode = (err: unknown): string | undefined =>
  (err as PgErrorLike)?.code ?? (err as PgErrorLike)?.driverError?.code;

type RawSummaryRow = {
  s_id: string;
  s_type: SellableType;
  p_name: string | null;
  p_ean: string | null;
  g_name: string | null;
};

type RawPriceRow = {
  shipping_zone: string;
  currency: string;
  price_type: PriceType;
  price: number;
  published_at: Date;
};

type RawAvailabilityRow = {
  shipping_zone: string;
  type: AvailabilityType;
  quantity: number;
  shipping_min: number;
  shipping_max: number;
  published_at: Date;
};

@Injectable()
export class SellablesService {
  constructor(
    @InjectRepository(Sellable)
    private readonly sellablesRepo: Repository<Sellable>,
    @InjectRepository(Price) private readonly pricesRepo: Repository<Price>,
    @InjectRepository(Availability)
    private readonly availabilityRepo: Repository<Availability>,
    @InjectRepository(ShippingZone)
    private readonly zonesRepo: Repository<ShippingZone>
  ) {}

  async list(q: ListSellablesQueryDto): Promise<ViewSellableSummaryDto[]> {
    const limit = Math.min(Math.max(q.limit ?? 50, 1), 200);

    const qb = this.sellablesRepo
      .createQueryBuilder('s')
      .leftJoin(Product, 'p', "p.id = s.id AND s.type = 'product'")
      .leftJoin(ProductGroup, 'g', "g.id = s.id AND s.type = 'bundle'")
      .select([
        's.id AS id',
        's.type AS type',
        's.ref AS ref',
        'p.name AS p_name',
        'p.ean AS p_ean',
        'g.name AS g_name',
      ])
      .orderBy('s.created_at', 'ASC')
      .limit(limit);

    if (q.type) {
      qb.andWhere('s.type = :t', { t: q.type });
    }

    const rows = await qb.getRawMany<{
      id: string;
      type: SellableType;
      ref: string | null;
      p_name: string | null;
      p_ean: string | null;
      g_name: string | null;
    }>();

    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      ref: r.ref ?? null,
      summary: {
        name: r.type === 'product' ? r.p_name ?? '' : r.g_name ?? '',
        ean: r.type === 'product' ? r.p_ean ?? null : null,
      },
    }));
  }

  async getOne(id: string): Promise<ViewSellableSummaryDto> {
    const qb = this.baseSummaryQB().andWhere('s.id = :id', { id });
    const row = await qb.getRawOne<RawSummaryRow>();
    if (!row) {
      throw new NotFoundException('Sellable not found');
    }
    return this.rawToSummary(row);
  }

  async addPrice(id: string, dto: CreatePriceDto): Promise<Price> {
    const sellable = await this.sellablesRepo.findOne({ where: { id } });
    if (!sellable) throw new NotFoundException('Sellable not found');

    const z = dto.shipping_zone.toUpperCase();
    const zoneExists = await this.zonesRepo.exist({
      where: { shipping_zone: z },
    });
    if (!zoneExists) {
      throw new BadRequestException(
        'Invalid foreign key (shipping_zone or sellable).'
      );
    }

    const price = this.pricesRepo.create({
      sellableId: sellable.id,
      sellableType: sellable.type,
      shippingZoneCode: z,
      currency: dto.currency.toUpperCase(),
      price: dto.price,
      priceType: dto.price_type,
      publishedAt: dto.published_at ? new Date(dto.published_at) : undefined,
    });

    try {
      return await this.pricesRepo.save(price);
    } catch (err: unknown) {
      const code = getPgCode(err);
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          'Invalid foreign key (shipping_zone or sellable).'
        );
      }
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          'A price with the same (sellable, zone, currency, type, published_at) already exists.'
        );
      }
      throw err;
    }
  }

  async addAvailability(
    id: string,
    dto: CreateAvailabilityDto
  ): Promise<Availability> {
    const sellable = await this.sellablesRepo.findOne({ where: { id } });
    if (!sellable) throw new NotFoundException('Sellable not found');

    if (dto.type === 'not_available' && dto.quantity !== 0) {
      throw new BadRequestException(
        'quantity must be 0 when type = not_available'
      );
    }
    if (dto.shipping_min > dto.shipping_max) {
      throw new BadRequestException('shipping_min must be <= shipping_max');
    }

    const z = dto.shipping_zone.toUpperCase();
    const zoneExists = await this.zonesRepo.exist({
      where: { shipping_zone: z },
    });
    if (!zoneExists) {
      throw new BadRequestException(
        'Invalid foreign key (shipping_zone or sellable).'
      );
    }

    const availability = this.availabilityRepo.create({
      sellableId: sellable.id,
      sellableType: sellable.type,
      shippingZoneCode: z,
      type: dto.type,
      quantity: dto.quantity,
      shippingMin: dto.shipping_min,
      shippingMax: dto.shipping_max,
      publishedAt: dto.published_at ? new Date(dto.published_at) : undefined,
    });

    try {
      return await this.availabilityRepo.save(availability);
    } catch (err: unknown) {
      const code = getPgCode(err);
      if (code === PG_FOREIGN_KEY_VIOLATION) {
        throw new BadRequestException(
          'Invalid foreign key (shipping_zone or sellable).'
        );
      }
      if (code === PG_UNIQUE_VIOLATION) {
        throw new ConflictException(
          'An availability record for this (sellable, zone, published_at) already exists.'
        );
      }
      throw err;
    }
  }

  private baseSummaryQB(): SelectQueryBuilder<Sellable> {
    // Left-join both potential “sources” of the sellable summary.
    // - product: s.id = product.id
    // - bundle group: s.id = group.id AND group.type = 'bundle'
    return this.sellablesRepo
      .createQueryBuilder('s')
      .leftJoin(Product, 'p', 'p.id = s.id')
      .leftJoin(ProductGroup, 'g', "g.id = s.id AND g.type = 'bundle'")
      .select([
        's.id as s_id',
        's.type as s_type',
        'p.name as p_name',
        'p.ean as p_ean',
        'g.name as g_name',
      ]);
  }

  private rawToSummary = (r: RawSummaryRow): ViewSellableSummaryDto => {
    const type = r.s_type;
    if (type === 'product') {
      return {
        id: r.s_id,
        type,
        summary: {
          name: r.p_name ?? '',
          ean: r.p_ean ?? null,
        },
      };
    }
    return {
      id: r.s_id,
      type,
      summary: {
        name: r.g_name ?? '',
        ean: null,
      },
    };
  };

  async getPrices(id: string, q: GetPricesQueryDto): Promise<RawPriceRow[]> {
    const exists = await this.sellablesRepo.exist({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Sellable not found');
    }

    const qb = this.pricesRepo
      .createQueryBuilder('p')
      .select([
        'p.shipping_zone AS shipping_zone',
        'p.currency AS currency',
        'p.price_type AS price_type',
        'p.price AS price',
        'p.published_at AS published_at',
      ])
      .where('p.sellable_id = :id', { id });

    if (q.shipping_zone) {
      qb.andWhere('p.shipping_zone = :z', { z: q.shipping_zone.toUpperCase() });
    }
    if (q.currency) {
      qb.andWhere('p.currency = :c', { c: q.currency.toUpperCase() });
    }
    if (q.price_type) {
      qb.andWhere('p.price_type = :t', { t: q.price_type });
    }

    qb.orderBy('p.published_at', 'DESC');

    return qb.getRawMany<RawPriceRow>();
  }

  async getAvailability(
    id: string,
    q: GetAvailabilityQueryDto
  ): Promise<RawAvailabilityRow[]> {
    const exists = await this.sellablesRepo.exist({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Sellable not found');
    }

    const qb = this.availabilityRepo
      .createQueryBuilder('a')
      .select([
        'a.shipping_zone AS shipping_zone',
        'a.type AS type',
        'a.quantity AS quantity',
        'a.shipping_min AS shipping_min',
        'a.shipping_max AS shipping_max',
        'a.published_at AS published_at',
      ])
      .where('a.sellable_id = :id', { id });

    if (q.shipping_zone) {
      qb.andWhere('a.shipping_zone = :z', { z: q.shipping_zone.toUpperCase() });
    }

    qb.orderBy('a.published_at', 'DESC');

    return qb.getRawMany<RawAvailabilityRow>();
  }
}
