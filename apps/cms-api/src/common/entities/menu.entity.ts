import { Column, Entity, PrimaryGeneratedColumn, Index } from 'typeorm';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

@Entity({ name: 'cms_menus' })
@Index('uq_cms_menus_slug_language', ['slug', 'language'], { unique: true })
export class Menu {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  slug!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'jsonb' })
  data!: MenuItem[];

  @Column({ type: 'timestamptz', name: 'created_at', default: () => 'NOW()' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', name: 'updated_at', default: () => 'NOW()' })
  updatedAt!: Date;
}