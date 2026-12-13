import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAuroraArenaPhaseModules } from './js-fullstack-phases.mjs';
import { buildJsAdaptableProjectModule } from './js-adaptable-phases.mjs';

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
const codeReviewGuideMd = readMd('aurora_code_review_golden_standards.md');
const gitlabReleaseGuideMd = readMd('aurora_gitlab_monorepo_release_guide.md');

const codeReviewGeneralMd = codeReviewGuideMd.split('\n## 4. Angular-Specific Golden Rules')[0].trim();

const fgSections = splitByHeading(frameworkGuide, 2);
const auroraSections = splitByHeading(auroraOverview, 2);
const htSections = splitByHeading(homeTasksMd, 2);
const projSections = splitByHeading(auroraProjectMd, 2);

function findSection(sections, startsWith) {
  return sections.find((s) => s.title.toLowerCase().startsWith(startsWith.toLowerCase()));
}

function joinSections(sections, prefixes, renumber = false) {
  let idx = 0;
  return prefixes
    .map((p) => {
      const s = findSection(sections, p);
      if (!s) return '';
      if (!renumber) return `## ${s.title}\n\n${s.body}`;
      idx++;
      const oldNumMatch = /^(\d+)\.\s+(.*)$/.exec(s.title);
      if (!oldNumMatch) return `## ${s.title}\n\n${s.body}`;
      const oldNum = oldNumMatch[1];
      const newTitle = `${idx}. ${oldNumMatch[2]}`;
      const renumberedBody = s.body.replace(
        new RegExp(`^(###\\s+)${oldNum}\\.(\\d+)`, 'gm'),
        `$1${idx}.$2`
      );
      return `## ${newTitle}\n\n${renumberedBody}`;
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

function buildTechTopics(filename, groups, headingLevel = 3) {
  const md = readMd(filename);
  const freshnessMatch = md.match(/^>\s+\*\*Edited Date:\*\*[^\n]+/m);
  const freshnessBanner = freshnessMatch ? freshnessMatch[0].trim() : '';
  const topics = splitByHeading(md, headingLevel);

  return groups.map((group) => {
    const exclude = group.exclude || [];
    const matched = topics
      .slice(group.start, group.end)
      .filter((t) => !exclude.some((ex) => t.title.toLowerCase().includes(ex.toLowerCase())));
    return {
      id: group.id,
      title: group.title,
      description: group.description,
      children: matched.map((t, idx) => ({
        id: `${group.id}-${idx + 1}-${slugify(t.title).slice(0, 40)}`,
        title: t.title,
        sourceFile: filename,
        markdown:
          idx === 0 && freshnessBanner
            ? `${freshnessBanner}\n\n${normalizeSubHeadings(t.body)}`
            : normalizeSubHeadings(t.body),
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

const HELP_CODE_REVIEW_FULLSTACK = {
  id: 'help-code-review-golden-standards',
  title: 'Code Review, Code Smells & Golden Standards',
  audience: 'all',
  sourceFile: 'aurora_code_review_golden_standards.md',
  markdown: stripLeadingHash(codeReviewGuideMd),
};

const HELP_CODE_REVIEW_UNIVERSAL = {
  id: 'help-code-review-golden-standards',
  title: 'Code Review, Code Smells & Golden Standards',
  audience: 'all',
  sourceFile: 'aurora_code_review_golden_standards.md',
  markdown: stripLeadingHash(codeReviewGeneralMd),
};

const SHARED_HELP_GITLAB_RELEASE = {
  id: 'help-gitlab-monorepo-release',
  title: 'GitLab Monorepo Setup & Weekly Release Guide',
  audience: 'all',
  sourceFile: 'aurora_gitlab_monorepo_release_guide.md',
  markdown: stripLeadingHash(gitlabReleaseGuideMd),
};

const SHARED_HELP_VISION = {
  id: 'help-program-vision',
  title: 'Program Vision & 6 Learning Nodes',
  audience: 'education-team',
  sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
  markdown: [
    `> **Aurora** is EPAM's fast-track, project-based developer education framework training production-ready full-stack engineers who use AI tools effectively.`,
    ``,
    joinSections(fgSections, ['1. Purpose & Vision', '2. Immutable Core vs. Local Adaptation', '3. The 6 Aurora Learning Nodes']),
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
    `Week 1 delivers a 5-day "helicopter overview" across SDLC, Programming Language Core, Frontend & Backend Frameworks, Databases/Cloud, and JavaScript Fullstack with Practical AI Skills so the entire cohort starts Phase 01 aligned.`,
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

function makeCodeMieModule() {
  return {
    id: 'edu-codemie-guide',
    title: 'EPAM CodeMie Guide',
    description:
      'Complete hands-on EPAM AI/Run CodeMie guide: Assistants, System Instructions, Skills, Multi-Assistant Orchestrators, RAG Data Sources, YAML/UI Workflows, MCP Servers, and Aurora GitLab Cloud Workflow.',
    children: [
      ...buildTechTopics(
        'EPAM_CODEMIE_STUDENT_GUIDE.md',
        [
          {
            id: 'codemie-assistants-skills',
            title: 'Getting Started, Assistants & Skills',
            description:
              'CodeMie overview, UI navigation, custom coding assistants, system instructions, dynamic prompt variables, group chats, and reusable Skills.',
            start: 1,
            end: 9,
            exclude: ['Starting with Pre-Built Assistants'],
          },
          {
            id: 'codemie-rag-workflows-mcp',
            title: 'Multi-Agents, RAG, Workflows & MCP',
            description:
              'Multi-assistant orchestrators, tools & integrations, RAG data sources, YAML & UI pipelines, MCP servers, and student coding playbook.',
            start: 9,
            end: 17,
            exclude: ['Real-World Coding Workflow Blueprints'],
          },
        ],
        2
      ),
      ...buildTechTopics(
        'AURORA_CODEMIE_GITLAB_WORKFLOW_GUIDE.md',
        [
          {
            id: 'codemie-gitlab-workflow',
            title: 'Aurora GitLab Cloud Workflow Guide',
            description:
              'End-to-end cloud-only CodeMie + GitLab setup: connecting your repository, building a 5-assistant Aurora team, running features, and troubleshooting.',
            start: 0,
            end: 6,
          },
        ],
        2
      ),
    ],
  };
}

function makeSecurityModule() {
  return {
    id: 'module-7-security',
    title: 'Security (OWASP Top 10)',
    description: 'End-to-end web and AI application security covering Frontend trust boundaries, XSS/CSRF/CSP, Backend IDOR, cryptography, injection, SSRF, and OWASP Top 10 for LLM Applications.',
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
      ...buildTechTopics('Security AI (OWASP Top 10 for LLMs).md', [
        {
          id: 'sec-ai-owasp-llm',
          title: 'AI Security (OWASP Top 10 for LLMs)',
          description: 'LLM01 Prompt Injection, LLM02 Data Disclosure, LLM03–04 Supply Chain & Poisoning, LLM05 Output Handling, LLM06 Excessive Agency, LLM07–10 Prompt Leakage, RAG Vectors, Misinformation & Unbounded Consumption.',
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

const EPAM_SELF_PACED = {
  ts: `- [TypeScript Learning Journey (EPAM Learn)](https://learn.epam.com/catalog/detailsPage?id=d5e343cc-f5a2-43f1-9696-7acbaa0d34f5)`,
  angular: `- [Angular Fundamentals Self-Paced (EPAM Learn)](https://learn.epam.com/catalog/detailsPage?id=3d84ce72-efc5-426d-838b-ff1e1ab95809)`,
  node: `- [Node.js (EPAM Learn)](https://learn.epam.com/catalog/detailsPage?id=f6759197-cdf4-4bc5-a79f-987b12ae327c)`,
  aws: `- [CloudX Associate: AWS Developer Self-Paced (EPAM Learn)](https://learn.epam.com/catalog/detailsPage?id=3b5840a6-f71e-4d19-b494-baaf1e8c2d3d)`,
  sql: `- [SQL Learning Path (EPAM Learn)](https://learn.epam.com/myLearning/path?rootId=48723740)`,
  nosql: `- [NoSQL Course (EPAM eLearn)](https://elearn.epam.com/courses/course-v1:EPAM+DEMP_NoSQL+0521/jump_to/block-v1:EPAM+DEMP_NoSQL+0521+type@sequential+block@118e71956a3d4abaa22829f2f59a9b45)`,
  ai: `- [AI for SDLC Self-Study (EPAM Learn)](https://learn.epam.com/catalog/detailsPage?id=f8faf520-90cd-4ea7-9b63-bc07b41d307a)`,
};

const PHASE_ADDITIONAL_MATERIALS = {
  'phase-2-additional-materials': {
    courses: [EPAM_SELF_PACED.ts, EPAM_SELF_PACED.angular, EPAM_SELF_PACED.node, EPAM_SELF_PACED.sql],
    resources: [
      `- [Angular Official Docs — Architecture & Standalone Components](https://angular.dev/)`,
      `- [NestJS Official Docs — Modules, Controllers & Providers](https://docs.nestjs.com/)`,
      `- [PostgreSQL Official Documentation](https://www.postgresql.org/docs/current/)`,
      `- [Refactoring Guru — Software Design Patterns & SOLID](https://refactoring.guru/design-patterns)`,
      `- [The Twelve-Factor App](https://12factor.net/)`,
    ],
  },
  'phase-3-additional-materials': {
    courses: [EPAM_SELF_PACED.node, EPAM_SELF_PACED.aws, EPAM_SELF_PACED.nosql, EPAM_SELF_PACED.sql],
    resources: [
      `- [Docker Official Docs — Multi-Stage Builds & Best Practices](https://docs.docker.com/build/building/best-practices/)`,
      `- [AWS Documentation — EC2, IAM, VPC & RDS](https://docs.aws.amazon.com/)`,
      `- [NGINX Reverse Proxy Documentation](https://docs.nginx.com/nginx/admin-guide/web-server/reverse-proxy/)`,
      `- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)`,
      `- [GitLab CI/CD Official Documentation](https://docs.gitlab.com/ee/ci/)`,
    ],
  },
  'phase-4-ai-additional-materials': {
    courses: [EPAM_SELF_PACED.ai, EPAM_SELF_PACED.angular, EPAM_SELF_PACED.node, EPAM_SELF_PACED.sql],
    resources: [
      `- [Angular Official Docs — Signals, Forms & Route Guards](https://angular.dev/guide/signals)`,
      `- [NestJS Official Docs — Guards, RBAC & Validation](https://docs.nestjs.com/security/authorization)`,
      `- [OWASP Broken Object Level Authorization (IDOR)](https://owasp.org/API-Security/editions/2023/en/0xa1-broken-object-level-authorization/)`,
      `- [Conventional Comments — Constructive Code Reviews](https://conventionalcomments.org/)`,
      `- [Prompt Engineering Guide](https://www.promptingguide.ai/)`,
    ],
  },
  'phase-5-audit-additional-materials': {
    courses: [EPAM_SELF_PACED.ai, EPAM_SELF_PACED.nosql, EPAM_SELF_PACED.sql, EPAM_SELF_PACED.aws],
    resources: [
      `- [Groq API & Whisper Speech-to-Text Documentation](https://console.groq.com/docs/overview)`,
      `- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)`,
      `- [Use The Index, Luke! — SQL Indexing & Query Tuning](https://use-the-index-luke.com/)`,
      `- [Redis Docs — Cache-Aside Pattern](https://redis.io/glossary/cache-aside/)`,
      `- [Chrome Developers — Lighthouse Performance Auditing](https://developer.chrome.com/docs/lighthouse/overview/)`,
    ],
  },
  'phase-6-uat-additional-materials': {
    courses: [EPAM_SELF_PACED.ai, EPAM_SELF_PACED.aws, EPAM_SELF_PACED.angular, EPAM_SELF_PACED.node],
    resources: [
      `- [OWASP Top 10 Web Application Security Risks](https://owasp.org/www-project-top-10/)`,
      `- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)`,
      `- [Grafana k6 — Load Testing Documentation](https://grafana.com/docs/k6/latest/)`,
      `- [Martin Fowler — Practical Test Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html)`,
      `- [AWS CloudWatch Documentation](https://docs.aws.amazon.com/cloudwatch/)`,
    ],
  },
};

function buildPhaseAdditionalMaterialsPage(id, phaseTitle) {
  const curated = PHASE_ADDITIONAL_MATERIALS[id];
  const coursesList = curated ? curated.courses : Object.values(EPAM_SELF_PACED);
  const resourcesList = curated
    ? curated.resources
    : [
        `- [Angular Official Documentation](https://angular.dev/)`,
        `- [NestJS Official Documentation](https://docs.nestjs.com/)`,
        `- [AWS Documentation](https://aws.amazon.com/)`,
      ];

  return {
    id,
    title: 'Additional materials',
    audience: 'all',
    markdown: [
      `> **${phaseTitle} — EPAM Self-Paced Courses & Official Documentation**`,
      ``,
      `## EPAM Self-Paced Courses`,
      ``,
      ...coursesList,
      ``,
      `---`,
      ``,
      `## Official Documentation & Useful Resources`,
      ``,
      ...resourcesList,
    ].join('\n'),
  };
}

function buildBacklogTasksMarkdown(epicSummary, backlogItems) {
  if (!backlogItems || backlogItems.length === 0) return '';
  const totalSp = backlogItems.reduce((sum, item) => sum + item.points, 0);

  const header = [
    `## Detailed Backlog Tasks (${backlogItems.length} Tickets · ${totalSp} SP)`,
    ``,
    epicSummary,
    ``,
    `*Click any ticket below to expand its full **Description** and **Definition of Done (DoD)**.*`,
    ``,
  ].join('\n');

  const ticketPanels = backlogItems
    .map((item) => {
      const dodLines = item.tasks.map((t) => `- [ ] ${t}`).join('\n');
      return [
        `:::details \`${item.id}\` · **${item.type}** · ${item.points} SP — ${item.title}`,
        item.goal ? `**Description:** ${item.goal}\n` : '',
        `**Definition of Done (DoD):**`,
        dodLines,
        `:::`,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  return `${header}\n${ticketPanels}`;
}

const COLLECTED_HOME_TASK_BACKLOGS = [];

function buildAuroraArenaPhaseHomeTask({
  id,
  title,
  phaseBadge,
  schemaId,
  vision,
  scopeBullets,
  epicSummary,
  backlogItems,
  htPrefixes,
  artifactsBullets,
  extraTip,
  skipCollect = false,
}) {
  if (!skipCollect && backlogItems && backlogItems.length > 0) {
    COLLECTED_HOME_TASK_BACKLOGS.push({ id, phaseBadge, vision, backlogItems });
  }
  const replaceJsFullstackPlaceholders = (text) =>
    text
      .replace(/\(`\{\{AWS \/ Azure \/ GCP\}\}`\)/g, '(**AWS**)')
      .replace(/`\{\{AWS \/ Azure \/ GCP\}\}`/g, '**AWS**')
      .replace(/\(`\{\{EPAM CodeMie \/ Approved AI Tool\}\}`\)/g, '(**EPAM CodeMie**)')
      .replace(/`\{\{EPAM CodeMie \/ Approved AI Tool\}\}`/g, '**EPAM CodeMie**')
      .replace(
        /- `\{\{Link to Week 1 Day 1–5 Lecture Slides & Workshop Recordings\}\}`/g,
        '- [Phase I Materials — Intensive Workshops](#phase-1-materials)'
      )
      .replace(
        /- `\{\{Link to Local Stack Core Documentation \(Language, FE, BE, DB, Cloud\)\}\}`/g,
        '- [Educational Materials — JS, TS, Angular, NestJS, PostgreSQL & AWS](#js-fundamentals)'
      )
      .replace(
        /- `\{\{Link to Local FE\/BE Framework Architecture & ORM\/Migration Docs\}\}`/g,
        '- [Phase II Materials — Angular, NestJS & PostgreSQL Migrations](#phase-2-materials)'
      )
      .replace(
        /- `\{\{Link to Local Framework Docs \(Auth, Guards\/Middleware, State & Custom Primitives\)\}\}`/g,
        '- [Phase III Materials — Auth Token Lifecycle, RBAC & NestJS/Angular Guides](#phase-3-materials)'
      )
      .replace(
        /- `\{\{Link to Local Cloud Provider Docs \(Compute, Managed DB\/Cache, Secrets Manager\)\}\}`/g,
        '- [Cloud & DevOps — AWS Services (IAM, VPC, EC2, RDS)](#cloud-aws-services)'
      )
      .replace(
        /- `\{\{Link to Local CI\/CD Platform Docs \(GitLab CI \/ GitHub Actions \/ AWS CodePipeline\)\}\}`/g,
        '- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)'
      )
      .replace(
        /- `\{\{Link to Local E2E \/ Unit Testing Framework Documentation\}\}`/g,
        '- [Phase V Materials — Testing, Security & Performance Audit](#phase-5-audit-materials)'
      );

  const blocks = htPrefixes
    .map((p) => {
      const s = findSection(htSections, p);
      return s
        ? `## ${s.title}\n\n${replaceJsFullstackPlaceholders(normalizeSubHeadings(s.body.replace(/^### /gm, '### ')))}`
        : '';
    })
    .filter(Boolean)
    .join('\n\n---\n\n');

  const scopeSection = [
    `## Scope (${phaseBadge})`,
    ...scopeBullets.map((b) => (b.startsWith('\n') ? b : `- ${b}`)),
  ].join('\n');

  const backlogSection = buildBacklogTasksMarkdown(epicSummary, backlogItems);

  const artifactsSection =
    artifactsBullets && artifactsBullets.length > 0
      ? [
          `## Expected Artifacts (End of ${phaseBadge.split('·')[0].trim()})`,
          ``,
          ...artifactsBullets.map((b) => `- ${b}`),
        ].join('\n')
      : '';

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
      schemaId ? `:::schema ${schemaId}\n` : '',
      scopeSection,
      ``,
      backlogSection ? `---\n\n${backlogSection}` : '',
      ``,
      blocks ? `---\n\n${blocks}` : '',
      artifactsSection ? `\n---\n\n${artifactsSection}` : '',
      extraTip ? `\n:::tip\n${extraTip}\n:::` : '',
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

const AURORA_PHASE_MODULES = buildAuroraArenaPhaseModules({
  buildPhaseMaterialsPage,
  buildPhaseAdditionalMaterialsPage,
  buildAuroraArenaPhaseHomeTask,
});

function buildSyncedBacklogMarkdown() {
  const totalTickets = COLLECTED_HOME_TASK_BACKLOGS.reduce((s, p) => s + p.backlogItems.length, 0);
  const totalSp = COLLECTED_HOME_TASK_BACKLOGS.reduce(
    (s, p) => s + p.backlogItems.reduce((ps, item) => ps + (item.points || 0), 0),
    0
  );

  const overviewRows = COLLECTED_HOME_TASK_BACKLOGS.map((p) => {
    const sp = p.backlogItems.reduce((sum, item) => sum + (item.points || 0), 0);
    return `| [${p.phaseBadge}](#${p.id}) | ${p.backlogItems.length} tickets | **${sp} SP** |`;
  }).join('\n');

  const phaseTables = COLLECTED_HOME_TASK_BACKLOGS.map((p) => {
    const sp = p.backlogItems.reduce((sum, item) => sum + (item.points || 0), 0);
    const rows = p.backlogItems
      .map((item) => `| **${item.id}** | \`${item.type}\` | ${item.title} | ${item.goal} | **${item.points} SP** |`)
      .join('\n');
    return [
      `### ${p.phaseBadge} (${p.backlogItems.length} Tickets · ${sp} SP)`,
      ``,
      `> ${p.vision}`,
      ``,
      `| Ticket | Type | Title | Goal | Estimate |`,
      `|:---:|:---:|---|---|:---:|`,
      rows,
    ].join('\n');
  }).join('\n\n---\n\n');

  return [
    `## 2. Skill-Distributed Ticket Backlog (Synced from Home Tasks I–VI)`,
    ``,
    `:::note`,
    `**Recommended Estimations:** Story Points and ticket splits below are recommended baselines and may be adjusted based on the real project situation, team velocity, and Sprint Retrospective feedback.`,
    `:::`,
    ``,
    `> **Source of Truth:** Automatically synchronized from the **Home Tasks** in Phases **I – VI** (**${totalTickets} tickets · ${totalSp} SP total**) following the *Shared Learning Opportunities* rule.`,
    ``,
    `| Delivery Phase (Home Task) | Ticket Count | Total Estimate |`,
    `|---|:---:|:---:|`,
    overviewRows,
    `| **Total (Weeks 1–6)** | **${totalTickets} tickets** | **${totalSp} SP** |`,
    ``,
    phaseTables,
  ].join('\n');
}

// ============================================================
// BOOK 1: JS FULLSTACK SPECIFIC GUIDE (Help -> I. Workshops -> II-VI Aurora Arena Project -> Educational Materials)
// ============================================================
const PHASE_1_HOME_TASK = buildAuroraArenaPhaseHomeTask({
  id: 'phase-1-home-task',
  title: 'Home Task',
  phaseBadge: 'Week 1 · Phase I — Intensive Workshops & Environment Readiness',
  schemaId: 'ht-1-workshops',
  vision: [
    'Prepare every Fullstack engineer on the team with a shared technical foundation and a working local setup before writing the first line of Aurora Arena code:',
    '',
    '- **Workstation & Tooling Readiness:** Every student verifies their local Node.js, Git, Angular, NestJS, and EPAM CodeMie setup so nobody loses time to environment issues in Week 2.',
    '- **Shared Engineering Vocabulary & Standards:** The entire team aligns on Agile sprint ceremonies, monorepo branching rules, code-review golden standards, and the Aurora Arena product vision.',
    '- **Personal AI Mentoring Squad in EPAM CodeMie:** Every student configures 4 domain-focused mentor assistants designed to coach, explain trade-offs, and review ideas rather than dumping unverified code.',
  ].join('\n'),
  scopeBullets: [
    '\n### Individual / Shared Scope *(Completed by Every Student)*\n\n- **Workstation & Tooling Readiness:** Configure Node.js Long-Term Support (LTS), Git access, Angular Command-Line Interface, NestJS Command-Line Interface, and EPAM CodeMie access.\n- **4 Personal CodeMie Mentor Assistants:** Create 4 domain-focused assistants in EPAM CodeMie (see [EPAM CodeMie Guide](#codemie-assistants-skills)):\n  1. **Angular Mentor** — guides on Angular 19+, standalone components, Signals, RxJS, `OnPush`, directives, routing, and unit testing.\n  2. **Web & TypeScript Mentor** — guides on HTML/CSS/Tailwind, TypeScript, Browser APIs, Event Loop, Core Web Vitals, accessibility, and browser security.\n  3. **NestJS & Server Mentor** — guides on Node.js runtime, NestJS modules/controllers/services/guards/pipes, request validation, authentication, and integration testing.\n  4. **Architecture & PostgreSQL Database Mentor** — guides on layered architecture, normalized relational schemas, database migrations, transactions, indexing, and query optimization.\n- **Engineering Standards & Product Review:** Study [Code Review, Code Smells & Golden Standards](#help-code-review-golden-standards), [GitLab Monorepo Setup & Weekly Release Guide](#help-gitlab-monorepo-release), and the Aurora Arena Minimalistic UI Schema.',
  ],
  epicSummary:
    'Week 1 onboarding and personal EPAM CodeMie mentor setup (every student completes this individually before Phase II kickoff).',
  backlogItems: [
    {
      id: 'ONB-01',
      type: 'STORY',
      title: 'Workstation Readiness & 4 Personal Mentor Assistants in EPAM CodeMie (Every Student)',
      points: 2,
      goal: [
        'Every student prepares their development workstation and creates 4 specialized mentoring assistants in EPAM CodeMie so they have reliable, domain-specific guidance throughout the 6-week project. Configure each assistant’s System Instructions to explain the *why* and trade-offs first, ask guiding questions, and help you write clean code yourself:',
        '',
        '1. **Angular Mentor** (Angular 19+, standalone components, Signals, RxJS, routing, and unit testing).',
        '2. **Web & TypeScript Mentor** (TypeScript strict types, browser APIs, Event Loop, performance, accessibility, and client security).',
        '3. **NestJS & Server Mentor** (Node.js, NestJS request lifecycle, input validation, authentication, and server testing).',
        '4. **Architecture & PostgreSQL Database Mentor** (layered architecture, relational schema design, migrations, transactions, and query performance).',
      ].join('\n'),
      tasks: [
        'Local workstation verified with working Node.js, Git access, Angular CLI, NestJS CLI, and EPAM CodeMie login',
        'All 4 personal CodeMie Mentor Assistants created with clear System Instructions focused on coaching and trade-offs',
        'Each assistant tested with at least one realistic technical question from Week 1 workshops to verify helpful, accurate answers',
        'Team engineering standards, monorepo release guide, and Aurora Arena UI Schema reviewed before Week 2 kickoff',
      ],
    },
  ],
  htPrefixes: [],
  artifactsBullets: [
    '**Verified Local Development Environment:** Working Node.js, Git, Angular, NestJS, and EPAM CodeMie access ready on every student’s machine.',
    '**4 Configured Personal CodeMie Mentor Assistants per Student:** Angular Mentor, Web & TypeScript Mentor, NestJS & Server Mentor, and Architecture & PostgreSQL Database Mentor — each tested with a real workshop question.',
    '**Shared Understanding of Team Standards & Product Scope:** Every student has reviewed the code-review standards, weekly release process, and Aurora Arena UI blueprint ahead of Week 2.',
  ],
  extraTip:
    'Write System Instructions for your 4 CodeMie Mentors telling them: "Explain the why and trade-offs first, point out pitfalls, and help me write the code myself rather than dumping large unverified blocks."',
});

// Keep Week 1 at index 0 in the synced backlog order (Phase I -> II -> III -> IV -> V -> VI)
if (COLLECTED_HOME_TASK_BACKLOGS.length > 1) {
  const week1Entry = COLLECTED_HOME_TASK_BACKLOGS.pop();
  COLLECTED_HOME_TASK_BACKLOGS.unshift(week1Entry);
}

const gradSectionBody = joinSections(fgSections, ['7. Candidate Pre-Screening & Graduation Rubric']);
const [preScreeningPart, graduationRubricPart] = gradSectionBody.split('\n### B. AI-Assisted Progress Tracking');

const JS_FULLSTACK_MODULES = [
  {
    id: 'module-0-help',
    title: 'Help Modules',
    description: 'Essential onboarding, roles & responsibilities, communication channels, Agile ceremonies, Week 1 workshops, Candidate Pre-Screening, and Evaluation Workflow.',
    children: [
      SHARED_HELP_ROLES,
      SHARED_HELP_CHANNELS,
      SHARED_HELP_CEREMONIES,
      HELP_CODE_REVIEW_FULLSTACK,
      SHARED_HELP_GITLAB_RELEASE,
      SHARED_HELP_VISION,
      SHARED_HELP_SDLC,
      SHARED_HELP_WEEK1,
      {
        id: 'grad-pre-screening',
        title: 'Candidate Pre-Screening',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: (preScreeningPart ?? '').replace(/^## 7\. Candidate Pre-Screening & Graduation Rubric\n+/m, '').trim(),
      },
      {
        id: 'help-evaluation-workflow',
        title: 'Evaluation Workflow',
        description: 'Weekly Knowledge Check Matrix, AI-Assisted Progress Tracking, Graduation Policy, Program Rules, and Mentor Interview Preparation Guide.',
        audience: 'education-team',
        children: [
          {
            id: 'help-knowledge-checks',
            title: 'Weekly Knowledge Check Matrix',
            audience: 'education-team',
            sourceFile: 'aurora_knowledge_check_template.md',
            markdown: stripLeadingHash(kcTemplate),
          },
          {
            id: 'grad-rubric',
            title: 'Progress Tracking, Graduation & Rules',
            audience: 'education-team',
            sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
            markdown: graduationRubricPart
              ? `## AI-Assisted Progress Tracking${graduationRubricPart}`.trim()
              : gradSectionBody,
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
    ],
  },
  {
    id: 'phase-1-intensive-workshops',
    title: 'I. Intensive Workshops',
    description: 'Week 1 helicopter-level intensive workshops covering SDLC/Scrum, JS/TS Core, Angular, NestJS, Databases, AWS, JavaScript Fullstack with Practical AI Skills, and Security fundamentals.',
    children: [
      buildPhaseMaterialsPage(
        'phase-1-materials',
        'I. Intensive Workshops',
        'Use the topic guides below to build your full-stack mental model during Week 1:',
        [
          `## Core Topic Guides`,
          `- [JS Core](#edu-js-core)`,
          `- [TS Core](#edu-ts-core)`,
          `- [Frontend (Angular) — Getting Started & Components](#fe-getting-started)`,
          `- [Backend (NestJS) — Node.js Core & REST APIs](#be-nodejs-core)`,
          `- [Databases — SQL & PostgreSQL](#db-sql-postgresql)`,
          `- [Databases — NoSQL, MongoDB & Redis](#db-nosql-redis)`,
          `- [Cloud & DevOps — Cloud, Docker & CI/CD Foundations](#cloud-devops-foundations)`,
          `- [AI-Augmented Development — LLM Fundamentals, Prompting & Context](#ai-foundations-context)`,
          `- [Security — Frontend OWASP Top 10](#sec-frontend-owasp)`,
          `- [Security — Backend OWASP Top 10](#sec-backend-owasp)`,
          `- [Security — AI / OWASP Top 10 for LLMs](#sec-ai-owasp-llm)`,
        ].join('\n')
      ),
      {
        id: 'phase-1-additional-materials',
        title: 'Additional materials',
        audience: 'all',
        markdown: [
          `> **I. Intensive Workshops — EPAM Self-Paced Courses & Official Documentation**`,
          ``,
          `## EPAM Self-Paced Courses`,
          ``,
          `- [TypeScript Learning Journey](https://learn.epam.com/catalog/detailsPage?id=d5e343cc-f5a2-43f1-9696-7acbaa0d34f5)`,
          `- [Angular Fundamentals self-paced](https://learn.epam.com/catalog/detailsPage?id=3d84ce72-efc5-426d-838b-ff1e1ab95809)`,
          `- [Node.js](https://learn.epam.com/catalog/detailsPage?id=f6759197-cdf4-4bc5-a79f-987b12ae327c)`,
          `- [CloudX Associate: AWS Developer (Self-paced)](https://learn.epam.com/catalog/detailsPage?id=3b5840a6-f71e-4d19-b494-baaf1e8c2d3d)`,
          `- [SQL](https://learn.epam.com/myLearning/path?rootId=48723740)`,
          `- [NoSQL](https://elearn.epam.com/courses/course-v1:EPAM+DEMP_NoSQL+0521/jump_to/block-v1:EPAM+DEMP_NoSQL+0521+type@sequential+block@118e71956a3d4abaa22829f2f59a9b45)`,
          `- [AI for SDLC (Self-Study)](https://learn.epam.com/catalog/detailsPage?id=f8faf520-90cd-4ea7-9b63-bc07b41d307a)`,
          ``,
          `---`,
          ``,
          `## Additional Resources`,
          ``,
          `- [Angular Official Documentation — angular.dev](https://angular.dev/)`,
          `- [NestJS Official Documentation — nestjs.com](https://nestjs.com/)`,
          `- [AWS Cloud Documentation — aws.amazon.com](https://aws.amazon.com/)`,
        ].join('\n'),
      },
      PHASE_1_HOME_TASK,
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
        id: 'project-shared-learning-opportunities',
        title: 'Shared Learning Opportunities: Why Every Student Does Core Tasks',
        audience: 'education-team',
        sourceFile: 'AURORA_FRAMEWORK_GUIDE.md',
        markdown: [
          `> **Education Team Playbook** — Why Aurora deliberately assigns certain high-impact tasks to **every student individually** while splitting boilerplate across the team.`,
          ``,
          `## 1. The Classic Project Trap: Accidental Siloing`,
          ``,
          `In traditional educational team projects, teams naturally optimize for shipping speed by specializing early: one student owns all Authentication, one configures Docker & AWS, one designs the SQL schema, and two build UI forms.`,
          ``,
          `The project demos well—**but graduation interviews expose the gap:** 4 out of 5 students cannot explain JWT refresh rotation, AWS Security Groups, SQL indexing, or OWASP IDOR defenses because they never implemented them firsthand.`,
          ``,
          `---`,
          ``,
          `## 2. The Aurora Solution: Shared Learning Opportunities`,
          ``,
          `Aurora solves this by dividing every milestone into **two deliberate task categories**:`,
          ``,
          `| Task Category | Who Does It | Why | Aurora Arena Examples |`,
          `|---|---|---|---|`,
          `| **Mandatory Core Competencies** | **Every Student** *(individually)* | High-frequency interview & commercial production skills that every full-stack graduate **must** build and debug with their own hands at least once. | • Week 1: 4 Plain CodeMie Mentors (\`ONB-01\`)<br>• Week 2: FE/BE/DB Architecture + Local Skeleton + \`FE↔BE↔DB\` test (\`ARCH-*\`, \`CONN-01\`)<br>• Week 3: Core Auth Security (\`AUTH-SEC-01\`: JWT, OAuth, salting, Redis) + Personal AWS EC2/Docker/CI-CD (\`INF-03a/b/c\`)<br>• Week 4: Human-in-the-Loop Code Review (\`CR-HITL-01\`)<br>• Week 6: Individual Performance Plan (\`PERF-IND-01\`) & Security Audit (\`SEC-IND-01\`) |`,
          `| **Team-Split Delivery Tasks** | **1–2 Students** *(rotated across sprints)* | Plain UI markup, boilerplate controllers, and parallel domain CRUD that would waste time if duplicated 5 times—split so the team hits weekly release deadlines. | • Plain Auth forms/controllers (\`US-01a\`, \`US-01b\`)<br>• Question Bank (\`US-03\`), Flashcards (\`US-04\`), Personal Notes (\`US-10\`), Profile (\`US-PROFILE-01\`)<br>• Pressure Room (\`US-06\`), Analytics (\`US-08\`), Roadmap (\`US-09\`) |`,
          ``,
          `---`,
          ``,
          `## 3. Why Shared Experience & Group Convergence Multiply Growth`,
          ``,
          `Assigning core tasks to every student is only half the formula—the real multiplier happens when students **compare, argue, and synthesize** their work together:`,
          ``,
          `1. **Exposes Hidden Trade-Offs (Week 2 Alignment Call):** When 5 students bring 5 different FE/BE/DB architectures to Wednesday's group call, everyone immediately sees alternative folder structures, normalization choices, and API contracts they would never have discovered working alone.`,
          `2. **Builds Real Technical Defense Skills (Thursday Workshops):** Arguing *why* one architecture, AWS setup, or performance fix beats another directly trains System Design and STAR interview communication.`,
          `3. **Eliminates "Bus Factor = 1":** When every student has deployed their own \`aurora_<student_name>\` AWS EC2 sandbox and audited security/performance, any teammate can debug staging issues, review any PR, and cover for an absent teammate.`,
          `4. **Makes Weekly Knowledge Checks Honest:** Mentors can ask every student *"Walk me through your JWT refresh cookie, your EC2 Security Group, and your SQL EXPLAIN plan"*—knowing every student genuinely built them.`,
          ``,
          `---`,
          ``,
          `## 4. Education Team Guardrails (Keeping It Fast & Practical)`,
          ``,
          `- **Protect Production:** Give every student an isolated personal AWS sandbox (\`aurora_<student_name>\` EC2 + separate logical DB on shared RDS) so individual hands-on practice never breaks \`aurora_prod\`.`,
          `- **Never Duplicate Plain Boilerplate:** Only mark a task **Every Student** when it teaches a non-negotiable architectural, security, cloud, or audit skill—keep plain forms and CRUD **Team-Split**.`,
          `- **Time-Box Convergence:** Always follow individual exercises with a fixed convergence checkpoint (e.g., Wednesday Alignment Call → Thursday Mentor Workshop → Friday \`REL-W<N>\` Release).`,
        ].join('\n'),
      },
      {
        id: 'project-architecture-and-backlog',
        title: 'Architecture & Skill-Distributed Backlog',
        audience: 'education-team',
        sourceFile: 'aurora_project.md · Home Tasks I–VI',
        markdown: [
          joinSections(projSections, ['5. Architecture'], true),
          ``,
          `---`,
          ``,
          buildSyncedBacklogMarkdown(),
        ].join('\n'),
      },
      {
        id: 'project-roadmap-and-stories',
        title: 'Roadmap, User Stories & DoD',
        audience: 'all',
        sourceFile: 'aurora_project.md',
        markdown: joinSections(
          projSections,
          [
            '7. Timelines (8-Week Roadmap)',
            '8. Key User Stories (End-to-End User Flows)',
            '9. Non-Functional Requirements, Definition of Done & Risk Matrix',
          ],
          true
        ),
      },
      {
        id: 'project-ui-schema',
        title: 'Minimalistic UI Schema',
        audience: 'all',
        sourceFile: 'aurora_ui_schema.md',
        markdown: stripLeadingHash(auroraUiSchemaMd),
      },
      ...AURORA_PHASE_MODULES,
    ],
  },
  buildJsAdaptableProjectModule({
    buildPhaseMaterialsPage,
    buildAuroraArenaPhaseHomeTask,
  }),
  {
    id: 'module-educational-materials',
    title: 'Educational Materials',
    description: 'Complete self-contained JS/TS Fullstack technical reference library: JS/TS Core, Angular, React.js, Vue.js, Next.js, NestJS, Express.js, Databases, Cloud & DevOps (AWS), AI-Augmented Development, EPAM CodeMie Guide, and Security (OWASP Top 10).',
    children: [
      {
        id: 'edu-js-core',
        title: 'JS Core',
        description: 'JavaScript fundamentals: scope, hoisting/TDZ, types & coercion, functions/this, closures, prototypes & classes, arrays/immutability, Event Loop, Promises/async-await, error handling, modules, and memory leaks.',
        children: buildTechTopics('JS Core.md', [
          {
            id: 'js-fundamentals-scope',
            title: 'Fundamentals, Scope, Closures & Prototypes',
            description: 'Glossary, JS overview, var/let/const & TDZ, types & coercion, functions & this, closures, prototypes/classes, higher-order arrays, and destructuring/optional chaining.',
            start: 0,
            end: 9,
          },
          {
            id: 'js-async-modules-memory',
            title: 'Async, Event Loop, Modules & Memory',
            description: 'Event Loop (Microtasks vs. Macrotasks), Promises & async/await combinators, error handling, ES Modules & browser storage, and garbage collection / memory leaks.',
            start: 9,
            end: 14,
          },
        ]),
      },
      {
        id: 'edu-ts-core',
        title: 'TS Core',
        description: 'TypeScript fundamentals: inference, any/unknown/never, interface vs. type, unions/intersections, narrowing & type guards, generics, utility types, classes, enums vs. as const, satisfies, tsconfig & best practices.',
        children: buildTechTopics('TS Core.md', [
          {
            id: 'ts-types-generics',
            title: 'Types, Interfaces, Narrowing & Generics',
            description: 'Glossary, TS vs. JS, primitive & special types, interface vs. type, unions/intersections/literals, type narrowing & discriminated unions, and generics.',
            start: 0,
            end: 7,
          },
          {
            id: 'ts-utilities-config',
            title: 'Utility Types, Classes, Config & Best Practices',
            description: 'Built-in utility types, classes & access modifiers, enums vs. as const, assertions & satisfies, tsconfig.json strict mode, and fullstack best practices.',
            start: 7,
            end: 13,
          },
        ]),
      },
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
        id: 'edu-frontend-react',
        title: 'Frontend (React)',
        description: 'React components, JSX & props, hooks (useState, useEffect, useRef, useMemo, useCallback, custom hooks), Context/Zustand/Redux Toolkit, React Router, forms, TanStack Query, Fiber, RSC, and testing.',
        children: buildTechTopics('Frontend (React).md', [
          {
            id: 'react-core-hooks',
            title: 'Core Concepts, JSX & Hooks',
            description: 'Glossary, React vs. Angular vs. Vue, JSX & props, lists & events, useState, useEffect, useRef, performance hooks, and custom hooks.',
            start: 0,
            end: 9,
          },
          {
            id: 'react-state-routing-data',
            title: 'State, Routing, Forms & Data Fetching',
            description: 'Context API, Zustand vs. Redux Toolkit, React Router & lazy loading, React Hook Form, and TanStack Query.',
            start: 9,
            end: 14,
          },
          {
            id: 'react-internals-testing',
            title: 'Virtual DOM, Fiber, RSC & Testing',
            description: 'Virtual DOM & React Fiber, React Server Components & Next.js overview, and React Testing Library & performance best practices.',
            start: 14,
            end: 17,
          },
        ]),
      },
      {
        id: 'edu-frontend-vue',
        title: 'Frontend (Vue)',
        description: 'Vue 3 SFCs (<script setup>), Composition vs. Options API, Proxy reactivity (ref, reactive, computed, watch), directives, component communication, composables, Provide/Inject, Vue Router, Pinia, and Vitest.',
        children: buildTechTopics('Frontend (Vue).md', [
          {
            id: 'vue-core-reactivity',
            title: 'Core, Composition API, Reactivity & Directives',
            description: 'Glossary, Vue vs. React vs. Angular, SFCs, Composition vs. Options API, ref/reactive/computed/watch, templates & directives, props/emits/slots, and lifecycle hooks.',
            start: 0,
            end: 8,
          },
          {
            id: 'vue-ecosystem-internals',
            title: 'Composables, Routing, Pinia, Internals & Testing',
            description: 'Composables, Provide/Inject DI, Vue Router & guards, Pinia store, ES6 Proxy & Virtual DOM internals, and Vitest & performance best practices.',
            start: 8,
            end: 14,
          },
        ]),
      },
      {
        id: 'edu-fullstack-nextjs',
        title: 'Fullstack (Next.js)',
        description: 'Next.js App Router, rendering strategies (SSR/SSG/ISR/Streaming), Server vs. Client Components, caching & revalidation, Server Actions, Route Handlers, Middleware, and deployment.',
        children: buildTechTopics('Fullstack (Next.js).md', [
          {
            id: 'nextjs-app-router-rsc',
            title: 'Rendering, App Router & Server Components',
            description: 'Glossary, Next.js overview, SSR/SSG/ISR/CSR/Streaming, App Router file conventions, and Server vs. Client Components.',
            start: 0,
            end: 5,
          },
          {
            id: 'nextjs-data-auth-deploy',
            title: 'Data, Server Actions, Security & Deployment',
            description: 'Caching & revalidation, Server Actions & Route Handlers, Middleware & auth boundaries, next/image & SEO, and Edge vs. Node runtime.',
            start: 5,
            end: 10,
          },
        ]),
      },
      {
        id: 'edu-backend-nestjs',
        title: 'Backend (NestJS)',
        description: 'Node.js runtime fundamentals, REST/GraphQL/gRPC API design, NestJS modular architecture, request lifecycle, DI, auth, TypeORM/Prisma, testing, and performance.',
        children: buildTechTopics('Backend (NestJS).md', [
          {
            id: 'be-nodejs-core',
            title: 'Node.js Core & API Design',
            description: 'V8 runtime, Event Loop & non-blocking I/O, CommonJS vs. ESM, Streams & Buffers, RESTful HTTP conventions, and REST vs. GraphQL vs. gRPC.',
            start: 0,
            end: 7,
          },
          {
            id: 'be-nestjs-pipeline',
            title: 'NestJS Architecture & Request Pipeline',
            description: 'Modules, Controllers, Providers, DTO validation, Pipes, Middleware, Guards, Interceptors, Exception Filters, and the full request lifecycle.',
            start: 7,
            end: 18,
          },
          {
            id: 'be-production-patterns',
            title: 'DI, Security, Data & Performance',
            description: 'IoC container scopes, lifecycle hooks, ConfigModule, JWT/CORS/Rate Limiting, Repository pattern, SOLID/GoF, Supertest, and optimization.',
            start: 18,
            end: 27,
          },
        ]),
      },
      {
        id: 'edu-backend-express',
        title: 'Backend (Express.js)',
        description: 'Express.js routing & middleware pipeline, Zod/Joi validation, centralized error handling, layered architecture, JWT/RBAC middleware, Helmet/CORS/rate limiting, and Supertest.',
        children: buildTechTopics('Backend (Express.js).md', [
          {
            id: 'express-core-middleware',
            title: 'Routing, Middleware, Validation & Errors',
            description: 'Glossary, Express vs. Fastify vs. NestJS, express.Router, middleware pipeline order, Zod validation, and centralized error handling.',
            start: 0,
            end: 6,
          },
          {
            id: 'express-arch-security-testing',
            title: 'Architecture, Auth, Security & Testing',
            description: 'Layered Routes→Controllers→Services→Repositories, JWT/RBAC middleware, Helmet/CORS/rate limiting, Supertest, and production checklist.',
            start: 6,
            end: 11,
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
        children: [
          {
            id: 'edu-docker-step-by-step',
            title: 'Docker Step-by-Step Practical Guide',
            audience: 'all',
            sourceFile: 'Docker Practical Guide',
            markdown: [
              `> **Docker Step-by-Step Practical Guide** — A plain, beginner-friendly walkthrough from installing Docker to running and debugging multi-container Fullstack applications with Docker Compose.`,
              ``,
              `## 1. Install Docker & Verify It Works`,
              `1. Install **Docker Desktop** (Windows/macOS) or **Docker Engine + Compose Plugin** (Linux/Ubuntu EC2).`,
              `2. Open your terminal and verify both commands print a version number:`,
              `\`\`\`bash`,
              `docker --version`,
              `docker compose version`,
              `\`\`\``,
              `3. On Windows/macOS, make sure **Docker Desktop** is open and showing *"Engine running"* before running commands.`,
              ``,
              `---`,
              ``,
              `## 2. Three Concepts You Actually Need`,
              `- **Dockerfile (Recipe):** A plain text file describing how to package one app (Node.js/NestJS API or Angular UI) with its exact runtime version.`,
              `- **Image (Built Package):** The read-only snapshot produced when Docker builds a \`Dockerfile\`.`,
              `- **Container (Running App):** A live running instance of an Image. **Docker Compose** (\`docker-compose.yml\`) starts multiple containers (PostgreSQL + Backend + Frontend) together with one command on a shared private network.`,
              ``,
              `---`,
              ``,
              `## 3. Six Everyday Docker Commands`,
              `1. **Start everything in the background (first time or after editing \`Dockerfile\` / \`package.json\`):**`,
              `\`\`\`bash`,
              `docker compose up -d --build`,
              `\`\`\``,
              `2. **Check which containers are running and healthy:**`,
              `\`\`\`bash`,
              `docker compose ps`,
              `\`\`\``,
              `3. **Stream live logs (your #1 debugging command):**`,
              `\`\`\`bash`,
              `docker compose logs -f backend`,
              `\`\`\``,
              `4. **Run a command inside a running container (migrations, seeds, or PostgreSQL CLI):**`,
              `\`\`\`bash`,
              `docker compose exec backend npm run migration:run`,
              `docker compose exec postgres psql -U aurora -d aurora_db`,
              `\`\`\``,
              `5. **Stop all containers (keeps your PostgreSQL database volume intact):**`,
              `\`\`\`bash`,
              `docker compose down`,
              `\`\`\``,
              `6. **Full reset — stop containers AND wipe local database data (use only when you want a fresh empty DB):**`,
              `\`\`\`bash`,
              `docker compose down -v`,
              `\`\`\``,
              ``,
              `---`,
              ``,
              `## 4. Common Beginner Pitfalls & Quick Fixes`,
              `- **\`port is already allocated\` (5432 or 80):** Stop any local PostgreSQL/Nginx service running on your machine, or change the left-hand host port in \`docker-compose.yml\` (e.g., \`5433:5432\`).`,
              `- **Code or \`package.json\` changes did not appear:** Rebuild the image with \`docker compose up -d --build\`.`,
              `- **Backend cannot reach PostgreSQL inside Docker:** Inside containers, connect using the Compose service name (\`postgres:5432\`), **not** \`localhost:5432\`.`,
              `- **Container exits immediately:** Run \`docker compose logs <service-name>\` to see the exact startup error or missing environment variable.`,
            ].join('\n'),
          },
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
        ],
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
      makeCodeMieModule(),
      {
        id: 'edu-security-owasp',
        title: 'Security (OWASP Top 10)',
        description: 'End-to-end web and AI application security covering Frontend trust boundaries, XSS/CSRF/CSP, Backend IDOR, cryptography, injection, SSRF, and OWASP Top 10 for LLM Applications.',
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
          ...buildTechTopics('Security AI (OWASP Top 10 for LLMs).md', [
            {
              id: 'sec-ai-owasp-llm',
              title: 'AI Security (OWASP Top 10 for LLMs)',
              description: 'LLM01 Prompt Injection, LLM02 Data Disclosure, LLM03–04 Supply Chain & Poisoning, LLM05 Output Handling, LLM06 Excessive Agency, LLM07–10 Prompt Leakage, RAG Vectors, Misinformation & Unbounded Consumption.',
              start: 0,
              end: 13,
            },
          ]),
        ],
      },
      {
        id: 'edu-system-design',
        title: 'System Design',
        description: 'Plain, practical fullstack & distributed system design: 4-step interview framework, load balancing, horizontal scaling, caching, DB replicas/sharding, queues, SSE vs. WebSockets, resilience, observability, and a worked architecture example.',
        children: buildTechTopics('System Design.md', [
          {
            id: 'sysdesign-core-scaling',
            title: 'Foundations, Load Balancing, Caching & DB Scaling',
            description: 'Glossary, 4-step framework, latency/throughput/availability, DNS/CDN/API Gateway, L4 vs. L7 load balancers, stateless scaling, caching patterns, and database replicas/sharding.',
            start: 0,
            end: 8,
          },
          {
            id: 'sysdesign-async-resilience',
            title: 'Queues, Real-Time, Resilience & Worked Example',
            description: 'Message queues & idempotency, Polling vs. SSE vs. WebSockets, rate limiting, timeouts/retries/circuit breakers, Modular Monolith vs. Microservices, observability, worked example, and interview checklist.',
            start: 8,
            end: 16,
          },
        ]),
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
      HELP_CODE_REVIEW_UNIVERSAL,
      SHARED_HELP_GITLAB_RELEASE,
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
  makeCodeMieModule(),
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
