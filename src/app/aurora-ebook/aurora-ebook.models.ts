export type EbookAudience = 'all' | 'education-team';
export type EbookId = 'js-fullstack' | 'universal';

export interface EbookBreadcrumb {
  id: string;
  title: string;
}

export interface EbookTocItem {
  id: string;
  text: string;
  level: number;
}

export interface EbookNavItem {
  id: string;
  title: string;
  type: 'category' | 'doc';
  audience: EbookAudience;
  isHomeTask?: boolean;
  children?: EbookNavItem[];
}

export interface EbookPage {
  id: string;
  title: string;
  description: string;
  breadcrumbs: EbookBreadcrumb[];
  badge: string;
  audience: EbookAudience;
  sourceFile?: string;
  freshness?: string[];
  isCategoryIndex: boolean;
  isHomeTask: boolean;
  childIds: string[];
  markdown: string;
  toc: EbookTocItem[];
  prevId: string | null;
  nextId: string | null;
}

export interface EbookStats {
  moduleCount: number;
  totalPages: number;
  docPages: number;
  homeTaskPages: number;
}

export interface EbookCollection {
  id: EbookId;
  shortLabel: string;
  title: string;
  subtitle: string;
  badge: string;
  defaultPageId: string;
  studentFallbackPageId: string;
  stats: EbookStats;
  sidebar: EbookNavItem[];
  pages: Record<string, EbookPage>;
}
