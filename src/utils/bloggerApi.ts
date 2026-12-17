import type { ErlanggaCmsPost } from '../types/erlanggaCms';
import { authorizedFetch } from '../firebase/firebaseClient';
import { renderToBloggerHTML } from './erlanggaHtmlRenderer';

export const BLOGGER_OAUTH_SCOPE = 'https://www.googleapis.com/auth/blogger';

interface GoogleTokenResponse {
  access_token?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
}

interface GoogleGisNamespace {
  accounts?: {
    oauth2?: {
      initTokenClient: (config: {
        client_id: string;
        scope: string;
        callback: (resp: GoogleTokenResponse) => void;
        error_callback?: (err: { type?: string; message?: string }) => void;
      }) => {
        requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
      };
      revoke?: (token: string, done?: () => void) => void;
    };
  };
}

let gisScriptPromise: Promise<void> | null = null;

export function loadGoogleIdentityScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Google Identity Services hanya tersedia di browser.'));
  }
  const win = window as unknown as { google?: GoogleGisNamespace };
  if (win.google?.accounts?.oauth2) {
    return Promise.resolve();
  }
  if (gisScriptPromise) return gisScriptPromise;

  gisScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () =>
        reject(new Error('Gagal memuat skrip Google Identity Services.'))
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gisScriptPromise = null;
      reject(new Error('Gagal memuat Google Identity Services (periksa koneksi atau pemblokir iklan).'));
    };
    document.head.appendChild(script);
  });

  return gisScriptPromise;
}

export async function requestBloggerOAuthToken(
  clientId: string
): Promise<{ accessToken: string; expiresIn: number }> {
  const cleanClientId = String(clientId || '').trim();
  if (!cleanClientId) {
    throw new Error('OAuth Client ID belum diisi pada tab Bank Soal & Pengaturan Koneksi.');
  }

  await loadGoogleIdentityScript();
  const win = window as unknown as { google?: GoogleGisNamespace };
  const oauth2 = win.google?.accounts?.oauth2;
  if (!oauth2) {
    throw new Error('Google Identity Services OAuth2 belum siap.');
  }

  return new Promise((resolve, reject) => {
    const tokenClient = oauth2.initTokenClient({
      client_id: cleanClientId,
      scope: BLOGGER_OAUTH_SCOPE,
      callback: (resp) => {
        if (resp.error || !resp.access_token) {
          reject(
            new Error(resp.error_description || resp.error || 'Otorisasi Google Blogger dibatalkan.')
          );
          return;
        }
        resolve({
          accessToken: resp.access_token,
          expiresIn: Number(resp.expires_in || 3600),
        });
      },
      error_callback: (err) => {
        reject(new Error(err?.message || err?.type || 'Popup OAuth Google gagal dibuka.'));
      },
    });
    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
}

export function revokeBloggerOAuthToken(accessToken: string): void {
  if (typeof window === 'undefined' || !accessToken) return;
  const win = window as unknown as { google?: GoogleGisNamespace };
  try {
    win.google?.accounts?.oauth2?.revoke?.(accessToken);
  } catch {
    // Ignore revoke error cleanly
  }
}

export interface BloggerSelfBlogSummary {
  id: string;
  name: string;
  url: string;
}

export async function fetchUserBloggerBlogs(
  accessToken: string
): Promise<BloggerSelfBlogSummary[]> {
  const res = await fetch('https://www.googleapis.com/blogger/v3/users/self/blogs', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const payload = (await res.json().catch(() => ({}))) as {
    items?: Array<{ id?: string; name?: string; url?: string }>;
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new Error(payload.error?.message || `Gagal membaca daftar blog Blogger (HTTP ${res.status}).`);
  }
  return Array.isArray(payload.items)
    ? payload.items.map((b) => ({
        id: String(b.id || ''),
        name: String(b.name || 'Blog Tanpa Nama'),
        url: String(b.url || ''),
      }))
    : [];
}

export async function publishOrUpdateBloggerPost(params: {
  blogId: string;
  accessToken: string;
  postData: ErlanggaCmsPost;
  preserveLegacyMetadata?: boolean;
}): Promise<{ id: string; url: string; updated: string; mode: 'created' | 'updated' }> {
  const cleanBlogId = String(params.blogId || '').trim();
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(cleanBlogId)) {
    throw new Error('Blogger Blog ID tidak valid. Isi ID numerik blog pada Pengaturan Koneksi.');
  }
  if (!params.accessToken) {
    throw new Error('Anda belum masuk dengan akun Google Blogger (token OAuth belum aktif).');
  }

  const renderedHtml = renderToBloggerHTML(params.postData);
  const isNewFromLegacy =
    params.postData.meta.edition_mode === 'new_from_legacy' ||
    params.postData.meta.nomor_bab === 'Edisi Baru';
  const fullTitle =
    params.preserveLegacyMetadata ||
    params.postData.meta.nomor_bab === 'Artikel Pro' ||
    isNewFromLegacy
      ? String(params.postData.meta.judul_bab || '').trim()
      : `${params.postData.meta.nomor_bab ? `${params.postData.meta.nomor_bab} — ` : ''}${params.postData.meta.judul_bab}`.trim();
  const existingPostId = String(params.postData.blogger_post_id || '').trim();
  const isUpdate = Boolean(existingPostId);

  const endpoint = isUpdate
    ? `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cleanBlogId)}/posts/${encodeURIComponent(existingPostId)}`
    : `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cleanBlogId)}/posts/`;

  const mergedLabels = Array.from(
    new Set([
      ...(params.postData.last_audit_report?.legacySnapshot?.originalLabels || []),
      ...(params.postData.meta.labels || []),
    ])
  ).filter(Boolean);

  const legacyPublished =
    params.postData.meta.legacy_published_at ||
    params.postData.last_audit_report?.legacySnapshot?.originalPublished;

  const bodyPayload: Record<string, unknown> = {
    kind: 'blogger#post',
    blog: { id: cleanBlogId },
    title: fullTitle,
    content: renderedHtml,
    labels: mergedLabels,
  };
  if (isUpdate && legacyPublished) {
    bodyPayload.published = legacyPublished;
  }

  // PATCH preserves original Blogger permalink/URL, publish date, and unedited metadata
  const response = await fetch(endpoint, {
    method: isUpdate ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(bodyPayload),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    id?: string;
    url?: string;
    updated?: string;
    error?: { message?: string };
  };

  if (!response.ok || !payload.id) {
    throw new Error(
      payload.error?.message ||
        `Gagal ${isUpdate ? 'memperbarui' : 'memublikasikan'} postingan ke Blogger (HTTP ${response.status}).`
    );
  }

  return {
    id: String(payload.id),
    url: String(payload.url || params.postData.blogger_url || ''),
    updated: String(payload.updated || new Date().toISOString()),
    mode: isUpdate ? 'updated' : 'created',
  };
}

export interface BloggerRemotePostSummary {
  id: string;
  title: string;
  url: string;
  published: string;
  updated: string;
  labels: string[];
  content: string;
}

/**
 * Strictly READ-ONLY paginated GET call to Blogger API v3 so batch audits
 * process small pages safely without modifying live posts.
 */
export async function fetchBloggerPostsBatch(params: {
  blogId: string;
  accessToken: string;
  pageToken?: string;
  maxResults?: number;
}): Promise<{ items: BloggerRemotePostSummary[]; nextPageToken?: string }> {
  const cleanBlogId = String(params.blogId || '').trim();
  if (!/^[a-zA-Z0-9_-]{3,40}$/.test(cleanBlogId)) {
    throw new Error('Blogger Blog ID tidak valid. Periksa Pengaturan Koneksi.');
  }
  if (!params.accessToken) {
    throw new Error('Silakan login Google Blogger terlebih dahulu pada tab Bank Soal & Pengaturan Koneksi.');
  }

  const limit = Math.max(1, Math.min(10, Number(params.maxResults || 5)));
  const qs = new URLSearchParams({
    fetchBodies: 'true',
    fetchImages: 'true',
    maxResults: String(limit),
    status: 'live',
  });
  if (params.pageToken) {
    qs.set('pageToken', params.pageToken);
  }

  const res = await fetch(
    `https://www.googleapis.com/blogger/v3/blogs/${encodeURIComponent(cleanBlogId)}/posts?${qs.toString()}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
      },
    }
  );

  const payload = (await res.json().catch(() => ({}))) as {
    items?: Array<{
      id?: string;
      title?: string;
      url?: string;
      published?: string;
      updated?: string;
      labels?: string[];
      content?: string;
    }>;
    nextPageToken?: string;
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(
      payload.error?.message || `Gagal membaca batch postingan Blogger (HTTP ${res.status}).`
    );
  }

  const items: BloggerRemotePostSummary[] = Array.isArray(payload.items)
    ? payload.items.map((item) => ({
        id: String(item.id || ''),
        title: String(item.title || 'Postingan Tanpa Judul'),
        url: String(item.url || ''),
        published: String(item.published || ''),
        updated: String(item.updated || ''),
        labels: Array.isArray(item.labels) ? item.labels.map(String).filter(Boolean) : [],
        content: String(item.content || ''),
      }))
    : [];

  return {
    items,
    nextPageToken: payload.nextPageToken ? String(payload.nextPageToken) : undefined,
  };
}

export async function fetchBloggerXmlFeed(params: {
  blogUrl?: string;
  startIndex?: number;
  maxResults?: number;
  fetchAll?: boolean;
}) {
  const resp = await authorizedFetch('/api/blogger/fetch-xml-feed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      blogUrl: params.blogUrl || 'https://www.simonmurd.com',
      startIndex: params.startIndex || 1,
      maxResults: params.maxResults || 500,
      fetchAll: params.fetchAll !== false,
    }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    blogTitle?: string;
    totalResults?: number;
    fetchedCount?: number;
    legacyBelow100Count?: number;
    preAiCount?: number;
    pagesFetched?: number;
    yearBreakdown?: Array<{ year: string; count: number }>;
    startIndex?: number;
    items?: Array<{
      bloggerPostId: string;
      title: string;
      url: string;
      published: string;
      updated: string;
      labels: string[];
      contentHtml: string;
      sourceKind: 'xml_feed';
      report: import('../types/erlanggaCms').ProBloggerAuditReport;
      aiAudited: boolean;
      publishedYear?: string;
      isPreAiLegacy?: boolean;
    }>;
    error?: string;
  };
  if (!resp.ok || !Array.isArray(data.items)) {
    throw new Error(data.error || `Gagal menarik XML feed Blogger (HTTP ${resp.status}).`);
  }
  const summary: import('../types/erlanggaCms').BloggerArchiveFeedSummary = {
    blogTitle: data.blogTitle || 'simonmurd.com',
    totalResults: Number(data.totalResults || data.items.length),
    fetchedCount: Number(data.fetchedCount || data.items.length),
    legacyBelow100Count: Number(
      data.legacyBelow100Count ??
        data.items.filter((it) => (it.report?.publicationScore ?? 0) < 100).length
    ),
    preAiCount: Number(
      data.preAiCount ?? data.items.filter((it) => it.isPreAiLegacy).length
    ),
    pagesFetched: Number(data.pagesFetched || 1),
    yearBreakdown: Array.isArray(data.yearBreakdown) ? data.yearBreakdown : [],
  };
  return {
    blogTitle: summary.blogTitle,
    totalResults: summary.totalResults,
    startIndex: Number(data.startIndex || 1),
    summary,
    items: data.items,
  };
}

