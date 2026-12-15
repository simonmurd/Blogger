import { auditTheorySvgQuality, sanitizeTheorySvg } from './svgSanitizer.ts';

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
    .replace(/&#178;|&sup2;/gi, '²')
    .replace(/&#179;|&sup3;/gi, '³')
    .replace(/&#8322;/gi, '₂')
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

export function fixIndonesianEducationalTypos(text: string): string {
  let out = String(text || '');
  out = out.replace(/\bIntelegen\b/g, 'Intelijen').replace(/\bintelegen\b/gi, 'intelijen');
  out = out.replace(/\bResiko\b/g, 'Risiko').replace(/\bresiko\b/g, 'risiko');
  out = out.replace(/\.{5,}/g, '....');
  out = out.replace(
    /\bTidak lupa ingatan\s*\(gila\)\.?/gi,
    'Sehat akal dan daya ingat (tidak mengalami gangguan kejiwaan).'
  );
  out = out.replace(
    /bagi para pemakai jalan\b/gi,
    'bagi pekerja, siswa, maupun pengguna area kerja'
  );
  return out;
}

function formatLineInline(text: string): string {
  // Normalize whitespace, educational typos, & format metric units cleanly without ugly inline styles
  let out = escapeHtmlText(fixIndonesianEducationalTypos(text));
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)2\b/g, '$1 $2<sup>2</sup>');
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)3\b/g, '$1 $2<sup>3</sup>');
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)²/g, '$1 $2<sup>2</sup>');
  out = out.replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)³/g, '$1 $2<sup>3</sup>');
  out = out.replace(/²/g, '<sup>2</sup>').replace(/³/g, '<sup>3</sup>');
  out = out.replace(/\bCO2\b/g, 'CO<sub>2</sub>').replace(/CO₂/g, 'CO<sub>2</sub>');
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

  // Convert explicit <h1..h6>, lists, or block wrappers into line tokens separated by block boundaries
  interface RawLineToken {
    kind: 'protected' | 'img' | 'line' | 'list-close';
    raw: string;
    plain: string;
    explicitHeading?: 2 | 3;
    hadHeadingHint: boolean;
    dataAnswer?: string;
    dataExplain?: string;
    htmlListRole?: 'ol' | 'ol-a' | 'ul';
    htmlListStart?: number;
  }

  const tokens: RawLineToken[] = [];

  // Pre-mark explicit <ol>, <ol type="a">, <ul> and attach <li ...> attributes onto the same line as their text
  const preMarkedLists = working
    .replace(/<ol\b[^>]*type\s*=\s*["']a["'][^>]*>/gi, '\n[[SM_OL_A_OPEN]]\n')
    .replace(/<ol\b[^>]*start\s*=\s*["'](\d+)["'][^>]*>/gi, '\n[[SM_OL_OPEN:$1]]\n')
    .replace(/<ol\b[^>]*>/gi, '\n[[SM_OL_OPEN:1]]\n')
    .replace(/<\/ol>/gi, '\n[[SM_OL_CLOSE]]\n')
    .replace(/<ul\b[^>]*>/gi, '\n[[SM_UL_OPEN]]\n')
    .replace(/<\/ul>/gi, '\n[[SM_UL_CLOSE]]\n')
    .replace(/(<li\b[^>]*>)\s+/gi, '$1')
    .replace(/(<li\b[^>]*>)/gi, '\n$1');

  // Normalize block separators cleanly while keeping opening <li ...> tag metadata if present
  const blockSplitHtml = preMarkedLists
    .replace(/(\[\[SM_PROTECTED_\d+\]\])/g, '\n$1\n')
    .replace(/(<img\b[^>]*>)/gi, '\n$1\n')
    .replace(/<\/(?:div|p|h[1-6]|li|blockquote|section|article)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n');

  const htmlListStack: Array<{ role: 'ol' | 'ol-a' | 'ul'; start: number }> = [];
  const rawLines = blockSplitHtml.split('\n');
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    if (trimmed === '[[SM_OL_A_OPEN]]') {
      htmlListStack.push({ role: 'ol-a', start: 1 });
      continue;
    }
    const olOpenM = trimmed.match(/^\[\[SM_OL_OPEN:(\d+)\]\]$/);
    if (olOpenM) {
      htmlListStack.push({ role: 'ol', start: Number(olOpenM[1]) || 1 });
      continue;
    }
    if (trimmed === '[[SM_UL_OPEN]]') {
      htmlListStack.push({ role: 'ul', start: 1 });
      continue;
    }
    if (trimmed === '[[SM_OL_CLOSE]]' || trimmed === '[[SM_UL_CLOSE]]') {
      const popped = htmlListStack.pop();
      if (popped && popped.role !== 'ol-a') {
        tokens.push({ kind: 'list-close', raw: '', plain: '', hadHeadingHint: false });
      }
      continue;
    }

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

    const isLiLine = /^<li\b/i.test(trimmed);
    const activeHtmlList =
      isLiLine && htmlListStack.length > 0 ? htmlListStack[htmlListStack.length - 1] : undefined;

    const hadHeadingHint =
      !isLiLine &&
      (Boolean(explicitHeading) ||
        /<b\b|<strong\b|color:\s*#ffa400|font-size:\s*(?:large|x-large|1\.[2-9]\d*em|\d{2}px)/i.test(
          trimmed
        ));

    // Strip inline formatting tags cleanly without inserting stray spaces inside words/units (e.g. m<span>²</span> -> m²)
    const withoutInlineTags = trimmed.replace(
      /<\/?(?:span|b|strong|i|em|u|font|a|sup|sub|small|mark)\b[^>]*>/gi,
      ''
    );
    const plain = decodeHtmlEntitiesBasic(withoutInlineTags.replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim();

    if (!plain) continue;

    const dataAnswerMatch = trimmed.match(/\bdata-answer\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const dataExplainMatch = trimmed.match(/\bdata-explain\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const dataAnswer = (dataAnswerMatch?.[1] ?? dataAnswerMatch?.[2] ?? '').trim().toLowerCase();
    const dataExplain = decodeHtmlEntitiesBasic(
      (dataExplainMatch?.[1] ?? dataExplainMatch?.[2] ?? '').trim()
    );

    // Split glued MCQ options or glued numbered lines (unless already an explicit <li> item inside <ol>/<ul>)
    const subLines =
      explicitHeading || isLiLine ? [plain] : splitMergedInlineItems(plain);
    for (let sIdx = 0; sIdx < subLines.length; sIdx++) {
      tokens.push({
        kind: 'line',
        raw: trimmed,
        plain: subLines[sIdx],
        explicitHeading: sIdx === 0 ? explicitHeading : undefined,
        hadHeadingHint: sIdx === 0 ? hadHeadingHint : false,
        dataAnswer: sIdx === 0 && dataAnswer ? dataAnswer : undefined,
        dataExplain: sIdx === 0 && dataExplain ? dataExplain : undefined,
        htmlListRole: sIdx === 0 ? activeHtmlList?.role : undefined,
        htmlListStart: sIdx === 0 ? activeHtmlList?.start : undefined,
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
    dataAnswer?: string;
    dataExplain?: string;
  }
  let currentOl: OlItem[] | null = null;
  let currentOlStart = 1;
  let currentUl: string[] | null = null;
  let currentStandaloneAlphaList: string[] | null = null;

  const flushLists = () => {
    if (currentOl && currentOl.length > 0) {
      listsGrouped += 1;
      const lis = currentOl
        .map((item) => {
          const ansAttr = item.dataAnswer ? ` data-answer="${escapeHtmlAttr(item.dataAnswer)}"` : '';
          const expAttr = item.dataExplain ? ` data-explain="${escapeHtmlAttr(item.dataExplain)}"` : '';
          if (item.subOptions.length > 0) {
            listsGrouped += 1;
            const subLis = item.subOptions
              .map((opt) => `      <li>${formatLineInline(opt)}</li>`)
              .join('\n');
            return `  <li${ansAttr}${expAttr}>\n    ${formatLineInline(item.text)}\n    <ol type="a">\n${subLis}\n    </ol>\n  </li>`;
          }
          return `  <li${ansAttr}${expAttr}>${formatLineInline(item.text)}</li>`;
        })
        .join('\n');
      const openOl = currentOlStart > 1 ? `<ol start="${currentOlStart}">` : '<ol>';
      outputParts.push(`${openOl}\n${lis}\n</ol>`);
      currentOl = null;
      currentOlStart = 1;
    }

    if (currentUl && currentUl.length > 0) {
      listsGrouped += 1;
      const lis = currentUl.map((txt) => `  <li>${formatLineInline(txt)}</li>`).join('\n');
      outputParts.push(`<ul>\n${lis}\n</ul>`);
      currentUl = null;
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
    if (tok.kind === 'list-close') {
      flushLists();
      continue;
    }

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

    // Check explicit HTML list roles first (already inside <ul>, <ol>, or <ol type="a">)
    if (tok.htmlListRole === 'ol-a') {
      const optText = line.replace(/^[a-e]\.\s+/i, '').trim();
      if (currentOl && currentOl.length > 0) {
        currentOl[currentOl.length - 1].subOptions.push(optText);
      } else {
        if (!currentStandaloneAlphaList) currentStandaloneAlphaList = [];
        currentStandaloneAlphaList.push(optText);
      }
      continue;
    }

    if (tok.htmlListRole === 'ol') {
      if (currentUl || currentStandaloneAlphaList) flushLists();
      const itemText = line.replace(/^\d{1,2}\.\s+/, '').trim();
      if (!currentOl) {
        currentOl = [];
        currentOlStart = tok.htmlListStart || 1;
      }
      currentOl.push({
        text: itemText,
        subOptions: [],
        dataAnswer: tok.dataAnswer,
        dataExplain: tok.dataExplain,
      });
      continue;
    }

    if (tok.htmlListRole === 'ul') {
      if (currentOl || currentStandaloneAlphaList) flushLists();
      if (!currentUl) currentUl = [];
      currentUl.push(line);
      continue;
    }

    // Check heading next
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
      if (currentUl || currentStandaloneAlphaList) flushLists();
      if (!currentOl) {
        currentOl = [];
        currentOlStart = Number(numMatch[1]) || 1;
      }
      currentOl.push({
        text: numMatch[2].trim(),
        subOptions: [],
        dataAnswer: tok.dataAnswer,
        dataExplain: tok.dataExplain,
      });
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

export interface StudentArticleAuditIssue {
  severity: 'warning' | 'info';
  category: 'svg-layout' | 'content' | 'quiz' | 'ux' | 'seo';
  message: string;
}

export interface BloggerSeoSuggestion {
  description: string;
  charCount: number;
}

/**
 * Generates an SEO-friendly 140–155 character Blogger Search Description
 * directly from the article title, category, headings, and opening concepts.
 */
export function generateBloggerSeoSuggestion(params: {
  html: string;
  title: string;
  category?: string;
}): BloggerSeoSuggestion {
  const title = String(params.title || '').replace(/\s+/g, ' ').trim();
  const category = String(params.category || '').replace(/\s+/g, ' ').trim();
  const source = String(params.html || '');

  const headings = Array.from(source.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi))
    .map((m) =>
      decodeHtmlEntitiesBasic(m[1].replace(/<[^>]+>/g, ' '))
        .replace(/^[A-Z]\.\s+/, '')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((h) => h.length >= 4 && !/^(?:Pendahuluan|Rangkuman|Daftar Pustaka)$/i.test(h))
    .slice(0, 4);

  const hasMcq = /<ol[^>]*type=["']a["']/i.test(source);
  const svgCount = (source.match(/<svg\b/gi) || []).length;

  let draft = '';
  if (headings.length >= 2) {
    const extras = [
      ...headings.slice(0, 3),
      svgCount >= 3 ? 'diagram SVG interaktif' : '',
      hasMcq ? 'latihan soal' : '',
    ].filter(Boolean);
    draft = `Pelajari ${title || 'materi TJKT'}: ${extras.join(', ')}${category ? ` (${category})` : ''}.`;
  } else {
    const plain = decodeHtmlEntitiesBasic(
      source
        .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
    ).trim();
    const intro = plain.slice(0, 120).replace(/\s+\S*$/, '');
    draft = intro ? `${title ? `${title}: ` : ''}${intro}.` : `${title} — Modul ajar Kurikulum Merdeka SMK TJKT.`;
  }

  draft = draft.replace(/\s+/g, ' ').trim();
  if (draft.length > 155) {
    draft = draft.slice(0, 152).replace(/\s+\S*$/, '').replace(/[.,;:]+$/, '') + '.';
  }

  return {
    description: draft,
    charCount: draft.length,
  };
}

/**
 * Audits article HTML from a 10th-grade SMK student's perspective:
 * checks SVG layout overlaps, typos, unformatted units, misplaced exam questions, quiz readiness, and Blogger SEO description.
 */
export function auditStudentArticleIssues(
  html: string,
  articleTitle = '',
  options?: { hasCustomSearchDescription?: boolean }
): StudentArticleAuditIssue[] {
  const source = String(html || '');
  if (!source.trim()) return [];
  const findings: StudentArticleAuditIssue[] = [];

  const plain = decodeHtmlEntitiesBasic(
    source
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
  ).trim();

  // 1. Check SVG layout defects across all embedded SVGs
  const svgMatches = source.match(/<svg\b[\s\S]*?<\/svg>/gi) || [];
  let svgWarningCount = 0;
  svgMatches.forEach((svgStr, idx) => {
    const audit = auditTheorySvgQuality(svgStr);
    if (!audit.ok) {
      svgWarningCount += audit.warnings.length;
      audit.warnings.slice(0, 2).forEach((warn) => {
        findings.push({
          severity: 'warning',
          category: 'svg-layout',
          message: `Diagram SVG #${idx + 1}: ${warn}`,
        });
      });
    }
  });

  if (svgMatches.length >= 9 && svgWarningCount === 0) {
    findings.push({
      severity: 'info',
      category: 'ux',
      message: `Terdapat ${svgMatches.length} SVG dalam 1 halaman; pertimbangkan merangkum diagram berulang agar siswa di HP tidak terlalu jauh menggulir.`,
    });
  } else if (svgMatches.length >= 9) {
    findings.push({
      severity: 'info',
      category: 'ux',
      message: `Terdapat ${svgMatches.length} SVG dengan beberapa tumpang-tindih teks; konsolidasi ke 6–7 diagram ringkas membuat belajar di HP jauh lebih nyaman.`,
    });
  }

  // 2. Check misplaced flowchart question in K3LH articles
  const isK3lhTopic = /\bk3lh\b|keselamatan.*kesehatan kerja/i.test(`${articleTitle} ${plain.slice(0, 1200)}`);
  if (isK3lhTopic && /\bflowchart\b/i.test(plain)) {
    findings.push({
      severity: 'warning',
      category: 'quiz',
      message: 'Terdeteksi soal/materi "flowchart" yang nyasar di dalam artikel K3LH — membingungkan siswa saat evaluasi bab.',
    });
  }

  // 3. Check OCR / textbook wording typos & unformatted units noticed by students
  const typos: string[] = [];
  if (/\bintelegen\b/i.test(plain)) typos.push('"intelegen" (seharusnya "intelijen")');
  if (/\bresiko\b/i.test(plain)) typos.push('"resiko" (seharusnya "risiko")');
  if (/lupa ingatan\s*\(gila\)/i.test(plain)) typos.push('frasa kasar "lupa ingatan (gila)"');
  if (/pemakai jalan\b/i.test(plain) && isK3lhTopic) {
    typos.push('frasa "pemakai jalan" di bab lab/area kerja K3LH');
  }
  if (/\b\d+(?:[.,]\d+)?\s*(?:km|hm|dam|dm|cm|mm|m)[23]\b/.test(plain)) {
    typos.push('penulisan satuan datar (seperti "m2") tanpa pangkat m²');
  }
  if (typos.length > 0) {
    findings.push({
      severity: 'warning',
      category: 'content',
      message: `Ditemukan typo/diksi buku lama: ${typos.join(', ')}.`,
    });
  }

  // 4. Check duplicate heading right after hero / title
  const firstHeading = source.match(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/i);
  if (firstHeading && articleTitle) {
    const cleanHead = firstHeading[1].replace(/<[^>]+>/g, '').trim().toLowerCase();
    if (cleanHead && articleTitle.toLowerCase().includes(cleanHead) && cleanHead.length >= 8) {
      findings.push({
        severity: 'info',
        category: 'ux',
        message: `Subjudul pembuka "${firstHeading[1].replace(/<[^>]+>/g, '').trim()}" menduplikasi judul utama artikel.`,
      });
    }
  }

  // 5. Check MCQ presence without answer metadata
  const hasMcq = /<ol[^>]*type=["']a["']/i.test(source);
  const hasDataAnswer = /\bdata-answer\s*=\s*["'][a-e]["']/i.test(source);
  if (hasMcq && !hasDataAnswer) {
    findings.push({
      severity: 'info',
      category: 'quiz',
      message: 'Soal Pilihan Ganda belum memiliki atribut kunci jawaban (data-answer) untuk skor otomatis interaktif di blog.',
    });
  }

  // 6. Check missing custom Blogger Search Description when fetched from live URL
  if (options?.hasCustomSearchDescription === false) {
    findings.push({
      severity: 'info',
      category: 'seo',
      message: 'Postingan ini belum memakai Deskripsi Penelusuran khusus di Blogger sehingga Google menampilkan deskripsi umum situs.',
    });
  }

  return findings;
}
