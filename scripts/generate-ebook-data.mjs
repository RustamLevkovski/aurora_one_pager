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

function buildBacklogTasksMarkdown(epicSummary, backlogItems) {
  if (!backlogItems || backlogItems.length === 0) return '';
  const totalSp = backlogItems.reduce((sum, item) => sum + item.points, 0);

  const summaryTable = [
    `## Detailed Backlog Tasks (${backlogItems.length} Tickets · ${totalSp} SP)`,
    ``,
    epicSummary,
    ``,
    `| Ticket | Type | Title | Story Points |`,
    `|---|---|---|---:|`,
    ...backlogItems.map(
      (item) => `| \`${item.id}\` | **${item.type}** | ${item.title} | ${item.points} SP |`
    ),
    ``,
  ].join('\n');

  const ticketDetails = backlogItems
    .map((item) => {
      const taskLines = item.tasks.map((t, idx) => `- [ ] **T${idx + 1}.** ${t}`).join('\n');
      return [
        `### ${item.id} (${item.type} · ${item.points} SP) — ${item.title}`,
        item.goal ? `\n${item.goal}\n` : '',
        taskLines,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  return `${summaryTable}\n${ticketDetails}`;
}

function buildAuroraArenaPhaseHomeTask({
  id,
  title,
  phaseBadge,
  vision,
  scopeBullets,
  epicSummary,
  backlogItems,
  htPrefixes,
  extraTip,
}) {
  const blocks = htPrefixes
    .map((p) => {
      const s = findSection(htSections, p);
      return s ? `## ${s.title}\n\n${normalizeSubHeadings(s.body.replace(/^### /gm, '### '))}` : '';
    })
    .filter(Boolean)
    .join('\n\n---\n\n');

  const scopeSection = [
    `## Scope (${phaseBadge})`,
    ...scopeBullets.map((b) => `- ${b}`),
  ].join('\n');

  const backlogSection = buildBacklogTasksMarkdown(epicSummary, backlogItems);

  return {
    id,
    title,
    isHomeTask: true,
    audience: 'all',
    sourceFile: 'AURORA_HOME_TASKS.md · aurora-data.ts',
    markdown: [
      `> **Aurora Arena Milestone Home Task** — Vision, scope, detailed Backlog tasks, and acceptance criteria for **${phaseBadge}**.`,
      ``,
      `:::caution`,
      `Review the Vision, Scope, every Backlog ticket task, and Definition of Done criteria before your Phase Gate Review.`,
      `:::`,
      ``,
      `## Vision`,
      ``,
      vision,
      ``,
      scopeSection,
      ``,
      backlogSection ? `---\n\n${backlogSection}` : '',
      ``,
      blocks ? `---\n\n${blocks}` : '',
      extraTip ? `\n:::tip\n${extraTip}\n:::` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

// ============================================================
// BOOK 1: JS FULLSTACK SPECIFIC GUIDE (Help -> I. Workshops -> II-VI Aurora Arena Project -> Educational Materials)
// ============================================================
const JS_FULLSTACK_MODULES = [
  {
    id: 'module-0-help',
    title: 'Help Modules',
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
      buildAuroraArenaPhaseHomeTask({
        id: 'phase-1-home-task',
        title: 'Home Task',
        phaseBadge: 'Week 1 · I. Intensive Workshops',
        vision:
          'Align the entire squad on shared engineering vocabulary, Agile delivery rhythm, full-stack architecture mental models, and AI-native workflows before writing the first line of Aurora Arena code.',
        scopeBullets: [
          '**Workstation & Tooling Readiness:** Configure Node.js LTS, Git SSH/HTTPS, Docker Desktop, Angular CLI, NestJS CLI, and approved AI tooling (CodeMie / IDE harness).',
          '**Architecture & UI Walkthrough:** Review the Aurora Arena specification, 6 Learning Nodes, 5-Phase SDLC, and Minimalistic UI Schema.',
          '**Sprint 1 Preparation:** Confirm Scrum ceremonies, Shared Learning Opportunities rules, and Definition of Done.',
        ],
        epicSummary: '',
        backlogItems: [],
        htPrefixes: ['HT-01'],
        extraTip: 'Verify your local Git SSH/HTTPS access, Docker Desktop, and approved AI tooling before Phase II Kickoff.',
      }),
    ],
  },
  {
    id: 'module-1-project',
    title: 'II - VI. Aurora Arena Project',
    description: 'Complete Aurora Arena JS/TS Fullstack project specification, architecture, UI schema, and nested delivery phases II through VI.',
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
      {
        id: 'phase-2-foundation-setup',
        title: 'II. Foundation & Setup',
        description: 'Stage 01 delivery: shared repository, Docker & cloud provisioning, Angular & NestJS skeletons, Auth/RBAC, DB schema & seed scripts.',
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
          buildAuroraArenaPhaseHomeTask({
            id: 'phase-2-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase II · Foundation & Setup (Stage 01 · Weeks 1–2)',
            vision:
              'Establish a rock-solid, production-grade engineering foundation for **Aurora Arena** where every team member can run the full stack locally in one command, push clean code through automated quality gates, and authenticate securely with role-based access control on a live staging URL.',
            scopeBullets: [
              '**Repository & Code Quality:** Git repository rules, PR templates, ESLint/Prettier, Husky hooks, TypeScript strict config, and `.env.example` templates.',
              '**Local & Cloud Environment:** Docker Compose stack (PostgreSQL, Redis, local mail) plus initial free-tier cloud staging deployment.',
              '**Architecture & Auth Strategy:** Investigation spike comparing auth token strategies, RBAC schema design, and 1-page Architecture Decision Record (ADR).',
              '**Authentication & App Shell:** Email/password registration, Google OAuth, password reset, responsive sidebar/topbar shell, and Auth/Role Guards.',
              '**Security & Data Seeding:** Authorized OAuth domains, SPA rewrites, CORS/Helmet headers, repeatable question seed scripts, and Stage 01 bug-fix stabilization.',
            ],
            epicSummary:
              'Derived from **EPIC-01: Foundation, Infra, Config & Auth** in the Aurora Arena One-Pager Backlog. Under the *Shared Learning Opportunities* rule, split these tickets across the squad so every student touches repo config, auth/guards, or data setup.',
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
                id: 'INF-01',
                type: 'INFRA',
                title: 'Local Docker Stack & Free-Tier Cloud Provisioning',
                points: 5,
                goal: 'Guarantee environment parity between local workstations and the live cloud staging environment.',
                tasks: [
                  'Create Docker Compose for PostgreSQL, Redis, and local email testing',
                  'Provision free-tier hosting (Render / Amazon S3 + CloudFront) and Firebase/RDS database',
                  'Configure automated deploy pipeline and verify staging URL is live',
                ],
              },
              {
                id: 'SPK-01',
                type: 'SPIKE',
                title: 'Investigation: Auth Token Strategy & Database Security Rules',
                points: 3,
                goal: 'De-risk authentication and authorization choices early with a documented architecture decision.',
                tasks: [
                  'Compare Firebase Auth vs. NestJS JWT + HttpOnly Refresh Cookies for the cohort stack',
                  'Draft Firestore / PostgreSQL schema and role-based access rules (Student, Mentor, Admin)',
                  'Present 1-page architecture decision at Stage 01 Review',
                ],
              },
              {
                id: 'US-01',
                type: 'STORY',
                title: 'User Registration, Email/Google Login & Password Reset',
                points: 5,
                goal: 'Deliver complete user onboarding flows with clean empty initial state for newly registered accounts.',
                tasks: [
                  'Build Sign In, Register, Forgot Password, and Google OAuth screens',
                  'Create user profile document on first login with default Student role and 0% progress',
                  'Handle auth error messages and redirect back to requested returnUrl',
                ],
              },
              {
                id: 'US-02',
                type: 'STORY',
                title: 'App Shell, Navigation, Auth Guard & Role Guard',
                points: 5,
                goal: 'Create the responsive Aurora Arena layout and enforce route-level authentication and role boundaries.',
                tasks: [
                  'Build responsive 232px desktop sidebar, topbar, and mobile navigation bar',
                  'Implement Auth Guard, Role Guard (Mentor/Admin), and role-based UI visibility',
                  'Verify unauthenticated redirect and 403 role denial logging',
                ],
              },
              {
                id: 'CFG-02',
                type: 'CONFIG',
                title: 'Authorized Domains, CORS & Security Headers Configuration',
                points: 3,
                goal: 'Eliminate cross-origin, SPA routing, and OAuth callback issues before core feature work begins.',
                tasks: [
                  'Add localhost and cloud staging domains to OAuth / Firebase Authorized Domains',
                  'Configure SPA rewrite rule (/* → /index.html) and strict CORS / Helmet headers',
                  'Verify clean production bundle build with zero console errors',
                ],
              },
              {
                id: 'INF-02',
                type: 'INFRA',
                title: 'Seed Script & Cloud Database Backup / Reset Utilities',
                points: 4,
                goal: 'Provide deterministic seed data and repeatable environment resets for testing and Demo Day.',
                tasks: [
                  'Create repeatable seed script for plain short-answer questions in cloud DB',
                  'Add safe local cache reset and per-user UID storage isolation',
                  'Document how Coordinators reset demo data before Demo Day',
                ],
              },
              {
                id: 'BUG-01',
                type: 'BUG BUFFER',
                title: 'Stage 01 Integration, Auth Edge Cases & Bug-Fix Reserve',
                points: 5,
                goal: 'Protect Stage 01 Gate quality by resolving cross-browser auth, redirect, and integration edge cases.',
                tasks: [
                  'Fix cross-browser login, redirect loop, or refresh-token edge cases',
                  'Resolve merge conflicts across Wave 1 setup pull requests',
                  'Verify clean smoke test on live cloud staging before Stage 01 sign-off',
                ],
              },
            ],
            htPrefixes: ['HT-02'],
            extraTip: 'Bring your live local Docker Compose stack, ERD diagram, ADR, and live staging URL to the Stage 01 Architecture Design Review.',
          }),
        ],
      },
      {
        id: 'phase-3-core-dev-clouds',
        title: 'III. Core dev & clouds',
        description: 'Stage 02 delivery: Question Bank, Leitner Flashcards, Timed Quiz Engine, Redis Cache-Aside, DB indexes, and automated CI/CD cloud pipeline.',
        children: [
          buildPhaseMaterialsPage(
            'phase-3-materials',
            'III. Core dev & clouds',
            'Reference these guides while implementing core practice modules, caching, database indexing, and automated CI/CD cloud deployments:',
            [
              `## Full-Stack Core Development`,
              `- [Frontend (Angular) — Signals, Forms & RxJS](#fe-signals-rxjs-forms)`,
              `- [Frontend (Angular) — Architecture, State & Performance](#fe-architecture-perf)`,
              `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
              `- [Databases — NoSQL, MongoDB & Redis (Cache-Aside & Pub/Sub)](#db-nosql-redis)`,
              ``,
              `## Cloud & CI/CD Infrastructure`,
              `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
              `- [Cloud & DevOps — AWS Services & Infrastructure as Code](#cloud-aws-services)`,
            ].join('\n')
          ),
          buildPhaseAdditionalMaterialsPage('phase-3-additional-materials', 'III. Core dev & clouds'),
          buildAuroraArenaPhaseHomeTask({
            id: 'phase-3-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase III · Core dev & clouds (Stage 02 · Weeks 2–4)',
            vision:
              'Ship the core self-paced learning loop of **Aurora Arena** — Question Bank, Leitner Flashcards, and Timed Quiz — backed by indexed cloud databases, Redis Cache-Aside performance, and a fully automated CI/CD pipeline that deploys every merged PR cleanly to staging.',
            scopeBullets: [
              '**Learning Mechanics Design:** Spaced-repetition (Leitner) mastery intervals, Single/Multiple Choice partial-credit grading formula, and per-user attempt models.',
              '**Core Practice Vertical Slices:** Searchable/filterable Question Bank, keyboard-accessible Flashcards Flip Deck, and Timed Quiz Runner with countdown and auto-submit.',
              '**Cloud CI/CD Automation:** Automated lint, test, build, and staging auto-deploy pipeline with documented rollback steps.',
              '**Performance & Caching Foundations:** Database indexes for topic/status/attempt queries and Redis Cache-Aside with invalidation on question mutations.',
              '**Demo Stabilization:** Dedicated bug-fix reserve to polish quiz interactions, timer cleanup, empty-state accuracy, and Friday Sprint Demo feedback.',
            ],
            epicSummary:
              'Derived from **EPIC-02: Question Bank, Flashcards & Timed Quiz** in the Aurora Arena One-Pager Backlog. Combines core full-stack feature delivery (**HT-03**) with cloud infrastructure and CI/CD automation (**HT-04**).',
            backlogItems: [
              {
                id: 'SPK-02',
                type: 'SPIKE',
                title: 'Investigation: Spaced-Repetition Intervals & Quiz Scoring Rules',
                points: 3,
                goal: 'Align Frontend and Backend on deterministic mastery and scoring math before coding.',
                tasks: [
                  'Define Leitner mastery rules (Hard 1d, Medium 3d, Easy 7d → Mastered after 2 Easy)',
                  'Define Single vs. Multiple Choice partial-credit grading formula',
                  'Document data model for per-user flashcards and quiz attempts',
                ],
              },
              {
                id: 'US-03',
                type: 'STORY',
                title: 'Question Bank with Search, Filters & Interactive Checks',
                points: 5,
                goal: 'Give candidates a fast, searchable catalog of interview questions across all supported formats.',
                tasks: [
                  'Build searchable Question Bank with format filters (Open-Ended, Single, Multiple Choice)',
                  'Add Reveal Reference Answer and interactive Single/Multiple Choice answer checking',
                  'Load published questions from Cloud Firestore / PostgreSQL with fallback',
                ],
              },
              {
                id: 'US-04',
                type: 'STORY',
                title: 'Interactive Flashcards Flip Deck (Leitner Mode)',
                points: 5,
                goal: 'Enable rapid recall practice with keyboard shortcuts and persistent mastery tracking.',
                tasks: [
                  'Build flip-card deck with Space-to-flip and 1/2/3 keyboard shortcuts',
                  'Add topic/mastery filters, shuffle, deck progress bar, and session summary',
                  'Persist flashcard progress per user in cloud DB and update Readiness score',
                ],
              },
              {
                id: 'US-05',
                type: 'STORY',
                title: 'Timed Quiz Runner with Countdown Timer & Rounds',
                points: 5,
                goal: 'Simulate time-pressured technical assessments with instant grading and persistent topic scores.',
                tasks: [
                  'Build Start Lobby with Round selector (1–3) and time limit (2/3/5 min)',
                  'Implement 1-second countdown timer, auto-submit at 00:00, and End Quiz button',
                  'Grade Single & Multiple Choice answers and save per-topic scores to cloud DB',
                ],
              },
              {
                id: 'INF-03',
                type: 'INFRA',
                title: 'Automated CI/CD Pipeline (Lint, Build & Cloud Deploy)',
                points: 5,
                goal: 'Eliminate manual deployments and enforce automated quality gates on every Pull Request.',
                tasks: [
                  'Configure automated build and test job on every pull request',
                  'Set up staging auto-deploy on merge to main branch',
                  'Verify deploy logs and rollback steps for Stage 02 Cloud Review',
                ],
              },
              {
                id: 'CFG-03',
                type: 'CONFIG',
                title: 'Database Indexes & Redis Cache-Aside Configuration',
                points: 3,
                goal: 'Ensure low-latency Question Bank reads and prevent full-table scans as data grows.',
                tasks: [
                  'Configure Redis connection and TTL cache rules for Question Bank reads',
                  'Add database indexes for topic/status filters and user attempt lookups',
                  'Verify cache invalidation when questions are added or updated',
                ],
              },
              {
                id: 'BUG-02',
                type: 'BUG BUFFER',
                title: 'Stage 02 Quiz Interaction, Timer & Sync Bug-Fix Reserve',
                points: 5,
                goal: 'Guarantee glitch-free quiz timers, mobile responsiveness, and accurate initial state before Stage 02 sign-off.',
                tasks: [
                  'Fix checkbox/radio click edge cases, mobile layout issues, and timer cleanup',
                  'Verify empty initial state (0% progress) for newly registered accounts',
                  'Close all Product Owner feedback items from Friday Sprint Demo',
                ],
              },
            ],
            htPrefixes: ['HT-03', 'HT-04'],
            extraTip: 'Ensure every PR passes automated CI checks and deploys cleanly to the live staging URL before the Stage 02 Cloud & DevOps Review.',
          }),
        ],
      },
      {
        id: 'phase-4-core-dev-ai',
        title: 'IV. Core dev & AI Integration',
        description: 'Stage 03 delivery: The Pressure Room (Voice AI & LLM grading), Readiness Analytics, AI Study Plan, Learning Roadmap, Personal Notes, and Live Blitz Quiz.',
        children: [
          buildPhaseMaterialsPage(
            'phase-4-ai-materials',
            'IV. Core dev & AI Integration',
            'Study these AI engineering, real-time streaming, and state management guides while delivering Aurora Arena’s signature AI and collaborative features:',
            [
              `## AI Integration, RAG & Guardrails`,
              `- [AI-Augmented Development — LLM Fundamentals, Prompting & Context](#ai-foundations-context)`,
              `- [AI-Augmented Development — AI Apps, RAG, Agents & Security](#ai-apps-agents-security)`,
              ``,
              `## Real-Time, Analytics & Observability`,
              `- [Frontend (Angular) — Signals, Forms & RxJS](#fe-signals-rxjs-forms)`,
              `- [Backend (NestJS) — DI, Security, Data & Performance](#be-production-patterns)`,
              `- [Databases — NoSQL, MongoDB & Redis](#db-nosql-redis)`,
              `- [Cloud & DevOps — AWS Services & Infrastructure as Code](#cloud-aws-services)`,
            ].join('\n')
          ),
          buildPhaseAdditionalMaterialsPage('phase-4-ai-additional-materials', 'IV. Core dev & AI Integration'),
          buildAuroraArenaPhaseHomeTask({
            id: 'phase-4-ai-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase IV · Core dev & AI Integration (Stage 03 · Weeks 4–6)',
            vision:
              'Transform **Aurora Arena** from a standard practice app into an intelligent, real-time interview simulator by shipping **The Pressure Room** (Voice AI + structured LLM grading with OWASP LLM guardrails), personalized **AI Study Plans & Readiness Analytics**, **Personal Notes**, and **Live Audience Blitz Quiz**.',
            scopeBullets: [
              '**AI Architecture & Calibration:** Speech-to-Text and LLM provider evaluation, Groq API configuration with English lock & 2,000-char cap, and rubric calibration on short answers.',
              '**The Pressure Room (Voice AI):** Microphone capture (`MediaRecorder`), Whisper v3 Turbo transcription, keyboard fallback, XML-sandboxed LLM evaluation (`/10` score + Round 2 follow-up), and SSE backend proxy with telemetry.',
              '**Readiness Analytics & AI Study Plan:** Normalized Readiness score (`20% Flashcards / 35% Quiz / 45% Pressure Room`), 5-topic Radar chart, persisted 3-step AI Study Plan, and 11-track Learning Roadmap.',
              '**Personal Notes & Live Blitz:** Per-user private Notes CRUD, real-time Host/Guest Blitz Quiz rooms with live-sorted leaderboard, RTDB presence rules, and scheduled weekly digest/alerting.',
              '**AI Resilience & Error Handling:** Graceful fallbacks when providers fail, microphone permission recovery, and prompt-injection defense verification.',
            ],
            epicSummary:
              'Derived from **EPIC-03: The Pressure Room (Voice AI & Grading)** and the core feature/infra tickets of **EPIC-04: Analytics, Roadmap, Notes & Live Blitz** in the Aurora Arena One-Pager Backlog.',
            backlogItems: [
              {
                id: 'SPK-03',
                type: 'SPIKE',
                title: 'Investigation: Free-Tier Speech-to-Text & AI Grading Models',
                points: 3,
                goal: 'Benchmark STT accuracy, dynamic model discovery, structured JSON reliability, and prompt-injection defenses.',
                tasks: [
                  'Compare browser Web Speech, local Whisper, and Groq Whisper v3 Turbo accuracy',
                  'Test dynamic model discovery via /v1/models and strict JSON grading output',
                  'Document latency benchmarks and prompt-injection defense design',
                ],
              },
              {
                id: 'CFG-04',
                type: 'CONFIG',
                title: 'Groq API Key Management, Language Lock (en) & Rate Limits',
                points: 3,
                goal: 'Protect API quotas and enforce deterministic English technical transcription.',
                tasks: [
                  'Configure shared Groq key storage (server env var or local browser BYOK)',
                  'Lock Speech-to-Text language to English (en) with technical vocabulary prompt',
                  'Configure 2,000-character input cap and request rate limits',
                ],
              },
              {
                id: 'US-06',
                type: 'STORY',
                title: 'Voice Recording & Groq Whisper Speech-to-Text',
                points: 5,
                goal: 'Allow candidates to answer interview questions naturally by voice or keyboard.',
                tasks: [
                  'Capture microphone audio with MediaRecorder and live recording timer',
                  'Transcribe audio via Groq Whisper v3 Turbo and populate editable transcript',
                  'Support Keyboard-Only mode and Custom Question entry',
                ],
              },
              {
                id: 'US-07',
                type: 'STORY',
                title: 'AI Answer Evaluation (/10 Score) & Round 2 Follow-Up',
                points: 5,
                goal: 'Deliver structured, fair AI grading with matched/missed keywords and adaptive Round 2 follow-ups.',
                tasks: [
                  'Send question + XML-sandboxed candidate answer to Groq LLM for JSON grading',
                  'Display Score / 10, Accuracy/Depth/Clarity breakdown, matched/missed keywords, and Round 2 question',
                  'Save completed Pressure Room sessions to Firestore and update Readiness score',
                ],
              },
              {
                id: 'INF-04',
                type: 'INFRA',
                title: 'Backend AI Proxy Endpoint & Structured Telemetry Logging',
                points: 5,
                goal: 'Keep AI credentials server-side, stream responses over SSE, and emit observability telemetry.',
                tasks: [
                  'Add server-side POST /api/pressure-room/evaluate SSE endpoint with GROQ_API_KEY',
                  'Emit latency, score, and prompt-injection events to X-Ray & CloudWatch logs',
                  'Verify graceful fallback when external AI provider is unreachable',
                ],
              },
              {
                id: 'SPK-04',
                type: 'SPIKE',
                title: 'Investigation: Prompt Quality Calibration on Short Answers',
                points: 3,
                goal: 'Prevent overly harsh or hallucinated grading on concise spoken answers.',
                tasks: [
                  'Test 10 sample answers (weak, partial, strong) across all 5 engineering topics',
                  'Tune rubric prompt so concise 1–3 sentence answers receive fair /10 scores',
                  'Verify zero hallucinated JSON fields or broken responses',
                ],
              },
              {
                id: 'BUG-03',
                type: 'BUG BUFFER',
                title: 'Stage 03 Voice, Mic Permissions & AI Error Bug-Fix Reserve',
                points: 5,
                goal: 'Harden voice capture, cross-browser streaming states, and OWASP LLM guardrails.',
                tasks: [
                  'Handle microphone denial, short/empty recordings, and API rate-limit errors cleanly',
                  'Test prompt-injection attempts and verify OWASP guardrails stay intact',
                  'Fix streaming UI states on Safari, Firefox, and Chrome',
                ],
              },
              {
                id: 'US-08',
                type: 'STORY',
                title: 'Normalized Readiness Score, Skill Radar & Analytics',
                points: 5,
                goal: 'Visualize candidate interview readiness accurately across all three practice pillars.',
                tasks: [
                  'Compute normalized Readiness (20% Flashcards, 35% Quiz, 45% Pressure Room) starting at 0%',
                  'Build 5-topic Radar chart, pillar breakdown KPI strip, and session score history graph',
                  'Ensure null / empty initial state on Analytics until first session completes',
                ],
              },
              {
                id: 'US-09',
                type: 'STORY',
                title: 'Persisted AI Study Plan & Learning Roadmap',
                points: 5,
                goal: 'Turn analytics into actionable next steps backed by Mentor feedback and a synced roadmap.',
                tasks: [
                  'Generate personalized 3-step AI Study Plan from weakest domains and save to Firestore',
                  'Build 11-track Learning Roadmap table synced automatically to real topic scores',
                  'Display latest Mentor Feedback banner at the top of the Student Dashboard',
                ],
              },
              {
                id: 'US-10',
                type: 'STORY',
                title: 'Personal Notes CRUD (Create, Filter, Delete)',
                points: 3,
                goal: 'Give every candidate a private, UID-isolated study notebook synced to the cloud.',
                tasks: [
                  'Build private note composer, tag filters, and delete action per Firebase UID',
                  'Sync notes with Cloud Firestore (/users/{uid}/notes) and local cache',
                  'Verify empty initial state for brand-new users',
                ],
              },
              {
                id: 'US-11',
                type: 'STORY',
                title: 'Live Audience Blitz Quiz (Realtime Database)',
                points: 5,
                goal: 'Power interactive multi-user Demo Day quizzes with zero-login guest participation.',
                tasks: [
                  'Build Host Room generator (6-char code + copyable invite link) and guest Join form',
                  'Synchronize live question state and player answers via Firebase Realtime Database',
                  'Render live-sorted leaderboard for host and audience participants',
                ],
              },
              {
                id: 'INF-05',
                type: 'INFRA',
                title: 'Scheduled Weekly Digest & Cloud Alerting Setup',
                points: 5,
                goal: 'Automate weekly student progress digests and proactive cloud error/latency alarms.',
                tasks: [
                  'Configure EventBridge + Lambda + SES (or scheduled job) for weekly Readiness emails',
                  'Set up CloudWatch error-rate and slow-response alarms',
                  'Verify end-to-end delivery in staging',
                ],
              },
              {
                id: 'CFG-05',
                type: 'CONFIG',
                title: 'Realtime Database Rules & Presence Heartbeat Configuration',
                points: 3,
                goal: 'Protect live Blitz rooms and X-Ray telemetry paths under concurrent audience load.',
                tasks: [
                  'Configure RTDB paths for live presence, X-Ray events, and Blitz rooms',
                  'Set up room cleanup and guest rate limits for Demo Day audience load',
                  'Verify clean disconnect handling when users close tabs',
                ],
              },
            ],
            htPrefixes: ['HT-05'],
            extraTip: 'Always enforce strict timeouts, XML sandboxing, schema validation, and graceful fallbacks on every LLM call before the Stage 03 AI Review.',
          }),
        ],
      },
      {
        id: 'phase-5-audit-optimization',
        title: 'V. Audit & optimization',
        description: 'Stage 04 delivery: Mentor & Admin governance workspace, OWASP Top 10 & LLM security audit, SQL/Redis/Lighthouse optimization, and load testing.',
        children: [
          buildPhaseMaterialsPage(
            'phase-5-audit-materials',
            'V. Audit & optimization',
            'Use these security and performance checklists to complete Mentor/Admin governance and harden Aurora Arena:',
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
          buildPhaseAdditionalMaterialsPage('phase-5-audit-additional-materials', 'V. Audit & optimization'),
          buildAuroraArenaPhaseHomeTask({
            id: 'phase-5-audit-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase V · Audit & optimization (Stage 04 · Week 7)',
            vision:
              'Elevate **Aurora Arena** to enterprise production readiness by completing role-gated **Mentor & Admin Governance** with full audit trails, hardening every layer against **OWASP Top 10 & OWASP LLM Top 10**, and proving measurable speed gains through **SQL profiling, Lighthouse (>90), and k6 load tests**.',
            scopeBullets: [
              '**Mentor & Admin Governance:** Cohort roster with 1–5 Knowledge Check feedback, Draft-to-Published question review workflow, user role/lock/session revocation, and 1-click Audit Logs export.',
              '**OWASP Top 10 & LLM Security Audit:** Verify IDOR ownership checks, Helmet CSP/HSTS, strict CORS, CSRF protection, rate limiting, and clean dependency audits.',
              '**Performance Benchmarking:** Run Lighthouse (`>90`), SQL `EXPLAIN ANALYZE` index tuning, Redis cache hit-ratio checks, and `k6` load testing with before/after p95 latency metrics.',
              '**Multi-User & UI Polish:** Stress-test concurrent Blitz players for race conditions and verify mobile responsiveness and visual consistency across all views.',
            ],
            epicSummary:
              'Derived from **EPIC-05** (Mentor/Admin Governance & Security/Perf Audit Spike) plus **BUG-04** from **EPIC-04** in the Aurora Arena One-Pager Backlog.',
            backlogItems: [
              {
                id: 'US-12',
                type: 'STORY',
                title: 'Mentor Cohort Dashboard & 1–5 Knowledge Check Feedback',
                points: 5,
                goal: 'Give Mentors scoped visibility into their assigned students and a structured KC feedback loop.',
                tasks: [
                  'Display registered student roster with live Readiness scores from Firestore /users',
                  'Build Mentor Feedback editor (1–5 KC score + qualitative note) synced to student profile',
                  'Verify Mentor role cannot access Admin-only Governance or Audit tabs',
                ],
              },
              {
                id: 'US-13',
                type: 'STORY',
                title: 'Draft-to-Published Question Review Workflow',
                points: 5,
                goal: 'Enforce editorial quality control between Mentor drafts and Admin-published questions.',
                tasks: [
                  'Allow Mentors to submit Draft questions stored in Firestore with status=DRAFT',
                  'Hide Draft questions from Candidates until an Admin clicks Publish',
                  'Allow Admins to Publish, Unpublish, or Delete questions with audit trail',
                ],
              },
              {
                id: 'US-14',
                type: 'STORY',
                title: 'Admin User Governance, Session Revocation & Audit Export',
                points: 5,
                goal: 'Provide full administrative control, live X-Ray cache management, and exportable security audit logs.',
                tasks: [
                  'Build User & Role Governance table (change role, lock/unlock account, revoke session)',
                  'Log all governance actions to Firestore /auditLogs and live X-Ray Inspector',
                  'Add Flush X-Ray Cache and 1-click Audit Logs JSON export',
                ],
              },
              {
                id: 'SPK-05',
                type: 'SPIKE',
                title: 'Investigation: Security Audit & Load-Testing Benchmarks',
                points: 4,
                goal: 'Produce concrete security verification and before/after performance evidence for Stage 04 Review.',
                tasks: [
                  'Run OWASP Top 10 & LLM Top 10 checklist (IDOR, XSS, CSRF, rate limits, headers)',
                  'Run Lighthouse (>90) and k6 load test to record before/after p95 latency',
                  'Document findings and remediation tickets for Stage 04 Audit Review',
                ],
              },
              {
                id: 'BUG-04',
                type: 'BUG BUFFER',
                title: 'Stage 04 Multi-User Sync & UI Polish Bug-Fix Reserve',
                points: 5,
                goal: 'Eliminate concurrency bugs in Live Blitz and polish responsive layouts before UAT.',
                tasks: [
                  'Test simultaneous Blitz players and fix any race conditions or duplicate scores',
                  'Verify mobile responsiveness across Dashboard, Roadmap, Notes, and Blitz',
                  'Resolve visual consistency issues across all tables and forms',
                ],
              },
            ],
            htPrefixes: ['HT-06'],
            extraTip: 'Save your before/after SQL EXPLAIN plans, Lighthouse scores, and k6 p95 latency metrics—they make outstanding STAR interview stories.',
          }),
        ],
      },
      {
        id: 'phase-6-uat-launch',
        title: 'VI. UAT & Launch',
        description: 'Stage 05 delivery: locked-down production security rules, automated test coverage, PO UAT defect closure, release tagging, and Final Demo Day.',
        children: [
          buildPhaseMaterialsPage(
            'phase-6-uat-materials',
            'VI. UAT & Launch',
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
          buildPhaseAdditionalMaterialsPage('phase-6-uat-additional-materials', 'VI. UAT & Launch'),
          buildAuroraArenaPhaseHomeTask({
            id: 'phase-6-uat-home-task',
            title: 'Home Task',
            phaseBadge: 'Phase VI · UAT & Launch (Stage 05 · Week 8)',
            vision:
              'Ship **Aurora Arena v1.0** to production with zero critical defects, locked-down cloud security rules, green automated test suites, and a confident, rehearsed **Final Demo Day** where every engineer defends their full-stack architecture live.',
            scopeBullets: [
              '**Production Security & Release Engineering:** Deploy locked-down Firestore/RTDB/cloud security rules, verify zero secrets in Git history, and tag zero-downtime release `v1.0`.',
              '**Automated Quality Gates:** Complete unit, integration, and E2E happy-path test coverage with a green CI/CD pipeline.',
              '**Product Owner UAT & Defect Closure:** Triage and fix all P0/P1 UAT defects across Student, Mentor, Admin, and Guest user journeys.',
              '**Final Demo Day & Technical Defense:** Run a 60-minute dress rehearsal with live Voice AI and Audience Blitz Quiz, then deliver the final live stakeholder demo.',
            ],
            epicSummary:
              'Derived from the release and UAT stabilization tickets of **EPIC-05: Mentor & Admin Workspace, Security & Launch** in the Aurora Arena One-Pager Backlog.',
            backlogItems: [
              {
                id: 'INF-06',
                type: 'INFRA',
                title: 'Production Security Rules Deployment & Release Tagging',
                points: 5,
                goal: 'Lock down all cloud data stores and ship an auditable, zero-downtime v1.0 production release.',
                tasks: [
                  'Review and deploy locked-down Firestore & RTDB security rules',
                  'Verify zero secrets in Git history and production environment variables',
                  'Tag release v1.0 and verify zero-downtime deployment to live URL',
                ],
              },
              {
                id: 'BUG-05',
                type: 'BUG BUFFER',
                title: 'Stage 05 Final UAT Defect Closure & Demo Day Stabilization',
                points: 10,
                goal: 'Guarantee a flawless Product Owner UAT sign-off and smooth live Demo Day presentation.',
                tasks: [
                  'Reserve dedicated team capacity to fix all Product Owner UAT findings',
                  'Run full end-to-end regression across Student, Mentor, Admin, and Guest flows',
                  'Complete 60-minute Demo Day dress rehearsal with live Voice AI & Blitz Quiz',
                ],
              },
            ],
            htPrefixes: ['HT-07'],
            extraTip: 'Rehearse your 5-minute vertical-slice demo on the live production URL—never on localhost.',
          }),
        ],
      },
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
