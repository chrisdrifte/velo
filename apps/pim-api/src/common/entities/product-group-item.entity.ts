import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

import { Product } from './products.entity';
import { ProductGroup } from './product-group.entity';

@Entity({ name: 'pim_product_group_items' })
export class ProductGroupItem {
  @PrimaryColumn('uuid', { name: 'group_id' })
  groupId!: string;

  @PrimaryColumn('uuid', { name: 'product_id' })
  productId!: string;

  @ManyToOne(() => ProductGroup, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'group_id' })
  group!: ProductGroup;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product!: Product;

  @Column({
    name: 'group_type',
    type: 'enum',
    enum: ['variant', 'bundle'],
    nullable: true, // set by trigger
  })
  groupType?: 'variant' | 'bundle';
}
