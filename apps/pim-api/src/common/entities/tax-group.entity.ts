// src/common/entities/tax-group.entity.ts
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
} from 'typeorm';

import { ShippingZone } from './shipping-zone.entity';

// numeric(6,4) <-> number
const numericToNumber = {
  to: (value?: number | null) => value,
  from: (value?: string | null) => (value == null ? null : Number(value)),
};

@Entity({ name: 'pim_tax_groups' })
@Index('idx_pim_product_tax_groups', ['shippingZone'])
export class TaxGroup {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => ShippingZone, { nullable: false })
  @JoinColumn({ name: 'shipping_zone', referencedColumnName: 'shipping_zone' })
  shippingZone!: ShippingZone;

  @RelationId((tg: TaxGroup) => tg.shippingZone)
  readonly shippingZoneCode!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({
    type: 'numeric',
    precision: 6,
    scale: 4,
    transformer: numericToNumber,
  })
  rate!: number;
}
