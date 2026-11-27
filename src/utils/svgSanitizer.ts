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

  // Strip dangerous tag blocks & self-closing equivalents
  for (const tag of DISALLOWED_TAG_BLOCKS) {
    const blockRe = new RegExp(`<${tag}\\b[\\s\\S]*?<\\/${tag}>`, 'gi');
    const selfRe = new RegExp(`<${tag}\\b[^>]*\\/?>`, 'gi');
    cleaned = cleaned.replace(blockRe, '').replace(selfRe, '');
  }

  // Strip external <use> or <image> that load remote URLs
  cleaned = cleaned.replace(/<(use|image)\b[^>]*(?:href|xlink:href)\s*=\s*["']\s*(?:https?:|\/\/|javascript:)[^"']*["'][^>]*\/?>/gi, '');

  // Strip inline event handlers (onclick=, onload=, etc.)
  cleaned = cleaned.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip javascript: / vbscript: / data:text/html URIs anywhere in attributes
  cleaned = cleaned.replace(/(?:href|xlink:href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\1/gi, 'href="#"');

  // Parse and normalize root <svg ...> tag
  const openTagMatch = cleaned.match(/^<svg\b([^>]*)>/i);
  if (!openTagMatch) {
    throw new Error('Tag pembuka <svg> tidak valid.');
  }

  let attrs = openTagMatch[1] || '';
  const vbMatch = attrs.match(/\bviewBox\s*=\s*(["'])\s*([^"']+)\s*\1/i);
  let viewBox = '0 0 800 340';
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

  const normalizedOpenTag =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" role="img" style="width:100%;height:auto;display:block;"` +
    (attrs ? ` ${attrs}` : '') +
    '>';

  const normalizedSvg = normalizedOpenTag + cleaned.slice(openTagMatch[0].length);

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
