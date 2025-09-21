import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { MenuItemV1 } from '@velo/cms-events';

@Entity({ name: 'storefront_menus' })
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text', unique: true })
  slug!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'jsonb' })
  items!: MenuItemV1[];

  @Column({ type: 'text', name: 'content_hash' })
  contentHash!: string;

  @Column({ type: 'timestamptz', name: 'published_at' })
  publishedAt!: Date;

  @Column({ type: 'timestamptz', name: 'occurred_at' })
  occurredAt!: Date;
}