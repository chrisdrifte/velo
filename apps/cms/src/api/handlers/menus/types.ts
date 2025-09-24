export interface MenuItem {
  id: string;
  label: string;
  url: string;
  metadata?: Record<string, unknown>;
  children?: MenuItem[];
}

export type CreateMenuData = {
  name: string;
  slug?: string;
  language: string;
  data: MenuItem[];
};

export type UpdateMenuData = Partial<CreateMenuData>;

export type MenuSummaryData = {
  id: string;
  name: string;
  slug: string;
  language: string;
  updatedAt: string;
};

export type ViewMenuData = {
  id: string;
  name: string;
  slug: string;
  language: string;
  data: MenuItem[];
  updatedAt: string;
};