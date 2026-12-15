export interface SanitizedSvgResult {
  svg: string;
  viewBox: string;
}

const DISALLOWED_TAG_BLOCKS = [
  'script',
  'foreignObject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
  'canvas',
  'applet',
  'meta',
  'link',
];

const SVG_LEAF_SHAPE_TAGS = new Set([
  'rect',
  'circle',
  'ellipse',
  'line',
  'path',
  'polygon',
  'polyline',
  'stop',
  'fegaussianblur',
  'femergenode',
  'use',
]);

const SVG_LEAF_ALLOWED_CHILDREN = new Set([
  'title',
  'desc',
  'animate',
  'animatetransform',
  'animatemotion',
  'set',
]);

const SVG_EXPANDABLE_SELF_CLOSING_TAGS = new Set([
  'rect',
  'circle',
  'ellipse',
  'line',
  'path',
  'polygon',
  'polyline',
  'stop',
  'fegaussianblur',
  'femergenode',
  'use',
  'animate',
  'animatetransform',
  'animatemotion',
  'set',
]);

const SVG_CASE_ATTR_MAP: Record<string, string> = {
  viewbox: 'viewBox',
  preserveaspectratio: 'preserveAspectRatio',
  markerwidth: 'markerWidth',
  markerheight: 'markerHeight',
  markerunits: 'markerUnits',
  refx: 'refX',
  refy: 'refY',
  gradientunits: 'gradientUnits',
  gradienttransform: 'gradientTransform',
  patternunits: 'patternUnits',
  patterntransform: 'patternTransform',
  stddeviation: 'stdDeviation',
  textlength: 'textLength',
  startoffset: 'startOffset',
  spreadmethod: 'spreadMethod',
};

const SVG_CASE_TAG_MAP: Record<string, string> = {
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  clippath: 'clipPath',
  fegaussianblur: 'feGaussianBlur',
  femerge: 'feMerge',
  femergenode: 'feMergeNode',
  textpath: 'textPath',
};

function escapeHtmlAttr(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeHtmlText(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Unwraps SVG leaf shapes (<rect>, <circle>, <path>, etc.) that Blogger's HTML5 editor
 * accidentally nested subsequent sibling elements inside, and restores camelCase tag/attr names.
 */
export function repairBloggerMangledSvgMarkup(svgHtml: string): string {
  const tokenRe = /<(\/)?([a-zA-Z][a-zA-Z0-9:-]*)(\s[^>]*?)?(\/)?>/g;
  const out: string[] = [];
  const stack: string[] = [];
  const earlyClosedCounts = new Map<string, number>();

  let cursor = 0;
  let match: RegExpExecArray | null;

  const normalizeTagName = (raw: string): string => {
    const lower = raw.toLowerCase();
    return SVG_CASE_TAG_MAP[lower] || lower;
  };

  const normalizeTagAttrs = (rawAttrs: string | undefined): string => {
    if (!rawAttrs) return '';
    return rawAttrs.replace(/\b([a-zA-Z]+)\s*=/g, (full, attrName: string) => {
      const mapped = SVG_CASE_ATTR_MAP[attrName.toLowerCase()];
      return mapped ? `${mapped}=` : full;
    });
  };

  while ((match = tokenRe.exec(svgHtml)) !== null) {
    if (match.index > cursor) {
      out.push(svgHtml.slice(cursor, match.index));
    }
    cursor = match.index + match[0].length;

    const isClosing = Boolean(match[1]);
    const rawTag = match[2];
    const lowerTag = rawTag.toLowerCase();
    const normalizedTag = normalizeTagName(rawTag);
    const attrs = normalizeTagAttrs(match[3]);
    const isSelfClosing = Boolean(match[4]);

    if (isClosing) {
      // Drop stray closing tags left over from leaf elements we already closed early
      if (stack.length > 0 && stack[stack.length - 1] === lowerTag) {
        stack.pop();
        out.push(`</${normalizedTag}>`);
      } else {
        const earlyCount = earlyClosedCounts.get(lowerTag) || 0;
        if (earlyCount > 0) {
          earlyClosedCounts.set(lowerTag, earlyCount - 1);
        } else {
          // Search deeper in stack in case of minor mismatch
          const idxInStack = stack.lastIndexOf(lowerTag);
          if (idxInStack !== -1) {
            while (stack.length > idxInStack) {
              const popped = stack.pop()!;
              out.push(`</${normalizeTagName(popped)}>`);
            }
          }
        }
      }
      continue;
    }

    // If an unclosed leaf shape is currently on top of the stack and this child
    // is NOT metadata/animation, close that leaf shape immediately before emitting this tag.
    while (
      stack.length > 0 &&
      SVG_LEAF_SHAPE_TAGS.has(stack[stack.length - 1]) &&
      !SVG_LEAF_ALLOWED_CHILDREN.has(lowerTag)
    ) {
      const leafTag = stack.pop()!;
      earlyClosedCounts.set(leafTag, (earlyClosedCounts.get(leafTag) || 0) + 1);
      out.push(`</${normalizeTagName(leafTag)}>`);
    }

    if (isSelfClosing || SVG_EXPANDABLE_SELF_CLOSING_TAGS.has(lowerTag)) {
      if (isSelfClosing) {
        // Emit explicit closing tag so Blogger HTML/Compose mode NEVER nests subsequent nodes
        out.push(`<${normalizedTag}${attrs}></${normalizedTag}>`);
      } else {
        stack.push(lowerTag);
        out.push(`<${normalizedTag}${attrs}>`);
      }
    } else {
      stack.push(lowerTag);
      out.push(`<${normalizedTag}${attrs}>`);
    }
  }

  if (cursor < svgHtml.length) {
    out.push(svgHtml.slice(cursor));
  }

  while (stack.length > 0) {
    const leftover = stack.pop()!;
    out.push(`</${normalizeTagName(leftover)}>`);
  }

  return out.join('');
}

export function detectMangledSvgIssues(html: string): {
  mangledNestedSvgCount: number;
  brokenShortcodeInsideSvgCount: number;
  duplicateHeroCount: number;
} {
  const source = String(html || '');
  const nestedMatches =
    source.match(
      /<(?:rect|circle|ellipse|line|path|polygon|polyline)\b[^>]*>(?:\s|<!--[\s\S]*?-->)*<(?:rect|circle|ellipse|line|path|polygon|polyline|text|g)\b/gi
    ) || [];
  const brokenShortcodeMatches =
    source.match(/<svg\b[^>]*>[^<]*(?:&lt;div\b[^>]*sm-auto-svg|<div\b[^>]*sm-auto-svg)[\s\S]*?<\/svg>/gi) || [];
  const heroMatches = source.match(/data-sm-role=["']hero["']/gi) || [];

  return {
    mangledNestedSvgCount: nestedMatches.length,
    brokenShortcodeInsideSvgCount: brokenShortcodeMatches.length,
    duplicateHeroCount: Math.max(0, heroMatches.length - 1),
  };
}

export function normalizeSvgScientificUnits(svgMarkup: string): string {
  // Format metric square/cubic units and CO2 only inside text runs (outside XML/SVG tags & attributes)
  return String(svgMarkup || '').replace(/>([^<]+)</g, (_m, textChunk: string) => {
    const fixed = textChunk
      .replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)2\b/g, '$1 $2&#178;')
      .replace(/(\d+(?:[.,]\d+)?)\s*(km|hm|dam|dm|cm|mm|m)3\b/g, '$1 $2&#179;')
      .replace(/\bCO2\b/g, 'CO&#8322;');
    return `>${fixed}<`;
  });
}

export function sanitizeTheorySvg(rawInput: string): SanitizedSvgResult {
  if (!rawInput || typeof rawInput !== 'string') {
    throw new Error('Konten SVG kosong.');
  }

  let cleaned = rawInput
    .trim()
    .replace(/^```(?:svg|xml|html)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const svgMatch = cleaned.match(/<svg\b[\s\S]*?<\/svg>/i);
  if (!svgMatch) {
    throw new Error('Respons tidak memuat elemen <svg> yang valid.');
  }
  cleaned = svgMatch[0];

  // Strip escaped HTML shortcodes accidentally pasted inside <svg> by Blogger editor
  cleaned = cleaned
    .replace(/&lt;div\b[^>]*sm-auto-svg[\s\S]*?&lt;\/div&gt;/gi, '')
    .replace(/<div\b[^>]*sm-auto-svg[\s\S]*?<\/div>/gi, '');

  // Strip dangerous tag blocks & self-closing equivalents
  for (const tag of DISALLOWED_TAG_BLOCKS) {
    const blockRe = new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfRe = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(blockRe, '').replace(selfRe, '');
  }

  // Strip external <use> or <image> that load remote URLs
  cleaned = cleaned.replace(
    /<(use|image)\b[^>]*(?:href|xlink:href)\s*=\s*["']\s*(?:https?:|\/\/|javascript:)[^"']*["'][^>]*\/?>/gi,
    ''
  );

  // Strip inline event handlers (onclick=, onload=, etc.)
  cleaned = cleaned.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip javascript: / vbscript: / data:text/html URIs anywhere in attributes
  cleaned = cleaned.replace(
    /(?:href|xlink:href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\1/gi,
    'href="#"'
  );

  // Parse and normalize root <svg ...> tag
  const openTagMatch = cleaned.match(/^<svg\b([^>]*)>/i);
  if (!openTagMatch) {
    throw new Error('Tag pembuka <svg> tidak valid.');
  }

  let attrs = openTagMatch[1] || '';
  const vbMatch = attrs.match(/\bviewBox\s*=\s*(["'])\s*([^"']+)\s*\1/i);
  let viewBox = '0 0 800 360';
  if (vbMatch) {
    const parts = vbMatch[2].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n)) && parts[2] > 0 && parts[3] > 0) {
      viewBox = parts.join(' ');
    }
  }

  // Remove fixed pixel width/height/style/xmlns/viewBox/role/preserveAspectRatio to rebuild clean root attrs
  attrs = attrs
    .replace(/\bwidth\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bheight\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bviewBox\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bxmlns\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bpreserveAspectRatio\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bstyle\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\brole\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .trim();

  const innerSvg = cleaned
    .slice(openTagMatch[0].length)
    .replace(/<\/svg>\s*$/i, '');

  const repairedInner = normalizeSvgScientificUnits(repairBloggerMangledSvgMarkup(innerSvg));
  const hasVisibleGeometry = /<(?:rect|circle|ellipse|line|path|polygon|polyline|text)\b/i.test(
    repairedInner
  );
  if (!hasVisibleGeometry) {
    throw new Error('Elemen <svg> tidak berisi bentuk vektor atau teks diagram.');
  }

  const normalizedOpenTag =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;"` +
    (attrs ? ` ${attrs}` : '') +
    '>';

  const normalizedSvg = `${normalizedOpenTag}${repairedInner}</svg>`;

  return {
    svg: normalizedSvg,
    viewBox,
  };
}

export interface SvgQualityIssue {
  code: 'line-over-text' | 'box-overflow' | 'outside-viewbox' | 'unformatted-unit';
  message: string;
}

export interface SvgQualityAuditResult {
  ok: boolean;
  warnings: string[];
  issues: SvgQualityIssue[];
}

function parseNumAttr(attrs: string, name: string): number | null {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = attrs.match(re);
  if (!m) return null;
  const val = Number.parseFloat((m[1] ?? m[2] ?? '').trim());
  return Number.isFinite(val) ? val : null;
}

function parseStrAttr(attrs: string, name: string): string {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = attrs.match(re);
  return (m?.[1] ?? m?.[2] ?? '').trim();
}

/**
 * Audits an SVG diagram for common Grade-10 readability / layout bugs:
 * 1) Horizontal <line> or <path> cutting straight through <text> baseline
 * 2) <text> inside a narrow <rect> card or rotated pill overflowing its box
 * 3) Coordinates overflowing outside the SVG viewBox
 */
export function auditTheorySvgQuality(svgMarkup: string): SvgQualityAuditResult {
  const issues: SvgQualityIssue[] = [];
  const source = String(svgMarkup || '');
  if (!source.trim()) {
    return { ok: true, warnings: [], issues: [] };
  }

  const vbMatch = source.match(/\bviewBox\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
  let vbX = 0;
  let vbY = 0;
  let vbW = 800;
  let vbH = 420;
  if (vbMatch) {
    const nums = (vbMatch[1] ?? vbMatch[2] ?? '').trim().split(/[\s,]+/).map(Number);
    if (nums.length === 4 && nums.every((n) => Number.isFinite(n))) {
      [vbX, vbY, vbW, vbH] = nums;
    }
  }

  // Collect rects with global-ish geometry (top-level or simple group transform support)
  interface RectBox {
    x: number;
    y: number;
    w: number;
    h: number;
  }
  const rects: RectBox[] = [];
  const rectRe = /<rect\b([^>]*)>/gi;
  let rm: RegExpExecArray | null;
  while ((rm = rectRe.exec(source)) !== null) {
    const a = rm[1] || '';
    const x = parseNumAttr(a, 'x') ?? 0;
    const y = parseNumAttr(a, 'y') ?? 0;
    const w = parseNumAttr(a, 'width') ?? 0;
    const h = parseNumAttr(a, 'height') ?? 0;
    if (w > 12 && h > 10 && w < vbW - 10) {
      rects.push({ x, y, w, h });
    }
  }

  // Collect horizontal lines and simple M x y h len / M x y H x2 paths
  interface HLine {
    x1: number;
    x2: number;
    y: number;
  }
  const hLines: HLine[] = [];
  const lineRe = /<line\b([^>]*)>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = lineRe.exec(source)) !== null) {
    const a = lm[1] || '';
    const x1 = parseNumAttr(a, 'x1');
    const x2 = parseNumAttr(a, 'x2');
    const y1 = parseNumAttr(a, 'y1');
    const y2 = parseNumAttr(a, 'y2');
    if (x1 !== null && x2 !== null && y1 !== null && y2 !== null && Math.abs(y1 - y2) <= 2) {
      hLines.push({ x1: Math.min(x1, x2), x2: Math.max(x1, x2), y: y1 });
    }
  }

  const pathRe = /<path\b([^>]*)>/gi;
  let pm: RegExpExecArray | null;
  while ((pm = pathRe.exec(source)) !== null) {
    const d = parseStrAttr(pm[1] || '', 'd');
    const relH = d.match(/^M\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)\s*h\s*(-?\d+(?:\.\d+)?)$/i);
    if (relH) {
      const mx = Number(relH[1]);
      const my = Number(relH[2]);
      const dx = Number(relH[3]);
      hLines.push({ x1: Math.min(mx, mx + dx), x2: Math.max(mx, mx + dx), y: my });
      continue;
    }
    const absH = d.match(/^M\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)\s*H\s*(-?\d+(?:\.\d+)?)$/i);
    if (absH) {
      const mx = Number(absH[1]);
      const my = Number(absH[2]);
      const x2 = Number(absH[3]);
      hLines.push({ x1: Math.min(mx, x2), x2: Math.max(mx, x2), y: my });
    }
  }

  // Inspect every <text ...>...</text>
  const textRe = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
  let tm: RegExpExecArray | null;
  while ((tm = textRe.exec(source)) !== null) {
    const attrs = tm[1] || '';
    const rawInner = tm[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!rawInner) continue;

    const tx = parseNumAttr(attrs, 'x');
    const ty = parseNumAttr(attrs, 'y');
    if (tx === null || ty === null) continue;

    if (/\d+(?:[.,]\d+)?\s*(?:km|hm|dam|dm|cm|mm|m)[23]\b/.test(rawInner)) {
      issues.push({
        code: 'unformatted-unit',
        message: `Teks "${rawInner.slice(0, 32)}" masih memakai notasi satuan datar (mis. m2/m3), sebaiknya m²/m³.`,
      });
    }

    const fontSize = parseNumAttr(attrs, 'font-size') ?? 13;
    const anchor = (parseStrAttr(attrs, 'text-anchor') || 'start').toLowerCase();
    const transform = parseStrAttr(attrs, 'transform');
    const estWidth = rawInner.length * fontSize * 0.56;

    const rotMatch = transform.match(/rotate\(\s*(-?\d+(?:\.\d+)?)/i);
    const angle = rotMatch ? Math.abs(Number(rotMatch[1])) % 180 : 0;
    const isRotatedVertical = Math.abs(angle - 90) <= 15;

    // 1. Check viewBox bottom clipping
    if (!isRotatedVertical && (ty > vbY + vbH - 2 || ty < vbY + 6)) {
      issues.push({
        code: 'outside-viewbox',
        message: `Teks "${rawInner.slice(0, 32)}" berada di tepi/luar viewBox (y=${ty}, tinggi=${vbH}).`,
      });
    }

    if (isRotatedVertical) {
      // Check containing rect height
      const box = rects.find((r) => tx >= r.x && tx <= r.x + r.w && ty >= r.y && ty <= r.y + r.h);
      if (box && estWidth > box.h + 14) {
        issues.push({
          code: 'box-overflow',
          message: `Teks vertikal "${rawInner.slice(0, 28)}" melebihi tinggi kotaknya (${Math.round(estWidth)}px > ${box.h}px).`,
        });
      }
      continue;
    }

    let xStart = tx;
    let xEnd = tx + estWidth;
    if (anchor === 'middle') {
      xStart = tx - estWidth / 2;
      xEnd = tx + estWidth / 2;
    } else if (anchor === 'end') {
      xStart = tx - estWidth;
      xEnd = tx;
    }

    // 2. Check horizontal lines cutting across text middle/baseline
    const textMidY = ty - fontSize * 0.35;
    for (const hl of hLines) {
      if (Math.abs(hl.y - textMidY) <= Math.max(7, fontSize * 0.45)) {
        const overlapX = Math.min(xEnd, hl.x2) - Math.max(xStart, hl.x1);
        if (overlapX > 16) {
          issues.push({
            code: 'line-over-text',
            message: `Garis horizontal (y=${hl.y}) memotong teks "${rawInner.slice(0, 32)}" (y=${ty}).`,
          });
          break;
        }
      }
    }

    // 3. Check container rect horizontal overflow (find tightest enclosing rect around (tx, ty))
    const enclosing = rects
      .filter((r) => tx >= r.x && tx <= r.x + r.w && ty >= r.y && ty <= r.y + r.h + 6)
      .sort((a, b) => a.w * a.h - b.w * b.h)[0];
    if (enclosing) {
      const boxRight = enclosing.x + enclosing.w;
      const boxLeft = enclosing.x;
      if (xEnd > boxRight + 10 || xStart < boxLeft - 10) {
        issues.push({
          code: 'box-overflow',
          message: `Teks "${rawInner.slice(0, 30)}" keluar dari batas kotak lebar ${enclosing.w}px.`,
        });
      }
    }
  }

  // Deduplicate warnings cleanly
  const uniqueWarnings = Array.from(new Set(issues.map((i) => i.message)));
  return {
    ok: uniqueWarnings.length === 0,
    warnings: uniqueWarnings,
    issues,
  };
}

export function buildBloggerSvgSnippet(params: {
  svg: string;
  title: string;
  caption?: string;
  placement: 'hero' | 'inline';
}): string {
  const { svg } = sanitizeTheorySvg(params.svg);
  const safeAria = escapeHtmlAttr(params.title || 'Ilustrasi Materi Teori');
  const safeCaption = escapeHtmlText(params.caption || '');

  if (params.placement === 'hero') {
    return (
      `<div class="sm-ai-diagram sm-ai-hero" data-sm-role="hero" aria-label="${safeAria}">\n` +
      `${svg}\n` +
      `</div>`
    );
  }

  return (
    `<figure class="sm-ai-diagram" data-sm-role="inline" aria-label="${safeAria}">\n` +
    `${svg}\n` +
    (safeCaption ? `  <figcaption class="sm-ai-caption">${safeCaption}</figcaption>\n` : '') +
    `</figure>`
  );
}
