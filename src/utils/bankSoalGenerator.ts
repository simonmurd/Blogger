import type {
  ErlanggaCmsPost,
  ErlanggaEsai,
  ErlanggaPilihanGanda,
  ErlanggaTugasPraktik,
  ErlanggaUlanganAkhir,
} from '../types/erlanggaCms';

export type BankSoalSourceMode = 'active_post' | 'custom_topic';
export type BankSoalDifficultyFocus = 'standar_smk' | 'hots_analisis' | 'praktik_industri';

export interface GenerateBankSoalPayload {
  mode: BankSoalSourceMode;
  mapel: string;
  judulBab: string;
  customContext: string;
  difficultyFocus: BankSoalDifficultyFocus;
  postData?: ErlanggaCmsPost;
}

export interface RawGeneratedBankSoalResponse {
  ringkasan_cakupan?: unknown;
  pilihan_ganda?: unknown;
  esai?: unknown;
  praktik_detail?: unknown;
}

function cleanText(value: unknown, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.replace(/\r\n/g, '\n').trim() || fallback;
}

function stripOptionLetterPrefix(optionText: string): string {
  return optionText.replace(/^[a-eA-E]\s*[.)\]:-]\s*/, '').trim();
}

function normalizeAnswerKey(rawKey: unknown): 'a' | 'b' | 'c' | 'd' | 'e' {
  const cleaned = String(rawKey || 'a')
    .toLowerCase()
    .replace(/[^a-e]/g, '')
    .slice(0, 1);
  if (cleaned === 'b' || cleaned === 'c' || cleaned === 'd' || cleaned === 'e') {
    return cleaned;
  }
  return 'a';
}

export function formatPraktikDetailToString(details: ErlanggaTugasPraktik[]): string {
  return details
    .map((item, idx) => {
      const num = idx + 1;
      const judul = item.judul.trim();
      const instruksi = item.instruksi.trim();
      if (judul && instruksi && !instruksi.toLowerCase().startsWith(judul.toLowerCase())) {
        return `${num}. ${judul}: ${instruksi}`;
      }
      return `${num}. ${instruksi || judul}`;
    })
    .filter(Boolean)
    .join('\n');
}

export function parsePraktikStringToTasks(
  praktik: string,
  existingDetails?: ErlanggaTugasPraktik[]
): ErlanggaTugasPraktik[] {
  if (Array.isArray(existingDetails) && existingDetails.length > 0) {
    return existingDetails.map((item, idx) => ({
      nomor: idx + 1,
      judul: cleanText(item.judul, `Tugas Praktik ${idx + 1}`),
      instruksi: cleanText(item.instruksi),
      panduan_kerja: cleanText(item.panduan_kerja),
      rubrik_penilaian: cleanText(item.rubrik_penilaian),
    }));
  }

  const lines = String(praktik || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const cleanLine = line.replace(/^\d+[.)]\s*/, '').trim();
    const colonSplit = cleanLine.match(/^([^:]{4,60}):\s+(.+)$/);
    return {
      nomor: idx + 1,
      judul: colonSplit ? colonSplit[1].trim() : `Tugas Proyek & Praktik ${idx + 1}`,
      instruksi: colonSplit ? colonSplit[2].trim() : cleanLine,
      panduan_kerja: '',
      rubrik_penilaian: '',
    };
  });
}

export function normalizeGeneratedBankSoal(
  raw: RawGeneratedBankSoalResponse,
  topicFallback = 'Materi TJKT'
): { ulanganAkhir: ErlanggaUlanganAkhir; ringkasanCakupan: string } {
  const rawPg = Array.isArray(raw.pilihan_ganda) ? raw.pilihan_ganda : [];
  const rawEsai = Array.isArray(raw.esai) ? raw.esai : [];
  const rawPraktik = Array.isArray(raw.praktik_detail) ? raw.praktik_detail : [];

  const pilihan_ganda: ErlanggaPilihanGanda[] = rawPg.slice(0, 20).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    const rawOpts = Array.isArray(obj.opsi) ? obj.opsi.map((o) => stripOptionLetterPrefix(String(o || ''))) : [];
    const opsi = rawOpts.filter(Boolean).slice(0, 5);
    while (opsi.length < 5) {
      opsi.push(`Opsi tambahan ${String.fromCharCode(97 + opsi.length)} terkait ${topicFallback}`);
    }

    return {
      nomor: idx + 1,
      pertanyaan: cleanText(obj.pertanyaan, `Pertanyaan evaluasi ${idx + 1} mengenai ${topicFallback}.`),
      opsi,
      kunci: normalizeAnswerKey(obj.kunci),
      pembahasan: cleanText(obj.pembahasan, 'Pembahasan merujuk pada konsep inti materi pembelajaran.'),
    };
  });

  const esai: ErlanggaEsai[] = rawEsai.slice(0, 5).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      nomor: idx + 1,
      pertanyaan: cleanText(obj.pertanyaan, `Uraikan konsep dan penerapan ${topicFallback} pada kasus nomor ${idx + 1}!`),
      kunci_jawaban: cleanText(obj.kunci_jawaban, 'Jawaban memuat definisi, langkah teknis, dan alasan konseptual yang tepat.'),
      rubrik_penilaian: cleanText(
        obj.rubrik_penilaian,
        'Skor 4: Lengkap & tepat secara teknis; Skor 3: Benar sebagian besar; Skor 2: Konsep dasar saja; Skor 1: Kurang relevan.'
      ),
    };
  });

  const praktik_detail: ErlanggaTugasPraktik[] = rawPraktik.slice(0, 2).map((item, idx) => {
    const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    return {
      nomor: idx + 1,
      judul: cleanText(obj.judul, `Tugas Praktik ${idx + 1}: ${topicFallback}`),
      instruksi: cleanText(obj.instruksi, `Laksanakan praktik terstruktur terkait ${topicFallback} dan dokumentasikan hasilnya.`),
      panduan_kerja: cleanText(
        obj.panduan_kerja,
        '1) Siapkan alat/perangkat & pastikan K3LH aman; 2) Jalankan langkah kerja bertahap; 3) Catat hasil pengujian; 4) Susun kesimpulan.'
      ),
      rubrik_penilaian: cleanText(
        obj.rubrik_penilaian,
        'Persiapan & K3LH (20%), Ketepatan Prosedur Teknis (40%), Verifikasi/Pengujian Hasil (25%), Laporan & Dokumentasi (15%).'
      ),
    };
  });

  const praktik = formatPraktikDetailToString(praktik_detail);
  const ringkasanCakupan = cleanText(
    raw.ringkasan_cakupan,
    `Bank soal mencakup ${pilihan_ganda.length} PG, ${esai.length} esai berubrik, dan ${praktik_detail.length} tugas proyek/praktik untuk materi ${topicFallback}.`
  );

  return {
    ulanganAkhir: {
      pilihan_ganda,
      esai,
      praktik,
      praktik_detail,
    },
    ringkasanCakupan,
  };
}

/**
 * Updates ONLY ulangan_akhir (and sync metadata) on a post without mutating
 * meta, pendahuluan, sub_bab, rangkuman, or visual_assets.
 */
export function applyBankSoalToPost(
  post: ErlanggaCmsPost,
  nextUlanganAkhir: ErlanggaUlanganAkhir
): ErlanggaCmsPost {
  const clonedDetails = Array.isArray(nextUlanganAkhir.praktik_detail)
    ? nextUlanganAkhir.praktik_detail.map((item, idx) => ({
        nomor: idx + 1,
        judul: cleanText(item.judul, `Tugas Praktik ${idx + 1}`),
        instruksi: cleanText(item.instruksi),
        panduan_kerja: cleanText(item.panduan_kerja),
        rubrik_penilaian: cleanText(item.rubrik_penilaian),
      }))
    : undefined;

  const syncedPraktikString =
    clonedDetails && clonedDetails.length > 0 && !nextUlanganAkhir.praktik.trim()
      ? formatPraktikDetailToString(clonedDetails)
      : nextUlanganAkhir.praktik;

  return {
    ...post,
    status: post.blogger_post_id ? 'needs_sync' : post.status,
    updated_at: new Date().toISOString(),
    ulangan_akhir: {
      pilihan_ganda: nextUlanganAkhir.pilihan_ganda.map((q, idx) => ({
        nomor: idx + 1,
        pertanyaan: q.pertanyaan,
        opsi: [...q.opsi],
        kunci: normalizeAnswerKey(q.kunci),
        pembahasan: q.pembahasan,
      })),
      esai: nextUlanganAkhir.esai.map((e, idx) => ({
        nomor: idx + 1,
        pertanyaan: e.pertanyaan,
        kunci_jawaban: e.kunci_jawaban,
        ...(e.rubrik_penilaian ? { rubrik_penilaian: e.rubrik_penilaian } : {}),
      })),
      praktik: syncedPraktikString,
      ...(clonedDetails && clonedDetails.length > 0 ? { praktik_detail: clonedDetails } : {}),
    },
  };
}

export function buildTeacherAnswerKeyText(
  meta: { nomor_bab: string; judul_bab: string; mapel: string },
  ulanganAkhir: ErlanggaUlanganAkhir
): string {
  const praktikList = parsePraktikStringToTasks(
    ulanganAkhir.praktik,
    ulanganAkhir.praktik_detail
  );

  const lines: string[] = [
    `KUNCI JAWABAN, PEMBAHASAN & RUBRIK — ${meta.nomor_bab}: ${meta.judul_bab}`,
    `Mata Pelajaran: ${meta.mapel}`,
    '',
    `A. PILIHAN GANDA (${ulanganAkhir.pilihan_ganda.length} SOAL):`,
    ...ulanganAkhir.pilihan_ganda.map(
      (q) =>
        `${q.nomor}. Kunci: ${q.kunci.toUpperCase()} — ${q.pembahasan || '(Belum ada pembahasan)'}`
    ),
    '',
    'B. ESAI & RUBRIK PENILAIAN (5 SOAL):',
    ...ulanganAkhir.esai.map((e) =>
      [
        `${e.nomor}. ${e.pertanyaan}`,
        `   Kunci / Poin Jawaban: ${e.kunci_jawaban}`,
        e.rubrik_penilaian ? `   Rubrik Penilaian: ${e.rubrik_penilaian}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    ),
    '',
    'C. TUGAS PROYEK & PRAKTIK BESERTA PANDUAN & RUBRIK (2 TUGAS):',
    ...praktikList.map((t) =>
      [
        `${t.nomor}. ${t.judul}`,
        t.instruksi ? `   Instruksi: ${t.instruksi}` : '',
        t.panduan_kerja ? `   Panduan Kerja: ${t.panduan_kerja}` : '',
        t.rubrik_penilaian ? `   Rubrik Penilaian: ${t.rubrik_penilaian}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    ),
  ];

  return lines.join('\n');
}
