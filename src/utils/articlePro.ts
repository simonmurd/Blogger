export interface ArticleSummaryInput {
  text: string;
  activityCount?: number;
  hasSheetDeck?: boolean;
}

export interface ArticleSummaryMeta {
  wordCount: number;
  readingMinutes: number;
  readingLabel: string;
  summaryBadges: string[];
}

export function estimateReadingMinutes(text: string): number {
  const words = String(text || '')
    .replace(/\u200B/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function buildArticleSummaryMeta(input: ArticleSummaryInput): ArticleSummaryMeta {
  const words = String(input.text || '')
    .replace(/\u200B/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(words / 180));
  const summaryBadges: string[] = [];

  if (input.hasSheetDeck) {
    summaryBadges.push('Live Sheets');
  }
  if (input.activityCount && input.activityCount > 0) {
    summaryBadges.push(`${input.activityCount} Kegiatan`);
  }

  return {
    wordCount: words,
    readingMinutes,
    readingLabel: `${readingMinutes} menit baca`,
    summaryBadges
  };
}

export function buildWhatsAppShareUrl(title: string, url: string): string {
  const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
  const cleanUrl = String(url || '').trim();
  const payload = cleanTitle ? `${cleanTitle}\n${cleanUrl}` : cleanUrl;
  return `https://wa.me/?text=${encodeURIComponent(payload)}`;
}

export interface ArticleTocSection {
  id: string;
  label: string;
  kind: 'heading' | 'sheets' | 'activities' | 'code';
}

export function extractArticleTocFromTexts(opts: {
  headings: Array<{ id: string; text: string }>;
  hasSheets?: boolean;
  activityCount?: number;
  hasCode?: boolean;
}): ArticleTocSection[] {
  const items: ArticleTocSection[] = [];
  const seen = new Set<string>();

  for (const h of opts.headings) {
    const clean = String(h.text || '').replace(/\s+/g, ' ').trim();
    if (!clean || clean.length < 2) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ id: h.id, label: clean, kind: 'heading' });
  }

  if (opts.hasSheets) {
    items.push({ id: 'sm-sec-sheets', label: 'Data Live Google Sheets', kind: 'sheets' });
  }
  if (opts.activityCount && opts.activityCount > 0) {
    items.push({
      id: 'sm-sec-activities',
      label: `Daftar Kegiatan (${opts.activityCount})`,
      kind: 'activities'
    });
  }
  if (opts.hasCode) {
    items.push({ id: 'sm-sec-code', label: 'Terminal / CLI Praktik', kind: 'code' });
  }

  return items;
}

export type InlineToken =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'code'; value: string };

export type ProseBlock =
  | { kind: 'heading'; id: string; text: string }
  | { kind: 'paragraph'; tokens: InlineToken[] }
  | { kind: 'ul'; items: InlineToken[][] }
  | { kind: 'ol'; items: InlineToken[][] };

export function parseInlineTokens(text: string): InlineToken[] {
  const input = String(text || '');
  if (!input) return [];
  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(input)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'text', value: input.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ kind: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ kind: 'code', value: raw.slice(1, -1) });
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < input.length) {
    tokens.push({ kind: 'text', value: input.slice(lastIndex) });
  }
  return tokens;
}

export function parseProseBlocks(markdown: string): ProseBlock[] {
  const blocks: ProseBlock[] = [];
  const rawChunks = String(markdown || '').trim().split(/\n{2,}/);
  let headingSeq = 0;

  for (const chunk of rawChunks) {
    const lines = chunk.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) continue;

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];

      if (line.startsWith('### ')) {
        headingSeq += 1;
        blocks.push({
          kind: 'heading',
          id: `sm-sec-h-${headingSeq}`,
          text: line.slice(4).trim()
        });
        i += 1;
        continue;
      }

      if (line.startsWith('- ')) {
        const items: InlineToken[][] = [];
        while (i < lines.length && lines[i].startsWith('- ')) {
          items.push(parseInlineTokens(lines[i].slice(2).trim()));
          i += 1;
        }
        blocks.push({ kind: 'ul', items });
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        const items: InlineToken[][] = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(parseInlineTokens(lines[i].replace(/^\d+\.\s+/, '').trim()));
          i += 1;
        }
        blocks.push({ kind: 'ol', items });
        continue;
      }

      const paraLines: string[] = [];
      while (
        i < lines.length &&
        !lines[i].startsWith('### ') &&
        !lines[i].startsWith('- ') &&
        !/^\d+\.\s+/.test(lines[i])
      ) {
        paraLines.push(lines[i]);
        i += 1;
      }
      if (paraLines.length) {
        blocks.push({ kind: 'paragraph', tokens: parseInlineTokens(paraLines.join(' ')) });
      }
    }
  }

  return blocks;
}

