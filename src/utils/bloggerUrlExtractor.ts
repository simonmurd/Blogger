import { stripHtmlToTheoryText, extractImageBlocksFromHtml } from './articleDiagramAssembler.ts';

export interface DetectedArticleImageSummary {
  index: number;
  src: string;
  alt: string;
  nearestHeading: string;
  contextSnippet: string;
}

export interface ExtractedBloggerPost {
  url: string;
  title: string;
  metaDescription: string;
  hasCustomSearchDescription: boolean;
  labels: string[];
  suggestedCategory: string;
  postBodyHtml: string;
  plainText: string;
  hasGoogleSheet: boolean;
  hasExistingAiDiagram: boolean;
  existingDiagramLabels: string[];
  imageCount: number;
  detectedImages: DetectedArticleImageSummary[];
}

const ALLOWED_BLOGGER_HOST_RE = /^(?:(?:[a-z0-9-]+\.)*simonmurd\.com|[a-z0-9-]+\.blogspot\.(?:com|co\.id))$/i;

export function isPrivateOrReservedIp(ip: string): boolean {
  const clean = String(ip || '').trim().toLowerCase();
  if (!clean) return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  const v4Mapped = clean.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  const ipv4Candidate = v4Mapped ? v4Mapped[1] : clean;

  const ipv4Match = ipv4Candidate.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const octets = ipv4Match.slice(1).map(Number);
    if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    const [a, b] = octets;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  // IPv6 checks
  if (clean === '::' || clean === '::1') return true;
  if (clean.startsWith('fe80:') || clean.startsWith('fc') || clean.startsWith('fd')) return true;
  return false;
}

export function validateBloggerPostUrl(rawUrl: string): URL {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    throw new Error('Link artikel Blogger wajib diisi.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Format link tidak valid. Masukkan URL lengkap dengan https://.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Link harus menggunakan protokol https:// atau http://.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Link tidak boleh mengandung kredensial.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^\d+\.\d+\.\d+\.\d+$/.test(host) ||
    host.includes(':')
  ) {
    throw new Error('Host link tidak diizinkan. Gunakan domain publik simonmurd.com atau blogspot.');
  }

  if (!ALLOWED_BLOGGER_HOST_RE.test(host)) {
    throw new Error(
      'Untuk keamanan, hanya link artikel dari simonmurd.com atau subdomain *.blogspot.com / *.blogspot.co.id yang didukung.'
    );
  }

  return parsed;
}

function decodeBasicEntities(input: string): string {
  return String(input || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const n = Number(code);
      return Number.isFinite(n) && n > 0 && n < 0x10ffff ? String.fromCodePoint(n) : '';
    });
}

function stripTagsSimple(html: string): string {
  return decodeBasicEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBalancedTagInnerHtml(html: string, openTagMatchIndex: number, openTagLength: number, tagName: string): string {
  const start = openTagMatchIndex + openTagLength;
  const tagRe = new RegExp(`<(\\/)?${tagName}\\b[^>]*>`, 'gi');
  tagRe.lastIndex = start;
  let depth = 1;
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(html)) !== null) {
    const full = match[0];
    const isClosing = Boolean(match[1]);
    const isSelfClosing = /\/>$/.test(full);
    if (isSelfClosing) continue;
    depth += isClosing ? -1 : 1;
    if (depth === 0) {
      return html.slice(start, match.index).trim();
    }
  }

  return html.slice(start).trim();
}

function cleanExtractedPostBodyHtml(rawBodyHtml: string): string {
  return rawBodyHtml
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<ins\b[^>]*class=["'][^"']*adsbygoogle[^"']*["'][^>]*>[\s\S]*?<\/ins>/gi, '')
    .replace(/<div\b[^>]*class=["'][^"']*google-auto-placed[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

export function inferTheoryCategory(title: string, labels: string[], plainText: string): string {
  const haystack = `${title} ${labels.join(' ')} ${plainText.slice(0, 600)}`.toLowerCase();
  if (/\b(kka|koding|algoritma|python|javascript|html|css|pemrograman|ai|kecerdasan artifisial|machine learning)\b/i.test(haystack)) {
    return 'XI KKA AI & Koding';
  }
  if (/\b(ddpk|kjd|komputer dan jaringan dasar|k3lh|dasar kejuruan|osi|komponen|hardware|perakitan|kabel utp|crimping)\b/i.test(haystack)) {
    return 'X DDPK TJKT';
  }
  if (/\b(cloud|docker|vps|kubernetes|linux|debian|ubuntu|nginx|apache|dns server|server|devops)\b/i.test(haystack)) {
    return 'XII TJKT Cloud & Server';
  }
  if (/\b(vlan|trunk|mikrotik|cisco|routing|ospf|bgp|subnet|vlsm|cidr|ip address|firewall|switch|router|fiber|wireless|jaringan)\b/i.test(haystack)) {
    return 'XI TJKT Jaringan';
  }
  return 'Materi Teori Umum';
}

export function extractBloggerPostFromHtml(html: string, sourceUrl: string): ExtractedBloggerPost {
  const source = String(html || '');
  if (!source.trim()) {
    throw new Error('Halaman artikel tidak mengembalikan konten HTML.');
  }

  // 1. Extract Title
  let title = '';
  const headingMatch = source.match(/<(h1|h2|h3)\b[^>]*class=["'][^"']*post-title[^"']*["'][^>]*>([\s\S]*?)<\/\1>/i);
  if (headingMatch) {
    title = stripTagsSimple(headingMatch[2]);
  }
  if (!title) {
    const ogTitleMatch =
      source.match(/<meta\b[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
      source.match(/<meta\b[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["'][^>]*>/i);
    if (ogTitleMatch) {
      title = decodeBasicEntities(ogTitleMatch[1]).trim();
    }
  }
  if (!title) {
    const titleTagMatch = source.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    if (titleTagMatch) {
      title = stripTagsSimple(titleTagMatch[1]).replace(/\s*[|\-–—]\s*simonmurd.*$/i, '').trim();
    }
  }

  // Extract Meta Description & check if it uses Blogger's generic theme fallback
  let metaDescription = '';
  const metaDescMatch =
    source.match(/<meta\b[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
    source.match(/<meta\b[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i);
  if (metaDescMatch) {
    metaDescription = decodeBasicEntities(metaDescMatch[1]).replace(/\s+/g, ' ').trim();
  }
  const hasCustomSearchDescription =
    metaDescription.length >= 40 &&
    !/Portal Edukasi Kurikulum Merdeka TJKT/i.test(metaDescription) &&
    !/Materi TJKT & Koding Kurikulum Merdeka SIMONMURD\.COM/i.test(metaDescription);

  // 2. Extract Labels / Tags
  const labels: string[] = [];
  const labelRe = /<a\b[^>]*rel=["'][^"']*\btag\b[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi;
  let labelMatch: RegExpExecArray | null;
  while ((labelMatch = labelRe.exec(source)) !== null) {
    const lbl = stripTagsSimple(labelMatch[1]);
    if (lbl && !labels.includes(lbl)) {
      labels.push(lbl);
    }
  }

  // 3. Extract .post-body container HTML
  let postBodyHtml = '';
  const postBodyOpenMatch = source.match(/<div\b[^>]*class=["'][^"']*\bpost-body\b[^"']*["'][^>]*>/i);
  if (postBodyOpenMatch && typeof postBodyOpenMatch.index === 'number') {
    postBodyHtml = extractBalancedTagInnerHtml(
      source,
      postBodyOpenMatch.index,
      postBodyOpenMatch[0].length,
      'div'
    );
  } else {
    const articleOpenMatch = source.match(/<article\b[^>]*>/i);
    if (articleOpenMatch && typeof articleOpenMatch.index === 'number') {
      postBodyHtml = extractBalancedTagInnerHtml(
        source,
        articleOpenMatch.index,
        articleOpenMatch[0].length,
        'article'
      );
    } else {
      const bodyMatch = source.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
      postBodyHtml = bodyMatch ? bodyMatch[1] : source;
    }
  }

  postBodyHtml = cleanExtractedPostBodyHtml(postBodyHtml);
  const plainText = stripHtmlToTheoryText(postBodyHtml);

  if (!plainText || plainText.length < 40) {
    throw new Error('Konten isi artikel (.post-body) tidak ditemukan atau terlalu pendek pada halaman tersebut.');
  }

  const resolvedTitle = title || 'Artikel Teori Simonmurd';
  const existingDiagramLabels: string[] = [];
  const diagRe = /<(?:div|figure)\b[^>]*class=["'][^"']*\bsm-ai-diagram\b[^"']*["'][^>]*>/gi;
  let diagMatch: RegExpExecArray | null;
  while ((diagMatch = diagRe.exec(postBodyHtml)) !== null) {
    const ariaMatch = diagMatch[0].match(/\baria-label=["']([^"']+)["']/i);
    if (ariaMatch) {
      existingDiagramLabels.push(decodeBasicEntities(ariaMatch[1]).trim());
    }
  }

  const imgBlocks = extractImageBlocksFromHtml(postBodyHtml);
  const detectedImages: DetectedArticleImageSummary[] = imgBlocks.map((img) => ({
    index: img.index,
    src: img.src,
    alt: img.alt,
    nearestHeading: img.nearestHeading,
    contextSnippet: `${img.contextBefore ? `...${img.contextBefore.slice(-70)} | ` : ''}${img.contextAfter.slice(0, 120)}`,
  }));

  return {
    url: sourceUrl,
    title: resolvedTitle,
    metaDescription,
    hasCustomSearchDescription,
    labels,
    suggestedCategory: inferTheoryCategory(resolvedTitle, labels, plainText),
    postBodyHtml,
    plainText,
    hasGoogleSheet: /docs\.google\.com\/spreadsheets/i.test(postBodyHtml),
    hasExistingAiDiagram: /\bsm-ai-diagram\b/i.test(postBodyHtml),
    existingDiagramLabels,
    imageCount: detectedImages.length,
    detectedImages,
  };
}
