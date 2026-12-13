import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, signal } from '@angular/core';
import { AuroraEbookComponent } from './aurora-ebook/aurora-ebook.component';
import { EbookId } from './aurora-ebook/aurora-ebook.models';

const POC_LIVE_URL = 'https://aurora-arena-poc.onrender.com/';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AuroraEbookComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit, OnDestroy {
  readonly pocLiveUrl = POC_LIVE_URL;
  readonly ebookBookId = signal<EbookId>('js-fullstack');
  readonly ebookPageId = signal<string | null>(null);

  private readonly onRouteChange = (): void => {
    this.syncViewFromLocation();
  };

  ngOnInit(): void {
    this.syncViewFromLocation();
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', this.onRouteChange);
      window.addEventListener('hashchange', this.onRouteChange);
    }
  }

  ngOnDestroy(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('popstate', this.onRouteChange);
      window.removeEventListener('hashchange', this.onRouteChange);
    }
  }

  openHome(event?: MouseEvent): void {
    if (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
    }
    this.ebookBookId.set('js-fullstack');
    this.ebookPageId.set('help-roles-and-responsibilities');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  onEbookRouteChanged(route: { bookId: EbookId; pageId: string }): void {
    this.ebookBookId.set(route.bookId);
    this.ebookPageId.set(route.pageId);
    const basePath = route.bookId === 'universal' ? '/e-book/universal' : '/';
    const targetUrl = `${basePath}#${route.pageId}`;
    if (typeof window !== 'undefined' && `${window.location.pathname}${window.location.hash}` !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }

  private syncViewFromLocation(): void {
    if (typeof window === 'undefined') return;
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
    const hash = window.location.hash || '';

    let bookId: EbookId = 'js-fullstack';
    let pathPageId: string | null = null;

    if (pathname === '/e-book' || pathname.startsWith('/e-book/')) {
      const rest = pathname.slice('/e-book'.length).replace(/^\//, '');
      const segments = rest ? rest.split('/') : [];
      const firstSeg = segments[0];
      if (firstSeg === 'universal' || firstSeg === 'js-fullstack') {
        bookId = firstSeg;
        pathPageId = segments[1] || null;
      } else if (firstSeg) {
        pathPageId = firstSeg;
      }
    }

    const hashRest = hash.replace(/^#\/?(e-?book\/)?(universal|js-fullstack)?\/?/, '') || null;
    this.ebookBookId.set(bookId);
    this.ebookPageId.set(pathPageId || hashRest);
  }
}
