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

  const repairedInner = repairBloggerMangledSvgMarkup(innerSvg);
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
