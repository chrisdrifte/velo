import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

import type { SellableType } from '../enums/SellableType';

@Entity({ name: 'pim_sellables' })
@Index('uq_pim_sellables_ref_unique', ['ref'], {
  unique: true,
  where: '"ref" IS NOT NULL',
})
export class Sellable {
  @PrimaryColumn('uuid', { name: 'id' })
  id!: string;

  @PrimaryColumn({
    name: 'type',
    type: 'enum',
    enum: ['product', 'bundle'],
    enumName: 'pim_sellable_type',
  })
  type!: SellableType;

  @Column({ name: 'ref', type: 'text', nullable: true })
  ref!: string | null;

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
}
