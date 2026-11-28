import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { validateBloggerPostUrl } from './bloggerUrlExtractor.ts';

export type AutoSvgScope = 'replace-consolidated' | 'replace-one-to-one' | 'recommended';

export interface AutoSvgReplacementItem {
  id: string;
  placement: 'hero' | 'inline';
  sectionHeading: string;
  diagramTitle: string;
  diagramStyle: string;
  caption: string;
  replaceImageIndices: number[];
  insertAfterHint: string;
  svg: string;
}

export interface AutoSvgCachedEntry {
  cacheKey: string;
  postUrl: string;
  title: string;
  scope: AutoSvgScope;
  removeHeroImage: boolean;
  detectedImageCount: number;
  replacements: AutoSvgReplacementItem[];
  updatedAt: string;
  modelUsed?: string;
}

const ALLOWED_CORS_ORIGIN_RE =
  /^https?:\/\/(?:(?:[a-z0-9-]+\.)*simonmurd\.com|[a-z0-9-]+\.blogspot\.(?:com|co\.id)|localhost(?::\d+)?|127\.0\.0\.1(?::\d+)?|(?:[a-z0-9-]+\.)+run\.app)$/i;

export function isAllowedBloggerCorsOrigin(
  origin: string | undefined,
  requestHost?: string
): boolean {
  if (!origin) return false;
  const trimmed = origin.trim();
  if (ALLOWED_CORS_ORIGIN_RE.test(trimmed)) {
    return true;
  }
  if (requestHost) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.host.toLowerCase() === requestHost.trim().toLowerCase()) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

export function normalizeAutoSvgScope(raw: unknown): AutoSvgScope {
  if (raw === 'replace-one-to-one') return 'replace-one-to-one';
  if (raw === 'recommended') return 'recommended';
  return 'replace-consolidated';
}

export function canonicalizeBloggerUrl(rawUrl: string): string {
  const parsed = validateBloggerPostUrl(rawUrl);
  parsed.hash = '';
  const trackingParams = ['m', 'fbclid', 'gclid', 'utm_source', 'utm_medium', 'utm_campaign'];
  for (const key of trackingParams) {
    parsed.searchParams.delete(key);
  }
  return parsed.toString();
}

export function computeAutoSvgCacheKey(
  canonicalUrl: string,
  scope: AutoSvgScope,
  imageSources: string[]
): string {
  return createHash('sha256')
    .update(`${canonicalUrl}|${scope}|${imageSources.join('|')}`)
    .digest('hex');
}

const MAX_DISK_CACHE_ENTRIES = 200;

export async function loadAutoSvgCacheFromDisk(
  filePath: string
): Promise<Map<string, AutoSvgCachedEntry>> {
  const map = new Map<string, AutoSvgCachedEntry>();
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (
          item &&
          typeof item === 'object' &&
          typeof (item as AutoSvgCachedEntry).cacheKey === 'string' &&
          Array.isArray((item as AutoSvgCachedEntry).replacements)
        ) {
          map.set((item as AutoSvgCachedEntry).cacheKey, item as AutoSvgCachedEntry);
        }
      }
    }
  } catch {
    // Cache file may not exist on first boot; start clean
  }
  return map;
}

export async function saveAutoSvgCacheToDisk(
  filePath: string,
  cacheMap: Map<string, AutoSvgCachedEntry>
): Promise<void> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  while (cacheMap.size > MAX_DISK_CACHE_ENTRIES) {
    const oldestKey = cacheMap.keys().next().value;
    if (!oldestKey) break;
    cacheMap.delete(oldestKey);
  }

  const entries = Array.from(cacheMap.values());
  const tmpPath = `${filePath}.tmp-${process.pid}`;
  await fs.writeFile(tmpPath, JSON.stringify(entries, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}
