function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function cleanHeadingForSlug(raw: string): string {
  return raw
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\s*\*[^*]*\*\s*$/, (m) => m.replace(/\*/g, ''))
    .trim();
}

function renderInline(raw: string): string {
  // Protect inline code spans first
  const codeTokens: string[] = [];
  let text = raw.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code class="eb-inline-code">${escapeHtml(code)}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = escapeHtml(text);

  // Allow safe <br> line breaks (e.g., inside Markdown table cells)
  text = text.replace(/&lt;br\s*\/?&gt;/gi, '<br>');

  // Links [label](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safeUrl = url.trim();
    if (/^(https?:|mailto:|#)/i.test(safeUrl)) {
      const external = /^https?:/i.test(safeUrl)
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${safeUrl}" class="eb-link"${external}>${label}</a>`;
    }
    return label;
  });

  // Bold + italic
  text = text.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic (avoid matching inside words with underscores)
  text = text.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, '$1<em>$2</em>');
  // Strikethrough
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  // Restore inline code tokens
  text = text.replace(/\u0000CODE(\d+)\u0000/g, (_m, i: string) => codeTokens[Number(i)] ?? '');

  return text;
}

const ADMONITION_META: Record<string, { label: string; icon: string; cls: string }> = {
  caution: { label: 'CAUTION', icon: '⚠️', cls: 'eb-admonition-caution' },
  important: { label: 'IMPORTANT', icon: '🔥', cls: 'eb-admonition-important' },
  tip: { label: 'TIP', icon: '💡', cls: 'eb-admonition-tip' },
  note: { label: 'NOTE', icon: 'ℹ️', cls: 'eb-admonition-note' },
  info: { label: 'INFO', icon: 'ℹ️', cls: 'eb-admonition-note' },
};

function isTableSeparator(line: string): boolean {
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(line.trim());
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((c) => c.trim());
}

function renderVisualDiagram(mermaidCode: string): string {
  // 1. Aurora Arena System Architecture Diagram
  if (mermaidCode.includes('AWS_VPC') && mermaidCode.includes('RDS')) {
    return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Aurora Arena — End-to-End AWS System Architecture</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">1. Client</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>User Browser</strong><span>Angular SPA · MediaRecorder · X-Ray Drawer</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ HTTPS</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">2. Edge &amp; Routing</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node"><strong>AWS CloudFront + WAF</strong><span>TLS, CDN &amp; Edge Firewall</span></div>
        <div class="eb-diag-node"><strong>AWS S3 (SPA)</strong><span>Static Angular Assets</span></div>
        <div class="eb-diag-node"><strong>Nginx / ALB</strong><span>Routes <code>/api/*</code> to Backend</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ /api/*</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">3. Application Tier (AWS EC2 / ECS Fargate · NestJS)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node"><strong>Security Layer</strong><span>Helmet · CORS · JWT · RBAC · Rate Limit</span></div>
        <div class="eb-diag-node"><strong>REST &amp; Auth API</strong><span>Questions · Flashcards · Notes · Profile</span></div>
        <div class="eb-diag-node"><strong>SSE Gateway</strong><span>Pressure Room · Live Blitz · X-Ray</span></div>
        <div class="eb-diag-node"><strong>Structured Logger</strong><span>Correlation IDs &amp; Telemetry</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Data · AI · Async</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">4. Data, AI &amp; Cloud Services</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>AWS RDS PostgreSQL</strong><span>Primary Relational DB (TLS)</span></div>
        <div class="eb-diag-node is-emerald"><strong>Redis / ElastiCache</strong><span>Cache-Aside · Revocation · Pub/Sub</span></div>
        <div class="eb-diag-node is-violet"><strong>Groq API</strong><span>Whisper v3 Turbo STT + LLM /10 Grading</span></div>
        <div class="eb-diag-node"><strong>S3 · Secrets · Lambda · SES · CloudWatch</strong><span>Avatars · Secrets · Weekly Digest · Logs</span></div>
      </div>
    </div>
  </div>
</div>`;
  }

  // 2. Aurora Arena Page Navigation Map
  if (mermaidCode.includes('Candidate Dashboard') && mermaidCode.includes('Question Bank')) {
    return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Aurora Arena — Page Navigation &amp; Role Map</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Entry Points</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>1. Auth (<code>/auth</code>)</strong><span>Email/Password + Google OAuth</span></div>
        <div class="eb-diag-node"><strong>Guest QR Scan</strong><span>Nickname only → Live Blitz</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Authenticated Session</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">Core Hub</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>2. Candidate Dashboard (<code>/dashboard</code>)</strong><span>Readiness Score · Skill Radar · Learning Roadmap · Profile</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Practice &amp; Role Workspaces</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Candidate Practice</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node"><strong>3. Question Bank</strong><span><code>/questions</code></span></div>
        <div class="eb-diag-node"><strong>4. Flashcards</strong><span><code>/practice/flashcards</code></span></div>
        <div class="eb-diag-node"><strong>5. Timed Quiz</strong><span><code>/practice/quiz</code></span></div>
        <div class="eb-diag-node is-violet"><strong>6. Pressure Room</strong><span><code>/practice/pressure-room</code></span></div>
        <div class="eb-diag-node"><strong>7. Live Blitz</strong><span><code>/blitz</code></span></div>
      </div>
    </div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Role-Gated Workspaces</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>8. Mentor Cohort</strong><span><code>/mentor</code> · MENTOR</span></div>
        <div class="eb-diag-node is-emerald"><strong>9. Admin &amp; Audit</strong><span><code>/admin</code> · ADMIN</span></div>
        <div class="eb-diag-node"><strong>10. X-Ray Drawer</strong><span>Slide-Over · MENTOR / ADMIN</span></div>
      </div>
    </div>
  </div>
</div>`;
  }

  // 3. Generic Educational Project Schema
  if (mermaidCode.includes('Client / UI Layer') && mermaidCode.includes('AI Augmentation Layer')) {
    return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Aurora — Universal 6-Layer Educational Project Schema</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">1. Client / UI</span>
      <div class="eb-diag-nodes"><div class="eb-diag-node is-accent"><strong>Client / UI Layer</strong><span>SPA · Forms · State · Custom Primitives · Analytics Views</span></div></div>
    </div>
    <div class="eb-diag-arrow">↓</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">2. Edge &amp; Security</span>
      <div class="eb-diag-nodes"><div class="eb-diag-node"><strong>Edge &amp; Security Layer</strong><span>CDN · WAF · HTTPS/TLS · CORS · Rate Limiting</span></div></div>
    </div>
    <div class="eb-diag-arrow">↓</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">3. Application &amp; API</span>
      <div class="eb-diag-nodes"><div class="eb-diag-node is-accent"><strong>Application &amp; API Layer</strong><span>REST + Real-Time/SSE · Auth &amp; RBAC · Strict Validation</span></div></div>
    </div>
    <div class="eb-diag-arrow">↓</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">4. Persistence, AI &amp; Ops</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>Data &amp; Storage</strong><span>SQL/NoSQL DB · Cache · Object Storage · Secrets</span></div>
        <div class="eb-diag-node is-violet"><strong>AI Augmentation</strong><span>Approved AI Gateway · RAG · Streaming · Workflows</span></div>
        <div class="eb-diag-node"><strong>Observability &amp; CI/CD</strong><span>Structured JSON Logs · Tracing · Automated Pipeline</span></div>
      </div>
    </div>
  </div>
</div>`;
  }

  // Fallback for any other mermaid block: parse labeled nodes cleanly
  const nodeMatches = [...mermaidCode.matchAll(/([A-Za-z0-9_]+)\s*[\[(]+["']?([^"'\])]+)["']?[\])]+/g)];
  if (nodeMatches.length > 0) {
    const cards = nodeMatches
      .map((m) => `<div class="eb-diag-node"><strong>${escapeHtml(m[2])}</strong></div>`)
      .join('');
    return `<div class="eb-diagram"><div class="eb-diag-nodes">${cards}</div></div>`;
  }

  return `<div class="eb-code-block"><div class="eb-code-header"><span class="eb-code-lang">diagram</span></div><pre><code>${escapeHtml(mermaidCode)}</code></pre></div>`;
}

function renderHomeTaskSchema(schemaId: string): string {
  switch (schemaId) {
    case 'ht-1-workshops':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 1 — Onboarding &amp; 4 Personal CodeMie Mentor Assistants</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Step 1 · Local Readiness (Every Student)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>Workstation Setup</strong><span>Node.js LTS · Git · Angular CLI · NestJS CLI</span></div>
        <div class="eb-diag-node"><strong>Aurora Standards</strong><span>Golden Standards · GitLab Monorepo · UI Schema</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Create 4 Plain CodeMie Mentors (ONB-01)</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">Step 2 · Personal CodeMie Mentor Team</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>#1 Angular Mentor</strong><span>Standalone · OnPush · Signals · RxJS · TestBed</span></div>
        <div class="eb-diag-node is-accent"><strong>#2 FE &amp; Web Dev Mentor</strong><span>TS · Event Loop · Web Vitals · A11y · FE OWASP</span></div>
        <div class="eb-diag-node is-emerald"><strong>#3 NestJS &amp; BE Mentor</strong><span>Request Lifecycle · DTOs · Auth/RBAC · Supertest</span></div>
        <div class="eb-diag-node is-emerald"><strong>#4 BE Arch &amp; SQL Mentor</strong><span>Layered Arch · ERD · Migrations · ACID · EXPLAIN</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Ready for Week 2 Architecture Sprint</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Outcome</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-violet"><strong>Aligned Cohort</strong><span>Shared vocabulary, verified tooling &amp; coaching assistants ready for Phase II</span></div>
      </div>
    </div>
  </div>
</div>`;

    case 'ht-2-foundation':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 2 — Collaborative Architecture &amp; First Release Cadence (Mon → Fri)</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Mon – Wed AM · Every Student (Local Repo / Branch)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>ARCH-FE-01</strong><span>FE Diagram + Local Angular Skeleton</span></div>
        <div class="eb-diag-node is-emerald"><strong>ARCH-BE-01</strong><span>BE Diagram + Local NestJS Skeleton</span></div>
        <div class="eb-diag-node is-emerald"><strong>ARCH-DB-01</strong><span>SQL ERD from Mock Data + Migrations</span></div>
        <div class="eb-diag-node is-violet"><strong>CONN-01</strong><span>Verified FE ↔ BE &amp; BE ↔ SQL DB Test</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Wed PM · Team Alignment Call</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">Wed PM &amp; Thu · Convergence &amp; Mentor Defense (ARCH-ADR-01)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>Wed PM: Final Design + ADR</strong><span>Compare proposals → 1 unified FE/BE/DB design + written argumentation</span></div>
        <div class="eb-diag-node is-violet"><strong>Thu: Architecture Review Workshop</strong><span>Present &amp; defend trade-offs + live FE↔BE↔DB demo to Mentors</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Fri · First Formal Weekly Release</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Friday · REL-W2 (v0.1.0)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>Release Ticket &amp; Formal Sign-Off</strong><span>TL + Peer/QA + PO Sign-Off → Merge to <code>main</code> → 15m Smoke Test</span></div>
      </div>
    </div>
  </div>
</div>`;

    case 'ht-3-core-aws':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 3 — Hybrid AWS Multi-Environment &amp; Auth Security Architecture</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Single Source of Truth · GitLab Monorepo + CI (Lint · Test · Build)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>Team-Split Plain Auth</strong><span><code>US-01a</code> Forms · <code>US-01b</code> BE Routes &amp; CORS</span></div>
        <div class="eb-diag-node is-violet"><strong>Every Student · Auth Security</strong><span><code>AUTH-SEC-01</code> JWT · OAuth · bcrypt · PG Revocation → Wed/Thu PR Call</span></div>
        <div class="eb-diag-node"><strong>Every Student · +2 CodeMie Mentors</strong><span><code>AI-CM-03</code> AWS Mentor · OWASP Top 10 Mentor</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ CI Gate on PR (INF-03c) + Docker Compose Deploy on EC2 (CD Stretch)</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">Dual AWS Deployment Targets (Every Student Builds Personal Sandbox)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>Coordinator Prod AWS Account</strong><span>Friday <code>REL-W3</code> → Prod EC2 (Docker + Nginx) → <code>aurora_prod</code> DB</span></div>
        <div class="eb-diag-node is-accent"><strong>Student Free-Tier AWS Accounts</strong><span>Docker SSH Pull → <code>aurora_&lt;student&gt;</code> EC2 ($1 Alert) → isolated RDS DB (TLS)</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Thu Mentor AWS Workshop → Fri REL-W3 (v0.2.0)</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Expected Result</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>Live Authenticated App on AWS EC2 + RDS</strong><span>Signed off in <code>REL-W3</code> with Email/Google Login, JWT Refresh &amp; Logout</span></div>
      </div>
    </div>
  </div>
</div>`;

    case 'ht-4-ai-workflow':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 4 — Plain CodeMie Coding Workflow &amp; Human-in-the-Loop MR Flow</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">1. Week 4 Feature Tickets</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node"><strong>US-03</strong><span>Question Bank</span></div>
        <div class="eb-diag-node"><strong>US-04</strong><span>Leitner Flashcards</span></div>
        <div class="eb-diag-node"><strong>US-10</strong><span>Personal Notes (IDOR)</span></div>
        <div class="eb-diag-node"><strong>US-PROFILE-01</strong><span>User Profile</span></div>
        <div class="eb-diag-node is-accent"><strong>US-ROLES-01</strong><span>3 Roles (CANDIDATE / MENTOR / ADMIN)</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Plain CodeMie Workflow (AI-CM-04a + AI-CM-04b)</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">2. Automated Code Generation &amp; GitLab Push</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-violet"><strong>Angular Code Gen Assistant</strong><span>Repo RAG · Standalone · OnPush · Signals</span></div>
        <div class="eb-diag-node is-violet"><strong>NestJS Code Gen Assistant</strong><span>Repo RAG · DTOs · RBAC · TypeORM</span></div>
        <div class="eb-diag-node is-accent"><strong>GitLab Pusher Assistant</strong><span>GitLab PAT → Branch → Commit → Open MR</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Mandatory Student Ownership (CR-HITL-01)</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">3. Human-in-the-Loop Review &amp; Friday Release</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>Students Conduct Code Review</strong><span>5-Layer Checklist · Fix Hallucinations · Green CI → <code>REL-W4 (v0.3.0)</code></span></div>
      </div>
    </div>
  </div>
</div>`;

    case 'ht-5-upgraded-workflow':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 5 — Upgraded Multi-Assistant CodeMie Pipeline &amp; Signature Features</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">Upgraded CodeMie SDLC Pipeline (AI-CM-05a + AI-CM-05b)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node"><strong>1. Code Gen</strong><span>Angular + NestJS Assistants</span></div>
        <div class="eb-diag-node is-violet"><strong>2. QA &amp; Testing Assistant</strong><span>Auto TestBed / Jest / Supertest</span></div>
        <div class="eb-diag-node is-violet"><strong>3. FE &amp; BE Review Assistants</strong><span>Golden Rules · Leaks · OWASP</span></div>
        <div class="eb-diag-node is-accent"><strong>4. GitLab Pusher</strong><span>Opens MR + Review &amp; Test Report</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Human Approval + Green CI → AWS EC2 + RDS</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Delivered Signature Features &amp; Audit</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-violet"><strong>US-06 · Pressure Room</strong><span>MediaRecorder → Groq Whisper → Groq LLM /10 + Round 2</span></div>
        <div class="eb-diag-node is-accent"><strong>US-08 · Analytics Board</strong><span>Readiness Score · Skill Radar · Session History</span></div>
        <div class="eb-diag-node is-emerald"><strong>US-09 · Learning Roadmap</strong><span>11-Track Roadmap + Persisted AI Study Plan</span></div>
        <div class="eb-diag-node"><strong>PERF-AUDIT-01 &amp; REL-W5</strong><span>EXPLAIN · Redis · Lighthouse · <code>v0.4.0</code></span></div>
      </div>
    </div>
  </div>
</div>`;

    case 'ht-6-final-launch':
      return `
<div class="eb-diagram">
  <div class="eb-diagram-title">Week 6 (Final Week) — Complete SDLC Loop, Audits, Fixes &amp; Customer Demo</div>
  <div class="eb-diagram-stack">
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Complete End-to-End CodeMie Pipeline (AI-CM-06)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-violet"><strong>Jira / GitLab Board Reader</strong><span>Pulls Tickets &amp; AC</span></div>
        <div class="eb-diag-node"><strong>Code Gen → QA → Review → Push</strong><span>Weeks 4–5 Pipeline</span></div>
        <div class="eb-diag-node is-violet"><strong>Documentation Assistant</strong><span>Updates README, API Docs &amp; Release Notes</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Parallel Quality, Perf &amp; Security Tracks</div>
    <div class="eb-diag-layer is-highlight">
      <span class="eb-diag-tag">UAT &amp; Individual Audits (Defended at Mid-Week Workshop)</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-accent"><strong>UAT-01 · Plain UAT Scenarios</strong><span>End-to-End Cross-Role Testing</span></div>
        <div class="eb-diag-node is-emerald"><strong>PERF-IND-01 (Every Student)</strong><span>Performance Analysis + Improvement Plan</span></div>
        <div class="eb-diag-node is-violet"><strong>SEC-IND-01 (Every Student)</strong><span>OWASP Top 10 &amp; LLM Security Audit Report</span></div>
      </div>
    </div>
    <div class="eb-diag-arrow">↓ Friday Cut-Off: Push All Perf, Security &amp; UAT Fixes (BUG-05)</div>
    <div class="eb-diag-layer">
      <span class="eb-diag-tag">Final Launch &amp; Customer Demo</span>
      <div class="eb-diag-nodes">
        <div class="eb-diag-node is-emerald"><strong>REL-W6 · Final Release v1.0.0</strong><span>Formal Sign-Off → Live AWS EC2 + RDS → <strong>Customer Demo Day</strong></span></div>
      </div>
    </div>
  </div>
</div>`;

    default:
      return '';
  }
}

export function renderEbookMarkdown(markdown: string): string {
  if (!markdown) return '';
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  const usedIds = new Map<string, number>();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = /^```(\w*)/.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume closing ```
      const rawCode = codeLines.join('\n');
      if (lang.toLowerCase() === 'mermaid') {
        out.push(renderVisualDiagram(rawCode));
        continue;
      }
      const codeHtml = escapeHtml(rawCode);
      out.push(
        `<div class="eb-code-block"><div class="eb-code-header"><span class="eb-code-lang">${escapeHtml(lang)}</span></div><pre><code>${codeHtml}</code></pre></div>`
      );
      continue;
    }

    // Visual Home Task schema :::schema <id>
    const schemaMatch = /^:::schema\s+([a-z0-9-]+)\s*$/i.exec(trimmed);
    if (schemaMatch) {
      const html = renderHomeTaskSchema(schemaMatch[1].toLowerCase());
      if (html) out.push(html);
      i++;
      continue;
    }

    // Collapsible expand panel :::details <Title>
    const detailsMatch = /^:::details\s+(.+)$/i.exec(trimmed);
    if (detailsMatch) {
      const summaryTitle = detailsMatch[1].trim();
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume :::
      const innerHtml = renderEbookMarkdown(bodyLines.join('\n'));
      out.push(
        `<details class="eb-details"><summary class="eb-details-summary"><span class="eb-details-chevron">▸</span><span>${renderInline(summaryTitle)}</span></summary><div class="eb-details-body">${innerHtml}</div></details>`
      );
      continue;
    }

    // Docusaurus admonition :::caution / :::important / :::tip / :::note
    const admMatch = /^:::(caution|important|tip|note|info)(?:\s+(.*))?$/i.exec(trimmed);
    if (admMatch) {
      const type = admMatch[1].toLowerCase();
      const meta = ADMONITION_META[type] ?? ADMONITION_META['note'];
      const customTitle = admMatch[2]?.trim();
      const bodyLines: string[] = [];
      i++;
      while (i < lines.length && lines[i].trim() !== ':::') {
        bodyLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // consume :::
      const innerHtml = renderEbookMarkdown(bodyLines.join('\n'));
      out.push(
        `<div class="eb-admonition ${meta.cls}"><div class="eb-admonition-title"><span>${meta.icon}</span><span>${escapeHtml(customTitle || meta.label)}</span></div><div class="eb-admonition-body">${innerHtml}</div></div>`
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      out.push('<hr class="eb-hr" />');
      i++;
      continue;
    }

    // Headings (##, ###, ####)
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = Math.min(Math.max(headingMatch[1].length, 2), 4);
      const rawText = headingMatch[2].trim();
      let id = slugify(cleanHeadingForSlug(rawText)) || 'section';
      const count = usedIds.get(id) ?? 0;
      usedIds.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      out.push(`<h${level} id="${id}" class="eb-h${level}">${renderInline(rawText)}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      out.push(`<blockquote class="eb-blockquote">${renderInline(quoteLines.join(' '))}</blockquote>`);
      continue;
    }

    // Markdown Table
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(lines[i]);
      i += 2; // skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && !lines[i].trim().startsWith('```')) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h)}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map((r) => `<tr>${headers.map((_h, idx) => `<td>${renderInline(r[idx] ?? '')}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      out.push(`<div class="eb-table-wrap"><table class="eb-table">${thead}${tbody}</table></div>`);
      continue;
    }

    // Unordered list or checklist (with nested sub-lists)
    if (/^[-*]\s+/.test(trimmed)) {
      const baseIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
      const items: string[] = [];
      let isChecklist = false;
      while (i < lines.length) {
        const lineIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
        if (lineIndent > baseIndent || !/^[ \t]*[-*]\s+/.test(lines[i])) break;
        const itemRaw = lines[i].replace(/^[ \t]*[-*]\s+/, '').trim();
        i++;

        // Collect nested indented sub-list items (unordered or ordered)
        const subHtmlParts: string[] = [];
        while (i < lines.length) {
          const subIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
          if (subIndent <= baseIndent || !/^[ \t]+(?:[-*]|\d+\.)\s+/.test(lines[i])) break;
          if (/^[ \t]+[-*]\s+/.test(lines[i])) {
            const subItems: string[] = [];
            while (i < lines.length) {
              const si = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
              if (si <= baseIndent || !/^[ \t]+[-*]\s+/.test(lines[i])) break;
              subItems.push(`<li>${renderInline(lines[i].replace(/^[ \t]+[-*]\s+/, '').trim())}</li>`);
              i++;
            }
            subHtmlParts.push(`<ul class="eb-ul">${subItems.join('')}</ul>`);
          } else {
            const subItems: string[] = [];
            while (i < lines.length) {
              const si = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
              if (si <= baseIndent || !/^[ \t]+\d+\.\s+/.test(lines[i])) break;
              subItems.push(`<li>${renderInline(lines[i].replace(/^[ \t]+\d+\.\s+/, '').trim())}</li>`);
              i++;
            }
            subHtmlParts.push(`<ol class="eb-ol">${subItems.join('')}</ol>`);
          }
        }

        const nested = subHtmlParts.join('');
        const checkMatch = /^\[( |x|X)\]\s+(.*)$/.exec(itemRaw);
        if (checkMatch) {
          isChecklist = true;
          const checked = checkMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="eb-check-item"><span class="eb-checkbox ${checked ? 'is-checked' : ''}">${checked ? '✓' : ''}</span><span>${renderInline(checkMatch[2])}${nested}</span></li>`
          );
        } else {
          items.push(`<li>${renderInline(itemRaw)}${nested}</li>`);
        }
      }
      out.push(`<ul class="${isChecklist ? 'eb-checklist' : 'eb-ul'}">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list (with nested sub-lists preserved inside each <li>)
    if (/^\d+\.\s+/.test(trimmed)) {
      const baseIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
      const startMatch = /^(\d+)\.\s+/.exec(trimmed);
      const startNum = startMatch ? Number(startMatch[1]) : 1;
      const items: string[] = [];
      while (i < lines.length) {
        const lineIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
        if (lineIndent > baseIndent || !/^[ \t]*\d+\.\s+/.test(lines[i])) break;
        const itemRaw = lines[i].replace(/^[ \t]*\d+\.\s+/, '').trim();
        i++;

        // Collect nested indented sub-list items (unordered or ordered)
        const subHtmlParts: string[] = [];
        while (i < lines.length) {
          const subIndent = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
          if (subIndent <= baseIndent || !/^[ \t]+(?:[-*]|\d+\.)\s+/.test(lines[i])) break;
          if (/^[ \t]+[-*]\s+/.test(lines[i])) {
            const subItems: string[] = [];
            while (i < lines.length) {
              const si = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
              if (si <= baseIndent || !/^[ \t]+[-*]\s+/.test(lines[i])) break;
              subItems.push(`<li>${renderInline(lines[i].replace(/^[ \t]+[-*]\s+/, '').trim())}</li>`);
              i++;
            }
            subHtmlParts.push(`<ul class="eb-ul">${subItems.join('')}</ul>`);
          } else {
            const subItems: string[] = [];
            while (i < lines.length) {
              const si = (lines[i].match(/^([ \t]*)/)?.[1] ?? '').length;
              if (si <= baseIndent || !/^[ \t]+\d+\.\s+/.test(lines[i])) break;
              subItems.push(`<li>${renderInline(lines[i].replace(/^[ \t]+\d+\.\s+/, '').trim())}</li>`);
              i++;
            }
            subHtmlParts.push(`<ol class="eb-ol">${subItems.join('')}</ol>`);
          }
        }

        items.push(`<li>${renderInline(itemRaw)}${subHtmlParts.join('')}</li>`);

        // Keep consecutive ordered items separated by a single blank line in the same <ol>
        if (
          i < lines.length &&
          lines[i].trim() === '' &&
          i + 1 < lines.length &&
          /^[ \t]*\d+\.\s+/.test(lines[i + 1]) &&
          (lines[i + 1].match(/^([ \t]*)/)?.[1] ?? '').length <= baseIndent
        ) {
          i++;
        }
      }
      const startAttr = startNum !== 1 ? ` start="${startNum}"` : '';
      out.push(`<ol class="eb-ol"${startAttr}>${items.join('')}</ol>`);
      continue;
    }

    // Paragraph (consume consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s|```|:::|---+$|>|[-*]\s|\d+\.\s)/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      out.push(`<p class="eb-p">${renderInline(paraLines.join(' '))}</p>`);
    } else {
      i++;
    }
  }

  return out.join('\n');
}
