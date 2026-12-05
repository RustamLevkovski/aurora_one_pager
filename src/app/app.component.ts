import { ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { AuroraEbookComponent } from './aurora-ebook/aurora-ebook.component';
import {
  BACKLOG_EPICS,
  GENERAL_FEATURES,
  HERO_QUOTES,
  KC_DOMAINS,
  LEARNING_NODES,
  POC_LIVE_URL,
  POC_REPO_URL,
  REVIEW_WORKSHOPS,
  ROLE_PERSONAS,
  SCRUM_CEREMONIES,
  SDLC_PHASES,
  SPECIFIC_FEATURES,
  STORY_POINTS_MAP,
  UI_SCREEN_SHOWCASE,
  USER_STORIES,
  WEEK1_DAYS,
} from './data/aurora-data';

type PlaybookTab = 'workshops' | 'reviews' | 'agile' | 'kc';
type TrackMode = '8w' | '6w';
type ActiveView = 'one-pager' | 'ebook';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AuroraEbookComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit, OnDestroy {
  readonly pocLiveUrl = POC_LIVE_URL;
  readonly pocRepoUrl = POC_REPO_URL;

  readonly quotes = HERO_QUOTES;
  readonly learningNodes = LEARNING_NODES;
  readonly sdlcPhases = SDLC_PHASES;
  readonly rolePersonas = ROLE_PERSONAS;
  readonly week1Days = WEEK1_DAYS;
  readonly reviewWorkshops = REVIEW_WORKSHOPS;
  readonly kcDomains = KC_DOMAINS;
  readonly uiScreens = UI_SCREEN_SHOWCASE;
  readonly generalFeatures = GENERAL_FEATURES;
  readonly specificFeatures = SPECIFIC_FEATURES;
  readonly userStories = USER_STORIES;
  readonly scrumCeremonies = SCRUM_CEREMONIES;
  readonly storyPointsMap = STORY_POINTS_MAP;
  readonly backlogEpics = BACKLOG_EPICS;

  readonly activeView = signal<ActiveView>('one-pager');
  readonly ebookPageId = signal<string | null>(null);

  readonly activeQuoteIdx = signal(0);
  readonly trackMode = signal<TrackMode>('8w');
  readonly activeToolTab = signal<PlaybookTab>('workshops');
  readonly activeWeek1DayIdx = signal(0);

  // Expandable Backlog state (first Epic expanded by default)
  readonly expandedEpics = signal<Record<string, boolean>>({ 'EPIC-01': true });
  readonly expandedStories = signal<Record<string, boolean>>({ 'US-01': true });

  readonly currentQuote = computed(() => this.quotes[this.activeQuoteIdx()]);
  readonly currentWeek1Day = computed(() => this.week1Days[this.activeWeek1DayIdx()]);

  selectQuote(idx: number): void {
    this.activeQuoteIdx.set(idx);
  }

  selectTrack(mode: TrackMode): void {
    this.trackMode.set(mode);
  }

  selectToolTab(tab: PlaybookTab): void {
    this.activeToolTab.set(tab);
  }

  selectWeek1Day(idx: number): void {
    this.activeWeek1DayIdx.set(idx);
  }

  toggleEpic(epicId: string): void {
    this.expandedEpics.update((map) => ({ ...map, [epicId]: !map[epicId] }));
  }

  toggleStory(storyId: string): void {
    this.expandedStories.update((map) => ({ ...map, [storyId]: !map[storyId] }));
  }

  expandAllBacklog(): void {
    const epics: Record<string, boolean> = {};
    const stories: Record<string, boolean> = {};
    for (const e of this.backlogEpics) {
      epics[e.id] = true;
      for (const s of e.stories) stories[s.id] = true;
    }
    this.expandedEpics.set(epics);
    this.expandedStories.set(stories);
  }

  collapseAllBacklog(): void {
    this.expandedEpics.set({});
    this.expandedStories.set({});
  }

  epicPoints(epicId: string): number {
    const epic = this.backlogEpics.find((e) => e.id === epicId);
    return epic ? epic.stories.reduce((sum, s) => sum + s.points, 0) : 0;
  }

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

  openEbook(pageId?: string, event?: MouseEvent): void {
    if (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return; // Allow native open-in-new-tab / context-click on <a href="/e-book">
      }
      event.preventDefault();
    }
    this.activeView.set('ebook');
    if (pageId) {
      this.ebookPageId.set(pageId);
    }
    const targetUrl = pageId ? `/e-book#${pageId}` : '/e-book';
    if (typeof window !== 'undefined' && `${window.location.pathname}${window.location.hash}` !== targetUrl) {
      window.history.pushState(null, '', targetUrl);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  openOnePager(sectionId?: string, event?: MouseEvent): void {
    if (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      event.preventDefault();
    }
    this.activeView.set('one-pager');
    if (typeof window !== 'undefined') {
      const targetUrl = sectionId ? `/#${sectionId}` : '/';
      window.history.pushState(null, '', targetUrl);
      if (sectionId) {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }, 0);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }

  onEbookPageChanged(pageId: string): void {
    this.ebookPageId.set(pageId);
    const targetUrl = `/e-book#${pageId}`;
    if (typeof window !== 'undefined' && `${window.location.pathname}${window.location.hash}` !== targetUrl) {
      window.history.replaceState(null, '', targetUrl);
    }
  }

  private syncViewFromLocation(): void {
    if (typeof window === 'undefined') return;
    const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
    const hash = window.location.hash || '';

    if (pathname === '/e-book' || pathname.startsWith('/e-book/')) {
      this.activeView.set('ebook');
      const pathRest = pathname.slice('/e-book'.length).replace(/^\//, '');
      const hashRest = hash.replace(/^#\/?/, '');
      this.ebookPageId.set(pathRest || hashRest || null);
      return;
    }

    if (hash.startsWith('#/e-book') || hash.startsWith('#/ebook')) {
      this.activeView.set('ebook');
      const rest = hash.replace(/^#\/e-?book\/?/, '');
      this.ebookPageId.set(rest || null);
      const canonicalUrl = rest ? `/e-book#${rest}` : '/e-book';
      window.history.replaceState(null, '', canonicalUrl);
      return;
    }

    this.activeView.set('one-pager');
  }
}
