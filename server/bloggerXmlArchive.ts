import type {
  BloggerArchiveFeedSummary,
  ProBloggerAuditReport,
  ScannedBloggerPostItem,
} from '../src/types/erlanggaCms.ts';
import { auditRawBloggerPostHtml } from '../src/utils/cmsQaAudit.ts';

export interface BloggerFeedJsonEntry {
  id?: { $t?: string };
  title?: { $t?: string };
  published?: { $t?: string };
  updated?: { $t?: string };
  content?: { $t?: string };
  summary?: { $t?: string };
  category?: Array<{ term?: string }>;
  link?: Array<{ rel?: string; href?: string }>;
}

export interface BloggerFeedJsonPayload {
  feed?: {
    title?: { $t?: string };
    openSearch$totalResults?: { $t?: string };
    link?: Array<{ rel?: string; href?: string }>;
    entry?: BloggerFeedJsonEntry[];
  };
}

export function extractPublishedYear(isoStr: string): string {
  const m = String(isoStr || '').match(/\b((?:19|20)\d{2})\b/);
  return m ? m[1] : 'Lainnya';
}

export function isPreAiLegacyPost(params: {
  report: ProBloggerAuditReport;
  contentHtml: string;
  published: string;
}): boolean {
  const { report, contentHtml } = params;
  const hasErlanggaModernSignature =
    /erlangga-card|erlangga-chapter|simonmurd-chapter|uji-kompetensi-hots/i.test(contentHtml) &&
    /<svg\b[^>]*viewBox=/i.test(contentHtml);
  if (hasErlanggaModernSignature && report.publicationScore >= 95) {
    return false;
  }
  return report.publicationScore < 100 || !hasErlanggaModernSignature;
}

export function summarizeBloggerArchive(
  blogTitle: string,
  totalResults: number,
  items: ScannedBloggerPostItem[],
  pagesFetched: number
): BloggerArchiveFeedSummary {
  const yearMap = new Map<string, number>();
  let legacyBelow100Count = 0;
  let preAiCount = 0;

  for (const item of items) {
    const yr = item.publishedYear || extractPublishedYear(item.published);
    yearMap.set(yr, (yearMap.get(yr) || 0) + 1);
    if ((item.report?.publicationScore ?? 0) < 100) {
      legacyBelow100Count += 1;
    }
    if (item.isPreAiLegacy) {
      preAiCount += 1;
    }
  }

  const yearBreakdown = Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => {
      if (a.year === 'Lainnya') return 1;
      if (b.year === 'Lainnya') return -1;
      return b.year.localeCompare(a.year);
    });

  return {
    blogTitle,
    totalResults: Math.max(totalResults, items.length),
    fetchedCount: items.length,
    legacyBelow100Count,
    preAiCount,
    pagesFetched,
    yearBreakdown,
  };
}

export function resolveSafeNextFeedUrl(params: {
  feedLinks?: Array<{ rel?: string; href?: string }>;
  expectedOrigin: string;
  currentStartIndex: number;
  pageSize: number;
  receivedCount: number;
  totalResults: number;
}): string | null {
  const { feedLinks, expectedOrigin, currentStartIndex, pageSize, receivedCount, totalResults } = params;
  if (receivedCount <= 0) return null;

  const nextStartIndex = currentStartIndex + receivedCount;
  if (totalResults > 0 && nextStartIndex > totalResults) {
    return null;
  }

  // Prefer Blogger's rel="next" link when it strictly matches the validated origin and feed path
  const nextLink = Array.isArray(feedLinks)
    ? feedLinks.find((l) => l.rel === 'next' && typeof l.href === 'string')?.href
    : undefined;

  if (nextLink) {
    try {
      const parsed = new URL(nextLink);
      if (
        parsed.protocol === 'https:' &&
        parsed.origin === expectedOrigin &&
        parsed.pathname.startsWith('/feeds/posts/')
      ) {
        parsed.searchParams.set('alt', 'json');
        parsed.searchParams.set('max-results', String(pageSize));
        return parsed.toString();
      }
    } catch {
      // Fall back to safe computed URL on validated origin
    }
  }

  if (totalResults > 0 && nextStartIndex <= totalResults) {
    return `${expectedOrigin}/feeds/posts/default?alt=json&start-index=${nextStartIndex}&max-results=${pageSize}`;
  }

  return null;
}

export async function fetchAllBloggerXmlFeedPages(params: {
  validatedOrigin: string;
  hostname: string;
  startIndex?: number;
  maxResults?: number;
  fetchAll?: boolean;
  maxPages?: number;
  maxTotalItems?: number;
  fetchFn?: typeof fetch;
}): Promise<{
  summary: BloggerArchiveFeedSummary;
  startIndex: number;
  items: ScannedBloggerPostItem[];
}> {
  const {
    validatedOrigin,
    hostname,
    startIndex = 1,
    maxResults = 500,
    fetchAll = true,
    maxPages = 8,
    maxTotalItems = 2500,
    fetchFn = fetch,
  } = params;

  const safeStart = Math.max(1, Math.min(5000, Math.trunc(startIndex)));
  const pageSize = Math.max(1, Math.min(500, Math.trunc(maxResults)));
  const allowedPages = fetchAll ? Math.max(1, Math.min(10, maxPages)) : 1;

  let nextUrl: string | null = `${validatedOrigin}/feeds/posts/default?alt=json&start-index=${safeStart}&max-results=${pageSize}`;
  let currentStart = safeStart;
  let blogTitle = hostname;
  let totalResults = 0;
  let pagesFetched = 0;

  const seenIds = new Set<string>();
  const collected: ScannedBloggerPostItem[] = [];

  while (nextUrl && pagesFetched < allowedPages && collected.length < maxTotalItems) {
    const upstream = await fetchFn(nextUrl, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
      headers: {
        'User-Agent': 'Simonmurd-Blogger-Studio/4.5 (+https://www.simonmurd.com)',
        Accept: 'application/json, application/atom+xml, text/xml;q=0.9',
      },
    });

    if (!upstream.ok) {
      if (pagesFetched === 0) {
        throw new Error(
          `Gagal menarik XML/Atom feed dari ${hostname} (HTTP ${upstream.status}). Pastikan feed publik Blogger diaktifkan.`
        );
      }
      break;
    }

    const data = (await upstream.json().catch(() => null)) as BloggerFeedJsonPayload | null;
    if (!data?.feed) {
      if (pagesFetched === 0) {
        throw new Error('Respons feed Blogger tidak valid atau kosong.');
      }
      break;
    }

    pagesFetched += 1;
    if (data.feed.title?.$t) {
      blogTitle = String(data.feed.title.$t);
    }
    const parsedTotal = Number(data.feed.openSearch$totalResults?.$t || 0);
    if (parsedTotal > totalResults) {
      totalResults = parsedTotal;
    }

    const entries = Array.isArray(data.feed.entry) ? data.feed.entry : [];
    if (entries.length === 0) {
      break;
    }

    for (let idx = 0; idx < entries.length && collected.length < maxTotalItems; idx++) {
      const entry = entries[idx];
      const rawIdStr = String(entry.id?.$t || '');
      const postIdMatch = rawIdStr.match(/post-(\d+)/i);
      const bloggerPostId = postIdMatch ? postIdMatch[1] : `xml-${currentStart + idx}`;
      if (seenIds.has(bloggerPostId)) continue;
      seenIds.add(bloggerPostId);

      const title = String(entry.title?.$t || 'Postingan Tanpa Judul').trim();
      const alternateLink = (entry.link || []).find((l) => l.rel === 'alternate')?.href || '';
      const labels = Array.isArray(entry.category)
        ? entry.category.map((c) => String(c.term || '').trim()).filter(Boolean)
        : [];
      const contentHtml = String(entry.content?.$t || entry.summary?.$t || '').trim();
      const published = String(entry.published?.$t || '');
      const updated = String(entry.updated?.$t || '');
      const report = auditRawBloggerPostHtml({
        id: bloggerPostId,
        title,
        url: alternateLink,
        labels,
        contentHtml,
      });

      const publishedYear = extractPublishedYear(published);
      const preAi = isPreAiLegacyPost({ report, contentHtml, published });

      collected.push({
        bloggerPostId,
        title,
        url: alternateLink,
        published,
        updated,
        labels,
        contentHtml,
        sourceKind: 'xml_feed',
        report,
        aiAudited: false,
        publishedYear,
        isPreAiLegacy: preAi,
      });
    }

    if (!fetchAll || collected.length >= maxTotalItems) {
      break;
    }

    const computedNext = resolveSafeNextFeedUrl({
      feedLinks: data.feed.link,
      expectedOrigin: validatedOrigin,
      currentStartIndex: currentStart,
      pageSize,
      receivedCount: entries.length,
      totalResults,
    });
    currentStart += entries.length;
    nextUrl = computedNext;
  }

  const summary = summarizeBloggerArchive(
    blogTitle,
    totalResults || collected.length,
    collected,
    pagesFetched
  );
  const computedNextStart = safeStart + collected.length;
  const hasMorePages = Boolean(nextUrl) || (totalResults > 0 && computedNextStart <= totalResults);
  summary.hasMorePages = hasMorePages;
  summary.nextStartIndex = hasMorePages ? computedNextStart : undefined;

  return {
    summary,
    startIndex: safeStart,
    items: collected,
  };
}
