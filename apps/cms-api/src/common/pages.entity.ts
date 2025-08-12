import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'cms_pages' })
export class Page {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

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
}
