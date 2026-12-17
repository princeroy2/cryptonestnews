export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  kind?: string;
  tags: string[];
  author: string;
  author_role: string;
  published_at: string;
  reading_minutes: number;
  image: string;
  image_alt: string;
  sources: string[];
  content: string;
  featured?: boolean;
  trending_rank?: number;
};

export type Category = {
  slug: string;
  name: string;
  ticker: string;
  intro: string;
  metaDescription: string;
};

export type Paged = {
  items: Article[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};
