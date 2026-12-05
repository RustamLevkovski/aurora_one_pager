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
import { EbookNavItem, EbookPage } from './aurora-ebook.models';
import {
  EBOOK_DEFAULT_PAGE_ID,
  EBOOK_PAGES,
  EBOOK_SIDEBAR,
  EBOOK_STATS,
} from './data/aurora-ebook.data';
import { renderEbookMarkdown } from './markdown-renderer';

const VISITED_STORAGE_KEY = 'aurora_ebook_visited_v1';
const THEME_STORAGE_KEY = 'aurora_ebook_theme_v1';
const ROLE_STORAGE_KEY = 'aurora_ebook_role_v1';
const STUDENT_FALLBACK_PAGE_ID = 'help-communication-channels';

export type EbookViewerRole = 'student' | 'education-team';

@Component({
  selector: 'app-aurora-ebook',
  standalone: true,
  templateUrl: './aurora-ebook.component.html',
  styleUrl: './aurora-ebook.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuroraEbookComponent implements OnInit, OnChanges {
  private readonly sanitizer = inject(DomSanitizer);

  @Input() initialPageId: string | null = null;
  @Output() pageChanged = new EventEmitter<string>();

  readonly stats = EBOOK_STATS;
  readonly sidebarTree = EBOOK_SIDEBAR;
  readonly pages = EBOOK_PAGES;

  readonly activePageId = signal<string>(EBOOK_DEFAULT_PAGE_ID);
  readonly expandedNodes = signal<Record<string, boolean>>({
    'module-0-help': true,
    'module-2-frontend': true,
    'fe-getting-started': true,
  });
  readonly searchQuery = signal<string>('');
  readonly mobileSidebarOpen = signal<boolean>(false);
  readonly activeTocId = signal<string>('');
  readonly readerTheme = signal<'dark' | 'light'>('dark');
  readonly viewerRole = signal<EbookViewerRole>('education-team');
  readonly visitedIds = signal<Set<string>>(new Set());

  readonly currentPage = computed<EbookPage>(() => {
    const page = this.pages[this.activePageId()] ?? this.pages[EBOOK_DEFAULT_PAGE_ID];
    if (!this.isPageVisible(page)) {
      return this.pages[STUDENT_FALLBACK_PAGE_ID] ?? page;
    }
    return page;
  });

  readonly renderedHtml = computed<SafeHtml>(() => {
    const page = this.currentPage();
    if (page.isCategoryIndex) return '';
    return this.sanitizer.bypassSecurityTrustHtml(renderEbookMarkdown(page.markdown));
  });

  readonly prevPage = computed<EbookPage | null>(() => {
    let id = this.currentPage().prevId;
    while (id) {
      const candidate = this.pages[id];
      if (candidate && this.isPageVisible(candidate)) return candidate;
      id = candidate?.prevId ?? null;
    }
    return null;
  });

  readonly nextPage = computed<EbookPage | null>(() => {
    let id = this.currentPage().nextId;
    while (id) {
      const candidate = this.pages[id];
      if (candidate && this.isPageVisible(candidate)) return candidate;
      id = candidate?.nextId ?? null;
    }
    return null;
  });

  readonly childPages = computed<EbookPage[]>(() => {
    const page = this.currentPage();
    return page.childIds
      .map((id) => this.pages[id])
      .filter((p): p is EbookPage => Boolean(p) && this.isPageVisible(p));
  });

  readonly filteredSidebar = computed<EbookNavItem[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const visibleTree = this.filterByAudience(this.sidebarTree);
    if (!q) return visibleTree;
    return this.filterNavTree(visibleTree, q);
  });

  readonly visibleDocCount = computed<number>(() => {
    return Object.values(this.pages).filter((p) => !p.isCategoryIndex && this.isPageVisible(p)).length;
  });

  readonly visitedDocCount = computed<number>(() => {
    const visited = this.visitedIds();
    let count = 0;
    for (const id of visited) {
      const p = this.pages[id];
      if (p && !p.isCategoryIndex && this.isPageVisible(p)) count++;
    }
    return count;
  });

  readonly progressPercent = computed<number>(() => {
    const total = this.visibleDocCount();
    if (total === 0) return 0;
    return Math.min(100, Math.round((this.visitedDocCount() / total) * 100));
  });

  ngOnInit(): void {
    this.restorePreferences();
    const startId =
      this.initialPageId && this.pages[this.initialPageId]
        ? this.initialPageId
        : EBOOK_DEFAULT_PAGE_ID;
    this.selectPage(startId, false);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialPageId'] && !changes['initialPageId'].firstChange) {
      const next = changes['initialPageId'].currentValue as string | null;
      if (next && this.pages[next] && next !== this.activePageId()) {
        this.selectPage(next, false);
      }
    }
  }

  selectPage(pageId: string, emitChange = true): void {
    let target = this.pages[pageId];
    if (!target) return;
    if (!this.isPageVisible(target)) {
      target = this.pages[STUDENT_FALLBACK_PAGE_ID] ?? target;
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

    // Track visited pages
    if (!target.isCategoryIndex) {
      this.visitedIds.update((prev) => {
        if (prev.has(pageId)) return prev;
        const next = new Set(prev);
        next.add(pageId);
        this.saveVisited(next);
        return next;
      });
    }

    if (emitChange) {
      this.pageChanged.emit(pageId);
    }

    // Scroll to top of window smoothly when switching pages
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    if (this.searchQuery().trim().length > 0) return true;
    return Boolean(this.expandedNodes()[categoryId]);
  }

  isActiveOrAncestor(nodeId: string): boolean {
    const page = this.currentPage();
    if (page.id === nodeId) return true;
    return page.breadcrumbs.some((b) => b.id === nodeId);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  clearSearch(): void {
    this.searchQuery.set('');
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
    const active = this.pages[this.activePageId()];
    if (active && !this.isPageVisible(active)) {
      this.selectPage(STUDENT_FALLBACK_PAGE_ID, true);
    }
  }

  resetProgress(): void {
    this.visitedIds.set(new Set());
    try {
      localStorage.removeItem(VISITED_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  isPageVisible(page: EbookPage): boolean {
    return this.viewerRole() === 'education-team' || page.audience === 'all';
  }

  isVisited(pageId: string): boolean {
    return this.visitedIds().has(pageId);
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

  private filterNavTree(items: EbookNavItem[], query: string): EbookNavItem[] {
    const result: EbookNavItem[] = [];
    for (const item of items) {
      const page = this.pages[item.id];
      const selfMatches =
        item.title.toLowerCase().includes(query) ||
        (page?.description?.toLowerCase().includes(query) ?? false);

      if (item.children && item.children.length > 0) {
        const matchingChildren = this.filterNavTree(item.children, query);
        if (selfMatches || matchingChildren.length > 0) {
          result.push({
            ...item,
            children: selfMatches && matchingChildren.length === 0 ? item.children : matchingChildren,
          });
        }
      } else if (selfMatches) {
        result.push(item);
      }
    }
    return result;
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
      const savedVisited = localStorage.getItem(VISITED_STORAGE_KEY);
      if (savedVisited) {
        const parsed = JSON.parse(savedVisited) as string[];
        if (Array.isArray(parsed)) {
          this.visitedIds.set(new Set(parsed));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveVisited(set: Set<string>): void {
    try {
      localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors
    }
  }
}
