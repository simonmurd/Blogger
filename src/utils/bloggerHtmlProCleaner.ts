import { sanitizeTheorySvg } from './svgSanitizer.ts';

export interface BloggerHtmlCleanStats {
  diagramsPreserved: number;
  headingsNormalized: number;
  listsGrouped: number;
  inlineStylesRemoved: number;
  emptySpacersRemoved: number;
  imagesRemaining: number;
  repairedDiagrams: number;
  extractedShortcodes: number;
}

export interface BloggerHtmlCleanResult {
  html: string;
  stats: BloggerHtmlCleanStats;
}

function decodeHtmlEntitiesBasic(text: string): string {
  return String(text || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#160;/gi, ' ')
    .replace(/&#178;/gi, '²')
    .replace(/&sup2;/gi, '²')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function escapeHtmlText(text: string): string {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlAttr(text: string): string {
  return escapeHtmlText(text).replace(/"/g, '&quot;');
}

export function normalizePublicAutoSvgApiUrl(url: string): string {
  return String(url || '').trim().replace(/:\/\/ais-dev-/i, '://ais-pre-');
}

function extractCleanShortcodeTag(snippet: string): string | null {
  const raw = String(snippet || '');
  const decoded = decodeHtmlEntitiesBasic(raw);
  const divMatch = decoded.match(/<div\b([^>]*\bsm-auto-svg\b[^>]*)>/i);
  if (!divMatch) return null;

  const attrs = divMatch[1] || '';
  const apiMatch = attrs.match(/\bdata-api\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const scopeMatch = attrs.match(/\bdata-scope\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  const cleanMatch = attrs.match(/\bdata-clean-prose\s*=\s*(?:"([^"]*)"|'([^']*)')/i);

  const api = normalizePublicAutoSvgApiUrl(apiMatch?.[1] ?? apiMatch?.[2] ?? '');
  const rawScope = (scopeMatch?.[1] ?? scopeMatch?.[2] ?? 'replace-consolidated').trim();
  const scope =
    rawScope === 'replace-one-to-one' || rawScope === 'recommended'
      ? rawScope
      : 'replace-consolidated';
  const cleanProse =
    (cleanMatch?.[1] ?? cleanMatch?.[2] ?? 'true').trim().toLowerCase() === 'false'
      ? 'false'
      : 'true';

  return `<div class="sm-auto-svg" data-api="${escapeHtmlAttr(api)}" data-scope="${scope}" data-clean-prose="${cleanProse}"></div>`;
}

function extractBalancedTagSpan(
  html: string,
  openIndex: number,
  openTagLen: number,
  tagName: string
): number {
  const re = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
  re.lastIndex = openIndex + openTagLen;
  let depth = 1;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    if (/\/>$/.test(match[0])) continue;
    depth += match[1] ? -1 : 1;
    if (depth === 0) {
      return match.index + match[0].length;
    }
  }
  return html.length;
}

export function extractProtectedBlocks(html: string): {
  maskedHtml: string;
  blocks: string[];
} {
  const blocks: string[] = [];
  let source = String(html || '');

  // Multi-pass protective extraction for specific blocks
  const matchers: Array<{ tag: string; classRe?: RegExp }> = [
    { tag: 'figure', classRe: /\bsm-ai-diagram\b/i },
    { tag: 'div', classRe: /\bsm-ai-diagram\b/i },
    { tag: 'div', classRe: /\bsm-auto-svg\b/i },
    { tag: 'div', classRe: /\b(?:gs-deck|act-deck|code-frame)\b/i },
    { tag: 'pre' },
    { tag: 'table' },
  ];

  for (const matcher of matchers) {
    const openRe = new RegExp(`<${matcher.tag}\\b([^>]*)>`, 'gi');
    let result = '';
    let cursor = 0;
    let match: RegExpExecArray | null;

    while ((match = openRe.exec(source)) !== null) {
      if (match.index < cursor) continue;
      const attrs = match[1] || '';
      if (matcher.classRe && !matcher.classRe.test(attrs)) continue;

      const endIdx = extractBalancedTagSpan(
        source,
        match.index,
        match[0].length,
        matcher.tag
      );
      const blockHtml = source.slice(match.index, endIdx);
      const tokenId = blocks.length;
      blocks.push(blockHtml);
      result += source.slice(cursor, match.index) + `\n\n[[SM_PROTECTED_${tokenId}]]\n\n`;
      cursor = endIdx;
      openRe.lastIndex = endIdx;
    }

    result += source.slice(cursor);
    source = result;
  }

  return { maskedHtml: source, blocks };
}

export function restoreProtectedBlocks(maskedHtml: string, blocks: string[]): string {
  return String(maskedHtml || '').replace(/\[\[SM_PROTECTED_(\d+)\]\]/g, (_m, idxStr) => {
    const idx = Number(idxStr);
    return Number.isInteger(idx) && blocks[idx] !== undefined ? blocks[idx] : '';
  });
}

function classifyTextLineAsHeading(
  rawText: string,
  hadBoldOrColorStyle: boolean,
  insideAssessment: boolean
): { level: 2 | 3; text: string } | null {
  const clean = rawText
    .replace(/^\(([A-Z])\)\s+/, '$1. ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!clean || clean.length < 3 || clean.length > 96) return null;

  // Do not treat normal sentences or lowercase options (a. .. e.) as headings
  if (/^[a-e]\.\s+/.test(clean)) return null;
  if (/\.\.\./.test(clean)) return null;

  // Major chapter/section headings (H2)
  if (
    /^(?:Pendahuluan|Rangkuman|Zona Aktivitas|Ulangan Akhir Bab(?:\s+\d+)?|Daftar Pustaka|Latihan Soal|Evaluasi|Prinsip K3LH)$/i.test(
      clean
    )
  ) {
    return { level: 2, text: clean };
  }

  if (
    !insideAssessment &&
    /^[A-Z]\.\s+[A-Z\p{L}]/u.test(clean) &&
    !/[.!?]$/.test(clean) &&
    clean.split(' ').length <= 12
  ) {
    return { level: 2, text: clean };
  }

  // Assessment / Sub-section H3
  if (
    /^(?:Kompetensi Dasar|Tujuan Pembelajaran|A\.\s*Pilihlah\b.*|B\.\s*Jawablah\b.*|[A-C]\.\s*(?:Uji Pengetahuan|Praktikum|Eksperimen).*|Eksperimen\s*\([^)]+\))$/i.test(
      clean
    )
  ) {
    return { level: 3, text: clean };
  }

  // Numbered subheading without trailing period & marked bold/colored (e.g. "1. Aspek Pekerjaan atau Praktikum")
  if (
    hadBoldOrColorStyle &&
    /^\d+\.\s+[A-Z\p{L}]/u.test(clean) &&
    !/[.!?]$/.test(clean) &&
    clean.length <= 72 &&
    clean.split(' ').length <= 9
  ) {
    return { level: 3, text: clean };
  }

  // Generic styled short bold title block
  if (
    hadBoldOrColorStyle &&
    !/[.!?]$/.test(clean) &&
    !/^\d+\.\s+/.test(clean) &&
    clean.split(' ').length <= 8
  ) {
    return { level: 2, text: clean };
  }

  return null;
}

function splitMergedInlineItems(line: string): string[] {
  let text = line.replace(/\s+/g, ' ').trim();
  if (!text) return [];

  // Split glued MCQ option "a." right after question dots like ".... a. Pancasila"
  text = text.replace(/(\.{3,}|[?])\s+(a\.\s+)/i, '$1\n$2');

  // Split glued numbered items mid-paragraph (e.g. "kerja. 4. Melindungi pekerja")
  text = text.replace(/([.!?])\s+(\d{1,2}\.\s+[A-Z])/g, '$1\n$2');

  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatLineInline(text: string): string {
  // Normalize whitespace & format square meters cleanly without ugly inline styles
  let out = escapeHtmlText(text);
  out = out.replace(/(\d+(?:,\d+)?)\s*m2\b/g, '$1 m<sup>2</sup>');
  out = out.replace(/(\d+(?:,\d+)?)\s*m²/g, '$1 m<sup>2</sup>');
  out = out.replace(/²/g, '<sup>2</sup>');
  return out;
}

export function normalizeBloggerHtmlToPro(rawHtml: string): BloggerHtmlCleanResult {
  const source = String(rawHtml || '').trim();
  if (!source) {
    return {
      html: '',
      stats: {
        diagramsPreserved: 0,
        headingsNormalized: 0,
        listsGrouped: 0,
        inlineStylesRemoved: 0,
        emptySpacersRemoved: 0,
        imagesRemaining: 0,
        repairedDiagrams: 0,
        extractedShortcodes: 0,
      },
    };
  }

  const inlineStyleMatches = source.match(/\bstyle\s*=\s*["'][^"']*["']/gi) || [];
  const emptySpacerMatches =
    source.match(/<(?:div|p)\b[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>|<span\b[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s)*<\/span>)*\s*<\/(?:div|p)>/gi) ||
    [];

  // 1. Protect diagrams, decks, code frames, tables, pre, sm-auto-svg
  const { maskedHtml, blocks } = extractProtectedBlocks(source);

  // Repair, sanitize & deduplicate protected blocks
  let repairedDiagrams = 0;
  let extractedShortcodes = 0;
  let seenValidHero = false;
  const seenShortcodes = new Set<string>();

  const cleanedBlocks = blocks.map((block) => {
    // Case A: standalone .sm-auto-svg marker
    if (/class=["'][^"']*\bsm-auto-svg\b/i.test(block) && !/\bsm-ai-diagram\b/i.test(block)) {
      const cleanTag = extractCleanShortcodeTag(block);
      if (!cleanTag) return '';
      if (cleanTag !== block) {
        extractedShortcodes += 1;
      }
      if (seenShortcodes.has(cleanTag)) return '';
      seenShortcodes.add(cleanTag);
      return cleanTag;
    }

    // Case B: .sm-ai-diagram container with <svg>
    if (/\bsm-ai-diagram\b/i.test(block)) {
      const svgMatch = block.match(/<svg\b[\s\S]*?<\/svg>/i);
      if (!svgMatch) return block;

      const trappedShortcode = extractCleanShortcodeTag(svgMatch[0]);
      const isHero = /data-sm-role=["']hero["']/i.test(block) || /\bsm-ai-hero\b/i.test(block);

      try {
        const sanitized = sanitizeTheorySvg(svgMatch[0]);

        if (isHero) {
          if (seenValidHero) {
            if (trappedShortcode && !seenShortcodes.has(trappedShortcode)) {
              seenShortcodes.add(trappedShortcode);
              extractedShortcodes += 1;
              return trappedShortcode;
            }
            return '';
          }
          seenValidHero = true;
        }

        let updatedBlock = block;
        if (sanitized.svg !== svgMatch[0]) {
          repairedDiagrams += 1;
          updatedBlock = block.replace(svgMatch[0], sanitized.svg);
        }

        if (trappedShortcode && !seenShortcodes.has(trappedShortcode)) {
          seenShortcodes.add(trappedShortcode);
          extractedShortcodes += 1;
          return `${updatedBlock}\n\n${trappedShortcode}`;
        }

        return updatedBlock;
      } catch {
        // Dead / empty <svg> wrapper (e.g. only held an escaped shortcode)
        if (trappedShortcode) {
          if (!seenShortcodes.has(trappedShortcode)) {
            seenShortcodes.add(trappedShortcode);
            extractedShortcodes += 1;
            return trappedShortcode;
          }
        }
        return '';
      }
    }

    return block;
  });

  // Preserve valid <img> tags as inline tokens if any remain
  let working = maskedHtml
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<p\b[^>]*class=["'][^"']*MsoNormal[^"']*["'][^>]*>([\s\S]*?)<\/p>/gi, '<p>$1</p>');

  // Also rescue escaped shortcodes pasted in Compose mode outside diagrams
  working = working.replace(
    /&lt;div\b[^&]*\bsm-auto-svg\b[\s\S]*?&lt;\/div&gt;/gi,
    (full) => {
      const rescued = extractCleanShortcodeTag(full);
      if (!rescued || seenShortcodes.has(rescued)) return '';
      seenShortcodes.add(rescued);
      extractedShortcodes += 1;
      const tokenId = cleanedBlocks.length;
      cleanedBlocks.push(rescued);
      return `\n\n[[SM_PROTECTED_${tokenId}]]\n\n`;
    }
  );

  // Strip empty <div class="separator"><br/></div> or whitespace-only tags
  working = working.replace(
    /<div\b[^>]*class=["'][^"']*\bseparator\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi,
    (_m, inner: string) => inner
  );

  // Convert explicit <h1..h6> or block wrappers into line tokens separated by block boundaries
  interface RawLineToken {
    kind: 'protected' | 'img' | 'line';
    raw: string;
    plain: string;
    explicitHeading?: 2 | 3;
    hadHeadingHint: boolean;
  }

  const tokens: RawLineToken[] = [];

  // Normalize block separators cleanly
  const blockSplitHtml = working
    .replace(/(\[\[SM_PROTECTED_\d+\]\])/g, '\n$1\n')
    .replace(/(<img\b[^>]*>)/gi, '\n$1\n')
    .replace(/<\/(?:div|p|h[1-6]|li|blockquote|section|article)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const rawLines = blockSplitHtml.split('\n');
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    const protMatch = trimmed.match(/^\[\[SM_PROTECTED_(\d+)\]\]$/);
    if (protMatch) {
      const blkIdx = Number(protMatch[1]);
      if (cleanedBlocks[blkIdx]) {
        tokens.push({ kind: 'protected', raw: trimmed, plain: '', hadHeadingHint: false });
      }
      continue;
    }

    if (/^<img\b/i.test(trimmed)) {
      tokens.push({ kind: 'img', raw: trimmed, plain: '', hadHeadingHint: false });
      continue;
    }

    const hTagMatch = trimmed.match(/<h([1-6])\b[^>]*>([\s\S]*)/i);
    const explicitHeading: 2 | 3 | undefined = hTagMatch
      ? Number(hTagMatch[1]) <= 2
        ? 2
        : 3
      : undefined;

    const hadHeadingHint =
      Boolean(explicitHeading) ||
      /<b\b|<strong\b|color:\s*#ffa400|font-size:\s*(?:large|x-large|1\.[2-9]\d*em|\d{2}px)/i.test(
        trimmed
      );

    // Strip inline formatting tags cleanly without inserting stray spaces inside words/units (e.g. m<span>²</span> -> m²)
    const withoutInlineTags = trimmed.replace(
      /<\/?(?:span|b|strong|i|em|u|font|a|sup|sub|small|mark)\b[^>]*>/gi,
      ''
    );
    const plain = decodeHtmlEntitiesBasic(withoutInlineTags.replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();

    if (!plain) continue;

    // Split glued MCQ options or glued numbered lines
    const subLines = explicitHeading ? [plain] : splitMergedInlineItems(plain);
    for (let sIdx = 0; sIdx < subLines.length; sIdx++) {
      tokens.push({
        kind: 'line',
        raw: trimmed,
        plain: subLines[sIdx],
        explicitHeading: sIdx === 0 ? explicitHeading : undefined,
        hadHeadingHint: sIdx === 0 ? hadHeadingHint : false,
      });
    }
  }

  // 2. Render clean Pro HTML blocks with list & nested option grouping
  const outputParts: string[] = [];
  let headingsNormalized = 0;
  let listsGrouped = 0;
  let insideAssessment = false;

  interface OlItem {
    text: string;
    subOptions: string[];
  }
  let currentOl: OlItem[] | null = null;
  let currentOlStart = 1;
  let currentStandaloneAlphaList: string[] | null = null;

  const flushLists = () => {
    if (currentOl && currentOl.length > 0) {
      listsGrouped += 1;
      const lis = currentOl
        .map((item) => {
          if (item.subOptions.length > 0) {
            listsGrouped += 1;
            const subLis = item.subOptions
              .map((opt) => `      <li>${formatLineInline(opt)}</li>`)
              .join('\n');
            return `  <li>\n    ${formatLineInline(item.text)}\n    <ol type="a">\n${subLis}\n    </ol>\n  </li>`;
          }
          return `  <li>${formatLineInline(item.text)}</li>`;
        })
        .join('\n');
      const openOl = currentOlStart > 1 ? `<ol start="${currentOlStart}">` : '<ol>';
      outputParts.push(`${openOl}\n${lis}\n</ol>`);
      currentOl = null;
      currentOlStart = 1;
    }

    if (currentStandaloneAlphaList && currentStandaloneAlphaList.length > 0) {
      listsGrouped += 1;
      const lis = currentStandaloneAlphaList
        .map((opt) => `  <li>${formatLineInline(opt)}</li>`)
        .join('\n');
      outputParts.push(`<ol type="a">\n${lis}\n</ol>`);
      currentStandaloneAlphaList = null;
    }
  };

  for (const tok of tokens) {
    if (tok.kind === 'protected') {
      flushLists();
      outputParts.push(tok.raw);
      continue;
    }

    if (tok.kind === 'img') {
      flushLists();
      outputParts.push(`<figure class="separator">${tok.raw}</figure>`);
      continue;
    }

    const line = tok.plain;

    if (/^(?:Zona Aktivitas|Ulangan Akhir Bab)/i.test(line)) {
      insideAssessment = true;
    } else if (/^Rangkuman$/i.test(line)) {
      insideAssessment = false;
    }

    // Check heading first
    const heading = tok.explicitHeading
      ? { level: tok.explicitHeading, text: line }
      : classifyTextLineAsHeading(line, tok.hadHeadingHint, insideAssessment);

    if (heading) {
      flushLists();
      headingsNormalized += 1;
      outputParts.push(`<h${heading.level}>${formatLineInline(heading.text)}</h${heading.level}>`);
      continue;
    }

    // Check numbered list item ("1. ...")
    const numMatch = line.match(/^(\d{1,2})\.\s+(.+)$/);
    if (numMatch) {
      if (currentStandaloneAlphaList) flushLists();
      if (!currentOl) {
        currentOl = [];
        currentOlStart = Number(numMatch[1]) || 1;
      }
      currentOl.push({ text: numMatch[2].trim(), subOptions: [] });
      continue;
    }

    // Check lowercase alpha sub-option ("a. ...", "b. ...")
    const alphaMatch = line.match(/^([a-e])\.\s+(.+)$/);
    if (alphaMatch) {
      if (currentOl && currentOl.length > 0) {
        currentOl[currentOl.length - 1].subOptions.push(alphaMatch[2].trim());
      } else {
        if (!currentStandaloneAlphaList) currentStandaloneAlphaList = [];
        currentStandaloneAlphaList.push(alphaMatch[2].trim());
      }
      continue;
    }

    // Regular prose paragraph
    flushLists();
    outputParts.push(`<p>${formatLineInline(line)}</p>`);
  }

  flushLists();

  // 3. Restore protected diagrams/decks/tables cleanly
  const restored = restoreProtectedBlocks(outputParts.join('\n\n'), cleanedBlocks)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const diagramsPreserved = (restored.match(/\bsm-ai-diagram\b/gi) || []).length;
  const imagesRemaining = (restored.match(/<img\b/gi) || []).length;

  return {
    html: restored,
    stats: {
      diagramsPreserved,
      headingsNormalized,
      listsGrouped,
      inlineStylesRemoved: inlineStyleMatches.length,
      emptySpacersRemoved: emptySpacerMatches.length,
      imagesRemaining,
      repairedDiagrams,
      extractedShortcodes,
    },
  };
}
