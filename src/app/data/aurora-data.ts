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

export interface Week1Day {
  day: string;
  shortLabel: string;
  duration: string;
  title: string;
  inScope: string;
  outScope: string;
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

export const POC_LIVE_URL = 'https://rustamlevkovski.github.io/aurora_arena_poc/';
export const POC_REPO_URL = 'https://github.com/RustamLevkovski/aurora_arena_poc';

export const HERO_QUOTES: HeroQuote[] = [
  {
    text: '"We are not just training developers to write syntax — we are building AI-native, full-cycle engineers who are ready to pass technical interviews and contribute to commercial projects from day one."',
    badge: 'AU',
    author: 'Aurora Program Vision',
    role: 'EPAM Systems · Next-Gen Developer Education',
  },
  {
    text: '"Never assign an entire critical domain to one student. If one student builds all of Auth and another builds all of CI/CD, four graduates will fail interviews on those topics."',
    badge: 'ZS',
    author: 'Zero-Siloing Golden Rule',
    role: 'Skill-Distributed Backlog Pattern',
  },
  {
    text: '"Facing JS Core, Angular, NestJS, DB, AWS, AI, Performance, and OWASP 6–7 times across Weekly Spiral KCs builds long-term retention and genuine commercial interview fluency."',
    badge: 'KC',
    author: 'Spiral Checking Rule',
    role: '10-Domain Weekly 1:1 Mentor Validation',
  },
];

export const LEARNING_NODES: LearningNode[] = [
  {
    num: '01',
    title: 'Real Production Project',
    description:
      'One cohesive, cloud-deployed full-stack application built from scratch—never isolated toy exercises.',
  },
  {
    num: '02',
    title: 'Practical Workshops',
    description:
      'Intensive Week 1 helicopter ramp-up (Days 1–5) plus targeted Phase Review workshops aligned to milestones.',
  },
  {
    num: '03',
    title: 'Agile & Scrum Practice',
    description:
      '1-week sprints with daily stand-ups, Planning Poker, live cloud demos, retrospectives, and strict DoD.',
  },
  {
    num: '04',
    title: 'Weekly Spiral KCs',
    description:
      '45–60 min 1:1 mentor checks sampling all 10 core domains every week to surface gaps before they compound.',
  },
  {
    num: '05',
    title: 'AI-Native (CodeMie)',
    description:
      'Daily repo RAG, custom PR-review/test/audit agents, and runtime LLM guardrails—never blind copy-pasting.',
  },
  {
    num: '06',
    title: 'Active Expert Team',
    description:
      'Practicing Coordinators, Team Leads, Product Owners, and Mentors simulating a genuine commercial squad.',
  },
];

export const SDLC_PHASES: SdlcPhase[] = [
  { n: '01', name: 'Foundation & Setup', s8: 'W1–W2', s6: 'W1', gate: 'Architecture Design Review', sign: 'TL + Mentor' },
  { n: '02', name: 'Core Dev & Cloud', s8: 'W2–W4', s6: 'W2–W3', gate: 'Cloud & DevOps Deep Dive', sign: 'TL + Cloud Mentor' },
  { n: '03', name: 'Feature Delivery & AI', s8: 'W4–W6', s6: 'W3–W4', gate: 'AI Augmentation Review', sign: 'TL + PO' },
  { n: '04', name: 'Audit & Optimization', s8: 'W7', s6: 'W5', gate: 'Security & Performance Audit', sign: 'TL + Sec/Perf Mentor' },
  { n: '05', name: 'UAT & Launch', s8: 'W8', s6: 'W6', gate: 'UAT Strategy & Launch Review', sign: 'PO + Coordinator' },
];

export const ROLE_PERSONAS: RolePersona[] = [
  {
    code: 'CO',
    title: 'Program Coordinators',
    meta: '2 per Cohort · Program Owners',
    description:
      'Own pre-launch infra (GitLab, Cloud sandbox, CodeMie), talent sourcing (EPAM Campus, RS School, L1–L2 internal), candidate pre-screening (tech + B1+ English), weekly KC tracking, and Gate 5 Demo Day KPIs.',
  },
  {
    code: 'TL',
    title: 'Team Leads (TL)',
    meta: 'Daily Touch · Engineering Standards',
    description:
      'Own architecture, Git/CI-CD discipline, Zero-Siloing backlog decomposition, Daily Stand-ups (15m), Sprint Planning, Retrospectives (no PO), PR/CodeMie quality checks, and Phase Gates 1–4.',
  },
  {
    code: 'PO',
    title: 'Product Owners (PO)',
    meta: 'Weekly Touch · Commercial Client',
    description:
      'Simulate a genuine commercial client from Day 1 Kickoff—defining product vision, User Stories (US-01–US-08), Acceptance Criteria, Backlog Refinement, Friday Sprint Demo sign-off, and Phase 05 UAT.',
  },
  {
    code: 'MN',
    title: 'Mentors & Domain Experts',
    meta: '1:1 or 1:2 Ratio · 1–2 hrs/wk',
    description:
      'Deliver Week 1 & Phase workshops, unblock stuck students (2-hour escalation rule), conduct Weekly 1:1 Spiral Knowledge Checks (45–60m), and co-sign specialist gates (Architecture, Cloud, Security).',
  },
];

export const WEEK1_DAYS: Week1Day[] = [
  {
    day: 'Day 1',
    shortLabel: 'SDLC & JS/TS',
    duration: '90 min (2 × 45m)',
    title: 'SDLC & Scrum in Practice · JS/TS Core',
    inScope:
      'Commercial SDLC (backlog → PR → CI/CD → UAT → prod), Agile roles (TL, PO, Mentor), Definition of Done (DoD), Event Loop (Micro/Macrotasks), async patterns, closures, TS compile-time vs. runtime boundary.',
    outScope: 'Deep Scrum certification theory, exhaustive ES syntax reference, or advanced type-level gymnastics.',
    moments: [
      'The 5 Aurora Phases & why Phase Gates + Zero-Siloing Wave 1 (Skeletons/Migrations) prevent merge chaos',
      'Commercial PR Hygiene: atomic commits, small PRs, peer + CodeMie review & STAR thinking from Day 1',
      'Single-threaded Event Loop: Call Stack → Microtask Queue (Promises) → Macrotask Queue (setTimeout, I/O)',
      'Promise.all (short-circuit) vs. Promise.allSettled (resilient fan-out) & why TS disappears at runtime (need DTO validation)',
    ],
    takeaways: [
      'Explain the Event Loop + Microtasks without hesitation',
      'Distinguish compile-time TS types from runtime API validation',
      'Follow team Git, PR, CodeMie & DoD workflow from Day 1',
    ],
  },
  {
    day: 'Day 2',
    shortLabel: 'Angular',
    duration: '75–90 min',
    title: 'Frontend Framework & Architecture — Angular',
    inScope:
      'Standalone Components, Smart vs. Presentational split, Signals vs. RxJS, OnPush Change Detection, Hierarchical DI (inject(), InjectionToken), Lazy Routing/Guards, Interceptors, Custom Directives & Browser APIs.',
    outScope: 'Legacy NgModules, deep CSS animations, or exhaustive Angular Material API documentation.',
    moments: [
      'Signals (synchronous UI state) vs. RxJS (async HTTP/SSE streams) & why OnPush + Signals prevents extra re-renders',
      'Route Guards (canActivate) are UX convenience only — real authorization always lives on the backend',
      'Hierarchical DI (providedIn: root vs. route/component) & InjectionToken for clean unit-test mocking',
      'fetch() + ReadableStream for POST SSE (Bearer auth) & Web Speech API Chromium limits + Keyboard fallback',
    ],
    takeaways: [
      'Decide cleanly when to use Signals vs. RxJS and prevent Observable leaks',
      'Structure standalone feature folders, lazy routes, interceptors & custom directives',
      'Understand why frontend guards never replace backend RBAC/IDOR checks',
    ],
  },
  {
    day: 'Day 3',
    shortLabel: 'NestJS',
    duration: '75–90 min',
    title: 'Backend Framework & Architecture — NestJS',
    inScope:
      'Layered API (Controllers → Services → Repos), NestJS Request Lifecycle, Dual Auth (JWT Rotation + Google OAuth 2.0), RBAC vs. IDOR, ValidationPipe, Structured JSON Logging & Real-Time SSE.',
    outScope: 'Microservices/Kafka distributed messaging or writing raw Node http servers from scratch.',
    moments: [
      'Exact NestJS Lifecycle: Middleware → Guards → Interceptors → Pipes → Handler → Interceptors → Exception Filters',
      'Short-lived Access Token in memory + rotating Refresh Token in HttpOnly; Secure; SameSite=Strict cookie + Redis revoke',
      'RBAC (@Roles) is not enough — always enforce resource-level IDOR ownership in Services (e.g., Mentor ↔ cohort)',
      'Global ValidationPipe (whitelist, forbidNonWhitelisted), generic prod errors, X-Correlation-Id & 15s SSE heartbeats',
    ],
    takeaways: [
      'Draw the NestJS Request Lifecycle from memory',
      'Explain JWT Access vs. Refresh Rotation, RBAC & IDOR prevention clearly',
      'Know why DTO whitelisting and correlation IDs are non-negotiable in production',
    ],
  },
  {
    day: 'Day 4',
    shortLabel: 'DB & AWS',
    duration: '75–90 min',
    title: 'Database Design & Cloud Services — PostgreSQL, Redis & AWS',
    inScope:
      'Relational modeling + pragmatic JSONB, TypeORM versioned migrations, ACID transactions, B-Tree/GIN indexes, Redis Cache-Aside & Pub/Sub, Docker, Core AWS services, IaC & zero-downtime CI/CD.',
    outScope: 'Deep DBA tuning, Kubernetes (EKS), or memorizing every AWS console screen.',
    moments: [
      'Versioned TypeORM migrations vs. synchronize: true, ACID quiz grading, N+1 trap & reading EXPLAIN ANALYZE',
      'Redis beyond caching: Cache-Aside invalidation, Rate Limiting, Token Revocation, Live Blitz & Telemetry Pub/Sub',
      'AWS request path: CloudFront + WAF → S3 (SPA) / ALB → ECS Fargate → RDS PostgreSQL + ElastiCache Redis',
      'AWS Secrets Manager (zero secrets in Git), Lambda + EventBridge + SES, Terraform/CDK IaC & multi-stage Docker CI/CD',
    ],
    takeaways: [
      'Trace a user request end-to-end from Browser → CDN/WAF → Container → Redis/PostgreSQL',
      'Explain Cache-Aside invalidation, ACID transactions & why secrets never enter Git',
      'Map what each AWS category (Compute, Storage, Serverless, Network) owns',
    ],
  },
  {
    day: 'Day 5',
    shortLabel: 'AI & Audit',
    duration: '75–90 min',
    title: 'AI-Native Dev with CodeMie · Security & Performance Audit',
    inScope:
      'Disciplined SDLC AI with CodeMie (Repo RAG, Custom Agents & Skills), Runtime LLM/RAG guardrails, OWASP Top 10 + OWASP LLM Top 10, Performance benchmarking & CloudWatch/X-Ray Observability.',
    outScope: 'Training ML models from scratch or deep penetration-testing tooling.',
    moments: [
      'SDLC AI (CodeMie Repo RAG, PR/Test/Audit Agents) vs. Runtime AI (Pressure Room) — blind copy-pasting fails KCs',
      'OWASP LLM Defense: XML delimiters, 2,000-char cap, token limits, strict JSON schema & deterministic fallback',
      'Top OWASP Web risks: IDOR, SQLi/XSS, Helmet CSP/HSTS, strict CORS, Double-Submit CSRF & Redis rate limiting',
      'Measure before optimizing: p95 latency, Redis hit ratio, slow-query logs (>100ms), Lighthouse (>90) & k6 → STAR stories',
    ],
    takeaways: [
      'Use CodeMie daily as a structured engineering accelerator while verifying every line',
      'Name top OWASP Web & LLM risks and where each defense sits in the stack',
      'Capture measurable before/after metrics (p95, cache hit, Lighthouse, k6) for STAR stories',
    ],
  },
];

export const REVIEW_WORKSHOPS: ReviewWorkshop[] = [
  {
    phase: 'Phase 01',
    focus: 'Setup & Integration',
    title: 'Architecture Design Review',
    owners: 'Team Lead + Architecture Mentor',
    what: 'Students walk through system boundaries, FE/BE folder architecture, PostgreSQL ERD & versioned migrations, and baseline repo/CodeMie setup.',
    evidence: 'Basic FE & BE architecture, DB design, project setup, and infrastructure verified before Core Dev begins.',
  },
  {
    phase: 'Phase 02',
    focus: 'Development & Automation',
    title: 'Cloud & DevOps Deep Dive',
    owners: 'Team Lead + Cloud Mentor',
    what: 'Live walkthrough of multi-stage Docker builds, AWS VPC/ECS/RDS/Redis provisioning (IaC), Secrets Manager injection, and CI/CD pipeline execution.',
    evidence: 'Automated CI/CD deploys cleanly to staging/cloud; core domain functionality delivered.',
  },
  {
    phase: 'Phase 03',
    focus: 'Feature Delivery & Refinement',
    title: 'AI Augmentation Review',
    owners: 'Team Lead + Product Owner',
    what: 'Solution review of runtime AI integration (RAG rubrics, POST SSE streaming, prompt-injection guardrails) alongside student-built CodeMie PR/Test/Audit agents.',
    evidence: 'Core & advanced features delivered; runtime AI augmentation and CodeMie workflow integrated.',
  },
  {
    phase: 'Phase 04',
    focus: 'Security & Performance',
    title: 'Security & Performance Audit',
    owners: 'Team Lead + Security / Perf Mentor',
    what: 'Hands-on defense & benchmark review covering OWASP Top 10 controls, live attack simulation, EXPLAIN ANALYZE SQL tuning, Redis hit ratios, Lighthouse, and k6 load tests.',
    evidence:
      'OWASP Top 10 checklist verified (headers, rate limiting, CSRF, sanitization); load-test & DB/cache latency benchmarks recorded.',
  },
  {
    phase: 'Phase 05',
    focus: 'Validation & Release',
    title: 'UAT Strategy & Launch Review',
    owners: 'Product Owner + Coordinator',
    what: 'Final pre-launch readiness workshop verifying E2E regression coverage, PO UAT defect closure, CloudWatch/X-Ray production alerts, and Demo Day dry run.',
    evidence:
      'Critical test coverage green; PO UAT defects closed; production observability/alerts verified; Demo Day dry run completed.',
  },
];

export const KC_DOMAINS: KcDomainRow[] = [
  { domain: '1. JS Core & Browser', topics: 'Event Loop micro/macrotasks, closures, HttpOnly cookies', practicalQuestion: 'Where did you store Access vs. Refresh tokens and why?' },
  { domain: '2. Node.js', topics: 'Single-threaded libuv I/O, Streams/backpressure, SIGTERM', practicalQuestion: 'Why must ECS drain active connections during a deploy?' },
  { domain: '3. Angular', topics: 'OnPush + CDR, Signals vs. RxJS, DI, Interceptors', practicalQuestion: 'Where did you use Signals vs. RxJS in Aurora Arena?' },
  { domain: '4. NestJS', topics: 'Request Lifecycle order, ValidationPipe, RBAC vs. IDOR', practicalQuestion: 'How did you prevent a Mentor from reading another cohort?' },
  { domain: '5. PG & Redis', topics: 'Versioned migrations, ACID, EXPLAIN ANALYZE, Cache-Aside', practicalQuestion: 'Why is Redis Pub/Sub needed for X-Ray across ECS tasks?' },
  { domain: '6. AWS & CI/CD', topics: 'CloudFront/WAF/ALB/ECS/RDS flow, Secrets Manager', practicalQuestion: 'Trace a merge to main (lint → test → ECR → ECS /health).' },
  { domain: '7. AI & Agentic', topics: 'RAG, Prompting, Agents/MCP, HITL & Prompt Injection', practicalQuestion: 'How did you isolate candidate input and validate strict JSON?' },
  { domain: '8. Scrum & Agile', topics: 'PO/TL/Mentor roles, Story Points (1–13), P0–P3 & DoD', practicalQuestion: 'A P0 staging break happens while on P2—what do you do?' },
  { domain: '9. Performance', topics: 'LCP/INP/CLS, Angular OnPush, p95 latency, k6 load tests', practicalQuestion: 'Walk through a measurable before/after SQL/Redis speedup.' },
  { domain: '10. OWASP Top 10', topics: 'IDOR, bcrypt, SQLi/XSS, Helmet CSP/HSTS, CSRF, Audit logs', practicalQuestion: 'What happens in Redis & X-Ray during a brute-force login?' },
];

export const GENERAL_FEATURES: FeatureRow[] = [
  {
    area: 'Repo, DevEx & Observability',
    scope: 'GitLab repo, ESLint/Prettier, Husky hooks, Docker Compose (PG 16, Redis 7, MailHog), CodeMie Repo RAG & Agents, Structured JSON Logger + X-Correlation-Id.',
    phaseStack: 'Phase 01 · DevEx',
  },
  {
    area: 'Database Schema & Migrations',
    scope: 'Versioned TypeORM migrations for users, refresh_tokens, topics, questions (100+ seed), user_question_progress, study_plans, quiz_attempts, pressure_room_sessions, cohorts, mentor_feedback & audit_logs.',
    phaseStack: 'Phase 01 · PostgreSQL',
  },
  {
    area: 'Dual Auth & RBAC / IDOR',
    scope: 'Email/password registration (bcrypt cost 12), JWT Access (in-memory) + rotating Refresh (HttpOnly cookie + Redis revoke), password reset, Google OAuth 2.0 account linking, @Roles() & service-layer IDOR ownership guards.',
    phaseStack: 'Phase 01 · NestJS / Angular',
  },
  {
    area: 'Question Bank & Classic Practice',
    scope: 'Paginated/filterable Question Bank with Redis cache-aside, Leitner Flashcards (OPEN_ENDED), and Timed Quiz Engine (SINGLE_CHOICE / MULTIPLE_CHOICE) with ACID PostgreSQL grading & countdown timer.',
    phaseStack: 'Phase 02 · Full-Stack',
  },
  {
    area: 'AWS Cloud, IaC & CI/CD',
    scope: 'Multi-stage Docker + ECR, Terraform/CDK VPC/RDS/ElastiCache, Secrets Manager, S3/Sharp avatar uploads, SES email, ECS Fargate behind ALB, CloudFront + WAF, and GitLab → CodePipeline rolling deploys.',
    phaseStack: 'Phase 02 · AWS / DevOps',
  },
  {
    area: 'OWASP Top 10 & Perf Hardening',
    scope: 'Redis sliding-window rate limiting, Helmet CSP/HSTS + strict CORS, Double-Submit CSRF, WAF + XSS/SQLi sanitization, EXPLAIN ANALYZE indexes, Angular OnPush/Signals (Lighthouse >90), k6 load testing & AWS X-Ray tracing.',
    phaseStack: 'Phase 04 · Security / Perf',
  },
];

export const SPECIFIC_FEATURES: FeatureRow[] = [
  {
    area: 'Custom Angular Directives',
    scope: '5 reusable primitives: *appHasRole (structural role guard), appDebounceInput (300ms RxJS search), appHighlightKeywords (rubric keyword highlighter), appPressHold (mic press-and-hold), and appCopyToClipboard (X-Ray ID copy).',
    phaseStack: 'Phase 02 · Angular',
  },
  {
    area: 'The Pressure Room (Voice AI)',
    scope: 'Web Speech API live transcription + auto Keyboard fallback, POST SSE (fetch ReadableStream) streaming Accuracy/Depth/Clarity rubrics, XML-delimited OWASP LLM prompt-injection guardrails & Round-2 dynamic follow-up.',
    phaseStack: 'Phase 03 · AI / SSE',
  },
  {
    area: 'Readiness Analytics & AI Study Plan',
    scope: 'Weighted Readiness Score (20% Flashcards + 35% Quiz + 45% Pressure Room), animated ngx-charts Topic Radar Chart, Weak Areas Panel driving persisted AI Study Plans & EventBridge + Lambda + SES weekly digest.',
    phaseStack: 'Phase 03 · Analytics / AI',
  },
  {
    area: 'Live Audience Blitz Quiz (QR)',
    scope: 'Host big-screen room generator with scannable QR code, rate-limited ephemeral Guest join (no login required), Redis-backed live scores, synchronized SSE question broadcast & mobile participant screen.',
    phaseStack: 'Phase 03 · Realtime',
  },
  {
    area: 'Mentor Cohort & Admin Governance',
    scope: 'mentor_assignments-filtered cohort analytics, qualitative mock interview feedback editor, Draft → Published question approval workflow, account unlock & immediate Redis token revocation on role change.',
    phaseStack: 'Phase 03 · RBAC / Admin',
  },
  {
    area: 'X-Ray / Architect Mode Drawer',
    scope: 'Unified NestJS Telemetry Interceptor → CloudWatch + Redis Pub/Sub, role-gated GET /xray/stream (15s heartbeats), live REDIS HIT vs POSTGRES timing badges, Admin Flush Cache control & real-time 429/WAF alerts.',
    phaseStack: 'Phase 03 · Telemetry',
  },
];

export const USER_STORIES: UserStory[] = [
  { id: 'US-01', title: 'Dual Onboarding', summary: 'Email/password (bcrypt) or Google OAuth 2.0, confirmation email, silent JWT refresh & password reset.' },
  { id: 'US-02', title: 'Flashcard Practice', summary: 'Open-ended flip cards with Hard/Medium/Easy Leitner intervals (New → Studying → Mastered).' },
  { id: 'US-03', title: 'Timed Test Quiz', summary: 'Single & Multiple Choice test runner, countdown auto-submit, ACID PostgreSQL grading & highlighted review.' },
  { id: 'US-04', title: 'The Pressure Room', summary: 'Voice/Keyboard answer, POST SSE streaming rubric scores, missed concepts & Round 2 dynamic follow-up.' },
  { id: 'US-05', title: 'Analytics & AI Study Plan', summary: 'Redis-cached Readiness Score, Topic Radar Chart, persisted AI Study Plan & Lambda + SES weekly digest.' },
  { id: 'US-06', title: 'Live Audience Blitz QR', summary: '3-question live quiz via scannable QR + ephemeral guest token, synchronized SSE & live leaderboard.' },
  { id: 'US-07', title: 'Mentor Cohort Review', summary: 'IDOR-protected cohort dashboards, qualitative mock interview feedback notes & draft question curation.' },
  { id: 'US-08', title: 'Admin X-Ray & Defense', summary: 'Live telemetry drawer, Flush Cache, real-time 429/WAF alerts, role revocation in Redis & Audit Log export.' },
];
