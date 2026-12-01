import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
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

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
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
}
