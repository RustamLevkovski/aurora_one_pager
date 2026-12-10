import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { EbookCollection, EbookId, EbookNavItem, EbookPage } from './aurora-ebook.models';
import { EBOOK_COLLECTIONS, EBOOK_DEFAULT_BOOK_ID } from './data/aurora-ebook.data';
import { renderEbookMarkdown } from './markdown-renderer';

const THEME_STORAGE_KEY = 'aurora_ebook_theme_v1';
const ROLE_STORAGE_KEY = 'aurora_ebook_role_v1';
const ADAPTABLE_STACK_STORAGE_KEY = 'aurora_adaptable_stack_v1';

export type EbookViewerRole = 'student' | 'education-team';

export interface AdaptableStackConfig {
  frontend: string;
  backend: string;
  database: string;
  cloud: string;
  ci: string;
  ai: string;
}

export const ADAPTABLE_STACK_OPTIONS: Record<keyof AdaptableStackConfig, { label: string; options: string[] }> = {
  frontend: {
    label: 'JS FE Framework',
    options: ['React 19 + Vite', 'Angular 19+', 'Vue 3 + Pinia', 'Next.js 15 (App Router)', 'SvelteKit'],
  },
  backend: {
    label: 'JS BE Framework',
    options: ['Express.js (TypeScript)', 'NestJS', 'Fastify (TypeScript)', 'Next.js Route Handlers', 'Hono / Koa'],
  },
  database: {
    label: 'Database',
    options: ['PostgreSQL', 'MySQL', 'MongoDB', 'PostgreSQL + Redis'],
  },
  cloud: {
    label: 'Cloud Provider',
    options: ['Google Cloud (GCP)', 'Amazon Web Services (AWS)', 'Microsoft Azure', 'Vercel + Managed DB'],
  },
  ci: {
    label: 'CI Platform',
    options: ['GitLab CI', 'GitHub Actions', 'Azure Pipelines'],
  },
  ai: {
    label: 'AI Platform',
    options: ['EPAM CodeMie', 'GitHub Copilot', 'Approved Enterprise AI'],
  },
};

const DEFAULT_ADAPTABLE_STACK: AdaptableStackConfig = {
  frontend: 'React 19 + Vite',
  backend: 'Express.js (TypeScript)',
  database: 'PostgreSQL',
  cloud: 'Google Cloud (GCP)',
  ci: 'GitLab CI',
  ai: 'EPAM CodeMie',
};

@Component({
  selector: 'app-aurora-ebook',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './aurora-ebook.component.html',
  styleUrl: './aurora-ebook.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuroraEbookComponent implements OnInit, OnChanges {
  private readonly sanitizer = inject(DomSanitizer);

  @Input() initialBookId: EbookId | null = null;
  @Input() initialPageId: string | null = null;
  @Output() routeChanged = new EventEmitter<{ bookId: EbookId; pageId: string }>();

  readonly activeBookId = signal<EbookId>(EBOOK_DEFAULT_BOOK_ID);
  readonly activePageId = signal<string>(EBOOK_COLLECTIONS[EBOOK_DEFAULT_BOOK_ID].defaultPageId);
  readonly expandedNodes = signal<Record<string, boolean>>({
    'module-0-help': true,
    'phase-1-intensive-workshops': true,
    'module-1-project': true,
  });
  readonly mobileSidebarOpen = signal<boolean>(false);
  readonly activeTocId = signal<string>('');
  readonly readerTheme = signal<'dark' | 'light'>('dark');
  readonly viewerRole = signal<EbookViewerRole>('education-team');
  readonly adaptableStack = signal<AdaptableStackConfig>({ ...DEFAULT_ADAPTABLE_STACK });
  readonly adaptableStackFields: Array<{ key: keyof AdaptableStackConfig; label: string; options: string[] }> = (
    Object.keys(ADAPTABLE_STACK_OPTIONS) as Array<keyof AdaptableStackConfig>
  ).map((key) => ({
    key,
    label: ADAPTABLE_STACK_OPTIONS[key].label,
    options: ADAPTABLE_STACK_OPTIONS[key].options,
  }));

  readonly activeBook = computed<EbookCollection>(() => {
    return EBOOK_COLLECTIONS[this.activeBookId()] ?? EBOOK_COLLECTIONS[EBOOK_DEFAULT_BOOK_ID];
  });

  readonly currentPage = computed<EbookPage>(() => {
    const book = this.activeBook();
    const page = book.pages[this.activePageId()] ?? book.pages[book.defaultPageId];
    if (!this.isPageVisible(page)) {
      return book.pages[book.studentFallbackPageId] ?? page;
    }
    return page;
  });

  readonly isAdaptableFrameworkPage = computed<boolean>(() => {
    const id = this.currentPage().id;
    return (
      id === 'module-1-adaptable-project' ||
      id === 'adaptable-overview-and-stack' ||
      id.startsWith('adapt-')
    );
  });

  readonly displayTitle = computed<string>(() => {
    const page = this.currentPage();
    return this.isAdaptableFrameworkPage() ? this.interpolateAdaptableText(page.title, false) : page.title;
  });

  readonly displayDescription = computed<string>(() => {
    const page = this.currentPage();
    return this.isAdaptableFrameworkPage()
      ? this.interpolateAdaptableText(page.description, false)
      : page.description;
  });

  readonly renderedHtml = computed<SafeHtml>(() => {
    const page = this.currentPage();
    if (page.isCategoryIndex) return '';
    const sourceMd = this.isAdaptableFrameworkPage()
      ? this.interpolateAdaptableText(page.markdown, true)
      : page.markdown;
    return this.sanitizer.bypassSecurityTrustHtml(renderEbookMarkdown(sourceMd));
  });

  readonly prevPage = computed<EbookPage | null>(() => {
    const book = this.activeBook();
    let id = this.currentPage().prevId;
    while (id) {
      const candidate = book.pages[id];
      if (candidate && this.isPageVisible(candidate)) return candidate;
      id = candidate?.prevId ?? null;
    }
    return null;
  });

  readonly nextPage = computed<EbookPage | null>(() => {
    const book = this.activeBook();
    let id = this.currentPage().nextId;
    while (id) {
      const candidate = book.pages[id];
      if (candidate && this.isPageVisible(candidate)) return candidate;
      id = candidate?.nextId ?? null;
    }
    return null;
  });

  readonly childPages = computed<EbookPage[]>(() => {
    const book = this.activeBook();
    const page = this.currentPage();
    const isAdaptable = this.isAdaptableFrameworkPage();
    return page.childIds
      .map((id) => book.pages[id])
      .filter((p): p is EbookPage => Boolean(p) && this.isPageVisible(p))
      .map((p) =>
        isAdaptable
          ? {
              ...p,
              title: this.interpolateAdaptableText(p.title, false),
              description: this.interpolateAdaptableText(p.description, false),
            }
          : p
      );
  });

  readonly visibleSidebar = computed<EbookNavItem[]>(() => {
    return this.filterByAudience(this.activeBook().sidebar);
  });

  ngOnInit(): void {
    this.restorePreferences();
    const startBookId: EbookId =
      this.initialBookId && EBOOK_COLLECTIONS[this.initialBookId]
        ? this.initialBookId
        : EBOOK_DEFAULT_BOOK_ID;
    this.activeBookId.set(startBookId);
    const book = EBOOK_COLLECTIONS[startBookId];
    const startPageId =
      this.initialPageId && book.pages[this.initialPageId]
        ? this.initialPageId
        : book.defaultPageId;
    this.selectPage(startPageId, false);
  }

  ngOnChanges(changes: SimpleChanges): void {
    const bookChanged = changes['initialBookId'] && !changes['initialBookId'].firstChange;
    const pageChanged = changes['initialPageId'] && !changes['initialPageId'].firstChange;

    if (bookChanged) {
      const nextBook = changes['initialBookId'].currentValue as EbookId | null;
      if (nextBook && EBOOK_COLLECTIONS[nextBook] && nextBook !== this.activeBookId()) {
        this.activeBookId.set(nextBook);
        const book = EBOOK_COLLECTIONS[nextBook];
        const nextPage =
          this.initialPageId && book.pages[this.initialPageId]
            ? this.initialPageId
            : book.defaultPageId;
        this.selectPage(nextPage, false);
        return;
      }
    }

    if (pageChanged) {
      const nextPage = changes['initialPageId'].currentValue as string | null;
      const book = this.activeBook();
      if (nextPage && book.pages[nextPage] && nextPage !== this.activePageId()) {
        this.selectPage(nextPage, false);
      }
    }
  }

  selectPage(pageId: string, emitChange = true): void {
    const book = this.activeBook();
    let target = book.pages[pageId];
    if (!target) return;
    if (!this.isPageVisible(target)) {
      target = book.pages[book.studentFallbackPageId] ?? target;
      pageId = target.id;
    }

    this.activePageId.set(pageId);
    this.activeTocId.set(target.toc[0]?.id ?? '');
    this.mobileSidebarOpen.set(false);

    // Auto-expand all ancestor categories along breadcrumb path
    this.expandedNodes.update((current) => {
      const next = { ...current };
      for (const crumb of target.breadcrumbs) {
        next[crumb.id] = true;
      }
      return next;
    });

    if (emitChange) {
      this.routeChanged.emit({ bookId: book.id, pageId });
    }

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onProseClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const anchor = target?.closest('a') as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (href && href.startsWith('#')) {
      const pageId = href.slice(1);
      if (this.activeBook().pages[pageId]) {
        event.preventDefault();
        this.selectPage(pageId, true);
      }
    }
  }

  toggleCategory(categoryId: string, event: Event): void {
    event.stopPropagation();
    this.expandedNodes.update((map) => ({
      ...map,
      [categoryId]: !map[categoryId],
    }));
  }

  isExpanded(categoryId: string): boolean {
    return Boolean(this.expandedNodes()[categoryId]);
  }

  isActiveOrAncestor(nodeId: string): boolean {
    const page = this.currentPage();
    if (page.id === nodeId) return true;
    return page.breadcrumbs.some((b) => b.id === nodeId);
  }

  toggleReaderTheme(): void {
    const next = this.readerTheme() === 'dark' ? 'light' : 'dark';
    this.readerTheme.set(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update((v) => !v);
  }

  scrollToHeading(headingId: string, event: Event): void {
    event.preventDefault();
    this.activeTocId.set(headingId);
    const el = document.getElementById(headingId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  setViewerRole(role: EbookViewerRole): void {
    if (this.viewerRole() === role) return;
    this.viewerRole.set(role);
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, role);
    } catch {
      // Ignore storage errors
    }
    const book = this.activeBook();
    const active = book.pages[this.activePageId()];
    if (active && !this.isPageVisible(active)) {
      this.selectPage(book.studentFallbackPageId, true);
    }
  }

  isPageVisible(page: EbookPage): boolean {
    return this.viewerRole() === 'education-team' || page.audience === 'all';
  }

  private filterByAudience(items: EbookNavItem[]): EbookNavItem[] {
    if (this.viewerRole() === 'education-team') return items;
    const result: EbookNavItem[] = [];
    for (const item of items) {
      if (item.audience === 'education-team') continue;
      if (item.children && item.children.length > 0) {
        const visibleChildren = this.filterByAudience(item.children);
        if (visibleChildren.length > 0) {
          result.push({ ...item, children: visibleChildren });
        }
      } else {
        result.push(item);
      }
    }
    return result;
  }

  updateAdaptableStack(key: keyof AdaptableStackConfig, event: Event): void {
    const select = event.target as HTMLSelectElement | null;
    if (!select) return;
    const next: AdaptableStackConfig = { ...this.adaptableStack(), [key]: select.value };
    this.adaptableStack.set(next);
    try {
      localStorage.setItem(ADAPTABLE_STACK_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  private interpolateAdaptableText(text: string, emphasize: boolean): string {
    if (!text) return text;
    const s = this.adaptableStack();
    const wrap = (val: string) => (emphasize ? `\`${val}\`` : val);
    return text
      .replace(/`?\{\{\s*JS_FRONTEND\s*\}\}`?/g, wrap(s.frontend))
      .replace(/`?\{\{\s*JS_BACKEND\s*\}\}`?/g, wrap(s.backend))
      .replace(/`?\{\{\s*DATABASE\s*\}\}`?/g, wrap(s.database))
      .replace(/`?\{\{\s*CLOUD_PROVIDER\s*\}\}`?/g, wrap(s.cloud))
      .replace(/`?\{\{\s*CI_PLATFORM\s*\}\}`?/g, wrap(s.ci))
      .replace(/`?\{\{\s*AI_PLATFORM\s*\}\}`?/g, wrap(s.ai))
      .replace(/`?\{\{\s*PROJECT_NAME\s*\}\}`?/g, emphasize ? '**your Aurora project**' : 'your Aurora project');
  }

  private restorePreferences(): void {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        this.readerTheme.set(savedTheme);
      }
      const savedRole = localStorage.getItem(ROLE_STORAGE_KEY);
      if (savedRole === 'student' || savedRole === 'education-team') {
        this.viewerRole.set(savedRole);
      }
      const savedStack = localStorage.getItem(ADAPTABLE_STACK_STORAGE_KEY);
      if (savedStack) {
        const parsed = JSON.parse(savedStack) as Partial<AdaptableStackConfig>;
        this.adaptableStack.set({ ...DEFAULT_ADAPTABLE_STACK, ...parsed });
      }
    } catch {
      // Ignore storage errors
    }
  }
}
