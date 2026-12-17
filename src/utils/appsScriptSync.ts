import type { CmsConnectionSettings, ErlanggaCmsPost } from '../types/erlanggaCms';
import { INITIAL_ERLANGGA_POSTS } from '../data/erlanggaInitialPosts';

const SETTINGS_STORAGE_KEY = 'erlangga_cms_settings_v1';
const POSTS_STORAGE_KEY = 'erlangga_cms_posts_v1';
const SEEDED_IDS_STORAGE_KEY = 'erlangga_cms_seeded_ids_v1';

export const DEFAULT_OAUTH_CLIENT_ID =
  '778141104677-qitj9iphjblu6fcsk2siakmbm6d0co4u.apps.googleusercontent.com';

export const DEFAULT_BLOGGER_BLOG_ID = '216030142737289952';

export const DEFAULT_CONNECTION_SETTINGS: CmsConnectionSettings = {
  appsScriptUrl: '',
  oauthClientId: DEFAULT_OAUTH_CLIENT_ID,
  bloggerBlogId: DEFAULT_BLOGGER_BLOG_ID,
  activePostId: INITIAL_ERLANGGA_POSTS[0]?.id || '',
  allowCrossProviderFailover: true,
  disabledKeySlots: [],
};

export function isValidAppsScriptUrl(rawUrl: string): boolean {
  const clean = String(rawUrl || '').trim();
  if (!clean) return false;
  try {
    const parsed = new URL(clean);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'script.google.com' || parsed.hostname.endsWith('.googleusercontent.com'))
    );
  } catch {
    return false;
  }
}

export function loadCmsConnectionSettings(): CmsConnectionSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_CONNECTION_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONNECTION_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<CmsConnectionSettings>;
    return {
      appsScriptUrl: String(parsed.appsScriptUrl || '').trim(),
      oauthClientId: String(parsed.oauthClientId || '').trim() || DEFAULT_OAUTH_CLIENT_ID,
      bloggerBlogId: String(parsed.bloggerBlogId || '').trim() || DEFAULT_BLOGGER_BLOG_ID,
      activePostId: String(parsed.activePostId || INITIAL_ERLANGGA_POSTS[0]?.id || '').trim(),
      allowCrossProviderFailover: parsed.allowCrossProviderFailover !== false,
      disabledKeySlots: Array.isArray(parsed.disabledKeySlots)
        ? parsed.disabledKeySlots.map(String)
        : [],
    };
  } catch {
    return { ...DEFAULT_CONNECTION_SETTINGS };
  }
}

export function saveCmsConnectionSettings(next: CmsConnectionSettings): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const safePayload: CmsConnectionSettings = {
      appsScriptUrl: String(next.appsScriptUrl || '').trim(),
      oauthClientId: String(next.oauthClientId || '').trim(),
      bloggerBlogId: String(next.bloggerBlogId || '').trim(),
      activePostId: String(next.activePostId || '').trim(),
      allowCrossProviderFailover: next.allowCrossProviderFailover !== false,
      disabledKeySlots: Array.isArray(next.disabledKeySlots)
        ? next.disabledKeySlots.map(String)
        : [],
    };
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(safePayload));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function normalizeLoadedCmsPost(raw: unknown): ErlanggaCmsPost | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const id = String(r.id || '').trim();
  if (!id) return null;

  const metaObj = (r.meta && typeof r.meta === 'object' ? r.meta : {}) as Record<string, unknown>;
  const pendObj = (r.pendahuluan && typeof r.pendahuluan === 'object' ? r.pendahuluan : {}) as Record<string, unknown>;
  const ulObj = (r.ulangan_akhir && typeof r.ulangan_akhir === 'object' ? r.ulangan_akhir : {}) as Record<string, unknown>;

  return {
    id,
    blogger_post_id: String(r.blogger_post_id || ''),
    blogger_url: String(r.blogger_url || ''),
    status: r.status === 'published' || r.status === 'needs_sync' ? r.status : 'draft',
    updated_at: String(r.updated_at || new Date().toISOString()),
    meta: {
      nomor_bab: String(metaObj.nomor_bab || 'Bab 1'),
      judul_bab: String(metaObj.judul_bab || 'Materi Tanpa Judul'),
      mapel: String(metaObj.mapel || 'TJKT SMK'),
      kd_pengetahuan: String(metaObj.kd_pengetahuan || ''),
      kd_keterampilan: String(metaObj.kd_keterampilan || ''),
      labels: Array.isArray(metaObj.labels) ? metaObj.labels.map((l) => String(l)).filter(Boolean) : [],
      seo_description: String(metaObj.seo_description || ''),
      ...(metaObj.legacy_published_at
        ? { legacy_published_at: String(metaObj.legacy_published_at) }
        : {}),
      ...(metaObj.edition_mode === 'new_from_legacy' || metaObj.edition_mode === 'standard'
        ? { edition_mode: metaObj.edition_mode }
        : {}),
      ...(metaObj.legacy_source_title
        ? { legacy_source_title: String(metaObj.legacy_source_title) }
        : {}),
      ...(metaObj.legacy_source_url
        ? { legacy_source_url: String(metaObj.legacy_source_url) }
        : {}),
      ...(metaObj.legacy_source_published
        ? { legacy_source_published: String(metaObj.legacy_source_published) }
        : {}),
      ...(metaObj.legacy_source_blogger_id
        ? { legacy_source_blogger_id: String(metaObj.legacy_source_blogger_id) }
        : {}),
    },
    pendahuluan: {
      teks_pengantar: String(pendObj.teks_pengantar || ''),
      pertanyaan_pemantik: String(pendObj.pertanyaan_pemantik || ''),
    },
    sub_bab: Array.isArray(r.sub_bab)
      ? r.sub_bab.map((sb, idx) => {
          const s = (sb && typeof sb === 'object' ? sb : {}) as Record<string, unknown>;
          const cs = (s.contoh_soal && typeof s.contoh_soal === 'object' ? s.contoh_soal : {}) as Record<string, unknown>;
          const za = (s.zona_aktivitas && typeof s.zona_aktivitas === 'object' ? s.zona_aktivitas : {}) as Record<string, unknown>;
          return {
            kode_sub: String(s.kode_sub || String.fromCharCode(65 + idx)),
            judul_sub: String(s.judul_sub || `Sub-Bab ${idx + 1}`),
            uraian_html: String(s.uraian_html || ''),
            info_tik: String(s.info_tik || ''),
            arti_kata: Array.isArray(s.arti_kata)
              ? s.arti_kata.map((ak) => {
                  const item = (ak && typeof ak === 'object' ? ak : {}) as Record<string, unknown>;
                  return {
                    istilah: String(item.istilah || ''),
                    definisi: String(item.definisi || ''),
                  };
                })
              : [],
            contoh_soal: {
              soal: String(cs.soal || ''),
              penyelesaian: String(cs.penyelesaian || ''),
            },
            zona_aktivitas: {
              uji_pengetahuan: Array.isArray(za.uji_pengetahuan) ? za.uji_pengetahuan.map(String) : [],
              praktikum: Array.isArray(za.praktikum) ? za.praktikum.map(String) : [],
              eksperimen: Array.isArray(za.eksperimen) ? za.eksperimen.map(String) : [],
            },
          };
        })
      : [],
    rangkuman: Array.isArray(r.rangkuman) ? r.rangkuman.map(String) : [],
    ulangan_akhir: {
      pilihan_ganda: Array.isArray(ulObj.pilihan_ganda)
        ? ulObj.pilihan_ganda.map((q, idx) => {
            const qObj = (q && typeof q === 'object' ? q : {}) as Record<string, unknown>;
            return {
              nomor: Number(qObj.nomor) || idx + 1,
              pertanyaan: String(qObj.pertanyaan || ''),
              opsi: Array.isArray(qObj.opsi) ? qObj.opsi.map(String) : [],
              kunci: String(qObj.kunci || 'a'),
              pembahasan: String(qObj.pembahasan || ''),
            };
          })
        : [],
      esai: Array.isArray(ulObj.esai)
        ? ulObj.esai.map((e, idx) => {
            const eObj = (e && typeof e === 'object' ? e : {}) as Record<string, unknown>;
            return {
              nomor: Number(eObj.nomor) || idx + 1,
              pertanyaan: String(eObj.pertanyaan || ''),
              kunci_jawaban: String(eObj.kunci_jawaban || ''),
              ...(eObj.rubrik_penilaian ? { rubrik_penilaian: String(eObj.rubrik_penilaian) } : {}),
            };
          })
        : [],
      praktik: String(ulObj.praktik || ''),
      ...(Array.isArray(ulObj.praktik_detail) && ulObj.praktik_detail.length > 0
        ? {
            praktik_detail: ulObj.praktik_detail.map((t, idx) => {
              const tObj = (t && typeof t === 'object' ? t : {}) as Record<string, unknown>;
              return {
                nomor: Number(tObj.nomor) || idx + 1,
                judul: String(tObj.judul || `Tugas Praktik ${idx + 1}`),
                instruksi: String(tObj.instruksi || ''),
                panduan_kerja: String(tObj.panduan_kerja || ''),
                rubrik_penilaian: String(tObj.rubrik_penilaian || ''),
              };
            }),
          }
        : {}),
    },
    visual_assets: Array.isArray(r.visual_assets)
      ? r.visual_assets.map((v, idx) => {
          const vObj = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
          return {
            id: String(vObj.id || `vis-${idx + 1}`),
            placement: vObj.placement === 'hero' ? 'hero' : 'inline',
            target_sub_kode: vObj.target_sub_kode ? String(vObj.target_sub_kode) : undefined,
            type:
              vObj.type === 'MOCKUP_HTML' || vObj.type === 'RASTER_DRIVE' ? vObj.type : 'SVG',
            judul: String(vObj.judul || `Visual #${idx + 1}`),
            caption: String(vObj.caption || ''),
            svg_code: vObj.svg_code ? String(vObj.svg_code) : undefined,
            mockup_html: vObj.mockup_html ? String(vObj.mockup_html) : undefined,
            drive_url: vObj.drive_url ? String(vObj.drive_url) : undefined,
            width: typeof vObj.width === 'number' ? vObj.width : undefined,
            height: typeof vObj.height === 'number' ? vObj.height : undefined,
            token_cost: Number(vObj.token_cost || 0),
            consistency_note: vObj.consistency_note ? String(vObj.consistency_note) : undefined,
          };
        })
      : [],
    catatan_audit_ai: Array.isArray(r.catatan_audit_ai)
      ? r.catatan_audit_ai.map((a, idx) => {
          const aObj = (a && typeof a === 'object' ? a : {}) as Record<string, unknown>;
          return {
            id: String(aObj.id || `audit-${idx + 1}`),
            severity:
              aObj.severity === 'critical' || aObj.severity === 'info' ? aObj.severity : 'warning',
            section: String(aObj.section || 'Umum'),
            message: String(aObj.message || ''),
            suggested_fix: String(aObj.suggested_fix || ''),
            resolved: Boolean(aObj.resolved),
          };
        })
      : [],
    ...(typeof r.last_audit_score === 'number' && Number.isFinite(r.last_audit_score)
      ? { last_audit_score: r.last_audit_score }
      : {}),
    ...(r.last_audit_report && typeof r.last_audit_report === 'object'
      ? { last_audit_report: r.last_audit_report as ErlanggaCmsPost['last_audit_report'] }
      : {}),
  };
}

export function loadLocalCmsPosts(): ErlanggaCmsPost[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return INITIAL_ERLANGGA_POSTS;
  }
  try {
    const raw = window.localStorage.getItem(POSTS_STORAGE_KEY);
    if (!raw) return INITIAL_ERLANGGA_POSTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_ERLANGGA_POSTS;
    const clean = parsed.map(normalizeLoadedCmsPost).filter((p): p is ErlanggaCmsPost => Boolean(p));
    if (clean.length === 0) return INITIAL_ERLANGGA_POSTS;

    const initialBab1 = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-1-k3lh-x-tjkt');
    const initialBab2Vlan = INITIAL_ERLANGGA_POSTS.find((p) => p.id === 'bab-2-vlan-xi-tjkt');
    const upgraded = clean.map((post) => {
      if (
        initialBab1 &&
        post.id === 'bab-1-k3lh-x-tjkt' &&
        !post.blogger_post_id &&
        post.updated_at === '2026-12-05T02:00:00.000Z' &&
        post.ulangan_akhir.pilihan_ganda.length < initialBab1.ulangan_akhir.pilihan_ganda.length
      ) {
        return {
          ...post,
          updated_at: initialBab1.updated_at,
          ulangan_akhir: structuredClone(initialBab1.ulangan_akhir),
        };
      }
      if (
        initialBab2Vlan &&
        post.id === 'bab-2-vlan-xi-tjkt' &&
        !post.blogger_post_id &&
        post.updated_at === '2026-12-05T02:00:00.000Z' &&
        post.ulangan_akhir.pilihan_ganda.length < initialBab2Vlan.ulangan_akhir.pilihan_ganda.length
      ) {
        return {
          ...post,
          updated_at: '2026-12-12T00:00:00.000Z',
          ulangan_akhir: structuredClone(initialBab2Vlan.ulangan_akhir),
        };
      }
      return post;
    });

    // Append newly shipped curriculum chapters once for returning users without reviving user-deleted posts
    const rawSeeded = window.localStorage.getItem(SEEDED_IDS_STORAGE_KEY);
    const parsedSeeded = rawSeeded ? JSON.parse(rawSeeded) : [];
    const seenSeedIds = new Set<string>(
      Array.isArray(parsedSeeded) ? parsedSeeded.map(String) : []
    );
    const existingIds = new Set(upgraded.map((p) => p.id));
    existingIds.forEach((id) => seenSeedIds.add(id));

    const newlyAddedSeeds = INITIAL_ERLANGGA_POSTS.filter(
      (seed) => !existingIds.has(seed.id) && !seenSeedIds.has(seed.id)
    );
    const merged =
      newlyAddedSeeds.length > 0
        ? [...upgraded, ...newlyAddedSeeds.map((seed) => structuredClone(seed))]
        : upgraded;

    INITIAL_ERLANGGA_POSTS.forEach((seed) => seenSeedIds.add(seed.id));
    try {
      window.localStorage.setItem(SEEDED_IDS_STORAGE_KEY, JSON.stringify(Array.from(seenSeedIds)));
      if (newlyAddedSeeds.length > 0) {
        window.localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(merged));
      }
    } catch {
      // Ignore storage quota overflow gracefully
    }

    return merged;
  } catch {
    return INITIAL_ERLANGGA_POSTS;
  }
}

export function saveLocalCmsPosts(posts: ErlanggaCmsPost[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
  } catch {
    // Ignore storage quota overflow gracefully
  }
}

async function postToAppsScript<T>(appsScriptUrl: string, bodyPayload: Record<string, unknown>): Promise<T> {
  if (!isValidAppsScriptUrl(appsScriptUrl)) {
    throw new Error('URL Google Apps Script Web App tidak valid (harus https://script.google.com/...).');
  }

  // Use text/plain to prevent CORS preflight rejections on Google Apps Script Web Apps
  const response = await fetch(appsScriptUrl.trim(), {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(bodyPayload),
  });

  if (!response.ok) {
    throw new Error(`Apps Script merespons HTTP ${response.status}. Pastikan Web App di-deploy dengan akses Anyone.`);
  }

  const data = (await response.json().catch(() => null)) as (T & { ok?: boolean; error?: string }) | null;
  if (!data) {
    throw new Error('Respons dari Google Apps Script bukan JSON yang valid.');
  }
  if (data.error) {
    throw new Error(`Apps Script Error: ${data.error}`);
  }
  return data;
}

export async function fetchPostsFromAppsScript(appsScriptUrl: string): Promise<ErlanggaCmsPost[]> {
  const result = await postToAppsScript<{ posts?: unknown[] } | unknown[]>(appsScriptUrl, {
    action: 'list',
  });
  const listRaw = Array.isArray(result) ? result : Array.isArray(result.posts) ? result.posts : [];
  return listRaw.map(normalizeLoadedCmsPost).filter((p): p is ErlanggaCmsPost => Boolean(p));
}

export async function savePostToAppsScript(appsScriptUrl: string, postData: ErlanggaCmsPost): Promise<void> {
  await postToAppsScript(appsScriptUrl, {
    action: 'save_post',
    post: postData,
  });
}

export async function deletePostInAppsScript(appsScriptUrl: string, postId: string): Promise<void> {
  await postToAppsScript(appsScriptUrl, {
    action: 'delete_post',
    id: postId,
  });
}

export async function uploadImageToDriveViaAppsScript(
  appsScriptUrl: string,
  params: { fileName: string; mimeType: string; base64Data: string }
): Promise<{ url: string; fileId?: string }> {
  const result = await postToAppsScript<{ url?: string; fileId?: string }>(appsScriptUrl, {
    action: 'upload_image',
    fileName: params.fileName,
    mimeType: params.mimeType,
    base64: params.base64Data,
  });
  const cleanUrl = String(result.url || '').trim();
  if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
    throw new Error('Apps Script upload_image tidak mengembalikan URL Drive yang valid.');
  }
  return { url: cleanUrl, fileId: result.fileId };
}

export const GOOGLE_APPS_SCRIPT_CODE_TEMPLATE = `/**
 * Simonmurd AI CMS — Google Sheets + Google Drive Web App Backend
 * Deploy as Web App: Execute as "Me", Who has access: "Anyone"
 */
const SHEET_NAME = 'SimonmurdPosts';
const LEGACY_SHEET_NAME = 'ErlanggaPosts';
const DRIVE_FOLDER_NAME = 'Simonmurd_Assets';
const LEGACY_DRIVE_FOLDER_NAME = 'ErlanggaPress_Assets';

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME) || ss.getSheetByName(LEGACY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['id', 'blogger_post_id', 'blogger_url', 'status', 'updated_at', 'judul_bab', 'mapel', 'json_payload']);
  }
  return sheet;
}

function getOrCreateDriveFolder_() {
  const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
  if (folders.hasNext()) return folders.next();
  const legacyFolders = DriveApp.getFoldersByName(LEGACY_DRIVE_FOLDER_NAME);
  if (legacyFolders.hasNext()) return legacyFolders.next();
  return DriveApp.createFolder(DRIVE_FOLDER_NAME);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const action = payload.action || '';

    if (action === 'list') {
      const sheet = getOrCreateSheet_();
      const rows = sheet.getDataRange().getValues();
      const posts = [];
      for (let i = 1; i < rows.length; i++) {
        const rawJson = rows[i][7];
        if (rawJson) {
          try { posts.push(JSON.parse(rawJson)); } catch (err) {}
        }
      }
      return jsonOut_({ ok: true, posts: posts });
    }

    if (action === 'save_post') {
      const post = payload.post;
      if (!post || !post.id) return jsonOut_({ error: 'Post ID wajib ada.' });
      const sheet = getOrCreateSheet_();
      const rows = sheet.getDataRange().getValues();
      const rowValues = [
        post.id,
        post.blogger_post_id || '',
        post.blogger_url || '',
        post.status || 'draft',
        post.updated_at || new Date().toISOString(),
        (post.meta && post.meta.judul_bab) || '',
        (post.meta && post.meta.mapel) || '',
        JSON.stringify(post)
      ];
      let targetRow = -1;
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === String(post.id)) {
          targetRow = i + 1;
          break;
        }
      }
      if (targetRow > 0) {
        sheet.getRange(targetRow, 1, 1, rowValues.length).setValues([rowValues]);
      } else {
        sheet.appendRow(rowValues);
      }
      return jsonOut_({ ok: true, id: post.id });
    }

    if (action === 'delete_post') {
      const id = String(payload.id || '');
      const sheet = getOrCreateSheet_();
      const rows = sheet.getDataRange().getValues();
      for (let i = rows.length - 1; i >= 1; i--) {
        if (String(rows[i][0]) === id) {
          sheet.deleteRow(i + 1);
          return jsonOut_({ ok: true, deleted: id });
        }
      }
      return jsonOut_({ ok: true, deleted: id });
    }

    if (action === 'upload_image') {
      const base64 = String(payload.base64 || '');
      const mimeType = payload.mimeType || 'image/jpeg';
      const fileName = payload.fileName || ('simonmurd-asset-' + Date.now() + '.jpg');
      if (!base64) return jsonOut_({ error: 'Data base64 gambar kosong.' });
      const folder = getOrCreateDriveFolder_();
      const decoded = Utilities.base64Decode(base64);
      const blob = Utilities.newBlob(decoded, mimeType, fileName);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const fileId = file.getId();
      return jsonOut_({
        ok: true,
        fileId: fileId,
        url: 'https://lh3.googleusercontent.com/d/' + fileId
      });
    }

    return jsonOut_({ error: 'Action tidak dikenal: ' + action });
  } catch (err) {
    return jsonOut_({ error: String(err && err.message ? err.message : err) });
  }
}`;
