import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ONE_PAGER_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(ONE_PAGER_ROOT, '..');
const OUTPUT_FILE = path.join(ONE_PAGER_ROOT, 'src', 'app', 'aurora-ebook', 'data', 'aurora-ebook.data.ts');

function readMd(filename) {
  const fullPath = path.join(REPO_ROOT, filename);
  return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function cleanTitle(raw) {
  return raw
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*/g, '')
    .trim();
}

function stripLeadingHash(md) {
  return md.replace(/^#\s+[^\n]+\n+/, '').trim();
}

function splitByHeading(md, level = 3) {
  const lines = md.split('\n');
  const sections = [];
  const prefix = '#'.repeat(level) + ' ';
  let inCode = false;
  let current = null;

  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      inCode = !inCode;
    }
    if (!inCode && line.startsWith(prefix) && !line.startsWith(prefix + '#')) {
      if (current) {
        current.body = current.lines.join('\n').replace(/\n---\s*$/, '').trim();
        sections.push(current);
      }
      const rawTitle = line.slice(prefix.length).trim();
      current = {
        rawTitle,
        title: cleanTitle(rawTitle),
        lines: [],
      };
    } else if (current) {
      current.lines.push(line);
    }
  }
  if (current) {
    current.body = current.lines.join('\n').replace(/\n---\s*$/, '').trim();
    sections.push(current);
  }
  return sections;
}

function extractSummary(md, maxLen = 140) {
  const lines = md.split('\n');
  let inCode = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode || !line || line.startsWith('#') || line.startsWith('---') || line.startsWith('|') || line.startsWith(':::')) {
      continue;
    }
    const clean = line
      .replace(/^[-*>\d.]+\s+/, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();
    if (clean.length > 20) {
      return clean.length > maxLen ? clean.slice(0, maxLen - 1).trimEnd() + '…' : clean;
    }
  }
  return 'Explore detailed concepts, examples, and best practices.';
}

function extractToc(md) {
  const lines = md.split('\n');
  const toc = [];
  const used = new Map();
  let inCode = false;

  for (const line of lines) {
    if (line.trimStart().startsWith('```')) {
      inCode = !inCode;
      continue;
    }
    if (inCode) continue;
    const match = /^(#{2,3})\s+(.+)$/.exec(line);
    if (match) {
      const level = match[1].length;
      const text = cleanTitle(match[2].replace(/\s*\*[^*]*\*\s*$/, (m) => m.replace(/\*/g, '')));
      let id = slugify(text) || 'section';
      const count = used.get(id) ?? 0;
      used.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      toc.push({ id, text, level });
    }
  }
  return toc;
}

function normalizeSubHeadings(md) {
  const lines = md.split('\n');
  let inCode = false;
  return lines
    .map((line) => {
      if (line.trimStart().startsWith('```')) {
        inCode = !inCode;
        return line;
      }
      if (inCode) return line;
      if (line.startsWith('#### ')) return '## ' + line.slice(5);
      if (line.startsWith('##### ')) return '### ' + line.slice(6);
      return line;
    })
    .join('\n')
    .trim();
}

// Load source markdown files
const frameworkGuide = readMd('AURORA_FRAMEWORK_GUIDE.md');
const auroraOverview = readMd('aurora.md');
const agileCeremonies = readMd('aurora_agile_ceremonies.md');
const week1Agenda = readMd('aurora_week1_workshops_agenda.md');
const kcTemplate = readMd('aurora_knowledge_check_template.md');
const kcUniversal = readMd('aurora_knowledge_check_universal.md');
const homeTasksMd = readMd('AURORA_HOME_TASKS.md');
const auroraProjectMd = readMd('aurora_project.md');
const auroraGenericProjectMd = readMd('aurora_generic_project_blueprint.md');
const auroraUiSchemaMd = readMd('aurora_ui_schema.md');

const fgSections = splitByHeading(frameworkGuide, 2);
const auroraSections = splitByHeading(auroraOverview, 2);
const htSections = splitByHeading(homeTasksMd, 2);
const projSections = splitByHeading(auroraProjectMd, 2);

function findSection(sections, startsWith) {
  return sections.find((s) => s.title.toLowerCase().startsWith(startsWith.toLowerCase()));
}

function joinSections(sections, prefixes) {
  return prefixes
    .map((p) => {
      const s = findSection(sections, p);
      return s ? `## ${s.title}\n\n${s.body}` : '';
    })
    .filter(Boolean)
    .join('\n\n---\n\n');
}

function buildHomeTaskMarkdown(htPrefix, extraTip) {
  const s = findSection(htSections, htPrefix);
  const overview = findSection(htSections, 'Milestones & Submission Overview');
  if (!s) return '';
  return [
    `> **Aurora Milestone Home Task** — Practical full-cycle SDLC deliverable mapped directly to the team project.`,
    ``,
    `:::caution`,
    `Read every requirement and acceptance check carefully before submitting your Pull Request or live environment link.`,
    `:::`,
    ``,
    normalizeSubHeadings(s.body.replace(/^### /gm, '## ')),
    extraTip ? `\n:::tip\n${extraTip}\n:::` : '',
    overview ? `\n---\n\n## All Program Milestones Overview\n\n${overview.body}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildTechTopics(filename, groups) {
  const md = readMd(filename);
  const topics = splitByHeading(md, 3);

  return groups.map((group) => {
    const matched = topics.slice(group.start, group.end);
    return {
      id: group.id,
      title: group.title,
      description: group.description,
      children: matched.map((t, idx) => ({
        id: `${group.id}-${idx + 1}-${slugify(t.title).slice(0, 40)}`,
        title: t.title,
        sourceFile: filename,
        markdown: normalizeSubHeadings(t.body),
      })),
    };
  });
}

// Shared Help pages used in both books
const SHARED_HELP_ROLES = {
  id: 'help-roles-and-responsibilities',
  title: 'Roles and Responsibilities',
  audience: 'education-team',
  sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
  markdown: [
    `> **Aurora Participant & Education Team Guide** — Clear ownership across Students, Mentors, Team Leads, Product Owners, and Coordinators.`,
    ``,
    `:::caution`,
    `Please read all responsibilities carefully. Consistent attendance, timely Pull Requests, and transparent communication are required to complete the program.`,
    `:::`,
    ``,
    `:::important`,
    `Every student participates in all 6 Aurora Learning Nodes (Shared Learning Opportunities). Missing 3 milestone deadlines or skipping Weekly Knowledge Checks without prior notice to the Coordinator puts graduation at risk.`,
    `:::`,
    ``,
    joinSections(fgSections, ['4. Roles & Operational Playbooks']),
    ``,
    `---`,
    ``,
    joinSections(auroraSections, ['6. Expert Roles & Responsibilities']),
  ].join('\n'),
};

const SHARED_HELP_CHANNELS = {
  id: 'help-communication-channels',
  title: 'Communication Channels',
  audience: 'all',
  sourceFile: 'aurora.md',
  markdown: [
    `> **Communication Channels** — Where to ask technical, administrative, and course-material questions during the Aurora program.`,
    ``,
    `:::tip`,
    `Raise technical blockers early in your team's MS Teams channel and during the Daily Stand-Up. Administrative or deadline questions (Learn access, deadlines, OOO/VAC, mentor cooperation) should be directed to the Program Coordinator at least 1 day in advance.`,
    `:::`,
    ``,
    `## Where to Reach Out`,
    ``,
    `- **Technical implementation & architecture questions:** Post in your cohort's **MS Teams technical channel** or raise them with your **Team Lead** / **Mentor**.`,
    `- **Administrative, deadline, or Learn portal questions:** Contact your **Program Coordinator** via **MS Teams** at least 1 day before any affected deadline.`,
    `- **Code reviews & PR discussions:** Use **Pull Request comments** in the project repository and link the corresponding board ticket.`,
    `- **Weekly Knowledge Checks (1:1):** Coordinate scheduling directly with your assigned **Mentor** in MS Teams.`,
    ``,
    `---`,
    ``,
    joinSections(auroraSections, ['10. Contact Information']),
  ].join('\n'),
};

const SHARED_HELP_CEREMONIES = {
  id: 'help-agile-ceremonies',
  title: 'Agile Ceremonies',
  audience: 'all',
  sourceFile: 'aurora_agile_ceremonies.md',
  markdown: [
    `> **Agile & Scrum Rhythm** — Standard 1-week sprint ceremonies, ticket types, Story Points estimation, and priority standards.`,
    ``,
    stripLeadingHash(agileCeremonies),
  ].join('\n'),
};

const SHARED_HELP_VISION = {
  id: 'help-program-vision',
  title: 'Program Vision & 6 Learning Nodes',
  audience: 'education-team',
  sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
  markdown: [
    `> **Aurora** is EPAM's fast-track, project-based developer education framework training production-ready full-stack engineers who use AI tools effectively.`,
    ``,
    joinSections(fgSections, ['Glossary', '1. Purpose & Vision', '2. Immutable Core vs. Local Adaptation', '3. The 6 Aurora Learning Nodes']),
  ].join('\n'),
};

const SHARED_HELP_SDLC = {
  id: 'help-sdlc-cadence',
  title: '5-Phase SDLC & Program Cadence',
  audience: 'education-team',
  sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
  markdown: [
    joinSections(fgSections, ['5. The 5-Phase SDLC & Cadence']),
    ``,
    `---`,
    ``,
    joinSections(auroraSections, ['3. Program Specifications', '5. Program Prerequisites', '7. Program Phases: From Setup to Release']),
  ].join('\n'),
};

const SHARED_HELP_WEEK1 = {
  id: 'help-week1-workshops',
  title: 'Week 1 Intensive Workshops Agenda',
  audience: 'education-team',
  sourceFile: 'aurora_week1_workshops_agenda.md',
  markdown: [
    `:::note`,
    `Week 1 delivers a 5-day "helicopter overview" across SDLC, Programming Language Core, Frontend & Backend Frameworks, Databases/Cloud, and AI-Native Development so the entire cohort starts Phase 01 aligned.`,
    `:::`,
    ``,
    stripLeadingHash(week1Agenda),
  ].join('\n'),
};

const SHARED_HT01 = {
  id: 'help-home-task-ht01',
  title: 'Home Task: HT-01 Onboarding',
  isHomeTask: true,
  sourceFile: 'AURORA_HOME_TASKS.md',
  markdown: buildHomeTaskMarkdown(
    'HT-01',
    'Complete all Week 1 workshop setups and verify your Git, runtime, Docker, and AI tooling access before Phase 01 Kickoff.'
  ),
};

// Shared technical modules (Databases, Cloud, AI, Security, Graduation)
function makeDatabasesModule() {
  return {
    id: 'module-4-databases',
    title: 'Databases (SQL & NoSQL)',
    description: 'Relational modeling & PostgreSQL optimization alongside NoSQL document stores, Redis caching, replication, sharding, and polyglot persistence.',
    children: [
      ...buildTechTopics('Databases (SQL & PostgreSQL).md', [
        {
          id: 'db-sql-postgresql',
          title: 'SQL & PostgreSQL',
          description: 'Relational schemas, CRUD, relationships, JOINs, aggregations, normalization, B-Tree/GIN indexes, EXPLAIN ANALYZE, ACID transactions, and pooling.',
          start: 0,
          end: 14,
        },
      ]),
      ...buildTechTopics('Databases (NoSQL).md', [
        {
          id: 'db-nosql-redis',
          title: 'NoSQL, MongoDB & Redis',
          description: 'The 4 NoSQL paradigms, Document modeling (embedding vs. referencing), Redis Cache-Aside, TTL indexes, aggregation pipelines, sharding, and CAP theorem.',
          start: 0,
          end: 12,
        },
      ]),
      {
        id: 'db-home-task-ht02',
        title: 'Home Task: HT-02 Schema, Migrations & Cache',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-02',
          'Verify your database foreign keys and composite indexes with EXPLAIN ANALYZE, and document your Redis Cache-Aside invalidation keys.'
        ),
      },
    ],
  };
}

function makeCloudModule() {
  return {
    id: 'module-5-cloud',
    title: 'Cloud & DevOps (AWS)',
    description: 'Docker containers, CI/CD pipelines, deployment strategies, networking, and production cloud services from IAM and VPC to ECS, Lambda, S3, RDS, and Terraform.',
    children: [
      ...buildTechTopics('Cloud & DevOps (AWS).md', [
        {
          id: 'cloud-devops-foundations',
          title: 'Cloud, Docker & CI/CD Foundations',
          description: 'Cloud & DevOps glossary, Dev/Staging/Prod parity, multi-stage Dockerfiles, CI/CD pipelines, Blue-Green/Canary deploys, scaling, and TLS/DNS.',
          start: 0,
          end: 8,
        },
        {
          id: 'cloud-aws-services',
          title: 'AWS Services & Infrastructure as Code',
          description: 'AWS Regions/AZs, IAM least privilege, VPC & Security Groups, EC2, ECS/Fargate, Lambda, S3, CloudFront, RDS/DynamoDB, ElastiCache, SQS/SNS, CloudWatch, and Terraform/CDK.',
          start: 8,
          end: 23,
        },
      ]),
      {
        id: 'cloud-home-task-ht04',
        title: 'Home Task: HT-04 Cloud & CI/CD Pipeline',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-04',
          'Use multi-stage Docker builds running as a non-root user, store all secrets in Secrets Manager / CI Secrets, and verify automated lint + test + deploy runs.'
        ),
      },
    ],
  };
}

function makeAiModule() {
  return {
    id: 'module-6-ai',
    title: 'AI-Augmented Development',
    description: 'Practical AI engineering: LLMs, prompt & context engineering, rules & skills, AI coding harnesses, spec-driven development, RAG, MCP agents, HITL, and AI security.',
    children: [
      ...buildTechTopics('AI-Augmented Development.md', [
        {
          id: 'ai-foundations-context',
          title: 'LLM Fundamentals, Prompting & Context',
          description: 'AI glossary, tokens/context window/temperature, prompt engineering, context engineering, project Rules, and reusable Agent Skills.',
          start: 0,
          end: 7,
        },
        {
          id: 'ai-coding-workflows',
          title: 'AI Coding Harnesses & Workflows',
          description: 'Autocomplete vs. Chat vs. Agents, modern AI coding harnesses, Spec-Driven & TDD with AI, and reviewing AI code to catch hallucinations.',
          start: 7,
          end: 11,
        },
        {
          id: 'ai-apps-agents-security',
          title: 'AI Apps, RAG, Agents & Security',
          description: 'Structured LLM outputs, Embeddings & RAG, Tool Use & MCP, ReAct/Multi-Agent architectures, Dark Factory, HITL, OWASP LLM Top 10, and Evals.',
          start: 11,
          end: 19,
        },
      ]),
      {
        id: 'ai-home-task-ht05',
        title: 'Home Task: HT-05 Feature Delivery & AI',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-05',
          'Always enforce strict timeouts, schema validation, and graceful fallbacks on every LLM API call, and never trust unvalidated AI-generated code without tests.'
        ),
      },
    ],
  };
}

function makeSecurityModule() {
  return {
    id: 'module-7-security',
    title: 'Security (OWASP Top 10)',
    description: 'End-to-end web application security covering Frontend trust boundaries, XSS/CSRF/CSP and Backend IDOR, cryptography, injection, rate limiting, and SSRF.',
    children: [
      ...buildTechTopics('Security Frontend (OWASP Top 10).md', [
        {
          id: 'sec-frontend-owasp',
          title: 'Frontend Security (OWASP Top 10)',
          description: 'Trust boundaries, XSS sanitization, CSRF & SameSite cookies, HttpOnly vs. localStorage, CSP & clickjacking, bundle exposure, and open redirects.',
          start: 0,
          end: 12,
        },
      ]),
      ...buildTechTopics('Security Backend (OWASP Top 10).md', [
        {
          id: 'sec-backend-owasp',
          title: 'Backend Security (OWASP Top 10)',
          description: 'A01 IDOR & RBAC, A02 hashing & TLS, A03 SQL/NoSQL injection, A04 rate limiting, A05 Helmet/CORS, A06 dependency audit, A07 JWT, A08–A10 integrity, logging & SSRF.',
          start: 0,
          end: 13,
        },
      ]),
      {
        id: 'sec-home-task-ht06',
        title: 'Home Task: HT-06 Security & Perf Audit',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-06',
          'Run dependency security audits, verify security headers, test IDOR ownership checks across accounts, and capture before/after query & performance metrics.'
        ),
      },
    ],
  };
}

function makeGraduationModule() {
  return {
    id: 'module-8-graduation',
    title: 'Release, UAT & Graduation',
    description: 'Candidate pre-screening, graduation rubric, technical interview defense preparation, and final production launch.',
    children: [
      {
        id: 'grad-rubric',
        title: 'Pre-Screening & Graduation Rubric',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: joinSections(fgSections, ['7. Candidate Pre-Screening & Graduation Rubric']),
      },
      {
        id: 'grad-interview-prep',
        title: 'Interview Preparation Guide',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: joinSections(fgSections, ['8. Interview Preparation — Guide for Mentors']),
      },
      {
        id: 'grad-home-task-ht07',
        title: 'Home Task: HT-07 UAT, Launch & Final Demo',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-07',
          'Prepare a 5-minute crisp live demo of your vertical slice, verify zero console/5xx errors in production, and be ready to explain your architectural trade-offs.'
        ),
      },
    ],
  };
}

function buildTechFlatTopics(filename) {
  const md = readMd(filename);
  const topics = splitByHeading(md, 3);
  const prefix = slugify(filename.replace(/\.md$/i, '')).slice(0, 18);
  return topics.map((t, idx) => ({
    id: `${prefix}-${idx + 1}-${slugify(t.title).slice(0, 38)}`,
    title: t.title,
    sourceFile: filename,
    markdown: normalizeSubHeadings(t.body),
  }));
}

function buildPhaseMaterialsPage(id, phaseTitle, intro, linksMarkdown) {
  return {
    id,
    title: 'Materials',
    audience: 'all',
    markdown: [
      `> **${phaseTitle} — Core Educational Materials**`,
      ``,
      intro,
      ``,
      linksMarkdown,
      ``,
      `:::tip`,
      `All topic guides above are also browsable anytime under the **Educational Materials** section in the left sidebar.`,
      `:::`,
    ].join('\n'),
  };
}

function buildPhaseAdditionalMaterialsPage(id, phaseTitle) {
  return {
    id,
    title: 'Additional materials',
    audience: 'all',
    markdown: [
      `> **${phaseTitle} — EPAM Learn Self-Paced Courses**`,
      ``,
      `:::note`,
      `Curated links to **EPAM Learn** self-paced courses and supplementary deep-dive modules for **${phaseTitle}** will be added here by the Program Coordinator.`,
      `:::`,
      ``,
      `## Planned Self-Paced Courses`,
      ``,
      `- *EPAM Learn course links will be provided later.*`,
    ].join('\n'),
  };
}

function buildAuroraArenaPhaseHomeTask(id, title, phaseScopeIntro, htPrefixes, extraTip) {
  const blocks = htPrefixes
    .map((p) => {
      const s = findSection(htSections, p);
      return s ? `## ${s.title}\n\n${normalizeSubHeadings(s.body.replace(/^### /gm, '### '))}` : '';
    })
    .filter(Boolean)
    .join('\n\n---\n\n');

  return {
    id,
    title,
    isHomeTask: true,
    audience: 'all',
    sourceFile: 'AURORA_HOME_TASKS.md',
    markdown: [
      `> **Aurora Arena Milestone Deliverable** — What the team develops and delivers for this phase.`,
      ``,
      `:::caution`,
      `Review all milestone deliverables and Definition of Done criteria before your Phase Gate Review.`,
      `:::`,
      ``,
      phaseScopeIntro,
      ``,
      `---`,
      ``,
      blocks,
      extraTip ? `\n:::tip\n${extraTip}\n:::` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

// ============================================================
// BOOK 1: JS FULLSTACK SPECIFIC GUIDE (Phases I-V + Educational Materials)
// ============================================================
const JS_FULLSTACK_MODULES = [
  {
    id: 'module-0-help',
    title: 'Help module',
    description: 'Essential onboarding, roles & responsibilities, communication channels, Agile ceremonies, Week 1 workshops, and JS/TS Fullstack Knowledge Check matrix.',
    children: [
      SHARED_HELP_ROLES,
      SHARED_HELP_CHANNELS,
      SHARED_HELP_CEREMONIES,
      SHARED_HELP_VISION,
      SHARED_HELP_SDLC,
      SHARED_HELP_WEEK1,
      {
        id: 'help-knowledge-checks',
        title: 'Weekly Knowledge Check Matrix (JS/TS Fullstack)',
        audience: 'education-team',
        sourceFile: 'aurora_knowledge_check_template.md',
        markdown: [
          `:::important`,
          `Every weekly 1:1 Knowledge Check follows the Spiral Checking Rule: Mentors sample across all 10 JS/TS Fullstack domains while verifying real PRs and code authored by the student.`,
          `:::`,
          ``,
          stripLeadingHash(kcTemplate),
        ].join('\n'),
      },
    ],
  },
  {
    id: 'module-1-project',
    title: 'Aurora Arena Project',
    description: 'Complete JS/TS Fullstack reference project specification, architecture, skill-distributed backlog, 8-week roadmap, and UI schema for Aurora Arena.',
    children: [
      {
        id: 'project-overview-and-stack',
        title: 'Aurora Arena Project Overview & Technical Stack',
        audience: 'education-team',
        sourceFile: 'aurora_project.md',
        markdown: joinSections(projSections, ['1. Introduction', '2. Aims', '3. Technical Stack', '4. Features']),
      },
      {
        id: 'project-architecture-and-backlog',
        title: 'Architecture & Skill-Distributed Backlog',
        audience: 'all',
        sourceFile: 'aurora_project.md',
        markdown: joinSections(projSections, ['5. Architecture', '6. Implementation Plan (Skill-Distributed Ticket Backlog)']),
      },
      {
        id: 'project-roadmap-and-stories',
        title: '8-Week Roadmap, User Stories & DoD',
        audience: 'all',
        sourceFile: 'aurora_project.md',
        markdown: joinSections(projSections, ['7. Timelines (8-Week Roadmap)', '8. Key User Stories (End-to-End User Flows)', '9. Non-Functional Requirements, Definition of Done & Risk Matrix', '10. Summary']),
      },
      {
        id: 'project-ui-schema',
        title: 'Minimalistic UI Schema',
        audience: 'all',
        sourceFile: 'aurora_ui_schema.md',
        markdown: stripLeadingHash(auroraUiSchemaMd),
      },
    ],
  },
  {
    id: 'phase-1-intensive-workshops',
    title: 'I. Intensive Workshops',
    description: 'Week 1 helicopter-level intensive workshops covering SDLC/Scrum, JS/TS Core, Angular, NestJS, Databases, AWS, AI-Native Dev, and Security fundamentals.',
    children: [
      buildPhaseMaterialsPage(
        'phase-1-materials',
        'I. Intensive Workshops',
        'Use the topic guides below to build your full-stack mental model during Week 1:',
        [
          `## Core Topic Guides`,
          `- [Frontend (Angular) — Getting Started & Components](#fe-getting-started)`,
          `- [Backend (NestJS) — Node.js Core & REST APIs](#be-nodejs-core)`,
          `- [Databases — SQL & PostgreSQL](#db-sql-postgresql)`,
          `- [Databases — NoSQL, MongoDB & Redis](#db-nosql-redis)`,
          `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
          `- [AI-Augmented Development — LLM Fundamentals, Prompting & Context](#ai-foundations-context)`,
          `- [Security — Frontend OWASP Top 10](#sec-frontend-owasp)`,
          `- [Security — Backend OWASP Top 10](#sec-backend-owasp)`,
        ].join('\n')
      ),
      buildPhaseAdditionalMaterialsPage('phase-1-additional-materials', 'I. Intensive Workshops'),
      buildAuroraArenaPhaseHomeTask(
        'phase-1-home-task',
        'Home Task',
        [
          `## Aurora Arena Milestone Scope (Week 1)`,
          `During **I. Intensive Workshops**, the team aligns on engineering standards, completes local workstation setup (Node.js LTS, Git, Docker, Angular CLI, NestJS CLI, and approved AI tooling), reviews the **Aurora Arena** architecture and UI schema, and prepares for Sprint 1 Wave 1 execution.`,
        ].join('\n'),
        ['HT-01'],
        'Verify your local Git SSH/HTTPS access, Docker Desktop, and approved AI tooling before Phase II Kickoff.'
      ),
    ],
  },
  {
    id: 'phase-2-foundation-setup',
    title: 'II. Foundation & Setup',
    description: 'Phase 01 delivery: shared repository, Angular & NestJS skeletons, PostgreSQL ERD & migrations, local Docker Compose, and AI tooling onboarding.',
    children: [
      buildPhaseMaterialsPage(
        'phase-2-materials',
        'II. Foundation & Setup',
        'Study these architecture, framework foundation, and database design guides as you build the Aurora Arena skeleton:',
        [
          `## Frontend & Backend Foundations`,
          `- [Frontend (Angular) — Getting Started & Components](#fe-getting-started)`,
          `- [Frontend (Angular) — Directives, Pipes, Modules & Routing](#fe-directives-routing)`,
          `- [Backend (NestJS) — NestJS Architecture & Request Pipeline](#be-nestjs-pipeline)`,
          ``,
          `## Database & Environment Setup`,
          `- [Databases — SQL & PostgreSQL (Schemas, Relationships & Migrations)](#db-sql-postgresql)`,
          `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
          `- [AI-Augmented Development — AI Coding Harnesses & Workflows](#ai-coding-workflows)`,
        ].join('\n')
      ),
      buildPhaseAdditionalMaterialsPage('phase-2-additional-materials', 'II. Foundation & Setup'),
      buildAuroraArenaPhaseHomeTask(
        'phase-2-home-task',
        'Home Task',
        [
          `## Aurora Arena Milestone Scope (Phase 01 — Architecture Design Review)`,
          `The team establishes the complete technical foundation of **Aurora Arena**:`,
          `- **Repository & Tooling:** Monorepo/repo layout, ESLint/Prettier, Conventional Commits, branch protection, and \`docker-compose.yml\` (PostgreSQL + Redis).`,
          `- **Frontend Skeleton:** Angular 19+ standalone app shell, lazy-loaded route map (\`/auth\`, \`/dashboard\`, \`/questions\`, \`/practice/*\`, \`/blitz\`, \`/mentor\`, \`/admin\`), and core layout components.`,
          `- **Backend Skeleton:** NestJS modular structure, \`ConfigModule\`, global \`ValidationPipe\`, structured logging, and \`/health\` endpoint.`,
          `- **Database Design:** PostgreSQL ERD, versioned TypeORM/Prisma migrations for Users, Cohorts, Questions, Quiz Attempts, and seed scripts.`,
          `- **AI Onboarding:** Repository indexed in approved AI tooling with project rules and PR review workflow.`,
        ].join('\n'),
        ['HT-02'],
        'Bring your live local Docker Compose stack, ERD diagram, and migration history to the Phase 01 Architecture Design Review.'
      ),
    ],
  },
  {
    id: 'phase-3-core-dev-clouds',
    title: 'III. Core dev & clouds',
    description: 'Phases 02–03 delivery: Auth/RBAC, core Aurora Arena features, custom Angular/NestJS primitives, AWS infrastructure, CI/CD pipelines, and AI augmentation.',
    children: [
      buildPhaseMaterialsPage(
        'phase-3-materials',
        'III. Core dev & clouds',
        'Reference these deep-dive guides while implementing core full-stack features, cloud infrastructure, and AI workflows:',
        [
          `## Full-Stack Core Development`,
          `- [Frontend (Angular) — Signals, Forms & RxJS](#fe-signals-rxjs-forms)`,
          `- [Frontend (Angular) — Architecture, State & Performance](#fe-architecture-perf)`,
          `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
          `- [Databases — NoSQL, MongoDB & Redis (Cache-Aside & Pub/Sub)](#db-nosql-redis)`,
          ``,
          `## Cloud, CI/CD & AI Augmentation`,
          `- [Cloud & DevOps — AWS Services & Infrastructure as Code](#cloud-aws-services)`,
          `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
        ].join('\n')
      ),
      buildPhaseAdditionalMaterialsPage('phase-3-additional-materials', 'III. Core dev & clouds'),
      buildAuroraArenaPhaseHomeTask(
        'phase-3-home-task',
        'Home Task',
        [
          `## Aurora Arena Milestone Scope (Phases 02 & 03 — Core Dev, Cloud & AI)`,
          `Under the **Shared Learning Opportunities** backlog model, the team delivers the core vertical slices of **Aurora Arena** and deploys them to AWS:`,
          `- **Auth & RBAC:** JWT Access + rotating \`HttpOnly\` Refresh Tokens, Google OAuth, role guards (\`CANDIDATE\`, \`MENTOR\`, \`ADMIN\`), and service-level IDOR ownership checks.`,
          `- **Core Features & Primitives:** Question Bank CRUD, Flashcards, Timed Quiz Engine (ACID PG transaction grading), custom Angular directives/pipes, and NestJS interceptors/guards.`,
          `- **Cloud & CI/CD:** Multi-stage non-root Dockerfiles, AWS provisioning (CloudFront + S3, ALB + ECS Fargate, RDS, ElastiCache, Secrets Manager, Lambda), and automated CI/CD pipeline.`,
          `- **AI Augmentation & Real-Time:** *The Pressure Room* (grounded RAG + \`POST\` SSE streaming + fallback guardrails), *Live Blitz Quiz*, Redis Cache-Aside invalidation, and *X-Ray* telemetry drawer.`,
        ].join('\n'),
        ['HT-03', 'HT-04', 'HT-05'],
        'Ensure every PR passes automated CI checks and deploys cleanly to the live staging environment before Gate 2 & Gate 3 reviews.'
      ),
    ],
  },
  {
    id: 'phase-4-audit-optimization',
    title: 'IV. Audit & optimization',
    description: 'Phase 04 delivery: OWASP Top 10 & OWASP LLM security hardening, SQL EXPLAIN & Redis profiling, Angular bundle/Lighthouse optimization, and load testing.',
    children: [
      buildPhaseMaterialsPage(
        'phase-4-materials',
        'IV. Audit & optimization',
        'Use these security and performance checklists to harden and benchmark Aurora Arena:',
        [
          `## Security (OWASP Top 10 & LLM Security)`,
          `- [Security — Frontend Security (OWASP Top 10)](#sec-frontend-owasp)`,
          `- [Security — Backend Security (OWASP Top 10)](#sec-backend-owasp)`,
          `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
          ``,
          `## Performance & Profiling`,
          `- [Frontend (Angular) — Architecture, State & Performance](#fe-architecture-perf)`,
          `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
          `- [Databases — SQL & PostgreSQL (Indexes & EXPLAIN ANALYZE)](#db-sql-postgresql)`,
        ].join('\n')
      ),
      buildPhaseAdditionalMaterialsPage('phase-4-additional-materials', 'IV. Audit & optimization'),
      buildAuroraArenaPhaseHomeTask(
        'phase-4-home-task',
        'Home Task',
        [
          `## Aurora Arena Milestone Scope (Phase 04 — Security & Performance Audit)`,
          `The team hardens **Aurora Arena** against production attacks and captures measurable before/after performance improvements:`,
          `- **OWASP Top 10 Hardening:** Verify Helmet CSP/HSTS headers, strict CORS, CSRF Double-Submit cookies, Redis brute-force rate limiting on \`/auth/login\`, IDOR negative tests, and clean \`npm audit\`.`,
          `- **Database & Cache Tuning:** Profile slow queries with \`EXPLAIN ANALYZE\`, add composite/GIN indexes to eliminate sequential scans, and verify Redis cache hit ratio.`,
          `- **Frontend & Load Testing:** Optimize Angular bundle size (\`@defer\`, \`OnPush\`, \`NgOptimizedImage\`) to hit Lighthouse \`>90\`, and run \`k6\` load tests recording p95 latency.`,
          `- **AI-Assisted Audit:** Run an AI security/code review pass and remediate all high/critical findings.`,
        ].join('\n'),
        ['HT-06'],
        'Save your before/after SQL EXPLAIN plans, Lighthouse scores, and k6 p95 latency metrics—they make outstanding STAR interview stories.'
      ),
    ],
  },
  {
    id: 'phase-5-uat-launch',
    title: 'V. UAT & Launch',
    description: 'Phase 05 delivery: automated unit/integration/E2E test coverage, Product Owner UAT sign-off, zero-downtime production launch, and Final Demo Day.',
    children: [
      buildPhaseMaterialsPage(
        'phase-5-materials',
        'V. UAT & Launch',
        'Review these testing, deployment, and observability guides ahead of UAT and Final Demo Day:',
        [
          `## Testing & Quality Assurance`,
          `- [Frontend (Angular) — Architecture, State & Performance (Unit Testing)](#fe-architecture-perf)`,
          `- [Backend (NestJS) — DI, Security, Data & Performance (Unit & E2E Testing)](#be-production-patterns)`,
          ``,
          `## Production Release & Observability`,
          `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations (Deployment Strategies)](#cloud-devops-foundations)`,
          `- [Cloud & DevOps — AWS Services & Infrastructure as Code (CloudWatch)](#cloud-aws-services)`,
        ].join('\n')
      ),
      buildPhaseAdditionalMaterialsPage('phase-5-additional-materials', 'V. UAT & Launch'),
      buildAuroraArenaPhaseHomeTask(
        'phase-5-home-task',
        'Home Task',
        [
          `## Aurora Arena Milestone Scope (Phase 05 — UAT, Launch & Final Demo)`,
          `The team validates end-to-end production quality and ships **Aurora Arena** for Final Demo Day:`,
          `- **Automated Quality Gates:** Complete unit, integration, and E2E happy-path tests with a green CI/CD pipeline.`,
          `- **PO UAT & Bug Fixing:** Resolve all P0/P1 defects logged during Product Owner UAT and verify zero console/5xx errors in production logs.`,
          `- **Production Launch & Release Tag:** Ship zero-downtime release to production with verified \`/health\` probes and monitoring alerts.`,
          `- **Final Demo & Technical Defense:** Run live **Aurora Arena** demo (including *Live Blitz Quiz* with stakeholders) and defend your full-stack architectural decisions.`,
        ].join('\n'),
        ['HT-07'],
        'Rehearse your 5-minute vertical-slice demo on the live production URL—never on localhost.'
      ),
    ],
  },
  {
    id: 'module-educational-materials',
    title: 'Educational Materials',
    description: 'Complete self-contained JS Fullstack technical reference library: Frontend (Angular), Backend (NestJS), Databases (SQL & NoSQL), Cloud & DevOps (AWS), AI-Augmented Development, and Security (OWASP Top 10).',
    children: [
      {
        id: 'edu-frontend-angular',
        title: 'Frontend (Angular)',
        description: 'Complete Angular 19+ curriculum: components, templates, signals, RxJS, forms, DI, state management, testing, and performance.',
        children: buildTechTopics('Frontend (Angular).md', [
          {
            id: 'fe-getting-started',
            title: 'Getting Started & Components',
            description: 'Angular glossary, framework overview, standalone components, smart vs. dumb architecture, templates, control flow, events, and lifecycle hooks.',
            start: 0,
            end: 8,
          },
          {
            id: 'fe-directives-routing',
            title: 'Directives, Pipes, Modules & Routing',
            description: 'Attribute/structural directives, NgOptimizedImage, pure vs. impure pipes, AsyncPipe, NgModule legacy context, routing guards, and services.',
            start: 8,
            end: 15,
          },
          {
            id: 'fe-signals-rxjs-forms',
            title: 'Signals, Forms & RxJS',
            description: 'Fine-grained reactivity with Signals & linkedSignal, Reactive/Signal forms, RxJS streams, operators, Subjects, and HttpClient.',
            start: 15,
            end: 23,
          },
          {
            id: 'fe-architecture-perf',
            title: 'Architecture, State & Performance',
            description: 'DI internals, OnPush & Zoneless change detection, NgRx & SignalStore, SOLID/GoF patterns, TestBed unit testing, Ivy, and optimization.',
            start: 23,
            end: 33,
          },
        ]),
      },
      {
        id: 'edu-backend-nestjs',
        title: 'Backend (NestJS)',
        description: 'Node.js runtime fundamentals, REST API design, NestJS modular architecture, request lifecycle, DI, auth, TypeORM/Prisma, testing, and performance.',
        children: buildTechTopics('Backend (NestJS).md', [
          {
            id: 'be-nodejs-core',
            title: 'Node.js Core & REST APIs',
            description: 'V8 runtime, Event Loop & non-blocking I/O, CommonJS vs. ESM, Streams & Buffers, and RESTful HTTP conventions.',
            start: 0,
            end: 6,
          },
          {
            id: 'be-nestjs-pipeline',
            title: 'NestJS Architecture & Request Pipeline',
            description: 'Modules, Controllers, Providers, DTO validation, Pipes, Middleware, Guards, Interceptors, Exception Filters, and the full request lifecycle.',
            start: 6,
            end: 17,
          },
          {
            id: 'be-production-patterns',
            title: 'DI, Security, Data & Performance',
            description: 'IoC container scopes, lifecycle hooks, ConfigModule, JWT/CORS/Rate Limiting, Repository pattern, SOLID/GoF, Supertest, and optimization.',
            start: 17,
            end: 26,
          },
        ]),
      },
      {
        id: 'edu-databases',
        title: 'Databases (SQL & NoSQL)',
        description: 'Relational modeling & PostgreSQL optimization alongside NoSQL document stores, Redis caching, replication, sharding, and polyglot persistence.',
        children: [
          ...buildTechTopics('Databases (SQL & PostgreSQL).md', [
            {
              id: 'db-sql-postgresql',
              title: 'SQL & PostgreSQL',
              description: 'Relational schemas, CRUD, relationships, JOINs, aggregations, normalization, B-Tree/GIN indexes, EXPLAIN ANALYZE, ACID transactions, and pooling.',
              start: 0,
              end: 14,
            },
          ]),
          ...buildTechTopics('Databases (NoSQL).md', [
            {
              id: 'db-nosql-redis',
              title: 'NoSQL, MongoDB & Redis',
              description: 'The 4 NoSQL paradigms, Document modeling (embedding vs. referencing), Redis Cache-Aside, TTL indexes, aggregation pipelines, sharding, and CAP theorem.',
              start: 0,
              end: 12,
            },
          ]),
        ],
      },
      {
        id: 'edu-cloud-devops',
        title: 'Cloud & DevOps (AWS)',
        description: 'Docker containers, CI/CD pipelines, deployment strategies, networking, and production AWS services from IAM and VPC to ECS, Lambda, S3, RDS, and Terraform.',
        children: buildTechTopics('Cloud & DevOps (AWS).md', [
          {
            id: 'cloud-devops-foundations',
            title: 'Cloud, Docker & CI/CD Foundations',
            description: 'Cloud & DevOps glossary, Dev/Staging/Prod parity, multi-stage Dockerfiles, CI/CD pipelines, Blue-Green/Canary deploys, scaling, and TLS/DNS.',
            start: 0,
            end: 8,
          },
          {
            id: 'cloud-aws-services',
            title: 'AWS Services & Infrastructure as Code',
            description: 'AWS Regions/AZs, IAM least privilege, VPC & Security Groups, EC2, ECS/Fargate, Lambda, S3, CloudFront, RDS/DynamoDB, ElastiCache, SQS/SNS, CloudWatch, and Terraform/CDK.',
            start: 8,
            end: 23,
          },
        ]),
      },
      {
        id: 'edu-ai-augmented',
        title: 'AI-Augmented Development',
        description: 'Practical AI engineering: LLMs, prompt & context engineering, rules & skills, AI coding harnesses, spec-driven development, RAG, MCP agents, HITL, and AI security.',
        children: buildTechTopics('AI-Augmented Development.md', [
          {
            id: 'ai-foundations-context',
            title: 'LLM Fundamentals, Prompting & Context',
            description: 'AI glossary, tokens/context window/temperature, prompt engineering, context engineering, project Rules, and reusable Agent Skills.',
            start: 0,
            end: 7,
          },
          {
            id: 'ai-coding-workflows',
            title: 'AI Coding Harnesses & Workflows',
            description: 'Autocomplete vs. Chat vs. Agents, modern AI coding harnesses, Spec-Driven & TDD with AI, and reviewing AI code to catch hallucinations.',
            start: 7,
            end: 11,
          },
          {
            id: 'ai-apps-agents-security',
            title: 'AI Apps, RAG, Agents & Security',
            description: 'Structured LLM outputs, Embeddings & RAG, Tool Use & MCP, ReAct/Multi-Agent architectures, Dark Factory, HITL, OWASP LLM Top 10, and Evals.',
            start: 11,
            end: 19,
          },
        ]),
      },
      {
        id: 'edu-security-owasp',
        title: 'Security (OWASP Top 10)',
        description: 'End-to-end web application security covering Frontend trust boundaries, XSS/CSRF/CSP and Backend IDOR, cryptography, injection, rate limiting, and SSRF.',
        children: [
          ...buildTechTopics('Security Frontend (OWASP Top 10).md', [
            {
              id: 'sec-frontend-owasp',
              title: 'Frontend Security (OWASP Top 10)',
              description: 'Trust boundaries, XSS sanitization, CSRF & SameSite cookies, HttpOnly vs. localStorage, CSP & clickjacking, bundle exposure, and open redirects.',
              start: 0,
              end: 12,
            },
          ]),
          ...buildTechTopics('Security Backend (OWASP Top 10).md', [
            {
              id: 'sec-backend-owasp',
              title: 'Backend Security (OWASP Top 10)',
              description: 'A01 IDOR & RBAC, A02 hashing & TLS, A03 SQL/NoSQL injection, A04 rate limiting, A05 Helmet/CORS, A06 dependency audit, A07 JWT, A08–A10 integrity, logging & SSRF.',
              start: 0,
              end: 13,
            },
          ]),
        ],
      },
    ],
  },
  {
    id: 'module-8-graduation',
    title: 'Release, UAT & Graduation',
    description: 'Candidate pre-screening, graduation rubric, and mentor interview preparation guide.',
    children: [
      {
        id: 'grad-rubric',
        title: 'Pre-Screening & Graduation Rubric',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: joinSections(fgSections, ['7. Candidate Pre-Screening & Graduation Rubric']),
      },
      {
        id: 'grad-interview-prep',
        title: 'Interview Preparation Guide',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: joinSections(fgSections, ['8. Interview Preparation — Guide for Mentors']),
      },
    ],
  },
];

// ============================================================
// BOOK 2: UNIVERSAL / GENERIC GUIDE (Stack-Agnostic: Java/.NET/Python/JS/Go)
// ============================================================
const UNIVERSAL_MODULES = [
  {
    id: 'module-0-help',
    title: 'Help module',
    description: 'Stack-agnostic onboarding, roles & responsibilities, communication channels, Agile ceremonies, universal Week 1 workshop agenda, and Universal KC Matrix blueprint.',
    children: [
      SHARED_HELP_ROLES,
      SHARED_HELP_CHANNELS,
      SHARED_HELP_CEREMONIES,
      SHARED_HELP_VISION,
      SHARED_HELP_SDLC,
      SHARED_HELP_WEEK1,
      {
        id: 'help-knowledge-checks-universal',
        title: 'Universal Weekly Knowledge Check Matrix',
        audience: 'education-team',
        sourceFile: 'aurora_knowledge_check_universal.md',
        markdown: [
          `:::important`,
          `Stack-agnostic Coordinator Design Blueprint applicable to any discipline (Java, .NET, Python, JS/TS, Go, Cloud/Data). Use these universal pillars as inspiration to craft your local cohort's KC Matrix.`,
          `:::`,
          ``,
          stripLeadingHash(kcUniversal),
        ].join('\n'),
      },
      SHARED_HT01,
    ],
  },
  {
    id: 'module-1-generic-project',
    title: 'Generic Project Design & Blueprint',
    description: 'Adaptable project design schema and Coordinator recommendations for designing local Aurora projects across any language or framework.',
    children: [
      {
        id: 'project-generic-overview-and-stack',
        title: 'Aurora Generic Project Overview & Technical Stack',
        audience: 'education-team',
        sourceFile: 'aurora_generic_project_blueprint.md',
        markdown: stripLeadingHash(auroraGenericProjectMd),
      },
      {
        id: 'project-skill-distributed-pattern',
        title: 'Shared Learning Opportunities & Schema Pattern',
        audience: 'all',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: joinSections(fgSections, ['6. Project Design & Skill-Distributed Backlog Pattern', '9. Educational Project Schema Design & General Backlog Breakdown']),
      },
      {
        id: 'project-home-task-ht02',
        title: 'Home Task: HT-02 Architecture & DB Design',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-02',
          'Prepare your repository structure, ERD diagram, initial migrations, and Docker Compose setup ahead of the Phase 01 Architecture Design Review.'
        ),
      },
      {
        id: 'project-home-task-ht03',
        title: 'Home Task: HT-03 Core Dev, Auth/RBAC & Primitives',
        isHomeTask: true,
        sourceFile: 'AURORA_HOME_TASKS.md',
        markdown: buildHomeTaskMarkdown(
          'HT-03',
          'Deliver vertical slices covering Authentication/RBAC, resource ownership checks, strict input validation, and at least one custom framework primitive.'
        ),
      },
    ],
  },
  makeDatabasesModule(),
  makeCloudModule(),
  makeAiModule(),
  makeSecurityModule(),
  makeGraduationModule(),
];

function compileBook({ id, shortLabel, title, subtitle, badge, defaultPageId, studentFallbackPageId, modules }) {
  const pages = {};
  const orderedDocIds = [];

  function processNode(node, breadcrumbs) {
    const isCategory = Array.isArray(node.children) && node.children.length > 0;
    const currentTrail = [...breadcrumbs, { id: node.id, title: node.title }];
    const audience = node.audience || 'all';

    if (isCategory) {
      const childNavItems = node.children.map((child) => processNode(child, currentTrail));
      const childIds = node.children.map((c) => c.id);

      pages[node.id] = {
        id: node.id,
        title: node.title,
        description: node.description || `Explore all lessons in ${node.title}.`,
        breadcrumbs: currentTrail,
        badge,
        audience,
        isCategoryIndex: true,
        isHomeTask: false,
        childIds,
        markdown: '',
        toc: [],
        prevId: null,
        nextId: null,
      };

      return {
        id: node.id,
        title: node.title,
        type: 'category',
        audience,
        children: childNavItems,
      };
    } else {
      const description = extractSummary(node.markdown);
      const toc = extractToc(node.markdown);
      pages[node.id] = {
        id: node.id,
        title: node.title,
        description,
        breadcrumbs: currentTrail,
        badge,
        audience,
        sourceFile: node.sourceFile || '',
        isCategoryIndex: false,
        isHomeTask: Boolean(node.isHomeTask),
        childIds: [],
        markdown: node.markdown,
        toc,
        prevId: null,
        nextId: null,
      };
      orderedDocIds.push(node.id);

      return {
        id: node.id,
        title: node.title,
        type: 'doc',
        audience,
        isHomeTask: Boolean(node.isHomeTask),
      };
    }
  }

  function collectSequentialOrder(nodes) {
    const seq = [];
    for (const n of nodes) {
      seq.push(n.id);
      if (n.children && n.children.length > 0) {
        seq.push(...collectSequentialOrder(n.children));
      }
    }
    return seq;
  }

  const sidebar = modules.map((m) => processNode(m, []));
  const seqOrder = collectSequentialOrder(sidebar);

  for (let i = 0; i < seqOrder.length; i++) {
    const pid = seqOrder[i];
    pages[pid].prevId = i > 0 ? seqOrder[i - 1] : null;
    pages[pid].nextId = i < seqOrder.length - 1 ? seqOrder[i + 1] : null;
  }

  const stats = {
    moduleCount: modules.length,
    totalPages: Object.keys(pages).length,
    docPages: orderedDocIds.length,
    homeTaskPages: orderedDocIds.filter((pid) => pages[pid].isHomeTask).length,
  };

  return {
    id,
    shortLabel,
    title,
    subtitle,
    badge,
    defaultPageId,
    studentFallbackPageId,
    stats,
    sidebar,
    pages,
  };
}

const books = {
  'js-fullstack': compileBook({
    id: 'js-fullstack',
    shortLabel: 'JS Fullstack',
    title: 'Aurora JS Fullstack E-Book',
    subtitle: 'Angular, NestJS, PostgreSQL, Redis, AWS & Aurora Arena',
    badge: 'Version: AURORA · JS FULLSTACK',
    defaultPageId: 'help-roles-and-responsibilities',
    studentFallbackPageId: 'help-communication-channels',
    modules: JS_FULLSTACK_MODULES,
  }),
  universal: compileBook({
    id: 'universal',
    shortLabel: 'Universal Guide',
    title: 'Aurora Universal E-Book',
    subtitle: 'Stack-Agnostic Framework (Java, .NET, Python, JS, Go, Cloud)',
    badge: 'Version: AURORA · UNIVERSAL',
    defaultPageId: 'help-roles-and-responsibilities',
    studentFallbackPageId: 'help-communication-channels',
    modules: UNIVERSAL_MODULES,
  }),
};

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });

const fileContent = `/* eslint-disable */
// AUTO-GENERATED by scripts/generate-ebook-data.mjs from Aurora markdown sources.
// Do not edit manually — run \`npm run generate:ebook\` to regenerate.

import { EbookCollection, EbookId } from '../aurora-ebook.models';

export const EBOOK_DEFAULT_BOOK_ID: EbookId = 'js-fullstack';

export const EBOOK_COLLECTIONS: Record<EbookId, EbookCollection> = ${JSON.stringify(books)};
`;

fs.writeFileSync(OUTPUT_FILE, fileContent, 'utf8');
console.log(`Generated ${OUTPUT_FILE}`);
console.log('JS Fullstack stats:', books['js-fullstack'].stats);
console.log('Universal stats:', books['universal'].stats);
