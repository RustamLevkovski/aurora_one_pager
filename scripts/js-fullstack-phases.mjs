export function buildAuroraArenaPhaseModules({
  buildPhaseMaterialsPage,
  buildPhaseAdditionalMaterialsPage,
  buildAuroraArenaPhaseHomeTask,
}) {
  return [
    {
      id: 'phase-2-foundation-setup',
      title: 'II. Foundation & Setup',
      description:
        'FE Skeleton (all core pages, layouts & reusable components), BE Skeleton (NestJS modules, controllers, DTOs & health), and SQL Database schema design, build & deployment from mock data.',
      children: [
        buildPhaseMaterialsPage(
          'phase-2-materials',
          'II. Foundation & Setup',
          'Study these architecture, framework foundation, and SQL database design guides as you build the Aurora Arena skeletons and deploy the database:',
          [
            `## Frontend & Backend Skeletons`,
            `- [Frontend (Angular) — Getting Started & Components](#fe-getting-started)`,
            `- [Frontend (Angular) — Directives, Pipes, Modules & Routing](#fe-directives-routing)`,
            `- [Backend (NestJS) — NestJS Architecture & Request Pipeline](#be-nestjs-pipeline)`,
            ``,
            `## SQL Database Design & Migrations`,
            `- [Databases — SQL & PostgreSQL (Schemas, Relationships & Migrations)](#db-sql-postgresql)`,
          ].join('\n')
        ),
        buildPhaseAdditionalMaterialsPage('phase-2-additional-materials', 'II. Foundation & Setup'),
        buildAuroraArenaPhaseHomeTask({
          id: 'phase-2-home-task',
          title: 'Home Task',
          phaseBadge: 'Phase II · Foundation & Setup',
          vision:
            'Deliver a complete, clean **full-stack architectural skeleton and live SQL database** for **Aurora Arena** before feature and cloud work begins—so every student can work in parallel across well-defined FE layouts/components, BE modular boundaries, and a deployed PostgreSQL schema seeded from the provided mock data.',
          scopeBullets: [
            '**Frontend Skeleton (Angular):** Scaffold all core pages (`/dashboard`, `/questions`, `/practice/flashcards`, `/practice/quiz`, `/practice/pressure-room`, `/blitz`, `/mentor`, `/admin`), responsive layouts (desktop sidebar, topbar, mobile navigation), lazy routing, and main reusable UI components & primitives (cards, badges, modals, empty states, custom directives/pipes).',
            '**Backend Skeleton (NestJS):** Establish clean modular architecture (`QuestionsModule`, `PracticeModule`, `NotesModule`, `AnalyticsModule`, `MentorModule`, `AdminModule`), thin Controllers, Service/Repository stubs, DTO contracts, `ConfigModule`, global `ValidationPipe`, structured logging, and `/health` endpoint.',
            '**SQL Database Schema Design, Build & Deploy:** Analyze the provided mock data to design the normalized PostgreSQL ERD (`users`, `cohorts`, `questions`, `flashcard_progress`, `quiz_attempts`, `pressure_room_sessions`, `notes`, `audit_logs`), create versioned migrations + repeatable seed scripts, and **build & deploy the PostgreSQL database**.',
            '**Repository & Team Standards:** Protected Git branches, PR templates, ESLint/Prettier, Husky pre-commit hooks, strict TypeScript config, and `.env.example` documentation.',
          ],
          epicSummary:
            'Foundation & Skeleton backlog under the *Shared Learning Opportunities* model: split FE pages/components, BE modules, and SQL schema/migrations evenly across the squad.',
          backlogItems: [
            {
              id: 'CFG-01',
              type: 'CONFIG',
              title: 'Repository, Linting, Formatting & Branch Rules Configuration',
              points: 3,
              goal: 'Standardize code quality, commit hygiene, and onboarding documentation across the entire squad from Day 1.',
              tasks: [
                'Configure GitLab/GitHub repo, branch protection, PR template, and issue labels',
                'Set up ESLint, Prettier, Husky pre-commit hooks, and shared TypeScript strict config',
                'Create .env.example templates and document local setup steps in README',
              ],
            },
            {
              id: 'FE-SKEL-01',
              type: 'STORY',
              title: 'Frontend Skeleton: Core Pages, Responsive Layouts & Reusable Components',
              points: 5,
              goal: 'Deliver the complete Angular navigation shell, all core route pages (wired to mock data), and shared reusable UI primitives.',
              tasks: [
                'Build responsive 232px desktop sidebar, topbar, and mobile navigation layouts',
                'Scaffold all core lazy-loaded pages (/dashboard, /questions, /practice/*, /blitz, /mentor, /admin)',
                'Create main reusable components (metric cards, status badges, confirmation modal, loading/empty states, pagination)',
              ],
            },
            {
              id: 'BE-SKEL-01',
              type: 'STORY',
              title: 'Backend Skeleton: NestJS Modules, Controllers, Services, DTOs & Health',
              points: 5,
              goal: 'Establish clean layered NestJS boundaries and API contracts matching the frontend pages and mock data.',
              tasks: [
                'Scaffold NestJS feature modules (Questions, Practice, Notes, Analytics, Mentor, Admin) with Controller/Service stubs',
                'Configure ConfigModule, global ValidationPipe (whitelist, forbidNonWhitelisted), Swagger/OpenAPI docs, and /health endpoint',
                'Add global Exception Filter and X-Correlation-Id structured request logging interceptor',
              ],
            },
            {
              id: 'DB-01',
              type: 'INFRA',
              title: 'SQL Database Schema Design (from Mock Data), Migrations & Cloud Deployment',
              points: 5,
              goal: 'Design, build, seed, and deploy the PostgreSQL relational database ready for Phase III feature integration.',
              tasks: [
                'Analyze provided mock data and design normalized PostgreSQL ERD (PKs, FKs, constraints, JSONB columns where appropriate)',
                'Implement versioned ORM migrations (TypeORM / Prisma) and repeatable seed script loading initial mock questions',
                'Build and deploy the managed SQL database instance (e.g., AWS RDS / Render PostgreSQL) and run migrations + seed data',
                'Verify NestJS backend connects cleanly to the deployed SQL database via environment variables',
              ],
            },
            {
              id: 'BUG-01',
              type: 'BUG BUFFER',
              title: 'Phase II Skeleton Integration & Smoke-Test Stabilization',
              points: 3,
              goal: 'Ensure FE skeleton, BE skeleton, and deployed SQL DB integrate cleanly with zero build or migration errors.',
              tasks: [
                'Resolve merge conflicts across Wave 1 FE, BE, and DB setup pull requests',
                'Verify clean production build, passing migration/seed runs, and live /health check',
              ],
            },
          ],
          htPrefixes: ['HT-02'],
          extraTip:
            'Present your running FE skeleton (all pages navigable), Swagger BE skeleton, PostgreSQL ERD, and live deployed DB at the Phase II Architecture Design Review.',
        }),
      ],
    },
    {
      id: 'phase-3-core-dev-clouds',
      title: 'III. Core dev & clouds',
      description:
        'Core feature development (Authentication/Registration, Question Bank, Flashcards, Personal Notes) + Cloud basics, EC2 provisioning, deployment, and automated CI/CD.',
      children: [
        buildPhaseMaterialsPage(
          'phase-3-materials',
          'III. Core dev & clouds',
          'Reference these full-stack, auth, caching, and cloud/CI-CD guides while delivering Phase III core features and AWS EC2 deployment:',
          [
            `## Core Full-Stack Development & Auth`,
            `- [Frontend (Angular) — Signals, Forms & RxJS](#fe-signals-rxjs-forms)`,
            `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
            `- [Databases — SQL & PostgreSQL](#db-sql-postgresql)`,
            `- [Databases — NoSQL, MongoDB & Redis](#db-nosql-redis)`,
            ``,
            `## Cloud Basics, EC2, Deployment & CI/CD`,
            `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
            `- [Cloud & DevOps — AWS Services & Infrastructure as Code (IAM, VPC, EC2)](#cloud-aws-services)`,
          ].join('\n')
        ),
        buildPhaseAdditionalMaterialsPage('phase-3-additional-materials', 'III. Core dev & clouds'),
        buildAuroraArenaPhaseHomeTask({
          id: 'phase-3-home-task',
          title: 'Home Task',
          phaseBadge: 'Phase III · Core Dev & Clouds',
          vision:
            'Turn the Phase II skeleton into a **real, working, cloud-deployed application**—delivering end-to-end Authentication & Registration, Question Bank, Flashcards, and Personal Notes running on **AWS EC2** through an automated **CI/CD pipeline**.',
          scopeBullets: [
            '**Authentication & Registration:** Email/password registration, login, Google OAuth, password reset, JWT Access + rotating `HttpOnly` Refresh Cookies, Auth Guard, Role Guards (`CANDIDATE`, `MENTOR`, `ADMIN`), and strict CORS/Helmet configuration.',
            '**Question Bank:** Searchable, filterable Question Bank (Open-Ended, Single & Multiple Choice) backed by PostgreSQL with Reveal Reference Answer and interactive answer checks.',
            '**Flashcards:** Interactive Leitner flip-card deck (`Space` to flip, `1/2/3` recall shortcuts, topic/mastery filters, shuffle) persisting per-user progress in PostgreSQL.',
            '**Personal Notes:** Private CRUD notes (Create, Filter by tag, Edit, Delete) isolated per authenticated user with server-side ownership checks.',
            '**Cloud Basics, Docker, EC2, Deployment & CI/CD:** Local **Docker Compose** + multi-stage non-root **Dockerfiles**, AWS fundamentals (IAM least privilege, VPC & Security Groups), **EC2** instance provisioning & containerized deployment (Docker + Nginx/TLS reverse proxy), and automated **CI/CD pipeline** (lint → test → build → deploy on merge to `main`).',
          ],
          epicSummary:
            'Core Feature Delivery, Auth/RBAC, Docker, and Cloud Basics backlog combining Authentication, Question Bank, Flashcards, Personal Notes, Dockerization, and EC2/CI-CD automation.',
          backlogItems: [
            {
              id: 'SPK-01',
              type: 'SPIKE',
              title: 'Architecture Decision: Auth Token Strategy & RBAC Ownership Rules',
              points: 3,
              goal: 'Finalize authentication & authorization boundaries before implementing Auth and protected endpoints.',
              tasks: [
                'Design JWT Access Token + rotating HttpOnly Refresh Cookie flow and role hierarchy (Candidate, Mentor, Admin)',
                'Document table-level ownership rules (preventing IDOR) and align FE Auth/Role Guards with BE Guards',
              ],
            },
            {
              id: 'US-01',
              type: 'STORY',
              title: 'Authentication & Registration (Email/Password, Google OAuth & Reset)',
              points: 5,
              goal: 'Enable secure user onboarding, login, session refresh, and password recovery.',
              tasks: [
                'Build /auth Sign In, Register, Forgot Password, and Google OAuth flows (FE + BE AuthModule)',
                'Hash passwords with bcrypt, issue JWT Access + rotating HttpOnly Refresh Cookies, and initialize default Student role',
                'Implement Auth Guard, Role Guard, unauthenticated returnUrl redirects, and 403 denial logging',
              ],
            },
            {
              id: 'CFG-02',
              type: 'CONFIG',
              title: 'Authorized Domains, CORS & Security Headers Configuration',
              points: 3,
              goal: 'Lock down cross-origin requests and browser security headers across local and EC2 staging.',
              tasks: [
                'Add localhost and EC2 staging domain to OAuth Authorized Domains',
                'Configure SPA rewrite rules, strict CORS allow-list, and Helmet headers',
              ],
            },
            {
              id: 'US-03',
              type: 'STORY',
              title: 'Question Bank with Search, Filters & Interactive Checks',
              points: 5,
              goal: 'Provide a fast, database-backed technical interview Question Bank.',
              tasks: [
                'Implement paginated Question Bank API & Angular UI with search and format/topic filters',
                'Add Reveal Reference Answer and interactive Single/Multiple Choice answer verification',
                'Persist and query published questions directly from the deployed PostgreSQL database',
              ],
            },
            {
              id: 'US-04',
              type: 'STORY',
              title: 'Interactive Flashcards Flip Deck (Leitner Spaced Repetition)',
              points: 5,
              goal: 'Enable active recall practice with persisted spaced-repetition mastery tracking.',
              tasks: [
                'Define Leitner mastery intervals (Hard 1d, Medium 3d, Easy 7d → Mastered after 2 Easy)',
                'Build flip-card deck with Space-to-flip, 1/2/3 keyboard shortcuts, topic/mastery filters, and shuffle',
                'Persist per-user flashcard progress in PostgreSQL and show session summary',
              ],
            },
            {
              id: 'US-10',
              type: 'STORY',
              title: 'Personal Notes CRUD (Create, Filter, Edit & Delete)',
              points: 3,
              goal: 'Give every authenticated student a private study notebook tied to their account.',
              tasks: [
                'Build Personal Notes REST API with strict user-ownership (IDOR) checks',
                'Build Angular note composer, tag filter bar, edit/delete actions, and clean empty state for new users',
              ],
            },
            {
              id: 'INF-03',
              type: 'INFRA',
              title: 'Dockerization, Cloud Basics, AWS EC2 Provisioning & Automated CI/CD',
              points: 5,
              goal: 'Containerize the stack with Docker, deploy Aurora Arena to AWS EC2, and automate build, test, and staging deployment on every merge.',
              tasks: [
                'Create local docker-compose.yml (PostgreSQL, Redis, local mail) and multi-stage non-root Dockerfiles for FE & BE',
                'Configure AWS IAM least-privilege roles, VPC Security Groups (ports 80/443/SSH restricted), and EC2 instance',
                'Deploy containerized FE + BE on EC2 behind Nginx/HTTPS',
                'Build automated CI/CD pipeline (GitHub Actions / GitLab CI) running lint, unit tests, Docker build, and auto-deploy to EC2 on merge to main',
              ],
            },
            {
              id: 'BUG-02',
              type: 'BUG BUFFER',
              title: 'Phase III Feature & EC2 Deployment Stabilization',
              points: 4,
              goal: 'Resolve integration bugs across Auth, Question Bank, Flashcards, Notes, and EC2 staging.',
              tasks: [
                'Fix auth refresh edge cases, flashcard keyboard focus bugs, and mobile layout glitches',
                'Close Product Owner feedback from Sprint Demos and verify live EC2 deployment health',
              ],
            },
          ],
          htPrefixes: ['HT-03', 'HT-04'],
          extraTip:
            'Demo Authentication, Question Bank, Flashcards, and Personal Notes directly on your live AWS EC2 staging URL during the Phase III Cloud & DevOps Review.',
        }),
      ],
    },
    {
      id: 'phase-4-core-dev-ai',
      title: 'IV. Core dev & AI Integration',
      description:
        'Timed Quiz, The Pressure Room (Voice AI & LLM grading), CodeMie integration, AWS S3 & extended cloud services, and Analytics & Dashboards.',
      children: [
        buildPhaseMaterialsPage(
          'phase-4-ai-materials',
          'IV. Core dev & AI Integration',
          'Study these AI engineering, CodeMie workflow, extended AWS services, and real-time streaming guides for Phase IV:',
          [
            `## AI Integration & CodeMie Workflows`,
            `- [AI-Augmented Development — LLM Fundamentals, Prompting & Context](#ai-foundations-context)`,
            `- [AI-Augmented Development — AI Coding Harnesses & Workflows](#ai-coding-workflows)`,
            `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
            ``,
            `## AWS S3 & Extended Cloud Services`,
            `- [Cloud & DevOps — AWS Services & Infrastructure as Code (S3, CloudFront, Lambda, Secrets Manager, CloudWatch)](#cloud-aws-services)`,
            `- [Databases — NoSQL, MongoDB & Redis](#db-nosql-redis)`,
          ].join('\n')
        ),
        buildPhaseAdditionalMaterialsPage('phase-4-ai-additional-materials', 'IV. Core dev & AI Integration'),
        buildAuroraArenaPhaseHomeTask({
          id: 'phase-4-ai-home-task',
          title: 'Home Task',
          phaseBadge: 'Phase IV · Core Dev & AI Integration',
          vision:
            'Elevate **Aurora Arena** into a full AI-augmented, data-driven platform—shipping **Timed Quiz**, **The Pressure Room** (Voice AI & LLM grading), **CodeMie** SDLC integration, **AWS S3 & managed cloud services**, and complete **Analytics & Dashboards** for Candidates, Mentors, and Admins.',
          scopeBullets: [
            '**Timed Quiz Engine:** Start Lobby (Round 1–3 selector & 2/3/5 min limit), 1-second countdown timer, auto-submit at `00:00`, deterministic Single & Multiple Choice grading in a PostgreSQL ACID transaction.',
            '**The Pressure Room (Voice AI & Grading):** Microphone recording + Whisper Speech-to-Text + Keyboard fallback, XML-sandboxed LLM `/10` rubric grading (Accuracy/Depth/Clarity + missed keywords + Round 2 follow-up), backend SSE proxy, and prompt-injection guardrails.',
            '**CodeMie Integration:** Repository RAG onboarding, custom CodeMie PR Review Agent, automated Test Generation Skills, and AI-assisted documentation/audit workflows.',
            '**S3 & Other Cloud Services:** AWS **S3** (static frontend hosting / media uploads) + **CloudFront CDN**, **Secrets Manager** (zero secrets in Git), **ElastiCache (Redis)**, **Lambda + EventBridge + SES** (scheduled weekly Readiness digest), and **CloudWatch** structured logs & alarms.',
            '**Analytics & Dashboards:** Normalized Readiness Score (`20%` Flashcards, `35%` Quiz, `45%` Pressure Room), 5-topic Skill Radar, AI Study Plan, Learning Roadmap, Live Audience Blitz Quiz, Mentor Cohort Dashboard (1–5 KC feedback + Draft questions), and Admin Governance Panel.',
          ],
          epicSummary:
            'Advanced Feature, AI Augmentation, Extended AWS Services, and Analytics/Dashboards backlog derived from EPIC-03, EPIC-04, and Mentor/Admin stories.',
          backlogItems: [
            {
              id: 'US-05',
              type: 'STORY',
              title: 'Timed Quiz Runner with Countdown Timer & ACID Grading',
              points: 5,
              goal: 'Deliver timed Single & Multiple Choice exam rounds with atomic server-side scoring.',
              tasks: [
                'Build Start Lobby with Round selector (1–3) and time limit (2/3/5 min)',
                'Implement 1-second countdown timer, auto-submit at 00:00, and End Quiz confirmation',
                'Grade Single & Multiple Choice answers inside a PostgreSQL transaction and persist per-topic scores',
              ],
            },
            {
              id: 'US-06',
              type: 'STORY',
              title: 'The Pressure Room: Voice Recording, Speech-to-Text & LLM /10 Grading',
              points: 5,
              goal: 'Provide realistic spoken mock interviews with calibrated AI rubric feedback and Round 2 follow-up.',
              tasks: [
                'Capture microphone audio with MediaRecorder, transcribe via Whisper Speech-to-Text, and support Keyboard-Only fallback',
                'Build backend POST /api/pressure-room/evaluate SSE proxy with XML-sandboxed prompts, timeouts, and graceful fallback',
                'Render Score / 10, Accuracy/Depth/Clarity breakdown, matched/missed keywords, and Round 2 follow-up question',
              ],
            },
            {
              id: 'AI-CM-01',
              type: 'INFRA',
              title: 'CodeMie Integration: Repo RAG, PR Review Agent & Test Generation Skills',
              points: 4,
              goal: 'Embed disciplined AI-native engineering into the team SDLC using EPAM CodeMie.',
              tasks: [
                'Connect the Aurora Arena repository to CodeMie Knowledge Base / Repo RAG',
                'Configure a custom CodeMie PR Review Agent enforcing architecture, TypeScript strictness, and OWASP checks',
                'Create reusable CodeMie Skills/Rules for generating Angular & NestJS unit tests',
              ],
            },
            {
              id: 'INF-05',
              type: 'INFRA',
              title: 'AWS S3, CloudFront, Secrets Manager, Lambda Digest & CloudWatch',
              points: 5,
              goal: 'Expand from basic EC2 hosting to production AWS managed services with zero hardcoded secrets.',
              tasks: [
                'Host the Angular SPA on AWS S3 + CloudFront CDN (and configure S3 bucket for uploads/exports)',
                'Move all DB, JWT, and LLM API keys into AWS Secrets Manager / Parameter Store',
                'Configure EventBridge + AWS Lambda + SES for scheduled weekly Readiness digest emails and CloudWatch error alarms',
              ],
            },
            {
              id: 'US-08',
              type: 'STORY',
              title: 'Candidate Analytics, Normalized Readiness Score, Skill Radar & AI Study Plan',
              points: 5,
              goal: 'Give candidates clear, data-backed visibility into their interview readiness.',
              tasks: [
                'Compute normalized Readiness (20% Flashcards, 35% Quiz, 45% Pressure Room) starting cleanly at 0%',
                'Build 5-topic Skill Radar chart, pillar breakdown KPI strip, session history graph, and 11-track Learning Roadmap',
                'Generate and persist personalized 3-step AI Study Plans targeting weakest domains',
              ],
            },
            {
              id: 'US-11',
              type: 'STORY',
              title: 'Live Audience Blitz Quiz & Mentor / Admin Dashboards',
              points: 5,
              goal: 'Complete stakeholder, Mentor, and Admin dashboards for full multi-role governance and Demo Day.',
              tasks: [
                'Build Live Blitz Quiz (6-char room code, guest join, real-time leaderboard)',
                'Build Mentor Cohort Dashboard (student Readiness roster, 1–5 KC feedback notes, Draft question submission)',
                'Build Admin Governance Panel (role updates, session revocation, Draft→Published approval, Audit Log export)',
              ],
            },
            {
              id: 'BUG-03',
              type: 'BUG BUFFER',
              title: 'Phase IV AI Prompt Calibration, Streaming & Dashboard Stabilization',
              points: 5,
              goal: 'Ensure reliable LLM JSON outputs, clean mic/browser handling, and synchronized dashboard charts.',
              tasks: [
                'Calibrate grading prompts across weak/partial/strong answers and verify prompt-injection defenses',
                'Fix SSE streaming edge cases across Chrome, Firefox, and Safari and verify empty initial states',
              ],
            },
          ],
          htPrefixes: ['HT-05'],
          extraTip:
            'Verify that Secrets Manager injects all runtime keys cleanly, CodeMie PR reviews run on real PRs, and Pressure Room handles AI provider timeouts gracefully.',
        }),
      ],
    },
    {
      id: 'phase-5-audit-optimization',
      title: 'V. Audit & optimization',
      description:
        'Performance optimization across Frontend (Angular), Backend (NestJS), SQL (EXPLAIN ANALYZE & indexes), Redis Cache-Aside tuning, load testing, and OWASP security verification.',
      children: [
        buildPhaseMaterialsPage(
          'phase-5-audit-materials',
          'V. Audit & optimization',
          'Use these performance optimization, profiling, and security verification guides during Phase V:',
          [
            `## Performance Optimization & Profiling`,
            `- [Frontend (Angular) — Architecture, State & Performance](#fe-architecture-perf)`,
            `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
            `- [Databases — SQL & PostgreSQL (Indexes & EXPLAIN ANALYZE)](#db-sql-postgresql)`,
            `- [Databases — NoSQL, MongoDB & Redis (Cache-Aside & TTL)](#db-nosql-redis)`,
            ``,
            `## Security Audit (OWASP Top 10 & LLM Top 10)`,
            `- [Security — Frontend Security (OWASP Top 10)](#sec-frontend-owasp)`,
            `- [Security — Backend Security (OWASP Top 10)](#sec-backend-owasp)`,
            `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
          ].join('\n')
        ),
        buildPhaseAdditionalMaterialsPage('phase-5-audit-additional-materials', 'V. Audit & optimization'),
        buildAuroraArenaPhaseHomeTask({
          id: 'phase-5-audit-home-task',
          title: 'Home Task',
          phaseBadge: 'Phase V · Performance Optimization & Security Audit',
          vision:
            'Systematically **measure, profile, and optimize** every layer of **Aurora Arena**—eliminating slow SQL queries, improving Redis cache hit ratios, trimming Angular bundle size to achieve Lighthouse `>90`, proving throughput under `k6` load testing, and verifying OWASP Top 10 defenses.',
          scopeBullets: [
            '**Database & SQL Optimization:** Profile top endpoints with `EXPLAIN ANALYZE`, eliminate N+1 queries, add B-Tree / Composite / GIN indexes, and tune PostgreSQL connection pooling.',
            '**Redis Cache-Aside & Backend Throughput:** Optimize Redis cache keys, TTLs, and deterministic invalidation on writes; enable response compression and pagination; run `k6` load tests recording before/after p50/p95/p99 latency.',
            '**Frontend (Angular) Performance:** Enforce `ChangeDetectionStrategy.OnPush` + Signals, lazy-load heavy routes/charts with `@defer`, optimize images with `NgOptimizedImage`, eliminate RxJS/DOM listener memory leaks, and hit Lighthouse Performance `>90`.',
            '**OWASP Top 10 & LLM Security Verification:** Validate IDOR ownership checks, Helmet CSP/HSTS, strict CORS, brute-force rate limiting on `/auth/login`, `npm audit` clean status, and AI prompt-injection defenses.',
          ],
          epicSummary:
            'Dedicated Performance Optimization & Audit Sprint: every optimization must be backed by measurable **Before vs. After** evidence.',
          backlogItems: [
            {
              id: 'PERF-DB-01',
              type: 'STORY',
              title: 'SQL Query Profiling, N+1 Elimination & Index Optimization',
              points: 5,
              goal: 'Replace sequential scans with targeted indexes and cut database query latency on hot endpoints.',
              tasks: [
                'Run EXPLAIN ANALYZE on Question Bank search, Quiz grading, and Dashboard analytics queries',
                'Add composite and GIN indexes in versioned migrations and eliminate N+1 ORM queries',
                'Document before/after execution plans and query timings in the Audit Report',
              ],
            },
            {
              id: 'PERF-CACHE-01',
              type: 'STORY',
              title: 'Redis Cache-Aside Tuning, Compression & k6 Load Testing',
              points: 5,
              goal: 'Improve backend throughput and verify stable p95 latency under concurrent Demo Day load.',
              tasks: [
                'Tune Redis Cache-Aside keys, TTLs, and write-through invalidation for Question Bank and Readiness summaries',
                'Enable gzip/brotli compression and enforce pagination limits on list endpoints',
                'Run k6 load test scripts simulating concurrent users and record before/after p95 latency and error rate',
              ],
            },
            {
              id: 'PERF-FE-01',
              type: 'STORY',
              title: 'Angular Bundle Optimization, Leak Prevention & Lighthouse >90',
              points: 5,
              goal: 'Deliver fast initial load (LCP/INP/CLS) and zero memory leaks across all Angular views.',
              tasks: [
                'Audit components for OnPush + Signals, add @defer for heavy charts/drawers, and apply NgOptimizedImage',
                'Verify zero unsubscribed RxJS streams or dangling event listeners using Chrome DevTools Memory profiler',
                'Run Lighthouse audits on production build and optimize until Performance/Best Practices scores exceed 90',
              ],
            },
            {
              id: 'SPK-05',
              type: 'SPIKE',
              title: 'OWASP Top 10 & LLM Security Verification Pass',
              points: 4,
              goal: 'Confirm zero high/critical security vulnerabilities remain before pre-production UAT.',
              tasks: [
                'Execute OWASP Top 10 & LLM Top 10 checklist (IDOR cross-account tests, XSS, CSRF, rate limits, security headers)',
                'Run npm audit / dependency scan and resolve all high/critical advisories',
                'Publish concise Performance & Security Audit Report with before/after benchmarks',
              ],
            },
          ],
          htPrefixes: ['HT-06'],
          extraTip:
            'Keep screenshots of your before/after SQL EXPLAIN ANALYZE plans, Lighthouse scores, and k6 p95 charts—they are your strongest technical interview proof points.',
        }),
      ],
    },
    {
      id: 'phase-6-uat-launch',
      title: 'VI. UAT & Launch',
      description:
        'Pre-production UAT walkthroughs, dedicated bug-fix stabilization, automated test regression, production release tagging, and Final Demo Day.',
      children: [
        buildPhaseMaterialsPage(
          'phase-6-uat-materials',
          'VI. UAT & Launch',
          'Review these testing, release, and observability guides ahead of Pre-Production UAT and Final Demo Day:',
          [
            `## Automated Testing & Regression`,
            `- [Frontend (Angular) — Architecture, State & Performance (Unit Testing)](#fe-architecture-perf)`,
            `- [Backend (NestJS) — DI, Security, Data & Performance (Unit & E2E Testing)](#be-production-patterns)`,
            ``,
            `## Pre-Production Release & Monitoring`,
            `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations (Deployment Strategies)](#cloud-devops-foundations)`,
            `- [Cloud & DevOps — AWS Services & Infrastructure as Code (CloudWatch)](#cloud-aws-services)`,
          ].join('\n')
        ),
        buildPhaseAdditionalMaterialsPage('phase-6-uat-additional-materials', 'VI. UAT & Launch'),
        buildAuroraArenaPhaseHomeTask({
          id: 'phase-6-uat-home-task',
          title: 'Home Task',
          phaseBadge: 'Phase VI · Pre-Production UAT, Bug Fixes & Launch',
          vision:
            'Run rigorous **Pre-Production User Acceptance Testing (UAT)** with the Product Owner, resolve every blocking and high-priority bug, verify automated test suites, and ship **Aurora Arena v1.0** cleanly to production for Final Demo Day.',
          scopeBullets: [
            '**Pre-Production UAT Walkthrough:** Execute end-to-end UAT scenarios with the Product Owner across **Candidate**, **Mentor**, **Admin**, and **Live Blitz Guest** flows on the pre-production environment.',
            '**Bug Fixes & Stabilization:** Triage and close all P0/P1 UAT defects, polish cross-browser & mobile edge cases, and verify zero console errors or `5xx` responses in CloudWatch logs.',
            '**Automated Test Regression:** Ensure green unit, integration, and E2E happy-path test suites in CI/CD before tagging the release.',
            '**Production Cutover & Final Demo:** Lock down production security rules & secrets, tag `v1.0`, verify zero-downtime deployment, and complete a full Demo Day dress rehearsal.',
          ],
          epicSummary:
            'Pre-Production UAT, Bug-Fix Stabilization, and Production Release backlog.',
          backlogItems: [
            {
              id: 'UAT-01',
              type: 'STORY',
              title: 'Pre-Production UAT Execution & Cross-Role Regression Checklist',
              points: 5,
              goal: 'Validate every user story against Product Owner Acceptance Criteria on pre-production.',
              tasks: [
                'Run full UAT script covering Registration/Login, Question Bank, Flashcards, Timed Quiz, Pressure Room, Notes, Analytics, Blitz, Mentor, and Admin flows',
                'Log all discovered defects with clear repro steps and P0–P3 priorities on the Scrum board',
                'Verify automated unit, integration, and E2E happy-path tests are green in CI',
              ],
            },
            {
              id: 'BUG-05',
              type: 'BUG BUFFER',
              title: 'Pre-Production UAT Bug Fixes & Demo Day Stabilization',
              points: 10,
              goal: 'Close all P0/P1 Product Owner UAT findings and polish UX for a flawless Final Demo.',
              tasks: [
                'Fix all critical and high-priority UAT defects and re-verify fixes with the Product Owner',
                'Resolve cross-browser (Chrome/Firefox/Safari) and mobile responsiveness edge cases',
                'Complete 60-minute Demo Day dress rehearsal including live Voice AI Pressure Room & Audience Blitz Quiz',
              ],
            },
            {
              id: 'INF-06',
              type: 'INFRA',
              title: 'Production Security Rules Lock-Down, Release v1.0 Tag & Launch',
              points: 5,
              goal: 'Ship Aurora Arena v1.0 to production with verified monitoring, health probes, and zero leaked secrets.',
              tasks: [
                'Audit and deploy final production security rules, CORS allow-lists, and Secrets Manager values',
                'Verify zero secrets in Git history and clean CloudWatch logs / /health probes',
                'Tag release v1.0 and verify zero-downtime production deployment on the live URL',
              ],
            },
          ],
          htPrefixes: ['HT-07'],
          extraTip:
            'Rehearse your 5-minute vertical-slice demo on the live production URL—never on localhost—and confirm all UAT tickets are signed off by the Product Owner.',
        }),
      ],
    },
  ];
}
