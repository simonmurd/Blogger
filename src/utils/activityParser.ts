export interface ActivityLink {
  label: string;
  url: string;
  kind: 'submit' | 'module' | 'material' | 'essay';
}

export interface ActivityImage {
  thumbUrl: string;
  fullUrl: string;
  alt: string;
}

export interface ActivityItem {
  id: string;
  number: number;
  date: string;
  moduleTitle: string;
  kdText?: string;
  focusText?: string;
  outcomeText?: string;
  bullets: string[];
  notes: string[];
  images: ActivityImage[];
  links: ActivityLink[];
}

/**
 * Upgrade Blogger thumbnail path segments (/s320/, /w160-h400/, /w640-h360/) to /s1600/ for sharp lightbox viewing.
 */
export function upgradeBloggerImageUrl(url: string): string {
  if (!url) return url;
  if (url.includes('blogger.googleusercontent.com') || url.includes('lh7-us.googleusercontent.com')) {
    return url
      .replace(/\/(?:s\d+|w\d+-h\d+)(?:-c)?\//i, '/s1600/')
      .replace(/=s\d+(?:-c)?$/i, '=s1600');
  }
  return url;
}

/**
 * Classify a URL and optional preceding context label into a clean Action Button descriptor.
 */
export function classifyActivityLink(url: string, contextLabel = ''): ActivityLink {
  const lowerUrl = url.toLowerCase();
  const lowerCtx = contextLabel.toLowerCase();

  if (lowerUrl.includes('forms.gle') || lowerUrl.includes('docs.google.com/forms') || lowerCtx.includes('kumpul')) {
    return {
      label: 'Kumpulkan Tugas',
      url,
      kind: 'submit',
    };
  }

  if (lowerCtx.includes('essay') || lowerUrl.includes('essay')) {
    return {
      label: 'Kerjakan Essay',
      url,
      kind: 'essay',
    };
  }

  if (lowerCtx.includes('cbt') || lowerUrl.includes('cbt') || lowerCtx.includes('ujian') || lowerUrl.includes('ujian')) {
    return {
      label: 'Kerjakan CBT',
      url,
      kind: 'essay',
    };
  }

  const modulMatch = url.match(/modul[_-]?(\d+)/i);
  if (modulMatch) {
    return {
      label: `Buka Modul ${modulMatch[1]}`,
      url,
      kind: 'module',
    };
  }

  const lkpdMatch = url.match(/lkpd[_a-z-]*?(\d+)/i);
  if (lkpdMatch) {
    return {
      label: `Buka LKPD ${lkpdMatch[1]}`,
      url,
      kind: 'module',
    };
  }

  if (lowerUrl.includes('github.io')) {
    return {
      label: 'Buka Modul Praktik',
      url,
      kind: 'module',
    };
  }

  if (lowerCtx.includes('materi') || lowerUrl.includes('simonmurd.com')) {
    return {
      label: 'Materi Dasar',
      url,
      kind: 'material',
    };
  }

  return {
    label: 'Buka Tautan',
    url,
    kind: 'material',
  };
}

/**
 * Clean messy WYSIWYG bullet/line text:
 * - removes zero-width spaces (\u200B)
 * - strips leading bullet markers
 * - strips dangling trailing colons left from Blogger edits (e.g. "formulir.:")
 */
export function cleanActivityLine(raw: string): string {
  return raw
    .replace(/\u200B/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[•●▪◦\-*]\s*/, '')
    .replace(/^(\d+)\.\s+\1\.\s+/, '$1. ')
    .replace(/\.:\s*$/, '.')
    .replace(/:\s*$/, '')
    .trim();
}

/**
 * Parse a Kegiatan heading string such as "Kegiatan 9 - 7 September 2026"
 * or split Blogger spans like "Kegiatan  11 -  14 September 2026".
 */
export function parseKegiatanHeading(text: string): { number: number; date: string } | null {
  const normalized = text.replace(/\u200B/g, '').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
  const match = normalized.match(/^Kegiatan\s+(\d+)\s*[-–—]\s*(.+)$/i);
  if (!match) return null;
  const number = parseInt(match[1], 10);
  const date = match[2].trim();
  if (!Number.isFinite(number) || !date || date.length > 45) return null;
  return { number, date };
}

/**
 * Wrap known programming/HTML tokens in inline backtick/code markers so React or DOM renderer
 * can highlight them as <code> tags cleanly.
 */
export function splitInlineCodeTokens(text: string): Array<{ text: string; isCode: boolean }> {
  const tokenRegex = /(<\/?[a-zA-Z!][a-zA-Z0-9-]*(?:\s+[^>]*)?>|\b[a-zA-Z_][a-zA-Z0-9_.]*\([^)]*\)|\b(?:getElementById|querySelectorAll|querySelector|innerText|innerHTML|classList|createElement|appendChild|addEventListener|lineWidth|background-color|flex-direction|justify-content|align-items|var|let|const|if\/else|forEach|Boolean|String|Number|Array|Object)\b)/g;
  const parts: Array<{ text: string; isCode: boolean }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), isCode: false });
    }
    parts.push({ text: match[0], isCode: true });
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), isCode: false });
  }

  return parts.length > 0 ? parts : [{ text, isCode: false }];
}

/**
 * Extract structured lines, links, and images from a single raw Kegiatan HTML chunk.
 * Useful for both testing real Blogger HTML snippets and normalizing feeds.
 */
export function parseRawKegiatanHtml(headingText: string, rawHtmlChunk: string): ActivityItem | null {
  const header = parseKegiatanHeading(headingText);
  if (!header) return null;

  // Strip AdSense / Google Ad-Intent chips & script blocks completely
  const sanitized = rawHtmlChunk
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<ins[\s\S]*?<\/ins>/gi, '')
    .replace(/<div[^>]*class=["'][^"']*(?:google-auto-placed|google-anno-skip|google-anno-sc)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/\u200B/g, '');

  // Extract images
  const images: ActivityImage[] = [];
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgRegex.exec(sanitized)) !== null) {
    const thumbUrl = imgMatch[1];
    images.push({
      thumbUrl,
      fullUrl: upgradeBloggerImageUrl(thumbUrl),
      alt: `Contoh Kode Kegiatan ${header.number}`,
    });
  }

  // Convert breaks & block tags to newlines, preserving real links as [LINK|url] tokens
  const withMarkers = sanitized
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_all, href: string, inner: string) => {
      if (!href || href === '#') {
        return inner.replace(/<[^>]+>/g, '');
      }
      if (/googleusercontent\.com/i.test(href) && /<img/i.test(inner)) {
        return '';
      }
      return ` [[LINK|${href}]] `;
    })
    .replace(/<(?:br\s*\/?|div\b[^>]*|p\b[^>]*|h[1-6]\b[^>]*|li\b[^>]*|\/div|\/p|\/h[1-6]|\/li)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#8226;/g, '•');

  const preLines = withMarkers
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  // Merge orphan "Bagian" + "1: ..." and split glued "1. Pertanyaan:" from headings
  const rawLines: string[] = [];
  for (let pi = 0; pi < preLines.length; pi++) {
    let cur = preLines[pi];
    if (/^Bagian$/i.test(cur) && pi + 1 < preLines.length && /^\d+\s*:/.test(preLines[pi + 1])) {
      cur = `${cur} ${preLines[pi + 1]}`;
      pi++;
    }
    const gluedHeadingMatch = cur.match(/^((?:Bagian\s+\d+\s*:|[A-Z]\.\s+)[^\n]+?)(1\.\s+(?:Pertanyaan\s*:|[A-Z])[^\n]*)$/i);
    if (gluedHeadingMatch) {
      rawLines.push(gluedHeadingMatch[1].trim());
      rawLines.push(gluedHeadingMatch[2].trim());
    } else {
      rawLines.push(cur);
    }
  }

  let moduleTitle = '';
  let kdText = '';
  let focusText = '';
  let outcomeText = '';
  const bullets: string[] = [];
  const notes: string[] = [];
  const links: ActivityLink[] = [];
  const seenUrls = new Set<string>();

  for (const line of rawLines) {
    // Check if line contains link tokens
    const linkMatches = [...line.matchAll(/\[\[LINK\|([^\]]+)\]\]/g)];
    const lineWithoutLinks = line.replace(/\[\[LINK\|[^\]]+\]\]/g, '').trim();

    for (const lm of linkMatches) {
      const url = lm[1].trim();
      if (!seenUrls.has(url)) {
        seenUrls.add(url);
        links.push(classifyActivityLink(url, lineWithoutLinks));
      }
    }

    const cleanedText = cleanActivityLine(lineWithoutLinks);
    if (!cleanedText) continue;
    if (
      /^(?:Materi|Materi Pembahasan|Link(?:\s+(?:kumpulkan|pengumpulan|LKPD|Tugas|Essay|CBT))?|Kerjakan Essay|Kerjakan CBT|Hasil Praktik)$/i.test(
        cleanedText
      ) ||
      /^👉\s*Buka\s+CBT\b/i.test(cleanedText) ||
      /^Kirim hasil screenshot ke link Google Form(?: yang disediakan)?\.?$/i.test(cleanedText)
    ) {
      continue;
    }

    if (!moduleTitle && /^(?:MODUL|Modul|Bab|Bagian)\s*\d+/i.test(cleanedText)) {
      moduleTitle = cleanedText;
      continue;
    }
    if (/^KD\s*:/i.test(cleanedText)) {
      kdText = cleanedText.replace(/^KD\s*:\s*/i, '').trim();
      continue;
    }
    if (/^(?:🎯\s*)?(?:Fokus Utama|Fokus)\s*:/i.test(cleanedText)) {
      focusText = cleanedText.replace(/^(?:🎯\s*)?(?:Fokus Utama|Fokus)\s*:\s*/i, '').trim();
      continue;
    }
    if (/^(?:🛠️\s*)?(?:Hasil Praktik)\s*:/i.test(cleanedText)) {
      const after = cleanedText.replace(/^(?:🛠️\s*)?(?:Hasil Praktik)\s*:\s*/i, '').trim();
      if (after) outcomeText = after;
      continue;
    }
    if (/^🛠️/.test(lineWithoutLinks)) {
      outcomeText = lineWithoutLinks.replace(/^🛠️\s*/, '').trim();
      continue;
    }
    if (/^(?:[•●]|\d+\.\s+)/.test(lineWithoutLinks)) {
      bullets.push(cleanedText);
      continue;
    }
    if (!moduleTitle && cleanedText.length <= 90) {
      moduleTitle = cleanedText;
    } else {
      notes.push(cleanedText);
    }
  }

  return {
    id: `kegiatan-${header.number}`,
    number: header.number,
    date: header.date,
    moduleTitle: moduleTitle || `Pertemuan ${header.number}`,
    kdText: kdText || undefined,
    focusText: focusText || undefined,
    outcomeText: outcomeText || undefined,
    bullets,
    notes,
    images,
    links,
  };
}
