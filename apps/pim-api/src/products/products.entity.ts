import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

import { ProductType } from './product-type.enum';

@Entity({ name: 'pim_products' })
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'enum',
    enum: ProductType,
    enumName: 'product_type',
  })
  type!: ProductType;

  @Column({ type: 'text', unique: true, nullable: true })
  ean!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'jsonb' })
  data!: {
    content: Array<{
      props: { children: string; id: string };
      type: string;
    }>;
    root: Record<string, unknown>;
  };

  @ManyToOne(() => Product, (p) => p.children, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parent_product_id' })
  parentProduct?: Product | null;

  @OneToMany(() => Product, (p) => p.parentProduct)
  children?: Product[];

  @CreateDateColumn({
    name: 'created_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp', nullable: true })
  updatedAt!: Date | null;

  @Column({
    name: 'published_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  publishedAt!: Date;
}
