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
      const codeHtml = escapeHtml(codeLines.join('\n'));
      out.push(
        `<div class="eb-code-block"><div class="eb-code-header"><span class="eb-code-lang">${escapeHtml(lang)}</span></div><pre><code>${codeHtml}</code></pre></div>`
      );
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

    // Unordered list or checklist
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      let isChecklist = false;
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const itemRaw = lines[i].replace(/^\s*[-*]\s+/, '').trim();
        const checkMatch = /^\[( |x|X)\]\s+(.*)$/.exec(itemRaw);
        if (checkMatch) {
          isChecklist = true;
          const checked = checkMatch[1].toLowerCase() === 'x';
          items.push(
            `<li class="eb-check-item"><span class="eb-checkbox ${checked ? 'is-checked' : ''}">${checked ? '✓' : ''}</span><span>${renderInline(checkMatch[2])}</span></li>`
          );
        } else {
          items.push(`<li>${renderInline(itemRaw)}</li>`);
        }
        i++;
      }
      out.push(`<ul class="${isChecklist ? 'eb-checklist' : 'eb-ul'}">${items.join('')}</ul>`);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const itemRaw = lines[i].replace(/^\s*\d+\.\s+/, '').trim();
        items.push(`<li>${renderInline(itemRaw)}</li>`);
        i++;
      }
      out.push(`<ol class="eb-ol">${items.join('')}</ol>`);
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
