import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  GENERAL_FEATURES,
  HERO_QUOTES,
  KC_DOMAINS,
  LEARNING_NODES,
  POC_LIVE_URL,
  POC_REPO_URL,
  REVIEW_WORKSHOPS,
  ROLE_PERSONAS,
  SDLC_PHASES,
  SPECIFIC_FEATURES,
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

  readonly activeQuoteIdx = signal(0);
  readonly trackMode = signal<TrackMode>('8w');
  readonly activeToolTab = signal<PlaybookTab>('workshops');
  readonly activeWeek1DayIdx = signal(0);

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
}
