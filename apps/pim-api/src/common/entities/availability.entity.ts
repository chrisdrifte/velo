import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import type { AvailabilityType } from '../enums/AvailabilityType';
import { Sellable } from './sellable.entity';
import type { SellableType } from '../enums/SellableType';
import { ShippingZone } from './shipping-zone.entity';

@Entity({ name: 'pim_availability' })
@Index('idx_pim_availability_lookup', (a: Availability) => [
  a.sellableType,
  a.sellableId,
  a.shippingZoneCode,
  a.publishedAt,
])
@Index('idx_pim_availability_latest', (a: Availability) => [
  a.sellableType,
  a.sellableId,
  a.shippingZoneCode,
  a.publishedAt,
])
@Index(
  'uq_pim_availability_slot',
  (a: Availability) => [
    a.sellableId,
    a.sellableType,
    a.shippingZoneCode,
    a.publishedAt,
  ],
  { unique: true }
)
export class Availability {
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

  @Column({
    name: 'type',
    type: 'enum',
    enum: ['not_available', 'in_stock'],
    enumName: 'pim_availability_type',
  })
  type!: AvailabilityType;

  @Column({ name: 'quantity', type: 'integer' })
  quantity!: number;

  @Column({ name: 'shipping_min', type: 'integer' })
  shippingMin!: number;

  @Column({ name: 'shipping_max', type: 'integer' })
  shippingMax!: number;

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
