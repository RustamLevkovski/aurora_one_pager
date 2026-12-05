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

const VISITED_STORAGE_PREFIX = 'aurora_ebook_visited_v2_';
const THEME_STORAGE_KEY = 'aurora_ebook_theme_v1';
const ROLE_STORAGE_KEY = 'aurora_ebook_role_v1';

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

  @Input() initialBookId: EbookId | null = null;
  @Input() initialPageId: string | null = null;
  @Output() routeChanged = new EventEmitter<{ bookId: EbookId; pageId: string }>();

  readonly bookList: EbookCollection[] = [
    EBOOK_COLLECTIONS['js-fullstack'],
    EBOOK_COLLECTIONS['universal'],
  ];

  readonly activeBookId = signal<EbookId>(EBOOK_DEFAULT_BOOK_ID);
  readonly activePageId = signal<string>(EBOOK_COLLECTIONS[EBOOK_DEFAULT_BOOK_ID].defaultPageId);
  readonly expandedNodes = signal<Record<string, boolean>>({
    'module-0-help': true,
    'module-1-project': true,
    'module-1-generic-project': true,
  });
  readonly searchQuery = signal<string>('');
  readonly mobileSidebarOpen = signal<boolean>(false);
  readonly activeTocId = signal<string>('');
  readonly readerTheme = signal<'dark' | 'light'>('dark');
  readonly viewerRole = signal<EbookViewerRole>('education-team');
  readonly visitedByBook = signal<Record<EbookId, Set<string>>>({
    'js-fullstack': new Set(),
    universal: new Set(),
  });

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

  readonly renderedHtml = computed<SafeHtml>(() => {
    const page = this.currentPage();
    if (page.isCategoryIndex) return '';
    return this.sanitizer.bypassSecurityTrustHtml(renderEbookMarkdown(page.markdown));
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
    return page.childIds
      .map((id) => book.pages[id])
      .filter((p): p is EbookPage => Boolean(p) && this.isPageVisible(p));
  });

  readonly filteredSidebar = computed<EbookNavItem[]>(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const visibleTree = this.filterByAudience(this.activeBook().sidebar);
    if (!q) return visibleTree;
    return this.filterNavTree(visibleTree, q);
  });

  readonly visibleDocCount = computed<number>(() => {
    return Object.values(this.activeBook().pages).filter(
      (p) => !p.isCategoryIndex && this.isPageVisible(p)
    ).length;
  });

  readonly visitedDocCount = computed<number>(() => {
    const book = this.activeBook();
    const visited = this.visitedByBook()[book.id];
    let count = 0;
    for (const id of visited) {
      const p = book.pages[id];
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

  selectBook(bookId: EbookId): void {
    if (this.activeBookId() === bookId) return;
    const book = EBOOK_COLLECTIONS[bookId];
    if (!book) return;

    this.activeBookId.set(bookId);
    this.searchQuery.set('');

    // Keep same page ID if it exists in the target book, otherwise open book's default page
    const currentId = this.activePageId();
    const targetPageId = book.pages[currentId] ? currentId : book.defaultPageId;
    this.selectPage(targetPageId, true);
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

    // Track visited pages per book
    if (!target.isCategoryIndex) {
      const bookId = book.id;
      this.visitedByBook.update((prev) => {
        const currentSet = prev[bookId];
        if (currentSet.has(pageId)) return prev;
        const nextSet = new Set(currentSet);
        nextSet.add(pageId);
        this.saveVisited(bookId, nextSet);
        return { ...prev, [bookId]: nextSet };
      });
    }

    if (emitChange) {
      this.routeChanged.emit({ bookId: book.id, pageId });
    }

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
    const book = this.activeBook();
    const active = book.pages[this.activePageId()];
    if (active && !this.isPageVisible(active)) {
      this.selectPage(book.studentFallbackPageId, true);
    }
  }

  resetProgress(): void {
    const bookId = this.activeBookId();
    this.visitedByBook.update((prev) => ({
      ...prev,
      [bookId]: new Set<string>(),
    }));
    try {
      localStorage.removeItem(VISITED_STORAGE_PREFIX + bookId);
    } catch {
      // Ignore storage errors
    }
  }

  isPageVisible(page: EbookPage): boolean {
    return this.viewerRole() === 'education-team' || page.audience === 'all';
  }

  isVisited(pageId: string): boolean {
    return this.visitedByBook()[this.activeBookId()].has(pageId);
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
    const pages = this.activeBook().pages;
    const result: EbookNavItem[] = [];
    for (const item of items) {
      const page = pages[item.id];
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
      const nextVisited: Record<EbookId, Set<string>> = {
        'js-fullstack': new Set(),
        universal: new Set(),
      };
      for (const id of ['js-fullstack', 'universal'] as EbookId[]) {
        const raw = localStorage.getItem(VISITED_STORAGE_PREFIX + id);
        if (raw) {
          const parsed = JSON.parse(raw) as string[];
          if (Array.isArray(parsed)) nextVisited[id] = new Set(parsed);
        }
      }
      this.visitedByBook.set(nextVisited);
    } catch {
      // Ignore storage errors
    }
  }

  private saveVisited(bookId: EbookId, set: Set<string>): void {
    try {
      localStorage.setItem(VISITED_STORAGE_PREFIX + bookId, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors
    }
  }
}
