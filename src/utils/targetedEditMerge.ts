import type { ErlanggaCmsPost, ErlanggaSubBab } from '../types/erlanggaCms.ts';

export class MalformedAiJsonError extends Error {
  retryable: boolean;
  constructor(message: string, retryable = true) {
    super(message);
    this.name = 'MalformedAiJsonError';
    this.retryable = retryable;
  }
}

function repairCommonJsonGlitches(jsonText: string): string {
  // Remove trailing commas before } or ] and escape unescaped raw newlines/tabs/control chars inside JSON strings
  let out = '';
  let inString = false;
  let escaped = false;
  for (let i = 0; i < jsonText.length; i++) {
    const ch = jsonText[i];
    const code = ch.charCodeAt(0);
    if (inString) {
      if (escaped) {
        // Fix invalid JSON escape sequences such as \' or HTML tag escapes that break JSON.parse
        if (!'"\\/bfnrtu'.includes(ch) && out.endsWith('\\')) {
          out = out.slice(0, -1) + ch;
        } else {
          out += ch;
        }
        escaped = false;
      } else if (ch === '\\') {
        out += ch;
        escaped = true;
      } else if (ch === '"') {
        out += ch;
        inString = false;
      } else if (ch === '\n') {
        out += '\\n';
      } else if (ch === '\r') {
        out += '\\r';
      } else if (ch === '\t') {
        out += '\\t';
      } else if (code < 0x20) {
        out += ' ';
      } else {
        out += ch;
      }
    } else {
      if (ch === '"') {
        inString = true;
      }
      out += ch;
    }
  }
  return out
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/,\s*([}\]])/g, '$1');
}

function stripReasoningAndFences(rawText: string): string {
  let cleaned = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/<thinking>[\s\S]*?<\/thinking>/gi, '')
    .trim();
  const fencedBlock = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fencedBlock && fencedBlock[1]) {
    cleaned = fencedBlock[1].trim();
  } else {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }
  return cleaned;
}

export function normalizeSubBabCode(raw: unknown): string {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!cleaned) return '';
  const stripped = cleaned
    .replace(/^SUB[-\s_]*BAB\s+/i, '')
    .replace(/^BAGIAN\s+/i, '')
    .replace(/[.:)\s]+$/g, '')
    .trim();
  const singleLetter = stripped.match(/^([A-Z])\b/);
  return singleLetter ? singleLetter[1] : stripped;
}

export function parseStructuredJsonObject<T extends object>(
  rawText: string,
  emptyFallbackMessage = 'Respons AI bukan JSON yang valid. Silakan coba lagi.'
): T {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) {
    throw new MalformedAiJsonError(emptyFallbackMessage);
  }

  const unfenced = stripReasoningAndFences(trimmed);

  const tryParse = (candidate: string): T | null => {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as T;
      }
      return null;
    } catch {
      return null;
    }
  };

  const direct = tryParse(unfenced) || tryParse(repairCommonJsonGlitches(unfenced));
  if (direct) return direct;

  const firstBrace = unfenced.indexOf('{');
  const lastBrace = unfenced.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const slicedStr = unfenced.slice(firstBrace, lastBrace + 1);
    const sliced = tryParse(slicedStr) || tryParse(repairCommonJsonGlitches(slicedStr));
    if (sliced) return sliced;
  }

  throw new MalformedAiJsonError(emptyFallbackMessage);
}

export interface SubBabPartialUpdate {
  kode_sub?: string;
  judul_sub?: string;
  uraian_html?: string;
  info_tik?: string;
  arti_kata?: ErlanggaSubBab['arti_kata'];
  contoh_soal?: Partial<ErlanggaSubBab['contoh_soal']>;
  zona_aktivitas?: Partial<ErlanggaSubBab['zona_aktivitas']>;
}

export interface TargetedEditPatch {
  meta?: Partial<ErlanggaCmsPost['meta']>;
  pendahuluan?: Partial<ErlanggaCmsPost['pendahuluan']>;
  sub_bab_updates?: SubBabPartialUpdate[];
  sub_bab?: ErlanggaSubBab[];
  rangkuman?: string[];
  ulangan_akhir?: Partial<ErlanggaCmsPost['ulangan_akhir']>;
  visual_caption_updates?: Array<{
    id?: string;
    judul?: string;
    caption?: string;
    consistency_note?: string;
  }>;
}

function mergeDefinedObject<T extends object>(
  base: T,
  patch: Partial<T> | undefined
): T {
  if (!patch || typeof patch !== 'object') return base;
  const next: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined && value !== null) {
      next[key] = value;
    }
  }
  return next as T;
}

function mergeSubBabItem(base: ErlanggaSubBab, upd: SubBabPartialUpdate): ErlanggaSubBab {
  const normalizedIncoming = normalizeSubBabCode(upd.kode_sub);
  return {
    kode_sub: base.kode_sub || normalizedIncoming,
    judul_sub: typeof upd.judul_sub === 'string' && upd.judul_sub.trim() ? upd.judul_sub : base.judul_sub,
    uraian_html: typeof upd.uraian_html === 'string' && upd.uraian_html.trim() ? upd.uraian_html : base.uraian_html,
    info_tik: typeof upd.info_tik === 'string' && upd.info_tik.trim() ? upd.info_tik : base.info_tik,
    arti_kata: Array.isArray(upd.arti_kata) && upd.arti_kata.length > 0 ? upd.arti_kata : base.arti_kata,
    contoh_soal: upd.contoh_soal && typeof upd.contoh_soal === 'object'
      ? {
          soal:
            typeof upd.contoh_soal.soal === 'string' && upd.contoh_soal.soal.trim()
              ? upd.contoh_soal.soal
              : base.contoh_soal.soal,
          penyelesaian:
            typeof upd.contoh_soal.penyelesaian === 'string' && upd.contoh_soal.penyelesaian.trim()
              ? upd.contoh_soal.penyelesaian
              : base.contoh_soal.penyelesaian,
        }
      : base.contoh_soal,
    zona_aktivitas: upd.zona_aktivitas && typeof upd.zona_aktivitas === 'object'
      ? {
          uji_pengetahuan: Array.isArray(upd.zona_aktivitas.uji_pengetahuan)
            ? upd.zona_aktivitas.uji_pengetahuan
            : base.zona_aktivitas.uji_pengetahuan,
          praktikum: Array.isArray(upd.zona_aktivitas.praktikum)
            ? upd.zona_aktivitas.praktikum
            : base.zona_aktivitas.praktikum,
          eksperimen: Array.isArray(upd.zona_aktivitas.eksperimen)
            ? upd.zona_aktivitas.eksperimen
            : base.zona_aktivitas.eksperimen,
        }
      : base.zona_aktivitas,
  };
}

function mergeUlanganAkhir(
  base: ErlanggaCmsPost['ulangan_akhir'],
  patch: Partial<ErlanggaCmsPost['ulangan_akhir']> | undefined
): ErlanggaCmsPost['ulangan_akhir'] {
  if (!patch || typeof patch !== 'object') return base;

  const nextPg =
    Array.isArray(patch.pilihan_ganda) && patch.pilihan_ganda.length > 0
      ? patch.pilihan_ganda.map((q, idx) => ({
          nomor: Number(q?.nomor) || idx + 1,
          pertanyaan: String(q?.pertanyaan || '').trim(),
          opsi: Array.isArray(q?.opsi) ? q.opsi.map((o) => String(o || '').trim()).filter(Boolean) : [],
          kunci: String(q?.kunci || 'a').toLowerCase().replace(/[^a-e]/g, '').slice(0, 1) || 'a',
          pembahasan: String(q?.pembahasan || '').trim(),
        }))
      : base.pilihan_ganda;

  const nextEsai =
    Array.isArray(patch.esai) && patch.esai.length > 0
      ? patch.esai.map((e, idx) => ({
          nomor: Number(e?.nomor) || idx + 1,
          pertanyaan: String(e?.pertanyaan || '').trim(),
          kunci_jawaban: String(e?.kunci_jawaban || '').trim(),
          ...(e?.rubrik_penilaian ? { rubrik_penilaian: String(e.rubrik_penilaian).trim() } : {}),
        }))
      : base.esai;

  const nextPraktikDetail =
    Array.isArray(patch.praktik_detail) && patch.praktik_detail.length > 0
      ? patch.praktik_detail.map((t, idx) => ({
          nomor: Number(t?.nomor) || idx + 1,
          judul: String(t?.judul || `Tugas Praktik ${idx + 1}`).trim(),
          instruksi: String(t?.instruksi || '').trim(),
          panduan_kerja: String(t?.panduan_kerja || '').trim(),
          rubrik_penilaian: String(t?.rubrik_penilaian || '').trim(),
        }))
      : base.praktik_detail;

  const formattedDetailFallback =
    Array.isArray(nextPraktikDetail) && nextPraktikDetail.length > 0
      ? nextPraktikDetail
          .map((item, idx) => {
            const num = idx + 1;
            if (item.judul && item.instruksi && !item.instruksi.toLowerCase().startsWith(item.judul.toLowerCase())) {
              return `${num}. ${item.judul}: ${item.instruksi}`;
            }
            return `${num}. ${item.instruksi || item.judul}`;
          })
          .filter(Boolean)
          .join('\n')
      : '';

  const nextPraktik =
    typeof patch.praktik === 'string' && patch.praktik.trim()
      ? patch.praktik.trim()
      : base.praktik.trim()
      ? base.praktik
      : formattedDetailFallback;

  return {
    pilihan_ganda: nextPg,
    esai: nextEsai,
    praktik: nextPraktik,
    ...(nextPraktikDetail && nextPraktikDetail.length > 0 ? { praktik_detail: nextPraktikDetail } : {}),
  };
}

export function applyTargetedEditPatch(
  postData: ErlanggaCmsPost,
  patch: TargetedEditPatch,
  nowIso = new Date().toISOString()
): ErlanggaCmsPost {
  let nextSubBab = postData.sub_bab;
  if (Array.isArray(patch.sub_bab_updates) && patch.sub_bab_updates.length > 0) {
    nextSubBab = [...postData.sub_bab];
    for (const upd of patch.sub_bab_updates) {
      if (!upd || typeof upd !== 'object') continue;
      const key = normalizeSubBabCode(upd.kode_sub);
      if (!key) continue;
      const existingIdx = nextSubBab.findIndex(
        (item) => normalizeSubBabCode(item.kode_sub) === key
      );
      if (existingIdx >= 0) {
        nextSubBab[existingIdx] = mergeSubBabItem(nextSubBab[existingIdx], upd);
      } else if (upd.judul_sub && upd.uraian_html) {
        nextSubBab.push({
          kode_sub: key,
          judul_sub: upd.judul_sub,
          uraian_html: upd.uraian_html,
          info_tik: upd.info_tik || '',
          arti_kata: Array.isArray(upd.arti_kata) ? upd.arti_kata : [],
          contoh_soal: {
            soal: upd.contoh_soal?.soal || '',
            penyelesaian: upd.contoh_soal?.penyelesaian || '',
          },
          zona_aktivitas: {
            uji_pengetahuan: Array.isArray(upd.zona_aktivitas?.uji_pengetahuan)
              ? upd.zona_aktivitas.uji_pengetahuan
              : [],
            praktikum: Array.isArray(upd.zona_aktivitas?.praktikum)
              ? upd.zona_aktivitas.praktikum
              : [],
            eksperimen: Array.isArray(upd.zona_aktivitas?.eksperimen)
              ? upd.zona_aktivitas.eksperimen
              : [],
          },
        });
      }
    }
  } else if (Array.isArray(patch.sub_bab) && patch.sub_bab.length > 0) {
    nextSubBab = patch.sub_bab;
  }

  const nextVisualAssets =
    Array.isArray(patch.visual_caption_updates) && patch.visual_caption_updates.length > 0
      ? postData.visual_assets.map((asset) => {
          const upd = patch.visual_caption_updates!.find((u) => String(u?.id || '') === asset.id);
          if (!upd) return asset;
          return {
            ...asset,
            judul: typeof upd.judul === 'string' && upd.judul.trim() ? upd.judul.trim() : asset.judul,
            caption:
              typeof upd.caption === 'string' && upd.caption.trim() ? upd.caption.trim() : asset.caption,
            consistency_note:
              typeof upd.consistency_note === 'string'
                ? upd.consistency_note.trim()
                : asset.consistency_note,
          };
        })
      : postData.visual_assets;

  return {
    ...postData,
    status: postData.blogger_post_id ? 'needs_sync' : postData.status,
    updated_at: nowIso,
    meta: mergeDefinedObject(postData.meta, patch.meta),
    pendahuluan: mergeDefinedObject(postData.pendahuluan, patch.pendahuluan),
    sub_bab: nextSubBab,
    rangkuman: Array.isArray(patch.rangkuman) && patch.rangkuman.length > 0 ? patch.rangkuman : postData.rangkuman,
    ulangan_akhir: mergeUlanganAkhir(postData.ulangan_akhir, patch.ulangan_akhir),
    visual_assets: nextVisualAssets,
  };
}
