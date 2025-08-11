import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { TaxGroup } from './tax-group.entity';

@Entity({ name: 'pim_products' })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text', unique: true, nullable: true })
  ean!: string | null;

  @Column({ type: 'text' })
  name!: string;

  // Keep structure flexible. DB column is NOT NULL, so provide a PG default.
  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  data!: unknown;

  @ManyToOne(() => TaxGroup, { nullable: false })
  @JoinColumn({ name: 'tax_group_id' })
  taxGroup!: TaxGroup;

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt!: Date;

  // Let the DB trigger set this; we don’t auto-touch it from TypeORM.
  @Column({
    name: 'updated_at',
    type: 'timestamptz',
    nullable: true,
    update: false,
  })
  updatedAt!: Date | null;

  @Column({
    name: 'published_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  publishedAt!: Date;
}
