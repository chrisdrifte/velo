import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'cms_redirects' })
@Index('idx_cms_redirects_resolve', ['language', 'path'])
export class Redirect {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  language!: string;

  @Column({ type: 'text' })
  path!: string;

  @Column({ type: 'text', name: 'url', nullable: true })
  url!: string | null;

  @Column({ type: 'smallint', name: 'http_code', default: 302 })
  httpCode!: 301 | 302;
}
