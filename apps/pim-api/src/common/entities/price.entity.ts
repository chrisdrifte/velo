import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { PriceType } from '../enums/PriceType';
import { Sellable } from './sellable.entity';
import type { SellableType } from '../enums/SellableType';
import { ShippingZone } from './shipping-zone.entity';

@Entity({ name: 'pim_prices' })
@Index('idx_pim_prices_lookup', (p: Price) => [
  p.sellableType,
  p.sellableId,
  p.shippingZoneCode,
  p.currency,
  p.priceType,
  p.publishedAt,
])
// Keep this if you want the entity to reflect the DB index name, but note: no DESC here.
// The DESC is handled by your SQL init file.
@Index('idx_pim_prices_latest', (p: Price) => [
  p.sellableType,
  p.sellableId,
  p.shippingZoneCode,
  p.currency,
  p.priceType,
  p.publishedAt,
])
@Index(
  'uq_pim_prices_slot',
  (p: Price) => [
    p.sellableId,
    p.sellableType,
    p.shippingZoneCode,
    p.currency,
    p.priceType,
    p.publishedAt,
  ],
  { unique: true }
)
export class Price {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column('uuid', { name: 'sellable_id' })
  sellableId!: string;

  @Column({
    name: 'sellable_type',
    type: 'enum',
    enum: ['product', 'bundle'],
    enumName: 'pim_sellable_type',
  })
  sellableType!: SellableType;

  @Column({ name: 'shipping_zone', type: 'varchar', length: 5 })
  shippingZoneCode!: string;

  @Column({ name: 'price', type: 'integer' })
  price!: number;

  @Column({ name: 'currency', type: 'char', length: 3 })
  currency!: string;

  @Column({
    name: 'price_type',
    type: 'enum',
    enum: ['rrp', 'sale'],
    enumName: 'pim_price_type',
  })
  priceType!: PriceType;

  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date | null;

  @Column({
    name: 'published_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  publishedAt!: Date;

  @ManyToOne(() => Sellable, { onDelete: 'CASCADE' })
  @JoinColumn([
    { name: 'sellable_id', referencedColumnName: 'id' },
    { name: 'sellable_type', referencedColumnName: 'type' },
  ])
  sellable!: Sellable;

  @ManyToOne(() => ShippingZone)
  @JoinColumn({ name: 'shipping_zone', referencedColumnName: 'shipping_zone' })
  shippingZone!: ShippingZone;
}
