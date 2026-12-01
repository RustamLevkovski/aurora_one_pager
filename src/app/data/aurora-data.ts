export interface HeroQuote {
  text: string;
  badge: string;
  author: string;
  role: string;
}

export interface LearningNode {
  num: string;
  title: string;
  description: string;
}

export interface SdlcPhase {
  n: string;
  name: string;
  s8: string;
  s6: string;
  gate: string;
  sign: string;
}

export interface RolePersona {
  code: string;
  title: string;
  meta: string;
  description: string;
}

export interface DayTrackPart {
  label: string;
  topics: string[];
}

export interface Week1Day {
  day: string;
  shortLabel: string;
  duration: string;
  title: string;
  inScope: string;
  outScope: string;
  splitParts?: DayTrackPart[];
  moments: string[];
  takeaways: string[];
}

export interface ReviewWorkshop {
  phase: string;
  focus: string;
  title: string;
  owners: string;
  what: string;
  evidence: string;
}

export interface KcDomainRow {
  domain: string;
  topics: string;
  practicalQuestion: string;
}

export interface FeatureRow {
  area: string;
  scope: string;
  phaseStack: string;
}

export interface UserStory {
  id: string;
  title: string;
  summary: string;
}

export interface UiScreenShowcase {
  title: string;
  route: string;
  caption: string;
  imagePath: string;
}

export interface ScrumCeremony {
  name: string;
  when: string;
  duration: string;
  who: string;
  goal: string;
}

export interface StoryPointRow {
  points: string;
  effort: string;
  complexity: string;
  example: string;
  rule: string;
}

export interface BacklogStory {
  id: string;
  title: string;
  points: number;
  tasks: string[];
}

export interface BacklogEpic {
  id: string;
  title: string;
  stage: string;
  summary: string;
  stories: BacklogStory[];
}

export const POC_LIVE_URL = 'https://aurora-arena-poc.onrender.com/';
export const POC_REPO_URL = 'https://github.com/RustamLevkovski/aurora_arena_poc';

export const HERO_QUOTES: HeroQuote[] = [
  {
    text: '"We do not just teach students how to write code. We train practical full-stack engineers who know how to use modern AI tools, pass technical interviews, and join real client projects from day one."',
    badge: 'AU',
    author: 'Aurora Program Vision',
    role: 'EPAM Systems · Modern Developer Education',
  },
  {
    text: '"Never give one whole topic to a single student. If one person builds all of login and another builds all of deployment, the rest of the team will struggle when asked about those topics in interviews."',
    badge: 'ST',
    author: 'Shared Tasks Rule',
    role: 'Balanced Team Workload Pattern',
  },
  {
    text: '"Returning to JavaScript, Angular, NestJS, databases, cloud, AI, speed, and security every week helps students remember what they learn and speak with confidence during real interviews."',
    badge: 'WC',
    author: 'Weekly Check Rule',
    role: '10-Topic Weekly Mentor Review',
  },
];

export const LEARNING_NODES: LearningNode[] = [
  {
    num: '01',
    title: 'Real Cloud Project',
    description:
      'Students build one complete web application from start to finish and deploy it to the cloud, instead of doing small disconnected exercises.',
  },
  {
    num: '02',
    title: 'Practical Workshops',
    description:
      'Five focused workshops in Week 1 give students the big picture, followed by hands-on review sessions at the end of every project stage.',
  },
  {
    num: '03',
    title: 'Agile Teamwork',
    description:
      'One-week sprints with daily team check-ins, task estimation, live cloud demos, team feedback meetings, and clear rules for finished work.',
  },
  {
    num: '04',
    title: 'Weekly Knowledge Checks',
    description:
      'A 45–60 minute one-on-one session with a mentor each week that reviews all 10 core topics so weak spots are fixed early.',
  },
  {
    num: '05',
    title: 'Smart AI Workflows',
    description:
      'Students use CodeMie daily to search code, review pull requests, write tests, and check security—while always understanding and verifying every line.',
  },
  {
    num: '06',
    title: 'Active Expert Team',
    description:
      'Working Coordinators, Team Leads, Product Owners, and Mentors guide the group just like a real client delivery team.',
  },
];

export const SDLC_PHASES: SdlcPhase[] = [
  { n: '01', name: 'Setup & Structure', s8: 'Weeks 1–2', s6: 'Week 1', gate: 'Architecture Design Review', sign: 'Team Lead + Mentor' },
  { n: '02', name: 'Core Features & Cloud', s8: 'Weeks 2–4', s6: 'Weeks 2–3', gate: 'Cloud & Deployment Review', sign: 'Team Lead + Cloud Mentor' },
  { n: '03', name: 'Main Product & AI', s8: 'Weeks 4–6', s6: 'Weeks 3–4', gate: 'AI Features Review', sign: 'Team Lead + AI Mentor' },
  { n: '04', name: 'Security & Speed', s8: 'Week 7', s6: 'Week 5', gate: 'Security & Speed Check', sign: 'Team Lead + Security Mentor' },
  { n: '05', name: 'Final Testing & Launch', s8: 'Week 8', s6: 'Week 6', gate: 'Final Acceptance & Launch', sign: 'Product Owner + Coordinator' },
];

export const ROLE_PERSONAS: RolePersona[] = [
  {
    code: 'CO',
    title: 'Program Coordinators',
    meta: '2 per Group · Program Owners',
    description:
      'Prepare tools before kickoff (GitLab, cloud accounts, CodeMie), invite and select candidates (technical check and B1+ English), track weekly progress, and organize the final Demo Day.',
  },
  {
    code: 'TL',
    title: 'Team Leads',
    meta: 'Daily Support · Code Quality',
    description:
      'Guide technical design, Git and deployment rules, balanced task sharing, 15-minute daily stand-ups, sprint planning, team retrospectives, code reviews, and stages 1–4 sign-offs.',
  },
  {
    code: 'PO',
    title: 'Product Owners',
    meta: 'Weekly Support · Client Voice',
    description:
      'Act as a real client from Day 1—explaining the product goals, writing clear user stories and acceptance rules, reviewing Friday demos, and approving the final release.',
  },
  {
    code: 'MN',
    title: 'Mentors & Topic Experts',
    meta: '1 Mentor per 1–2 Students · 1–2 hrs/week',
    description:
      'Run Week 1 and stage workshops, help students when they get stuck for more than 2 hours, lead weekly one-on-one checks (45–60 minutes), and co-sign technical reviews.',
  },
];

export const WEEK1_DAYS: Week1Day[] = [
  {
    day: 'Day 1',
    shortLabel: 'Teamwork & JavaScript',
    duration: '90 min (2 × 45m)',
    title: 'Team Workflow · JavaScript, TypeScript & Browser Basics',
    inScope:
      'Split into two clear parts: (1) How real software teams plan, build, and review work; (2) Core JavaScript and TypeScript ideas (data structures, closures, variable scope, the event loop, promises, generics) plus browser storage and network calls.',
    outScope: 'Long Agile textbook theory, memorizing every JavaScript method, or very advanced TypeScript puzzles.',
    splitParts: [
      {
        label: 'Part A · Team Delivery Workflow (45 min)',
        topics: [
          'The 5 Aurora project stages and why sharing setup tasks early stops merge conflicts',
          'How real teams ship code: Task List → Branch → Code Review → Automated Deploy → Testing → Live',
          'Team roles (Team Lead, Product Owner, Mentor, Developer), clear "Done" rules, and clean pull requests',
        ],
      },
      {
        label: 'Part B · JavaScript, TypeScript & Browser Tools (45 min)',
        topics: [
          'JavaScript core: Map and Set, closures, variable hoisting, the event loop, and promises',
          'TypeScript: generics, helper types (Partial, Pick, Omit, Record), and why runtime checks still matter',
          'Browser basics: cookies and local storage, streaming responses with fetch, cross-origin rules, and page events',
        ],
      },
    ],
    moments: [
      'How JavaScript runs code in order: call stack first, then promises, then timers and network callbacks',
      'Common scope mistakes with var, let, and const, plus how closures keep access to outer variables',
      'Using TypeScript types for clean contracts while still checking incoming server data at runtime',
      'Keeping login tokens safe in the browser using memory and protected cookies',
    ],
    takeaways: [
      'Explain closures, scope, the event loop, and promises in simple words',
      'Use TypeScript helper types and browser network tools cleanly in daily tasks',
      'Follow team Git, code review, and CodeMie rules starting on Day 1',
    ],
  },
  {
    day: 'Day 2',
    shortLabel: 'Angular',
    duration: '75–90 min',
    title: 'Frontend Structure — Angular',
    inScope:
      'Standalone components, container vs. display components, dependency injection, change detection, reactive streams, Angular Signals, state management, and component lifecycle hooks.',
    outScope: 'Old Angular module syntax, browser basics (covered on Day 1), complex animations, or reading the full Material library docs.',
    moments: [
      'Dependency injection: how Angular shares services across the whole app or inside a single component',
      'Change detection: how OnPush improves speed compared to default checking, and when to trigger updates manually',
      'Reactive streams (RxJS): observables, subjects, and choosing the right operator for search and live updates',
      'Angular Signals and state stores: using signal(), computed(), effect(), and shared app state cleanly',
      'Lifecycle hooks: the exact order components start, update, and clean up subscriptions when destroyed',
    ],
    takeaways: [
      'Split pages into clean logic components and simple display components',
      'Explain how Angular updates the screen and how to avoid slow re-renders',
      'Know when to use Signals and when to use reactive streams',
    ],
  },
  {
    day: 'Day 3',
    shortLabel: 'NestJS',
    duration: '75–90 min',
    title: 'Backend Structure — NestJS',
    inScope:
      'Clean layered servers (controllers, services, database access), request flow order, email and Google login, role and ownership checks, input validation, structured logs, and live response streaming.',
    outScope: 'Large distributed message queues or building raw Node servers without a framework.',
    moments: [
      'Exact NestJS request order: middleware, guards, interceptors, validation pipes, route handler, and error filters',
      'Safe login flow: short-lived access tokens in memory, rotating refresh tokens in protected cookies, and instant logout via Redis',
      'Role checks alone are not enough—services must also verify that a user only reads their own or their group’s data',
      'Rejecting unknown input fields automatically, hiding internal errors in production, and tracking requests with a shared ID',
    ],
    takeaways: [
      'Draw the NestJS request flow from memory',
      'Explain token rotation, role checks, and ownership protection clearly',
      'Understand why strict input checks and clean logs are required for live apps',
    ],
  },
  {
    day: 'Day 4',
    shortLabel: 'Databases & Cloud',
    duration: '75–90 min',
    title: 'Databases & Free-Tier Cloud — PostgreSQL, Redis & Amazon Web Services',
    inScope:
      'Table design, versioned database migrations, safe multi-step transactions, table indexes, Redis caching and live messaging, Docker containers, free-tier Amazon Web Services, and automated deployments.',
    outScope: 'Deep database administration, Kubernetes clusters, or paid enterprise cloud services.',
    moments: [
      'Why teams use versioned migrations instead of auto-sync, how to keep quiz grading safe in one transaction, and how to read query plans',
      'Using Redis for fast caching, request rate limits, logout lists, and live event broadcasting',
      'Free-tier cloud path: browser files on S3 and CloudFront, Docker backend and Redis on a small EC2 server, and PostgreSQL on RDS',
      'Scheduled weekly emails with serverless functions, central cloud logs, and automated GitLab deployments',
    ],
    takeaways: [
      'Trace a user request from the browser through cloud hosting to the database and back',
      'Explain how caching stays up to date and how transactions protect data',
      'Describe what each basic cloud service does in the project',
    ],
  },
  {
    day: 'Day 5',
    shortLabel: 'AI, Security & Speed',
    duration: '75–90 min',
    title: 'Working with AI · Security & Speed Checks',
    inScope:
      'Smart daily use of CodeMie for code search and reviews, safe AI features inside the live app (speech-to-text and answer grading), common web and AI security risks, and measuring page and server speed.',
    outScope: 'Training custom machine learning models from scratch or advanced hacking tools.',
    moments: [
      'Difference between developer AI tools (CodeMie) and live product AI (voice grading)—copying code blindly fails weekly checks',
      'Protecting AI features from tricky user prompts using clear tags, character limits, rate limits, and safe fallback grading',
      'Core web security basics: checking data ownership, blocking script injection, strict headers, cross-site request checks, and login rate limits',
      'Measure before changing code: slow server responses, cache hit rate, slow database queries, Lighthouse scores, and load testing',
    ],
    takeaways: [
      'Use CodeMie every day to work faster while checking and owning every line of code',
      'Name the most common web and AI security risks and how the app blocks them',
      'Prove speed improvements with clear before-and-after numbers',
    ],
  },
];

export const REVIEW_WORKSHOPS: ReviewWorkshop[] = [
  {
    phase: 'Stage 01',
    focus: 'Setup & Structure',
    title: 'Architecture Design Review',
    owners: 'Team Lead + Architecture Mentor',
    what: 'Students present the system layout, frontend and backend folders, PostgreSQL tables and migrations, and basic repository and CodeMie setup.',
    evidence: 'Clean project structure, database plan, and working local setup approved before main feature work starts.',
  },
  {
    phase: 'Stage 02',
    focus: 'Core Build & Cloud',
    title: 'Cloud & Deployment Review',
    owners: 'Team Lead + Cloud Mentor',
    what: 'Live walkthrough of Docker builds, free-tier cloud setup, safe environment settings, and automated deployment pipelines.',
    evidence: 'Automated pipeline deploys cleanly to the cloud and core product features work online.',
  },
  {
    phase: 'Stage 03',
    focus: 'Product Features & AI',
    title: 'AI Features Review',
    owners: 'Team Lead + AI Mentor',
    what: 'Review of live AI features (speech-to-text, answer scoring, live streaming feedback, and safety checks) plus team CodeMie review assistants.',
    evidence: 'Main and advanced features work end to end, with live AI features and CodeMie workflows in place.',
  },
  {
    phase: 'Stage 04',
    focus: 'Security & Speed',
    title: 'Security & Speed Check',
    owners: 'Team Lead + Security Mentor',
    what: 'Hands-on check of web security protections, live attack tests, database query tuning, cache hit rates, page speed scores, and load tests.',
    evidence:
      'Security checklist passed (headers, rate limits, input checks) and database, cache, and page speed results recorded.',
  },
  {
    phase: 'Stage 05',
    focus: 'Testing & Launch',
    title: 'Final Acceptance & Launch Review',
    owners: 'Product Owner + Coordinator',
    what: 'Final check before launch covering automated tests, fixing Product Owner feedback, cloud error alerts, and a full Demo Day practice run.',
    evidence:
      'Key tests pass, client feedback items are closed, live alerts work, and Demo Day rehearsal is complete.',
  },
];

export const KC_DOMAINS: KcDomainRow[] = [
  { domain: '1. JavaScript & Browser', topics: 'Closures, scope, event loop, promises, Map/Set, browser storage', practicalQuestion: 'Where did you store login tokens in the browser, and why?' },
  { domain: '2. Node.js', topics: 'Single-threaded async work, streams, graceful shutdown', practicalQuestion: 'Why should a server finish active requests before shutting down during a deploy?' },
  { domain: '3. Angular', topics: 'Dependency injection, change detection, RxJS, Signals, lifecycle', practicalQuestion: 'How do OnPush change detection and Signals work together in your components?' },
  { domain: '4. NestJS', topics: 'Request order, input validation, roles vs. data ownership', practicalQuestion: 'How did you stop a mentor from viewing a different student group?' },
  { domain: '5. Database & Cache', topics: 'Migrations, safe transactions, query plans, Redis caching', practicalQuestion: 'Why do we use Redis messaging to stream live inspector events?' },
  { domain: '6. Cloud & Deploys', topics: 'Static hosting, Docker server, managed database, logs, pipelines', practicalQuestion: 'Trace a request from the browser to the cloud server and database.' },
  { domain: '7. AI Features', topics: 'Context search, clear prompts, speech-to-text, prompt safety', practicalQuestion: 'How did you separate the candidate answer from the grading instructions?' },
  { domain: '8. Agile Teamwork', topics: 'Team roles, task sizing, priorities, clear "Done" rules', practicalQuestion: 'A critical bug breaks staging while you work on a small task—what do you do?' },
  { domain: '9. Speed & Tuning', topics: 'Page load speed, Angular updates, server response time, load tests', practicalQuestion: 'Show one database or cache change that made the app measurably faster.' },
  { domain: '10. Web Security', topics: 'Data ownership, password hashing, injection defense, rate limits', practicalQuestion: 'What happens in Redis and the live inspector during repeated failed logins?' },
];

export const UI_SCREEN_SHOWCASE: UiScreenShowcase[] = [
  {
    title: 'The Pressure Room (AI Mock Interview)',
    route: '/pressure-room',
    caption: 'Voice speech-to-text or typed answers with live AI scoring out of 10, clear feedback, missed concepts, and a Round 2 follow-up question.',
    imagePath: 'ui-pressure-room.png',
  },
  {
    title: 'Candidate Dashboard & Readiness Chart',
    route: '/dashboard',
    caption: 'Overall Readiness score, 5-topic skill chart, weakest areas list, and quick links to every practice mode.',
    imagePath: 'ui-dashboard.png',
  },
  {
    title: 'Question Bank & Flashcards',
    route: '/questions',
    caption: 'Fast search, format filters (Open-Ended, Single Choice, Multiple Choice), interactive answer checks, and mastery status.',
    imagePath: 'ui-questions.png',
  },
  {
    title: 'Timed Quiz Mode',
    route: '/quiz',
    caption: 'Round-based single and multiple choice test with a live countdown timer, instant grading, and clear explanations.',
    imagePath: 'ui-quiz.png',
  },
];

export const GENERAL_FEATURES: FeatureRow[] = [
  {
    area: 'App Shell, Auth & Role Guards',
    scope: 'Angular 19 standalone app with desktop sidebar, email/password and Google login, password reset, route guards, role-based views (Student, Mentor, Admin), and session revocation.',
    phaseStack: 'Stage 01 · Angular / Auth',
  },
  {
    area: 'Cloud Database & Real-Time Sync',
    scope: 'Per-user data stored in Cloud Firestore / PostgreSQL (profiles, questions, flashcards, quiz attempts, interview sessions, study plans, personal notes, audit logs) plus Realtime Database / Redis for live rooms and events.',
    phaseStack: 'Stage 01 · Database',
  },
  {
    area: 'Question Bank & Timed Quiz',
    scope: 'Searchable Question Bank with format filters, interactive Single and Multiple Choice checks, and a round-based Timed Quiz with a live countdown timer, auto-submit, and answer explanations.',
    phaseStack: 'Stage 02 · Full-Stack',
  },
  {
    area: 'Learning Roadmap & Personal Notes',
    scope: '11-track Learning Roadmap that updates automatically from real topic scores, plus private user notes with create, tag filter, and delete synced to the cloud.',
    phaseStack: 'Stage 02 · Frontend / Cloud',
  },
  {
    area: 'Free-Tier Cloud Hosting & Deploys',
    scope: 'Static frontend hosting (Render or Amazon S3 + CloudFront), Dockerized NestJS backend with Redis, managed PostgreSQL, and automated Git deployments.',
    phaseStack: 'Stage 02 · Cloud',
  },
  {
    area: 'Security & Speed Hardening',
    scope: 'Input validation, AI prompt-safety tags, role and ownership checks, request rate limits, fast page loading, and structured request logs.',
    phaseStack: 'Stage 04 · Security / Speed',
  },
];

export const SPECIFIC_FEATURES: FeatureRow[] = [
  {
    area: 'The Pressure Room (Voice AI)',
    scope: 'Groq Whisper speech-to-text (English) plus keyboard mode, custom question support, live AI grading out of 10 with accuracy, depth, and clarity scores, prompt-safety checks, and a Round 2 follow-up question.',
    phaseStack: 'Stage 03 · AI & Voice',
  },
  {
    area: 'Interactive Flashcards (Leitner Deck)',
    scope: 'Dedicated flip-card deck with Space-to-flip and 1/2/3 keyboard ratings (Hard, Medium, Easy), topic and mastery filters, shuffle mode, and spaced-repetition tracking synced to the cloud.',
    phaseStack: 'Stage 02 · Practice',
  },
  {
    area: 'Readiness Score & AI Study Plan',
    scope: 'Normalized weighted Readiness score (20% Flashcards, 35% Timed Quiz, 45% Pressure Room), 5-topic skill chart, weakest areas ranking, and a saved 3-step AI Study Plan.',
    phaseStack: 'Stage 03 · Analytics',
  },
  {
    area: 'Live Group Quiz (Room Code)',
    scope: 'Real-time multiplayer quiz powered by Firebase Realtime Database: host creates a 6-character room with an invite link, guests join with a nickname (no login needed), and scores update live.',
    phaseStack: 'Stage 03 · Real-Time',
  },
  {
    area: 'Mentor & Admin Workspace',
    scope: 'Role-gated console with 4 tabs: Cohort & Mentor Feedback (1–5 Knowledge Check notes shown on Student Dashboard), Draft-to-Published Question Review, User & Role Governance (lock & session revoke), and Security Audit Logs with JSON export.',
    phaseStack: 'Stage 03 · Management',
  },
  {
    area: 'Live Inspector (X-Ray Mode)',
    scope: 'Side drawer showing live request waterfall, response speed, AI grading latency, security alerts (401/403/prompt injection), and an Admin button to clear the log cache.',
    phaseStack: 'Stage 03 · Live Insights',
  },
];

export const SCRUM_CEREMONIES: ScrumCeremony[] = [
  {
    name: 'Daily Stand-Up',
    when: 'Mon–Fri · 09:30',
    duration: '15 min',
    who: 'Students + Team Lead',
    goal: 'Walk the task board from right to left (closest to Done first). Share what moved, what is next, and flag any blocker older than 2 hours.',
  },
  {
    name: 'Sprint Planning',
    when: 'Monday · 09:45',
    duration: '45–60 min',
    who: 'Students + Team Lead + Product Owner',
    goal: 'Agree on the weekly sprint goal, pick estimated stories from the top of the backlog, and split tasks evenly so no student owns one area alone.',
  },
  {
    name: 'Backlog Refinement',
    when: 'Wednesday · 15:00',
    duration: '45 min',
    who: 'Students + Team Lead + Product Owner',
    goal: 'Review upcoming stories for next week, clarify acceptance rules, estimate with Story Points, and split any story sized at 8+ points.',
  },
  {
    name: 'Weekly 1:1 Mentor Check',
    when: 'Thursday · Afternoon',
    duration: '45–60 min',
    who: '1 Student + 1 Mentor',
    goal: 'Check the student’s own pull requests (10 min), ask practical questions across all 10 core topics (35–45 min), and give a 1–5 score with feedback.',
  },
  {
    name: 'Sprint Demo & Stage Review',
    when: 'Friday · 14:00',
    duration: '45–60 min',
    who: 'Full Team + Product Owner + Mentors',
    goal: 'Demonstrate working features live in the cloud (never localhost after Week 3) and pass the stage checkpoint when a stage finishes.',
  },
  {
    name: 'Team Retrospective',
    when: 'Friday · 15:00',
    duration: '30 min',
    who: 'Students + Team Lead (no Product Owner)',
    goal: 'Discuss what went well, what slowed the team down, and pick 1–2 concrete improvements to try in the next sprint.',
  },
];

export const STORY_POINTS_MAP: StoryPointRow[] = [
  { points: '1 SP', effort: '1–2 hours', complexity: 'Very Low', example: 'Fix a button style, add a validation message, or update a seed question', rule: 'Ready to start immediately' },
  { points: '2 SP', effort: 'Half day (3–4h)', complexity: 'Low', example: 'Add a delete note button synced to Firestore or a search filter', rule: 'Good single-student task' },
  { points: '3 SP', effort: '1 day (6–8h)', complexity: 'Medium', example: 'Build the Timed Quiz countdown timer and round selector', rule: 'Standard story size' },
  { points: '5 SP', effort: '1.5–2 days', complexity: 'Medium-High', example: 'Build the Leitner Flashcards flip deck with keyboard shortcuts and cloud sync', rule: 'Max recommended size for 1 sprint' },
  { points: '8 SP', effort: '3–4 days', complexity: 'High', example: 'Full Pressure Room voice recording + Groq AI grading + follow-up flow', rule: 'Must be split into 2–3 smaller stories' },
  { points: '13 SP', effort: 'Full week+', complexity: 'Epic / Too Big', example: 'Whole Mentor & Admin Workspace with feedback, review, and audit logs', rule: 'Never pull into a sprint — split first' },
];

export const BACKLOG_EPICS: BacklogEpic[] = [
  {
    id: 'EPIC-01',
    title: 'Foundation, Auth & Cloud Setup',
    stage: 'Stage 01 · Weeks 1–2',
    summary: 'Project shell, email/Google login, role guards, user profiles, and live cloud deployment.',
    stories: [
      {
        id: 'US-01',
        title: 'User Registration, Login & Role Guards',
        points: 5,
        tasks: [
          'Build Sign In, Register, Forgot Password, and Google OAuth screens',
          'Implement Auth Guard and Role Guard (Student, Mentor, Admin) + role directive',
          'Store user profiles and roles in Cloud Firestore / PostgreSQL with session revocation',
        ],
      },
      {
        id: 'US-02',
        title: 'App Shell, Navigation & Cloud Deploy Pipeline',
        points: 3,
        tasks: [
          'Build responsive 232px desktop sidebar, topbar, and mobile navigation bar',
          'Configure production build and free-tier cloud hosting (Render / Amazon S3 + CloudFront)',
          'Verify automated deployments and clean environment variable handling',
        ],
      },
    ],
  },
  {
    id: 'EPIC-02',
    title: 'Question Bank, Flashcards & Timed Quiz',
    stage: 'Stage 02 · Weeks 2–4',
    summary: 'Core practice flows: searchable questions, spaced-repetition flashcards, and timed multi-round quizzes.',
    stories: [
      {
        id: 'US-03',
        title: 'Question Bank & Interactive Choice Checks',
        points: 3,
        tasks: [
          'Create searchable Question Bank with format filters (Open-Ended, Single, Multiple Choice)',
          'Add reveal reference answer and instant answer checking with explanations',
          'Sync questions from Cloud Firestore / PostgreSQL with offline fallback',
        ],
      },
      {
        id: 'US-04',
        title: 'Interactive Flashcards (Leitner Flip Deck)',
        points: 5,
        tasks: [
          'Build flip-card UI with Space-to-flip and 1/2/3 Hard/Medium/Easy keyboard shortcuts',
          'Add topic/mastery filters, shuffle, deck progress bar, and session completion screen',
          'Persist flashcard mastery (New → Studying → Mastered) per user in Firestore',
        ],
      },
      {
        id: 'US-05',
        title: 'Timed Quiz with Countdown Timer & Rounds',
        points: 5,
        tasks: [
          'Build Start Lobby with Round selector (1–3) and time limit (2/3/5 min)',
          'Implement 1-second countdown timer, auto-submit at 00:00, and End Quiz button',
          'Grade Single & Multiple Choice deterministically and save per-topic scores',
        ],
      },
    ],
  },
  {
    id: 'EPIC-03',
    title: 'The Pressure Room (Voice & AI Grading)',
    stage: 'Stage 03 · Weeks 4–5',
    summary: 'Voice mock interviewer with Groq Whisper speech-to-text and live AI evaluation out of 10.',
    stories: [
      {
        id: 'US-06',
        title: 'Voice Recording & Groq Whisper Speech-to-Text',
        points: 5,
        tasks: [
          'Capture microphone audio with MediaRecorder and live recording timer',
          'Send audio to Groq Whisper (English) with technical interview vocabulary prompt',
          'Provide editable transcript box and Keyboard-Only fallback mode',
        ],
      },
      {
        id: 'US-07',
        title: 'AI Answer Evaluation (/10 Score) & Round 2 Follow-Up',
        points: 5,
        tasks: [
          'Send question + XML-sandboxed candidate answer to Groq AI for structured JSON grading',
          'Display Score / 10, Accuracy/Depth/Clarity breakdown, matched/missed keywords, and Round 2 question',
          'Enforce prompt-injection guardrails, 2,000-char limit, and save session history',
        ],
      },
    ],
  },
  {
    id: 'EPIC-04',
    title: 'Readiness Analytics, Roadmap & Personal Notes',
    stage: 'Stage 03 · Weeks 5–6',
    summary: 'Normalized Readiness tracking, skill charts, AI Study Plan, Learning Roadmap, and private notes.',
    stories: [
      {
        id: 'US-08',
        title: 'Dashboard Readiness Formula, Analytics & AI Study Plan',
        points: 5,
        tasks: [
          'Compute normalized Readiness (20% Flashcards, 35% Quiz, 45% Pressure Room) starting at 0% for new users',
          'Build 5-topic Radar chart, weakest areas list, and real session score history chart',
          'Generate and save personalized 3-step AI Study Plans in Firestore',
        ],
      },
      {
        id: 'US-09',
        title: 'Learning Roadmap & Personal Notes',
        points: 3,
        tasks: [
          'Build 11-track Learning Roadmap table linked to real topic scores',
          'Build Personal Notes with create, tag filter, and delete scoped per user UID in Firestore',
          'Display latest Mentor Feedback banner directly on the Student Dashboard',
        ],
      },
    ],
  },
  {
    id: 'EPIC-05',
    title: 'Live Group Quiz, Mentor & Admin Workspace',
    stage: 'Stage 03–04 · Weeks 6–7',
    summary: 'Real-time multiplayer Blitz Quiz, Mentor feedback & draft curation, Admin governance & audit logs.',
    stories: [
      {
        id: 'US-10',
        title: 'Live Audience Blitz Quiz (Realtime Database)',
        points: 5,
        tasks: [
          'Build Host Room generator (6-char code + copyable invite link) and guest Join form',
          'Sync live question state and player answers in real time via Firebase Realtime Database',
          'Render live-sorted leaderboard for host and participants',
        ],
      },
      {
        id: 'US-11',
        title: 'Mentor Feedback & Draft-to-Published Question Review',
        points: 5,
        tasks: [
          'Show registered student roster with live Readiness scores and 1–5 Knowledge Check feedback editor',
          'Allow Mentors to submit Draft questions hidden from students until Admin approval',
          'Allow Admins to Publish, Unpublish, or Delete questions in Firestore',
        ],
      },
      {
        id: 'US-12',
        title: 'Admin Role Governance, X-Ray Inspector & Audit Logs',
        points: 5,
        tasks: [
          'Build User & Role Governance table (change role, lock/unlock account, revoke active session)',
          'Build Live X-Ray Inspector drawer showing request latency, AI scores, and security alerts',
          'Persist security Audit Logs in Firestore and add 1-click JSON export',
        ],
      },
    ],
  },
];

export const USER_STORIES: UserStory[] = [
  { id: 'Story 01', title: 'Sign Up & Login', summary: 'Register with email and password or Google, verify email, refresh sessions silently, and reset forgotten passwords.' },
  { id: 'Story 02', title: 'Flashcard Practice', summary: 'Practice open-ended questions and rate recall as Hard, Medium, or Easy to move from New to Mastered.' },
  { id: 'Story 03', title: 'Timed Quiz', summary: 'Take a timed single and multiple choice test with automatic submit, instant grading, and answer explanations.' },
  { id: 'Story 04', title: 'The Pressure Room', summary: 'Answer by voice or keyboard, receive a live AI score out of 10 with missed points, and answer a Round 2 follow-up.' },
  { id: 'Story 05', title: 'Progress & Study Plan', summary: 'Track overall Readiness, view topic charts, generate a personal study plan, and receive weekly email summaries.' },
  { id: 'Story 06', title: 'Live Audience Quiz', summary: 'Join a short live quiz by scanning a QR code with no login required and watch the leaderboard update live.' },
  { id: 'Story 07', title: 'Mentor Group Review', summary: 'View progress only for assigned students, leave written mock interview notes, and draft new questions.' },
  { id: 'Story 08', title: 'Admin Inspector & Security', summary: 'Watch live request speed, clear cache, view real-time security alerts, update user roles, and export audit logs.' },
];
