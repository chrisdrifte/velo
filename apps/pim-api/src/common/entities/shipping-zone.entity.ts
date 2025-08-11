import { Column, Entity, PrimaryColumn } from 'typeorm';
@Entity({ name: 'pim_shipping_zones' })
export class ShippingZone {
  @PrimaryColumn({ type: 'varchar', length: 5 })
  shipping_zone!: string;
  @Column({ type: 'text' }) name!: string;
}
