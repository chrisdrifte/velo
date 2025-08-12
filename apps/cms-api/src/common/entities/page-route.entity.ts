import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'cms_page_routes' })
@Index('idx_cms_page_routes_resolve', ['language', 'path'])
@Index('idx_cms_page_routes_sitemap', ['language'], {
  where: '"is_canonical" = true',
})
export class PageRoute {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'text' })
  path!: string;

  @Column({ type: 'uuid', name: 'page_id' })
  pageId!: string;

  @Column({ type: 'boolean', name: 'is_canonical', default: false })
  isCanonical!: boolean;
}
