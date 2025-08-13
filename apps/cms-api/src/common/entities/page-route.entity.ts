import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'cms_page_routes' })
@Index('idx_cms_page_routes_resolve', ['language', 'path'])
export class PageRoute {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'text' })
  path!: string;

  @Column({ type: 'uuid', name: 'page_id' })
  pageId!: string;
}
