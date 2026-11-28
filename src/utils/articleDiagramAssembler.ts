import { buildBloggerSvgSnippet } from './svgSanitizer.ts';

export interface ArticleDiagramPlacement {
  placement: 'hero' | 'inline';
  title: string;
  caption?: string;
  svg: string;
  sectionHeading?: string;
  insertAfterHint?: string;
  replaceImageIndices?: number[];
}

export interface ExtractedHtmlImageBlock {
  index: number;
  src: string;
  alt: string;
  start: number;
  end: number;
  outerHtml: string;
  nearestHeading: string;
  contextBefore: string;
  contextAfter: string;
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function normalizeMatchText(value: string): string {
  return String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function isLikelyHtmlContent(raw: string): boolean {
  return /<(?:p|div|h[1-6]|ul|ol|li|br|figure|blockquote|section|article|img)\b[^>]*>/i.test(raw);
}

export function stripHtmlToTheoryText(rawInput: string): string {
  if (!rawInput || typeof rawInput !== 'string') return '';
  if (!isLikelyHtmlContent(rawInput)) {
    return rawInput.replace(/\r\n/g, '\n').trim();
  }

  return rawInput
    .replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<figcaption\b[^>]*class=["'][^"']*sm-ai-caption[^"']*["'][^>]*>[\s\S]*?<\/figcaption>/gi, ' ')
    .replace(/<\/(?:p|div|h[1-6]|li|blockquote|section|article|figure|tr)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function findEnclosingTagSpan(
  html: string,
  targetStart: number,
  targetEnd: number,
  tagName: string,
  requiredClassPattern?: RegExp
): { start: number; end: number } | null {
  const openTagRe = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi');
  let best: { start: number; end: number } | null = null;
  let match: RegExpExecArray | null;

  while ((match = openTagRe.exec(html)) !== null) {
    if (match.index > targetStart) break;
    const attrs = match[1] || '';
    if (requiredClassPattern && !requiredClassPattern.test(attrs)) continue;

    // Walk balanced tags from match.index
    const tagRe = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
    tagRe.lastIndex = match.index + match[0].length;
    let depth = 1;
    let innerMatch: RegExpExecArray | null;
    while ((innerMatch = tagRe.exec(html)) !== null) {
      if (/\/>$/.test(innerMatch[0])) continue;
      depth += innerMatch[1] ? -1 : 1;
      if (depth === 0) {
        const closeEnd = innerMatch.index + innerMatch[0].length;
        if (closeEnd >= targetEnd) {
          // Prefer innermost enclosing wrapper of this tag type
          best = { start: match.index, end: closeEnd };
        }
        break;
      }
    }
  }

  return best;
}

export function extractImageBlocksFromHtml(html: string): ExtractedHtmlImageBlock[] {
  const source = String(html || '');
  if (!source) return [];

  const blocks: ExtractedHtmlImageBlock[] = [];
  const imgRe = /<img\b[^>]*>/gi;
  let match: RegExpExecArray | null;

  while ((match = imgRe.exec(source)) !== null) {
    const imgTag = match[0];
    const imgStart = match.index;
    const imgEnd = imgStart + imgTag.length;

    const srcMatch = imgTag.match(/\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const rawSrc = (srcMatch?.[1] || srcMatch?.[2] || '').trim();
    const safeSrc = /^https?:\/\//i.test(rawSrc) ? rawSrc : '';

    const altMatch = imgTag.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const alt = (altMatch?.[1] || altMatch?.[2] || '').trim();

    let spanStart = imgStart;
    let spanEnd = imgEnd;

    // Expand to enclosing <a ...><img .../></a> if anchor holds no substantial text
    const aSpan = findEnclosingTagSpan(source, imgStart, imgEnd, 'a');
    if (aSpan) {
      const aText = stripHtmlToTheoryText(source.slice(aSpan.start, aSpan.end));
      if (aText.length <= 40) {
        spanStart = aSpan.start;
        spanEnd = aSpan.end;
      }
    }

    // Expand to enclosing div.separator / figure / pure-image <p>
    const divSepSpan = findEnclosingTagSpan(
      source,
      spanStart,
      spanEnd,
      'div',
      /\bclass\s*=\s*(?:"[^"]*\bseparator\b[^"]*"|'[^']*\bseparator\b[^']*')/i
    );
    const figureSpan = findEnclosingTagSpan(source, spanStart, spanEnd, 'figure');
    const pSpan = findEnclosingTagSpan(source, spanStart, spanEnd, 'p');

    const outerCandidate = divSepSpan || figureSpan || pSpan;
    if (outerCandidate) {
      const wrapperText = stripHtmlToTheoryText(
        source.slice(outerCandidate.start, outerCandidate.end)
      );
      // Only swallow outer wrapper if it doesn't contain substantial article prose
      if (wrapperText.length <= 60) {
        spanStart = outerCandidate.start;
        spanEnd = outerCandidate.end;
      }
    }

    const beforeRaw = source.slice(Math.max(0, spanStart - 1600), spanStart);
    const afterRaw = source.slice(spanEnd, Math.min(source.length, spanEnd + 1200));

    const beforeText = stripHtmlToTheoryText(beforeRaw);
    const afterText = stripHtmlToTheoryText(afterRaw);

    let nearestHeading = '';
    const headingMatches = [...beforeRaw.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi)];
    if (headingMatches.length > 0) {
      nearestHeading = stripHtmlToTheoryText(headingMatches[headingMatches.length - 1][1]).slice(0, 120);
    }
    if (!nearestHeading) {
      const lines = beforeText
        .split(/\n+/)
        .map((l) => l.trim())
        .filter((l) => l.length >= 3 && l.length <= 90);
      const headingLine = [...lines]
        .reverse()
        .find((l) => /^[A-Z]\.\s+|^[IVX]+\.\s+|^\d+\.\s+[A-Z]|^[A-Z0-9\s/&-]{5,}$/.test(l));
      if (headingLine) nearestHeading = headingLine;
    }

    blocks.push({
      index: blocks.length + 1,
      src: safeSrc,
      alt,
      start: spanStart,
      end: spanEnd,
      outerHtml: source.slice(spanStart, spanEnd),
      nearestHeading,
      contextBefore: beforeText.slice(-180).replace(/\s+/g, ' ').trim(),
      contextAfter: afterText.slice(0, 220).replace(/\s+/g, ' ').trim(),
    });
  }

  return blocks;
}

function convertPlainTextToBloggerBlocks(plainText: string): string[] {
  const chunks = plainText
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return chunks.map((chunk) => {
    const clean = chunk.replace(/\n+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    const isShortHeading =
      clean.length >= 3 &&
      clean.length <= 72 &&
      !/[.!?]$/.test(clean) &&
      (/^#{1,4}\s+/.test(chunk) ||
        /^(?:[A-Z0-9\s/&-]{4,}|[IVX]+\.\s+|\d+\.\s+[A-Z])/.test(clean));

    if (isShortHeading) {
      const headingText = clean.replace(/^#{1,4}\s+/, '');
      return `<h3>${escapeHtml(headingText)}</h3>`;
    }
    return `<p>${escapeHtml(clean)}</p>`;
  });
}

function splitHtmlIntoTopBlocks(html: string): string[] {
  const trimmed = html.trim();
  if (!trimmed) return [];

  const blocks: string[] = [];
  const blockRe =
    /(<(?:h[1-6]|p|div|ul|ol|blockquote|pre|figure|section|table)\b[^>]*>[\s\S]*?<\/(?:h[1-6]|p|div|ul|ol|blockquote|pre|figure|section|table)>)/gi;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = blockRe.exec(trimmed)) !== null) {
    const between = trimmed.slice(lastIndex, match.index).trim();
    if (between) {
      blocks.push(between);
    }
    blocks.push(match[1].trim());
    lastIndex = blockRe.lastIndex;
  }

  const tail = trimmed.slice(lastIndex).trim();
  if (tail) {
    blocks.push(tail);
  }

  return blocks.length > 0 ? blocks : [trimmed];
}

function findBestInsertIndex(
  blocks: string[],
  hint?: string,
  sectionHeading?: string,
  fallbackFraction = 0.5
): number {
  if (blocks.length === 0) return 0;

  const normalizedBlocks = blocks.map((b) => normalizeMatchText(b));
  const candidates = [hint, sectionHeading]
    .map((v) => normalizeMatchText(v || ''))
    .filter((v) => v.length >= 4);

  for (const candidate of candidates) {
    // 1. Exact phrase containment
    for (let i = 0; i < normalizedBlocks.length; i++) {
      if (normalizedBlocks[i].includes(candidate)) {
        return i;
      }
    }

    // 2. Significant word overlap fallback
    const words = candidate.split(' ').filter((w) => w.length >= 4);
    if (words.length >= 2) {
      let bestIdx = -1;
      let bestScore = 0;
      for (let i = 0; i < normalizedBlocks.length; i++) {
        const blockText = normalizedBlocks[i];
        let hits = 0;
        for (const w of words) {
          if (blockText.includes(w)) hits++;
        }
        const ratio = hits / words.length;
        if (hits >= 2 && ratio > bestScore) {
          bestScore = ratio;
          bestIdx = i;
        }
      }
      if (bestIdx !== -1 && bestScore >= 0.5) {
        return bestIdx;
      }
    }
  }

  const clampedIdx = Math.min(
    blocks.length - 1,
    Math.max(0, Math.round((blocks.length - 1) * fallbackFraction))
  );
  return clampedIdx;
}

export function assembleArticleWithDiagrams(
  rawArticle: string,
  diagrams: ArticleDiagramPlacement[]
): string {
  let source = (rawArticle || '').trim();
  const isHtml = isLikelyHtmlContent(source);

  const heroDiagrams = diagrams.filter((d) => d.placement === 'hero');
  const inlineDiagrams = diagrams.filter((d) => d.placement !== 'hero');
  const unplacedInlineDiagrams: ArticleDiagramPlacement[] = [];

  if (isHtml) {
    const imgBlocks = extractImageBlocksFromHtml(source);
    const imgMap = new Map<number, ExtractedHtmlImageBlock>(
      imgBlocks.map((b) => [b.index, b])
    );
    const edits: Array<{ start: number; end: number; replacement: string }> = [];
    const claimedImageIndices = new Set<number>();

    // Hero diagram replacing image(s): clear old image(s) since hero renders at the very top
    heroDiagrams.forEach((hero) => {
      const targets = (hero.replaceImageIndices || []).filter(
        (idx) => imgMap.has(idx) && !claimedImageIndices.has(idx)
      );
      targets.forEach((idx) => {
        claimedImageIndices.add(idx);
        const block = imgMap.get(idx)!;
        edits.push({ start: block.start, end: block.end, replacement: '' });
      });
    });

    // Inline diagrams replacing image(s): swap primary target in-place, remove grouped duplicates
    inlineDiagrams.forEach((diag) => {
      const targets = (diag.replaceImageIndices || [])
        .filter((idx) => imgMap.has(idx) && !claimedImageIndices.has(idx))
        .sort((a, b) => a - b);

      if (targets.length === 0) {
        unplacedInlineDiagrams.push(diag);
        return;
      }

      const snippet = buildBloggerSvgSnippet({
        svg: diag.svg,
        title: diag.title,
        caption: diag.caption,
        placement: 'inline',
      });

      targets.forEach((idx, pos) => {
        claimedImageIndices.add(idx);
        const block = imgMap.get(idx)!;
        edits.push({
          start: block.start,
          end: block.end,
          replacement: pos === 0 ? `\n${snippet}\n` : '',
        });
      });
    });

    if (edits.length > 0) {
      edits.sort((a, b) => b.start - a.start);
      // Guard against overlapping spans
      let prevStart = Infinity;
      for (const edit of edits) {
        if (edit.end <= prevStart) {
          source = source.slice(0, edit.start) + edit.replacement + source.slice(edit.end);
          prevStart = edit.start;
        }
      }
      source = source.replace(/\n{3,}/g, '\n\n').trim();
    }
  } else {
    unplacedInlineDiagrams.push(...inlineDiagrams);
  }

  const blocks = isLikelyHtmlContent(source)
    ? splitHtmlIntoTopBlocks(source)
    : convertPlainTextToBloggerBlocks(source);

  const afterMap = new Map<number, string[]>();
  unplacedInlineDiagrams.forEach((diag, idx) => {
    const snippet = buildBloggerSvgSnippet({
      svg: diag.svg,
      title: diag.title,
      caption: diag.caption,
      placement: 'inline',
    });

    if (blocks.length === 0) {
      const arr = afterMap.get(0) || [];
      arr.push(snippet);
      afterMap.set(0, arr);
      return;
    }

    const fallbackFraction = (idx + 1) / (unplacedInlineDiagrams.length + 1);
    const targetIdx = findBestInsertIndex(
      blocks,
      diag.insertAfterHint,
      diag.sectionHeading,
      fallbackFraction
    );
    const arr = afterMap.get(targetIdx) || [];
    arr.push(snippet);
    afterMap.set(targetIdx, arr);
  });

  const parts: string[] = [];

  heroDiagrams.forEach((hero) => {
    parts.push(
      buildBloggerSvgSnippet({
        svg: hero.svg,
        title: hero.title,
        caption: hero.caption,
        placement: 'hero',
      })
    );
  });

  if (blocks.length === 0) {
    const orphanInlines = afterMap.get(0) || [];
    parts.push(...orphanInlines);
  } else {
    blocks.forEach((block, i) => {
      parts.push(block);
      const attached = afterMap.get(i);
      if (attached && attached.length > 0) {
        parts.push(...attached);
      }
    });
  }

  return parts.join('\n\n');
}
