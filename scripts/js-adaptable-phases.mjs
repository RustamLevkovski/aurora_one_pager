export function buildJsAdaptableProjectModule({
  buildPhaseMaterialsPage,
  buildAuroraArenaPhaseHomeTask,
}) {
  return {
    id: 'module-1-adaptable-project',
    title: 'II - VI. Aurora Adaptable Framework Project',
    description:
      'Reusable, stack-adaptable JS/TS Fullstack project schema (Phases II–VI) enabling any location or Education Lead to plug in their target stack (e.g., React/Express/GCP, Vue/Fastify/Azure, Next.js/PostgreSQL/AWS) while preserving Aurora’s proven 6-week delivery engine.',
    children: [
      {
        id: 'adaptable-overview-and-stack',
        title: 'Adaptable Project Schema & Tech Stack Configuration',
        audience: 'all',
        sourceFile: 'Aurora Adaptable JS Framework',
        markdown: [
          `> **Aurora Adaptable JS/TS Fullstack Framework** — A reusable, stack-independent blueprint of **Phases II–VI** designed for the entire JavaScript/TypeScript Discipline. Keep Aurora’s proven 6-week cadence, Shared Learning Opportunities, AI workflows, and quality gates—simply substitute your location’s target JS tech stack below.`,
          ``,
          `:::tip`,
          `**How to Adapt in 15 Minutes (For Location Leads & Coordinators):**`,
          `1. Pick your local values for the **6 Stack Slots** in the table below (e.g., \`React 19 + Express.js + PostgreSQL + GCP\`).`,
          `2. Choose a realistic domain project with **3 user roles**, **complex forms**, **core data workflows**, **one AI/real-time flagship feature**, and an **analytics view** (or reuse Aurora Arena’s domain).`,
          `3. Run **Phases II–VI** below verbatim—every milestone, shared-learning task, code review gate, and Friday Weekly Release (\`v0.1.0\` → \`v1.0.0\`) works identically regardless of framework or cloud provider.`,
          `:::`,
          ``,
          `## 1. Configurable JS/TS Tech Stack Slots`,
          ``,
          `| Stack Slot | Default Reference (Aurora Arena) | Example Preset B (React / Express / GCP) | Example Preset C (Vue / Fastify / Azure) | Example Preset D (Next.js Fullstack) |`,
          `|---|---|---|---|---|`,
          `| **\`{{JS_FRONTEND}}\`** | Angular 19+ (Standalone, Signals) | **React 19 + Vite + TypeScript** | **Vue 3 + Pinia + TypeScript** | **Next.js 15 App Router (React)** |`,
          `| **\`{{JS_BACKEND}}\`** | NestJS (TypeScript) | **Express.js + TypeScript** | **Fastify + TypeScript** | **Next.js Route Handlers / NestJS** |`,
          `| **\`{{DATABASE}}\`** | PostgreSQL + TypeORM / Prisma | **PostgreSQL + Prisma / Drizzle** | **PostgreSQL / MongoDB (Mongoose)** | **PostgreSQL + Prisma** |`,
          `| **\`{{CLOUD_PROVIDER}}\`** | AWS (EC2 + Amazon RDS) | **Google Cloud (Compute Engine / Cloud Run + Cloud SQL)** | **Microsoft Azure (VM / Container Apps + Azure PostgreSQL)** | **AWS / GCP / Vercel + Managed DB** |`,
          `| **\`{{CI_PLATFORM}}\`** | GitLab CI / GitHub Actions | **GitLab CI / GitHub Actions** | **Azure Pipelines / GitHub Actions** | **GitHub Actions / GitLab CI** |`,
          `| **\`{{AI_PLATFORM}}\`** | EPAM CodeMie | **EPAM CodeMie** *(or approved AI platform)* | **EPAM CodeMie** *(or approved AI platform)* | **EPAM CodeMie** *(or approved AI platform)* |`,
          ``,
          `---`,
          ``,
          `## 2. Where to Find Stack-Specific Educational Materials`,
          ``,
          `All JS Discipline guides are already included in **Educational Materials**—point your cohort to the matching guides for your chosen preset:`,
          `- **Language Core (All Presets):** [JS Core](#js-fundamentals-scope) · [TS Core](#ts-types-generics)`,
          `- **Frontend Options:** [Angular](#fe-getting-started) · [React.js](#react-core-hooks) · [Vue.js](#vue-core-reactivity) · [Next.js Fullstack](#nextjs-app-router-rsc)`,
          `- **Backend Options:** [NestJS](#be-nodejs-core) · [Express.js](#express-core-middleware)`,
          `- **Data & Containers (All Presets):** [SQL & PostgreSQL](#db-sql-postgresql) · [NoSQL & Redis](#db-nosql-redis) · [Docker Step-by-Step Practical Guide](#edu-docker-step-by-step)`,
          `- **Cloud, AI & Security (All Presets):** [Cloud & DevOps Foundations](#cloud-devops-foundations) · [AI-Augmented Development](#ai-foundations-context) · [EPAM CodeMie Guide](#codemie-assistants-skills) · [Frontend OWASP](#sec-frontend-owasp) · [Backend OWASP](#sec-backend-owasp) · [AI Security (OWASP Top 10 for LLMs)](#sec-ai-owasp-llm)`,
          ``,
          `---`,
          ``,
          `## 3. Non-Negotiable Framework Invariants (Never Remove When Adapting)`,
          ``,
          `No matter which JS stack or cloud provider you select, **keep these 5 Aurora invariants intact**:`,
          `1. **Shared Learning Opportunities:** Every student must independently practice **Full-Stack Architecture (Phase II)**, **Core Authentication Security (Phase III)**, **Docker & Personal Cloud Deployment (Phase III)**, **Human-in-the-Loop AI Workflows (Phases IV–V)**, and **Individual Performance & Security Audits (Phase VI)**—while splitting plain boilerplate and CRUD features across the team.`,
          `2. **Fullstack Engineers (Not Siloed FE/BE):** Every student writes TypeScript across UI, API, database migrations, and cloud configuration.`,
          `3. **Mandatory Cloud Billing Guardrail:** Every student sets up a **\`$1\` Zero-Spend Budget Alert** (AWS Budgets / GCP Billing Budgets / Azure Cost Alerts) before provisioning personal cloud resources.`,
          `4. **Weekly Formal Releases (\`v0.1.0\` → \`v1.0.0\`):** Every Friday ships a signed-off Release Ticket (Team Lead + Peer/QA + Product Owner) verified with a 15-minute smoke test.`,
          `5. **Human-Owned Quality & Security:** AI accelerates boilerplate, but human teammates own code reviews, OWASP Top 10 / OWASP LLM Top 10 defenses, and final merge approval.`,
        ].join('\n'),
      },
      {
        id: 'adapt-phase-2',
        title: 'II. Foundation & Setup (Adaptable)',
        description:
          'Week 2: Monorepo setup, independent {{JS_FRONTEND}}, {{JS_BACKEND}}, and {{DATABASE}} architecture & skeleton implementations, Wednesday team alignment, Thursday Mentor defense, and Release v0.1.0.',
        children: [
          buildPhaseMaterialsPage(
            'adapt-phase-2-materials',
            'II. Foundation & Setup (Adaptable)',
            'Select the reference guides matching your chosen `{{JS_FRONTEND}}`, `{{JS_BACKEND}}`, and `{{DATABASE}}` stack:',
            [
              `## Repository, Standards & Weekly Releases`,
              `- [GitLab Monorepo Setup & Weekly Release Guide](#help-gitlab-monorepo-release)`,
              `- [Code Review, Code Smells & Golden Standards](#help-code-review-golden-standards)`,
              ``,
              `## Choose Your Frontend & Backend Stack Guides`,
              `- **Frontend (\`{{JS_FRONTEND}}\`):** [Angular](#fe-getting-started) · [React.js](#react-core-hooks) · [Vue.js](#vue-core-reactivity) · [Next.js](#nextjs-app-router-rsc)`,
              `- **Backend (\`{{JS_BACKEND}}\`):** [NestJS](#be-nestjs-pipeline) · [Express.js](#express-core-middleware)`,
              `- **Database (\`{{DATABASE}}\`):** [SQL & PostgreSQL](#db-sql-postgresql) · [NoSQL & Redis](#db-nosql-redis)`,
            ].join('\n')
          ),
          buildAuroraArenaPhaseHomeTask({
            id: 'adapt-phase-2-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase II (Adaptable) · Foundation, Architecture & First Weekly Release',
            skipCollect: true,
            vision: [
              'Build and agree on the full-stack technical foundation of `{{PROJECT_NAME}}` using your chosen `{{JS_FRONTEND}}`, `{{JS_BACKEND}}`, and `{{DATABASE}}` stack before feature sprints begin:',
              '',
              '- **Independent Full-Stack Architecture Practice:** Every student independently designs and implements local UI, API, and database skeletons plus live end-to-end connectivity.',
              '- **Evidence-Based Team Alignment:** On Wednesday, the entire team compares all proposals, chooses one unified architecture, and documents the engineering trade-offs.',
              '- **Mentor Defense & First Formal Release:** On Thursday, the team defends the unified architecture before Mentors, and on Friday ships Release `v0.1.0` into `main`.',
            ].join('\n'),
            scopeBullets: [
              '\n### Team Scope *(Shared Repository Setup & Friday Release)*\n\n- **Monorepo & Code Quality Standards:** Configure one repository (`/frontend`, `/backend`, `/docs`) with a protected `main` branch, Merge Request template, shared TypeScript config, ESLint, Prettier, and pre-commit hooks.\n- **Unified Architecture Decision & First Release:** Converge on one agreed architecture on Wednesday, defend it before Mentors on Thursday, and ship Release `v0.1.0` on Friday.',
              '\n### Individual / Shared Scope *(Implemented by Every Student Mon – Wed)*\n\n- **Frontend Architecture & Skeleton (`{{JS_FRONTEND}}`):** Create an architecture diagram and local UI shell with responsive layouts, lazy-loaded core routes, and reusable interface components.\n- **Backend Architecture & Skeleton (`{{JS_BACKEND}}`):** Create a layered architecture diagram (Routes/Controllers → Services → Data Access) and local API skeleton with request validation, error handling, API docs, and a `/health` endpoint.\n- **Database Schema & Live Connectivity (`{{DATABASE}}`):** Design a normalized schema from project mock data, write repeatable migrations and seed scripts, and verify live **UI ↔ API ↔ Database** connectivity *(run natively with Node.js — Docker starts in Phase III)*.',
              '\n### Weekly Execution Schedule (Mon → Fri)\n\n| When | Who | Focus | Deliverable |\n|---|---|---|---|\n| **Mon – Wed AM** | **Every Student** *(individually on local branch)* | Design architecture diagrams and build local `{{JS_FRONTEND}}`, `{{JS_BACKEND}}`, and `{{DATABASE}}` skeletons with live connectivity. | Working local UI ↔ API ↔ Database stack plus architecture and schema diagrams. |\n| **Wed PM** | **Entire Team** *(group call)* | Compare every student’s proposal, agree on one unified architecture, and write the engineering reasoning. | Unified architecture selection and written Architecture Decision Document. |\n| **Thursday** | **Entire Team + Mentors** *(workshop)* | Present and defend the final architecture with a live end-to-end connectivity demo. | Mentor feedback and approved architecture adjustments. |\n| **Friday** | **Entire Team + Team Lead + Product Owner** | Prepare Weekly Release `v0.1.0`, obtain Formal Sign-Off, and merge the unified foundation into `main`. | Signed-off `v0.1.0` release verified with a 15-minute smoke test. |',
            ],
            epicSummary:
              'Stack-adaptable Phase II backlog: every student builds the full-stack skeleton locally Mon–Wed, then the team converges on one unified architecture and ships Release v0.1.0.',
            backlogItems: [
              {
                id: 'ADAPT-CFG-01',
                type: 'CONFIG',
                title: 'Monorepo, Shared TypeScript Config, Linting & Branch Protection (Team-Split)',
                points: 3,
                goal: 'Standardize the shared repository for `{{JS_FRONTEND}}`, `{{JS_BACKEND}}`, and documentation from Day 1 so every Fullstack engineer shares identical strict TypeScript, formatting, and branch-protection rules.',
                tasks: [
                  'Single monorepo configured with /frontend, /backend, /docs folders, Pull/Merge Request template, and protected main branch',
                  'Shared tsconfig.base.json, ESLint, Prettier, and pre-commit hooks verified on commit',
                  '.env.example templates and 5-minute local setup instructions committed to the root README',
                ],
              },
              {
                id: 'ADAPT-ARCH-FE',
                type: 'STORY',
                title: 'Frontend Architecture Diagram & Local Skeleton in {{JS_FRONTEND}} (Every Student)',
                points: 5,
                goal: 'Every student independently designs the `{{JS_FRONTEND}}` architecture (routing, feature modules, state management, reusable components) and builds a working local application shell.',
                tasks: [
                  'Frontend architecture diagram created showing feature boundaries, route map, component hierarchy, and state flow',
                  'Local {{JS_FRONTEND}} skeleton implemented with responsive desktop/mobile layouts and lazy-loaded core pages',
                  'Reusable UI primitives (cards, badges, modal, loading and empty states) rendered with zero browser console errors',
                ],
              },
              {
                id: 'ADAPT-ARCH-BE',
                type: 'STORY',
                title: 'Backend Layered Architecture Diagram & Local API Skeleton in {{JS_BACKEND}} (Every Student)',
                points: 5,
                goal: 'Every student independently designs the layered `{{JS_BACKEND}}` server architecture and builds a working local API skeleton with request validation, centralized error handling, API documentation, and `/health`.',
                tasks: [
                  'Backend architecture diagram created showing domain modules, layered boundaries, and REST API route map',
                  'Local {{JS_BACKEND}} skeleton implemented with domain route modules, request schema validation, OpenAPI/Swagger docs, and /health endpoint',
                  'Centralized error handler and structured request logging with correlation IDs verified locally',
                ],
              },
              {
                id: 'ADAPT-ARCH-DB',
                type: 'INFRA',
                title: 'Database Schema Design, Migrations & Seed Scripts in {{DATABASE}} (Every Student)',
                points: 5,
                goal: 'Every student designs the `{{DATABASE}}` schema from provided mock data, writes versioned migrations and repeatable seed scripts, and verifies end-to-end connectivity from UI through API to the database.',
                tasks: [
                  'Normalized schema diagram designed from mock data with primary keys, relationships, and constraints',
                  'Versioned migrations and repeatable seed scripts run cleanly against {{DATABASE}} from scratch',
                  'Live UI ↔ API ↔ Database connectivity verified in the browser with zero console or CORS errors',
                ],
              },
              {
                id: 'ADAPT-ADR-01',
                type: 'SPIKE',
                title: 'Wednesday Team Alignment, Architecture Decision Document & Thursday Mentor Defense',
                points: 3,
                goal: 'Compare every student’s proposal on Wednesday, agree on one unified architecture with written trade-off argumentation, defend it before Mentors on Thursday, and ship Friday Release `v0.1.0`.',
                tasks: [
                  'Wednesday group call completed comparing all proposals and selecting one unified full-stack architecture',
                  'Architecture Decision Document committed explaining the chosen design, trade-offs, and rejected alternatives',
                  'Final architecture defended at Thursday’s Mentor Workshop and Release v0.1.0 formally signed off and merged to main on Friday',
                ],
              },
            ],
            htPrefixes: [],
            artifactsBullets: [
              '**Configured Monorepo & Quality Gates:** Standardized repository with protected `main`, strict TypeScript, ESLint, Prettier, pre-commit hooks, and 5-minute setup README.',
              '**Individual Architecture Diagrams & Local Skeletons:** Every student’s `{{JS_FRONTEND}}`, `{{JS_BACKEND}}`, and `{{DATABASE}}` diagrams backed by working local code.',
              '**Signed-Off Unified Architecture Decision Document:** Written team reasoning and resolved Mentor feedback from Thursday’s workshop.',
              '**First Signed-Off Weekly Release (`v0.1.0`):** Unified full-stack foundation merged into `main`, tagged `v0.1.0`, formally signed off, and passing a 15-minute smoke test.',
            ],
            extraTip:
              'Adapt the folder structure and ORM/router conventions to your chosen JS stack (e.g., React + Express + Prisma or Vue + Fastify + TypeORM) while keeping the Wednesday convergence and Thursday Mentor defense intact.',
          }),
        ],
      },
      {
        id: 'adapt-phase-3',
        title: 'III. Core Dev, Auth & Cloud (Adaptable)',
        description:
          'Week 3: 2 Auth/RBAC Markdown specs, Complex Registration UI + Throttled API, Individual Auth Security + Wed/Thu PR Demo Call, Docker + Personal Free-Tier {{CLOUD_PROVIDER}} Sandbox, PR CI Checks, and Release v0.2.0.',
        children: [
          buildPhaseMaterialsPage(
            'adapt-phase-3-materials',
            'III. Core Dev, Auth & Cloud (Adaptable)',
            'Reference these stack-adaptable security, Docker, and cloud guides for Phase III:',
            [
              `## Core Security, Docker & Cloud Guides`,
              `- [Phase III Materials — Expandable Auth Token Lifecycle & RBAC Matrix](#phase-3-materials)`,
              `- [Docker Step-by-Step Practical Guide (From Zero to Running Containers)](#edu-docker-step-by-step)`,
              `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
              `- [Security — Frontend OWASP Top 10](#sec-frontend-owasp)`,
              `- [Security — Backend OWASP Top 10](#sec-backend-owasp)`,
            ].join('\n')
          ),
          buildAuroraArenaPhaseHomeTask({
            id: 'adapt-phase-3-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase III (Adaptable) · Auth Security, Docker & {{CLOUD_PROVIDER}} Deployment',
            skipCollect: true,
            vision: [
              'Ship a **live, authenticated `{{PROJECT_NAME}}` application on `{{CLOUD_PROVIDER}}` connected to your managed `{{DATABASE}}`** by Friday, pairing smart team splitting with individual security and cloud mastery:',
              '',
              '- **Smart Team Split for Boilerplate:** Assigned teammates produce the 2 authentication specification Markdown documents, build the complex multi-input Registration and Sign-In screens in `{{JS_FRONTEND}}`, and scaffold the validated, rate-limited `{{JS_BACKEND}}` routes.',
              '- **Hands-On Security & Cloud for Every Student:** Every Fullstack engineer independently implements core authentication security (password hashing, tokens, OAuth, database token revocation), containerizes the app with Docker, launches a personal Free-Tier `{{CLOUD_PROVIDER}}` sandbox (`$1` billing alert) connected over TLS to an isolated database, and creates 2 Cloud/Security AI Mentor Assistants.',
              '- **Peer Selection & Production Release:** On Wednesday/Thursday the team demos all authentication Pull Requests and picks the best one to merge, defends cloud setups at Thursday’s Mentor Workshop, and ships Release `v0.2.0` on Friday.',
            ].join('\n'),
            scopeBullets: [
              '\n### Team Scope *(Assigned to 1–2 Team Members per Task)*\n\n- **2 Authentication & Access Control Markdown Documents:** Commit `docs/auth-token-lifecycle.md` and `docs/rbac-ownership-matrix.md` before coding *(reference in [Phase III Materials](#phase-3-materials))*.\n- **Complex Registration & Auth UI (`{{JS_FRONTEND}}`):** Sign In, Forgot Password, Logout, and a **complex multi-input Registration form** with cross-field and custom validation.\n- **Validated & Throttled Auth Backend (`{{JS_BACKEND}}`):** Strict server-side registration validation (`400`/`409` field errors), **endpoint rate-limiting/throttling (`429 Too Many Requests`)**, strict CORS, and security headers.\n- **Automated Pull Request Checks & Friday Release:** Automated `{{CI_PLATFORM}}` checks (`lint`, `test`, `build`) on every Pull Request + Friday production deployment *(automated Continuous Deployment optional / Phase IV)*.',
              '\n### Individual / Shared Scope *(Implemented by Every Student)*\n\n- **Core Authentication Security:** Salted `bcrypt` password hashing, 15m JWT access token + 7d rotating `HttpOnly` refresh cookie, OAuth 2.0 login, and database refresh-token revocation *(no Redis required yet)* — demonstrated on the Wed/Thu team call.\n- **Docker & Personal `{{CLOUD_PROVIDER}}` Sandbox:** Multi-stage non-root Dockerfiles + local Docker Compose + personal Free-Tier cloud instance (`<project>_<student_name>`, `$1` billing alert, locked firewall/security group) connected over TLS to an isolated database.\n- **2 New AI Mentor Assistants (`{{AI_PLATFORM}}`):** Cloud Provider Mentor (`{{CLOUD_PROVIDER}}`) + OWASP Top 10 Security Mentor.',
              '\n### Weekly Execution Schedule (Mon → Fri)\n\n| When | Who | Focus | Deliverable |\n|---|---|---|---|\n| **Mon – Wed** | **Assigned Team Members** *(1–2 students per task)* | Write the 2 Auth & RBAC `.md` docs, build the complex Registration UI, scaffold the validated/throttled Auth API, and configure automated Pull Request checks. | 2 signed-off `.md` specs, complex Registration UI + throttled API, and green PR checks. |\n| **Mon – Wed** | **Every Student** *(individually on own branch & cloud account)* | Implement core Auth Security, containerize with Docker, launch a personal Free-Tier `{{CLOUD_PROVIDER}}` sandbox connected to `{{DATABASE}}`, and create 2 AI Mentor Assistants. | Personal Auth PR, live personal cloud sandbox, and 2 configured AI Mentor Assistants. |\n| **Wed / Thu** | **Entire Team** *(group call)* | Every student demos their Authentication Security Pull Request; team compares approaches and selects the winning PR. | Selected Authentication Security PR merged into `main`. |\n| **Thursday** | **Entire Team + Mentors** *(workshop)* | Each student presents their Docker, `{{CLOUD_PROVIDER}}` security, database TLS connection, and CI workflow for Mentor review. | Mentor feedback collected and fixes applied. |\n| **Friday** | **Entire Team + Team Lead + Product Owner** | Prepare Weekly Release `v0.2.0`, obtain Formal Sign-Off, and deploy to Production `{{CLOUD_PROVIDER}}`. | Live authenticated app on Production `{{CLOUD_PROVIDER}}` + `{{DATABASE}}` with zero console/5xx errors. |',
            ],
            epicSummary:
              'Stack-adaptable Phase III backlog covering 2 Auth/RBAC specs, complex Registration UI, server-side validation & throttling, individual Auth Security, Docker, personal {{CLOUD_PROVIDER}} deployment, and PR CI checks.',
            backlogItems: [
              {
                id: 'ADAPT-SPK-01',
                type: 'SPIKE',
                title: 'Authentication Token Lifecycle & Role-Based Access Control Specification (2 MD Docs)',
                points: 2,
                goal: [
                  'Produce **two clear Markdown documents** before merging authentication code so every Fullstack engineer follows one unified security contract (reference: [Phase III Materials](#phase-3-materials)):',
                  '',
                  '1. **`docs/auth-token-lifecycle.md`:** Explains 15m access tokens, 7d rotating `HttpOnly` refresh cookies, and database refresh-token revocation on logout/role change.',
                  '2. **`docs/rbac-ownership-matrix.md`:** Defines role hierarchy (`User/Candidate`, `Reviewer/Mentor`, `Admin`), endpoint permissions, and record-ownership rules.',
                ].join('\n'),
                tasks: [
                  'docs/auth-token-lifecycle.md and docs/rbac-ownership-matrix.md committed to the repository',
                  'Both Markdown documents reviewed and signed off by the Team Lead before Auth Pull Requests merge',
                ],
              },
              {
                id: 'ADAPT-AUTH-UI',
                type: 'STORY',
                title: 'Complex Registration Form & Auth UI Screens in {{JS_FRONTEND}} (Team-Split)',
                points: 4,
                goal: 'Build reusable Sign In, Forgot Password, Logout, and a **complex multi-input Registration form** (text, password + strength meter + confirm password, select dropdowns, radio/checkbox group, optional URL input, required consent checkbox) with cross-field validation and clear mapping of server `400`/`409`/`429` errors.',
                tasks: [
                  'Sign In, Forgot Password, Logout, and complex multi-input Registration screens built in {{JS_FRONTEND}}',
                  'Cross-field password match, strong password policy, email/URL validation, required consent, and server error (400/409/429) handling verified with zero console errors',
                ],
              },
              {
                id: 'ADAPT-AUTH-BE',
                type: 'STORY',
                title: 'Auth Routes, Server-Side Registration Validation, Throttling & Security Headers in {{JS_BACKEND}} (Team-Split)',
                points: 4,
                goal: 'Scaffold authentication routes in `{{JS_BACKEND}}` with strict server-side schema validation (rejecting invalid fields, weak passwords, unknown properties, or duplicate emails with `400`/`409`), rate-limiting/throttling (`429 Too Many Requests`), Helmet security headers, and strict CORS.',
                tasks: [
                  'Auth endpoints validate all registration fields server-side and return structured 400/409 error responses',
                  'Rate-limiting/throttling protects registration, login, and password-reset endpoints and returns 429 Too Many Requests when exceeded',
                  'Helmet security headers and strict CORS allow-list verified against localhost and {{CLOUD_PROVIDER}} URL',
                ],
              },
              {
                id: 'ADAPT-AUTH-SEC',
                type: 'STORY',
                title: 'Core Authentication Security: bcrypt, JWT, OAuth & DB Token Revocation (Every Student)',
                points: 5,
                goal: 'Every student independently implements salted `bcrypt` password hashing, 15m JWT + 7d rotating `HttpOnly` refresh cookies with silent refresh, OAuth 2.0 login, and database refresh-token revocation — then opens a Pull Request, demos it on the Wed/Thu team call, and selects the winning PR to merge.',
                tasks: [
                  'Passwords hashed with bcrypt (cost 12); password hashes never leak in API responses',
                  '15m JWT + 7d rotating HttpOnly/Secure/SameSite refresh cookie + silent refresh + OAuth 2.0 + database token revocation verified end-to-end',
                  'Pull Request opened, demoed on the Wed/Thu team call, and winning implementation merged into main',
                ],
              },
              {
                id: 'ADAPT-CLOUD-01',
                type: 'INFRA',
                title: 'Docker Containerization, Personal {{CLOUD_PROVIDER}} Sandbox & PR CI Checks (Every Student)',
                points: 8,
                goal: 'Every student containerizes the app (see [Docker Step-by-Step Practical Guide](#edu-docker-step-by-step)), provisions a personal Free-Tier `{{CLOUD_PROVIDER}}` sandbox with a mandatory `$1` billing alert and TLS database connection, protects `main` with automated Pull Request checks (`lint`, `test`, `build`), and defends the setup at Thursday’s Mentor Workshop.',
                tasks: [
                  'Multi-stage non-root Dockerfiles and docker-compose.yml / docker-compose.prod.yml run cleanly locally',
                  'Personal Free-Tier {{CLOUD_PROVIDER}} instance launched with $1 billing alert, least-privilege IAM, restricted firewall, and encrypted TLS connection to isolated {{DATABASE}}',
                  'Automated {{CI_PLATFORM}} pipeline runs lint, unit tests, and build on every PR; cloud workflow presented at Thursday’s Workshop; Release v0.2.0 signed off and live on Friday',
                ],
              },
            ],
            htPrefixes: [],
            artifactsBullets: [
              '**2 Signed-Off Specification Markdown Documents:** `docs/auth-token-lifecycle.md` and `docs/rbac-ownership-matrix.md`.',
              '**Complex Registration Form & Throttled Auth API:** Multi-input `{{JS_FRONTEND}}` Registration form paired with strict `{{JS_BACKEND}}` server validation (`400`/`409`) and rate-limiting (`429 Too Many Requests`).',
              '**Individual Auth Security Pull Requests & Winning Merged PR:** One Pull Request per student demoed on the Wed/Thu team call plus the chosen implementation merged into `main`.',
              '**Production-Ready Docker Configuration & Live Personal `{{CLOUD_PROVIDER}}` Sandboxes:** Non-root Dockerfiles, Docker Compose setup, and each student’s Free-Tier cloud instance (`$1` alert) connected over TLS to `{{DATABASE}}`.',
              '**Automated PR Verification Pipeline & 2 New AI Mentor Assistants:** Green `lint`/`test`/`build` checks on Pull Requests plus personal Cloud and OWASP Security Mentor Assistants.',
              '**Signed-Off Release (`v0.2.0`) Live on `{{CLOUD_PROVIDER}}`:** Authenticated production application verified with zero console or server errors.',
            ],
            extraTip:
              'On GCP you can map EC2 + RDS to Compute Engine (or Cloud Run) + Cloud SQL; on Azure map to Azure VM (or Container Apps) + Azure Database for PostgreSQL. Keep the $1 billing alert mandatory on every cloud!',
          }),
        ],
      },
      {
        id: 'adapt-phase-4',
        title: 'IV. Core Dev & AI Integration (Adaptable)',
        description:
          'Week 4: Stack-specific {{JS_FRONTEND}} & {{JS_BACKEND}} AI Code Generation Assistants, Git Pusher Workflow, Human-in-the-Loop Code Review, Core Domain Features, User Profile & 3-Role Access Control, and Release v0.3.0.',
        children: [
          buildPhaseMaterialsPage(
            'adapt-phase-4-materials',
            'IV. Core Dev & AI Integration (Adaptable)',
            'Reference these AI workflow, code-review, and stack guides for Phase IV:',
            [
              `## AI Workflow & Human Code Review`,
              `- [EPAM CodeMie Guide — Getting Started, Assistants & Skills](#codemie-assistants-skills)`,
              `- [EPAM CodeMie Guide — Aurora GitLab Cloud Workflow](#codemie-gitlab-workflow)`,
              `- [Code Review, Code Smells & Golden Standards](#help-code-review-golden-standards)`,
              `- [AI-Augmented Development — AI Coding Harnesses & Workflows](#ai-coding-workflows)`,
            ].join('\n')
          ),
          buildAuroraArenaPhaseHomeTask({
            id: 'adapt-phase-4-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase IV (Adaptable) · AI Code Generation Workflow & Core Feature Delivery',
            skipCollect: true,
            vision: [
              'Transition from Q&A mentor assistants to an **automated AI-assisted development workflow in `{{AI_PLATFORM}}`** while keeping **100% human code review owned by students** and shipping `{{PROJECT_NAME}}`’s core domain features live on `{{CLOUD_PROVIDER}}`:',
              '',
              '- **Stack-Tuned AI Code Generation & Git Integration:** Build dedicated `{{JS_FRONTEND}}` and `{{JS_BACKEND}}` Code Generation Assistants plus a Git Pusher Assistant wired into a plain AI workflow.',
              '- **Student-Owned Code Review:** Every student manually reviews, tests, and refines every AI-generated Pull/Merge Request before merging to `main`.',
              '- **Core Features, User Profile & 3 User Roles:** Ship the primary searchable catalog, interactive workflow, owner-scoped private records, User Profile (with anti-escalation protection), and 3-role access control in Release `v0.3.0`.',
            ].join('\n'),
            scopeBullets: [
              '\n### Team Scope *(Assigned to 1–2 Team Members per Feature)*\n\n- **Core Searchable Catalog & Interactive Feature:** Paginated, filterable domain catalog and primary interactive workflow persisted in `{{DATABASE}}`.\n- **Owner-Scoped Private Records & User Profile:** Private user-owned CRUD records (verified against cross-user access) plus User Profile page (verified against self-role escalation).\n- **End-to-End 3-Role Access Control:** Three distinct roles enforced across `{{DATABASE}}`, `{{JS_BACKEND}}` guards, and `{{JS_FRONTEND}}` route guards.\n- **Friday Weekly Release (`v0.3.0`):** Formal Sign-Off and live verification across all three user roles on `{{CLOUD_PROVIDER}}`.',
              '\n### Individual / Shared Scope *(Completed by Every Student)*\n\n- **Stack-Specific Code Generation Assistants:** Create a `{{JS_FRONTEND}}` Code Generation Assistant and a `{{JS_BACKEND}}` Code Generation Assistant grounded in the repository.\n- **Git Pusher Assistant & Plain Workflow:** Wire a scoped Git access token into a Git Pusher Assistant and chain all 3 assistants into a plain workflow opening Pull/Merge Requests for human review.\n- **Human-in-the-Loop Code Review:** Review every AI-generated PR against the 5-layer Reviewer Checklist before merge.',
              '\n### Weekly Execution Schedule (Mon → Fri)\n\n| When | Who | Focus | Deliverable |\n|---|---|---|---|\n| **Mon – Tue** | **Every Student** *(in `{{AI_PLATFORM}}`)* | Configure `{{JS_FRONTEND}}` & `{{JS_BACKEND}}` Code Gen Assistants, Git Pusher Assistant, and a plain end-to-end workflow. | Working AI workflow tested on a real Week 4 ticket opening a clean PR/MR. |\n| **Tue – Thu** | **Assigned Team Members** *(1–2 students per feature)* | Deliver core domain features, owner-scoped private records, User Profile, and 3-role access control. | Feature PRs with automated tests and database migrations. |\n| **Tue – Thu** | **Every Student** *(code reviews)* | Conduct human code reviews on every AI-generated PR and fix any hallucinations or security gaps. | Human-approved PRs passing all automated checks. |\n| **Friday** | **Entire Team + Team Lead + Product Owner** | Prepare Weekly Release `v0.3.0`, obtain Formal Sign-Off, and deploy to Production `{{CLOUD_PROVIDER}}`. | Live core features and 3 user roles verified with zero console/5xx errors. |',
            ],
            epicSummary:
              'Stack-adaptable Phase IV backlog: build your {{JS_FRONTEND}}/{{JS_BACKEND}} AI Code Generation + Git Pusher workflow, review every AI PR yourselves, and ship core domain features, User Profile, and 3 user roles.',
            backlogItems: [
              {
                id: 'ADAPT-AI-04',
                type: 'INFRA',
                title: 'Stack-Tuned AI Code Generation Assistants, Git Pusher & Plain Workflow (Every Student)',
                points: 8,
                goal: 'Configure `{{JS_FRONTEND}}` and `{{JS_BACKEND}}` Code Generation Assistants connected to your repository, add a Git Pusher Assistant using a scoped personal access token, and chain them into a plain workflow that opens clean Pull/Merge Requests for human review.',
                tasks: [
                  '{{JS_FRONTEND}} and {{JS_BACKEND}} Code Generation Assistants configured with stack-specific Golden Standards and repository context',
                  'Git Pusher Assistant configured with scoped access token (never hardcoded) to create branches and open PRs/MRs',
                  'Plain workflow tested end-to-end on at least one real Week 4 ticket and reviewed by a human teammate',
                ],
              },
              {
                id: 'ADAPT-FEAT-04',
                type: 'STORY',
                title: 'Core Domain Catalog, Interactive Workflow & Owner-Scoped Private Records (Team-Split)',
                points: 13,
                goal: 'Deliver the core searchable/filterable domain catalog, primary interactive user workflow, and owner-scoped private user records backed by `{{DATABASE}}` with negative tests proving cross-user access is blocked.',
                tasks: [
                  'Paginated, searchable, filterable core catalog and primary interactive workflow persisted in {{DATABASE}}',
                  'Private user-owned CRUD feature enforces server-side ownership checks on every query (verified by cross-account negative test)',
                  'All AI-generated PRs manually reviewed by teammates with green lint, test, and build checks',
                ],
              },
              {
                id: 'ADAPT-ROLES-04',
                type: 'STORY',
                title: 'User Profile (Anti-Escalation), 3-Role Access Control & Release v0.3.0 (Team-Split)',
                points: 10,
                goal: 'Deliver the User Profile page (strictly rejecting self-role changes), enforce 3 distinct roles end-to-end across `{{DATABASE}}`, `{{JS_BACKEND}}`, and `{{JS_FRONTEND}}`, and ship formally signed-off Release `v0.3.0` on Friday.',
                tasks: [
                  'User Profile GET/PATCH endpoints whitelist editable fields and reject role-escalation payloads (verified by automated test)',
                  '3 roles enforced across {{DATABASE}} schema, {{JS_BACKEND}} route guards, and {{JS_FRONTEND}} navigation guards',
                  'Weekly Release v0.3.0 signed off by Team Lead, Peer/QA, and Product Owner and smoke-tested live across all 3 roles',
                ],
              },
            ],
            htPrefixes: [],
            artifactsBullets: [
              '**Working `{{JS_FRONTEND}}` & `{{JS_BACKEND}}` AI Code Generation + Git Pusher Workflow:** Tested on real Week 4 tickets opening clean Pull/Merge Requests.',
              '**Human-Reviewed Merge Requests:** Every AI-generated PR inspected by human teammates with green automated checks.',
              '**Core Domain Features, Private Records, User Profile & 3-Role Access Control:** Live in `{{DATABASE}}` with verified ownership and anti-escalation tests.',
              '**Signed-Off Weekly Release (`v0.3.0`) Live on `{{CLOUD_PROVIDER}}`:** Verified across all three user roles with zero console or server errors.',
            ],
            extraTip:
              'Swap the System Instructions of your Code Generation Assistants to match your stack’s idioms (e.g., React Hooks + Zod + Express Router, or Vue Composables + Fastify Schemas).',
          }),
        ],
      },
      {
        id: 'adapt-phase-5',
        title: 'V. AI Workflow Upgrade, Advanced Features & Audit (Adaptable)',
        description:
          'Week 5: QA/Testing & Frontend/Backend Code Review Assistants, Upgraded Multi-Assistant Pipeline, Flagship AI/Real-Time Feature, Analytics Dashboard, Performance & Security Audit, and Release v0.4.0.',
        children: [
          buildPhaseMaterialsPage(
            'adapt-phase-5-materials',
            'V. AI Workflow Upgrade, Advanced Features & Audit (Adaptable)',
            'Reference these multi-assistant AI, performance, and security guides for Phase V:',
            [
              `## Multi-Assistant AI Workflows & Security`,
              `- [EPAM CodeMie Guide — Multi-Agents, RAG, Workflows & MCP](#codemie-rag-workflows-mcp)`,
              `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
              `- [Security — AI Security (OWASP Top 10 for LLMs)](#sec-ai-owasp-llm)`,
              `- [Databases — SQL & PostgreSQL (Indexes & EXPLAIN ANALYZE)](#db-sql-postgresql)`,
            ].join('\n')
          ),
          buildAuroraArenaPhaseHomeTask({
            id: 'adapt-phase-5-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase V (Adaptable) · Multi-Assistant Pipeline, Flagship Features & Audit',
            skipCollect: true,
            vision: [
              'Upgrade your plain Phase IV AI workflow into a **full multi-assistant engineering pipeline** and use it to ship `{{PROJECT_NAME}}`’s flagship AI/real-time and analytics features alongside measurable performance and security gains:',
              '',
              '- **Multi-Assistant Pipeline:** Add a **Quality Assurance & Testing Assistant** plus dedicated **`{{JS_FRONTEND}}` and `{{JS_BACKEND}}` Code Review Assistants** attaching test and review summaries to every PR before human approval.',
              '- **Flagship Product Features:** Deliver your project’s signature AI/streaming feature (with prompt-injection guardrails) plus a data-backed Analytics Dashboard and personalized recommendation view.',
              '- **Measurable Optimization & Security Audit:** Capture before-and-after database, frontend Lighthouse (`>90`), load-test, and OWASP/LLM security benchmarks before shipping Release `v0.4.0`.',
            ].join('\n'),
            scopeBullets: [
              '\n### Team Scope *(Assigned to 1–2 Team Members per Feature)*\n\n- **Flagship AI / Real-Time Feature:** Server-side streaming/AI proxy with timeouts, rate limits, graceful fallback, XML/schema prompt-injection guardrails, and database persistence.\n- **Analytics Dashboard & Personalized Recommendations:** Real-data readiness/progress metrics starting cleanly at `0%`, visual charts, and persisted personalized recommendations.\n- **Performance & Security Optimization:** Database query plan tuning & indexing, optional Redis caching, frontend bundle/Lighthouse `>90`, `k6` load test, and OWASP Top 10 / OWASP LLM Top 10 verification.\n- **Friday Weekly Release (`v0.4.0`):** Formal Sign-Off and live verification on `{{CLOUD_PROVIDER}}`.',
              '\n### Individual / Shared Scope *(Completed by Every Student)*\n\n- **3 New Quality Assistants:** Quality Assurance & Testing Assistant, `{{JS_FRONTEND}}` Code Review Assistant, and `{{JS_BACKEND}}` Code Review Assistant.\n- **Upgraded Multi-Assistant Workflow:** Chain `Spec → Code Gen → Testing → Frontend/Backend Code Review → Git Pusher` while keeping human final merge approval mandatory.',
              '\n### Weekly Execution Schedule (Mon → Fri)\n\n| When | Who | Focus | Deliverable |\n|---|---|---|---|\n| **Mon – Tue** | **Every Student** *(in `{{AI_PLATFORM}}`)* | Create Testing + Frontend/Backend Code Review Assistants and upgrade the workflow into a multi-assistant pipeline. | Upgraded pipeline proven on at least 2 real Week 5 PRs. |\n| **Tue – Thu** | **Assigned Team Members** *(1–2 students per feature)* | Build the flagship AI/real-time feature, Analytics Dashboard, and execute database, frontend, load, and security optimizations. | Feature PRs plus saved before-and-after performance benchmarks. |\n| **Thursday** | **Entire Team** *(audit & review)* | Verify cross-team human reviews, prompt-injection guardrails, Lighthouse `>90`, and load-test latency targets. | Approved PRs with zero high/critical security issues. |\n| **Friday** | **Entire Team + Team Lead + Product Owner** | Prepare Weekly Release `v0.4.0`, obtain Formal Sign-Off, and deploy to Production `{{CLOUD_PROVIDER}}`. | Live flagship features and performance optimizations verified on `{{CLOUD_PROVIDER}}`. |',
            ],
            epicSummary:
              'Stack-adaptable Phase V backlog: upgrade to a multi-assistant AI pipeline, ship flagship AI/analytics features, and prove measurable performance and security improvements.',
            backlogItems: [
              {
                id: 'ADAPT-AI-05',
                type: 'INFRA',
                title: 'Testing & Code Review Assistants + Upgraded Multi-Assistant Pipeline (Every Student)',
                points: 7,
                goal: 'Add a Testing Assistant (unit/integration tests) and stack-specific `{{JS_FRONTEND}}` and `{{JS_BACKEND}}` Code Review Assistants, then chain them into the workflow so PRs arrive with automated test and review summaries before human approval.',
                tasks: [
                  'QA & Testing Assistant, {{JS_FRONTEND}} Code Review Assistant, and {{JS_BACKEND}} Code Review Assistant created',
                  'Multi-assistant pipeline chains Spec → Code Gen → Testing → Code Review → Git Pusher and attaches summary to the PR description',
                  'Proven on at least 2 real Week 5 tickets with mandatory human final approval',
                ],
              },
              {
                id: 'ADAPT-FLAGSHIP-05',
                type: 'STORY',
                title: 'Flagship AI / Real-Time Feature & Analytics Dashboard (Team-Split)',
                points: 15,
                goal: 'Deliver your project’s signature AI/streaming feature (protected against prompt injection and provider timeouts) plus a data-backed Analytics Dashboard and personalized recommendation view synced to `{{DATABASE}}`.',
                tasks: [
                  'Server-side AI/streaming proxy enforces timeouts, rate limits, prompt-injection guardrails, and graceful fallback',
                  'Analytics Dashboard and personalized recommendations compute live metrics from {{DATABASE}} and handle empty zero-data states cleanly',
                ],
              },
              {
                id: 'ADAPT-PERF-05',
                type: 'SPIKE',
                title: 'Performance Optimization, Security Verification & Release v0.4.0 (Team-Split)',
                points: 7,
                goal: 'Prove measurable before-and-after performance gains (database indexes/query plans, frontend Lighthouse >90, k6 load test) and zero high/critical OWASP/LLM findings before shipping Release `v0.4.0`.',
                tasks: [
                  'Before/after database query timings, Lighthouse >90 report, and k6 p95 latency benchmark captured',
                  'OWASP Top 10 and OWASP LLM Top 10 checks verified with zero high/critical findings',
                  'Weekly Release v0.4.0 formally signed off and verified live on {{CLOUD_PROVIDER}}',
                ],
              },
            ],
            htPrefixes: [],
            artifactsBullets: [
              '**Upgraded Multi-Assistant AI Pipeline:** Testing + `{{JS_FRONTEND}}`/`{{JS_BACKEND}}` Code Review Assistants chained into the workflow and proven on real PRs.',
              '**Working Flagship AI Feature & Analytics Dashboard:** Guardrailed AI/streaming workflow and real-data analytics persisted in `{{DATABASE}}`.',
              '**Before-and-After Performance & Security Benchmarks:** Database query improvements, Lighthouse `>90`, `k6` load-test latency, and verified OWASP/LLM security checklist.',
              '**Signed-Off Weekly Release (`v0.4.0`) Live on `{{CLOUD_PROVIDER}}`:** Zero console or server errors.',
            ],
            extraTip:
              'Save your before-and-after database query plans, Lighthouse screenshots, and k6 latency numbers—they become key evidence during Phase VI’s Workshop and Final Demo.',
          }),
        ],
      },
      {
        id: 'adapt-phase-6',
        title: 'VI. Acceptance Testing, Audits & Launch (Adaptable)',
        description:
          'Week 6 (Final Week): Board Reader & Documentation AI Assistants, Plain User Acceptance Testing Scenarios, Individual Performance & Security Audits at Workshop, Friday v1.0.0 Launch & Customer Demo.',
        children: [
          buildPhaseMaterialsPage(
            'adapt-phase-6-materials',
            'VI. Acceptance Testing, Audits & Launch (Adaptable)',
            'Review these release, performance, and security audit guides for the Final Week:',
            [
              `## Final Audits, Release & Monitoring`,
              `- [GitLab Monorepo Setup & Weekly Release Guide](#help-gitlab-monorepo-release)`,
              `- [Security — Frontend OWASP Top 10](#sec-frontend-owasp)`,
              `- [Security — Backend OWASP Top 10](#sec-backend-owasp)`,
              `- [Security — AI Security (OWASP Top 10 for LLMs)](#sec-ai-owasp-llm)`,
            ].join('\n')
          ),
          buildAuroraArenaPhaseHomeTask({
            id: 'adapt-phase-6-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase VI (Adaptable · Final Week) · Acceptance Testing, Audits & Launch',
            skipCollect: true,
            vision: [
              'Close the loop on the end-to-end **AI-assisted software delivery pipeline**, rigorously audit `{{PROJECT_NAME}}` for production quality, ship **Release `v1.0.0`** on Friday, and deliver a polished **Customer Demo**:',
              '',
              '- **End-to-End AI Delivery Pipeline:** Add a **Board Reader Assistant** at workflow start and a **Documentation Assistant** at workflow end.',
              '- **Individual Performance & Security Mastery:** Every student independently writes and defends a **Performance Improvement Plan** and a **Security Audit Report** at the mid-week Workshop.',
              '- **Zero-Defect Production Launch & Demo Day:** Execute plain User Acceptance Testing, ship all approved fixes by Friday (`v1.0.0`), and rehearse a live Customer Demo on `{{CLOUD_PROVIDER}}`.',
            ].join('\n'),
            scopeBullets: [
              '\n### Team Scope *(Assigned Across Team Members)*\n\n- **Final Pipeline Assistants:** Add the Board Reader Assistant (reads ticket acceptance criteria) and Documentation Assistant (updates README, API docs, and release notes).\n- **User Acceptance Testing & Final Fixes:** Write and execute plain step-by-step acceptance scenarios across all user roles, fix all approved performance, security, and bug findings by Friday, and ship `v1.0.0`.\n- **Customer Demo Dress Rehearsal:** Rehearse a smooth, zero-error live demo on the Production `{{CLOUD_PROVIDER}}` URL.',
              '\n### Individual / Shared Scope *(Completed by Every Student)*\n\n- **Individual Performance Improvement Plan:** Independently profile `{{DATABASE}}` queries, API latency, and `{{JS_FRONTEND}}` Lighthouse/memory behavior and propose prioritized fixes.\n- **Individual Security Audit Report:** Independently audit the live app against OWASP Top 10 and OWASP LLM Top 10 risks.\n- **Workshop Defense:** Present both reports before Mentors mid-week to lock the team’s Friday fix list.',
              '\n### Weekly Execution Schedule (Mon → Fri)\n\n| When | Who | Focus | Deliverable |\n|---|---|---|---|\n| **Mon – Wed** | **Every Student** *(individually)* | Profile the live app and execute a full web/AI security audit. | Individual Performance Improvement Plan and Security Audit Report. |\n| **Mon – Wed** | **Assigned Team Members** *(1–2 students per task)* | Add Board Reader & Documentation Assistants and run plain User Acceptance Testing scenarios on `{{CLOUD_PROVIDER}}`. | Complete end-to-end AI pipeline and prioritized acceptance-testing bug list. |\n| **Wed / Thu** | **Entire Team + Mentors** *(workshop)* | Present individual Performance & Security reports and finalize the Friday fix list. | Approved final remediation list. |\n| **Thu – Fri** | **Entire Team** | Implement and verify all approved performance, security, and acceptance-testing fixes. | Zero critical or high defects remaining in `main`. |\n| **Friday** | **Entire Team + Team Lead + Product Owner** | Complete Formal Sign-Off, launch `v1.0.0` on Production `{{CLOUD_PROVIDER}}`, and rehearse Customer Demo. | Live audited `v1.0.0` production release ready for Demo Day. |',
            ],
            epicSummary:
              'Stack-adaptable Final Week backlog: complete the end-to-end AI pipeline, run acceptance testing, defend individual Performance & Security audits, ship v1.0.0, and prepare Customer Demo.',
            backlogItems: [
              {
                id: 'ADAPT-AI-06',
                type: 'INFRA',
                title: 'Board Reader & Documentation AI Assistants (Team-Split)',
                points: 3,
                goal: 'Complete the end-to-end AI delivery pipeline by adding a Board Reader Assistant (ingesting ticket scope and acceptance criteria) and a Documentation Assistant (updating README, API docs, and release notes).',
                tasks: [
                  'Board Reader Assistant and Documentation Assistant configured and wired into the full end-to-end pipeline',
                  'Verified end-to-end run updates documentation cleanly alongside a merged feature',
                ],
              },
              {
                id: 'ADAPT-UAT-06',
                type: 'STORY',
                title: 'Plain User Acceptance Testing Scenarios & End-to-End Execution (Team-Split)',
                points: 4,
                goal: 'Write and execute plain, step-by-step acceptance scenarios covering every feature and user role on the live `{{CLOUD_PROVIDER}}` environment, logging all defects with priority.',
                tasks: [
                  'Plain acceptance scenarios documented and executed across all user roles on {{CLOUD_PROVIDER}}',
                  'All automated unit, integration, and end-to-end happy-path tests verified green in {{CI_PLATFORM}}',
                ],
              },
              {
                id: 'ADAPT-AUDITS-06',
                type: 'SPIKE',
                title: 'Individual Performance Improvement Plan & Security Audit Report (Every Student)',
                points: 8,
                goal: 'Every student independently profiles full-stack performance and conducts an OWASP Top 10 & OWASP LLM Top 10 security audit of the live application, then defends both reports at the mid-week Workshop.',
                tasks: [
                  'Individual Performance Improvement Plan written with measurable before/after targets',
                  'Individual Security Audit Report written with severity, reproduction steps, and fixes',
                  'Both reports presented and defended before Mentors at the mid-week Workshop',
                ],
              },
              {
                id: 'ADAPT-LAUNCH-06',
                type: 'INFRA',
                title: 'Final Fixes, Signed-Off Production Launch v1.0.0 & Customer Demo Rehearsal',
                points: 11,
                goal: 'Implement all approved performance, security, and acceptance-testing fixes by Friday, obtain Formal Sign-Off, launch `v1.0.0` on Production `{{CLOUD_PROVIDER}}`, and complete a full live Customer Demo dress rehearsal.',
                tasks: [
                  'All approved performance, security, and critical/high acceptance-testing fixes merged and verified',
                  'Release Ticket v1.0.0 formally signed off by Team Lead, Peer/QA, and Product Owner; v1.0.0 tagged and live on {{CLOUD_PROVIDER}}',
                  '15-minute smoke test passed (zero console/5xx errors) and Customer Demo dress rehearsal completed',
                ],
              },
            ],
            htPrefixes: [],
            artifactsBullets: [
              '**Complete End-to-End AI Delivery Pipeline:** Full assistant chain from Board Reader to Documentation Assistant.',
              '**Executed User Acceptance Testing Scenarios:** Plain step-by-step scenarios across all roles with zero critical/high defects remaining.',
              '**Individual Performance Improvement Plans & Security Audit Reports (One Pair per Student):** Defended at the mid-week Workshop.',
              '**Live Production Release (`v1.0.0`) & Rehearsed Customer Demo:** Audited, formally signed-off `{{PROJECT_NAME}}` `v1.0.0` live on `{{CLOUD_PROVIDER}}` with zero console or server errors.',
            ],
            extraTip:
              'This adaptable schema works identically across React/Express/GCP, Vue/Fastify/Azure, Next.js/PostgreSQL/AWS, or Angular/NestJS/AWS — keep the Friday v1.0.0 quality bar and Customer Demo polish consistent across every cohort!',
          }),
        ],
      },
    ],
  };
}
