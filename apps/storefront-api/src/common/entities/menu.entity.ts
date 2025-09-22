import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

@Entity({ name: 'storefront_menus' })
@Index('uq_storefront_menus_slug_language', ['slug', 'language'], { unique: true })
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  slug!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'jsonb' })
  items!: MenuItem[];

  @Column({ type: 'text', name: 'content_hash' })
  contentHash!: string;

  @Column({ type: 'timestamptz', name: 'published_at' })
  publishedAt!: Date;

  @Column({ type: 'timestamptz', name: 'occurred_at' })
  occurredAt!: Date;
}