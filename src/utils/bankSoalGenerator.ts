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

export function mergeBankSoalMcqBatches(
  primary: ErlanggaPilihanGanda[],
  extra: ErlanggaPilihanGanda[],
  limit = 15
): ErlanggaPilihanGanda[] {
  const seen = new Set<string>();
  const merged: ErlanggaPilihanGanda[] = [];
  for (const item of [...primary, ...extra]) {
    const stemKey = String(item.pertanyaan || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .slice(0, 90);
    if (!stemKey || seen.has(stemKey)) continue;
    seen.add(stemKey);
    merged.push({
      ...item,
      nomor: merged.length + 1,
      opsi: item.opsi.slice(0, 5),
      kunci: normalizeAnswerKey(item.kunci),
    });
    if (merged.length >= limit) break;
  }
  return merged;
}

export function ensureFifteenBankSoalQuestions(
  ulangan: ErlanggaUlanganAkhir,
  post: ErlanggaCmsPost
): ErlanggaUlanganAkhir {
  const pg = mergeBankSoalMcqBatches(ulangan.pilihan_ganda || [], [], 15);
  const subBabs = post.sub_bab || [];
  const topic = post.meta?.judul_bab || 'Materi TJKT';

  let seedCursor = 0;
  const subCount = Math.max(1, subBabs.length);
  while (pg.length < 15) {
    const idx = pg.length;
    const sub = subBabs[seedCursor % subCount];
    const kodeSub = sub?.kode_sub || String.fromCharCode(65 + (seedCursor % subCount));
    const artiList = sub?.arti_kata || [];
    const ak = artiList[Math.floor(seedCursor / subCount) % Math.max(1, artiList.length)];
    const subTitle = sub?.judul_sub || `${topic} Bagian ${kodeSub}`;
    const shortSubTitle = subTitle.slice(0, 48);
    const infoHint = cleanText(
      sub?.info_tik,
      `Standar verifikasi teknis dan dokumentasi pada ${shortSubTitle}.`
    );
    const glossaryTerm = ak?.istilah || subTitle.split(/\s+/).slice(0, 3).join(' ');
    const glossaryDef = cleanText(
      ak?.definisi,
      `Komponen teknis utama yang mengatur performa dan keandalan ${shortSubTitle}.`
    );

    const variant = Math.floor(seedCursor / subCount) % 5;
    const cycleSuffix =
      seedCursor >= subCount * 5 ? ` [Skenario Lanjutan #${idx + 1}]` : '';
    let pertanyaan = '';
    let opsi: string[] = [];
    let kunci: 'a' | 'b' | 'c' | 'd' | 'e' = 'b';
    let pembahasan = '';

    if (variant === 0) {
      pertanyaan = `Pada materi Sub-Bab ${kodeSub} (${shortSubTitle})${cycleSuffix}, langkah analisis dan verifikasi paling tepat untuk memastikan sistem bekerja sesuai standar industri adalah...`;
      opsi = [
        'Mengabaikan pencatatan log karena konektivitas dasar sudah terlihat aktif',
        `Memeriksa parameter inti (${glossaryTerm}), memvalidasi konfigurasi via CLI/pengujian terukur, dan mendokumentasikan hasilnya`,
        'Menghapus seluruh konfigurasi keamanan agar proses pengujian lebih cepat',
        'Mengganti seluruh perangkat keras sebelum memeriksa status interface',
        'Menjalankan konfigurasi acak tanpa memperhatikan topologi jaringan',
      ];
      kunci = 'b';
      pembahasan = `Sesuai prinsip pedagogis ${subTitle}: ${infoHint}`;
    } else if (variant === 1) {
      pertanyaan = `Saat terjadi anomali operasional di Sub-Bab ${kodeSub} terkait "${glossaryTerm}" (${shortSubTitle})${cycleSuffix}, fungsi utama yang wajib dievaluasi teknisi adalah...`;
      opsi = [
        'Memutus seluruh jalur uplink tanpa memverifikasi konfigurasi layanan',
        'Menurunkan kapasitas bandwidth menjadi minimum secara permanen',
        glossaryDef,
        'Menghapus seluruh tabel routing dan berkas konfigurasi sistem',
        'Menonaktifkan layanan monitoring agar penggunaan CPU nol',
      ];
      kunci = 'c';
      pembahasan = `Pemahaman akurat tentang ${glossaryTerm} (${glossaryDef}) membantu teknisi mengisolasi akar masalah dengan tepat.`;
    } else if (variant === 2) {
      pertanyaan = `Untuk menerapkan praktik terbaik Sub-Bab ${kodeSub} (${shortSubTitle}) di lingkungan produksi${cycleSuffix}, aturan Info Teknis yang wajib dipatuhi adalah...`;
      opsi = [
        infoHint,
        'Menjalankan perubahan langsung di jam sibuk tanpa cadangan konfigurasi',
        'Menggunakan parameter bawaan pabrik tanpa penyesuaian topologi',
        'Melewatkan tahap uji konektivitas end-to-end setelah konfigurasi',
        'Membagikan kredensial akses administrator secara terbuka ke seluruh klien',
      ];
      kunci = 'a';
      pembahasan = `Best practice teknis pada ${subTitle} menegaskan: ${infoHint}`;
    } else if (variant === 3) {
      pertanyaan = `Sebelum mengeksekusi konfigurasi lanjutan pada Sub-Bab ${kodeSub} (${shortSubTitle})${cycleSuffix}, tindakan preventif terpenting agar rollback cepat dilakukan jika gagal adalah...`;
      opsi = [
        'Memformat ulang media penyimpanan perangkat sebelum konfigurasi dimulai',
        'Menonaktifkan autentikasi administrator agar akses darurat terbuka bebas',
        'Meningkatkan daya pancar radio atau bandwidth hingga batas maksimum',
        'Melakukan backup konfigurasi aktif serta mencatat baseline status interface/log sebelum perubahan',
        'Mengubah seluruh alamat IP server tanpa menginformasikan tim operasional',
      ];
      kunci = 'd';
      pembahasan = `Prosedur backup dan baseline pada ${subTitle} memastikan pemulihan layanan dapat dilakukan cepat tanpa downtime berkepanjangan.`;
    } else {
      pertanyaan = `Dalam audit keamanan dan performa Sub-Bab ${kodeSub} (${shortSubTitle}) pada mapel ${post.meta?.mapel || 'TJKT'}${cycleSuffix}, bukti objektif keberhasilan implementasi adalah...`;
      opsi = [
        'Tidak adanya dokumentasi topologi agar konfigurasi sulit ditiru',
        'Penggunaan kata sandi default pabrik pada seluruh perangkat inti',
        'Menghilangkan pembatasan akses antar-segmen jaringan internal dan eksternal',
        'Mengabaikan peringatan latensi dan packet loss pada alat monitoring',
        `Hasil pengujian CLI/parameter "${glossaryTerm}" konsisten, latensi stabil, dan log sistem bersih dari error kritis`,
      ];
      kunci = 'e';
      pembahasan = `Verifikasi objektif berbasis output CLI, pengujian latensi, dan log membuktikan implementasi ${subTitle} telah memenuhi SLA.`;
    }

    const stemKey = pertanyaan.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    if (!pg.some((q) => q.pertanyaan.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === stemKey)) {
      pg.push({
        nomor: pg.length + 1,
        pertanyaan,
        opsi,
        kunci,
        pembahasan,
      });
    }
    seedCursor += 1;
    if (seedCursor > 60) break;
  }

  const esai = [...(ulangan.esai || [])];
  while (esai.length < 3) {
    const n = esai.length + 1;
    const sub = subBabs[(n - 1) % Math.max(1, subBabs.length)];
    const subTitle = sub?.judul_sub || topic;
    esai.push({
      nomor: n,
      pertanyaan: `Jelaskan mekanisme kerja dan langkah verifikasi teknis pada ${subTitle} dalam bab ${topic}!`,
      kunci_jawaban: `Penjelasan harus mencakup prinsip kerja ${subTitle}, parameter konfigurasi inti, serta metode pengujian dan pencatatan log hasil uji.`,
      rubrik_penilaian: 'Skor 4: Lengkap dengan langkah verifikasi; Skor 3: Konsep benar; Skor 2: Parsial; Skor 1: Tidak relevan.',
    });
  }

  const praktikDetail =
    Array.isArray(ulangan.praktik_detail) && ulangan.praktik_detail.length > 0
      ? ulangan.praktik_detail
      : [
          {
            nomor: 1,
            judul: `Praktikum Terstruktur ${topic}`,
            instruksi: `Rancang, konfigurasikan, dan lakukan pengujian menyeluruh untuk implementasi ${topic} di simulator atau lab TJKT.`,
            panduan_kerja: '1) Siapkan topologi dan cek K3LH; 2) Terapkan konfigurasi inti; 3) Lakukan pengujian CLI/ping/log; 4) Susun laporan hasil uji.',
            rubrik_penilaian: 'Persiapan (20%), Ketepatan Konfigurasi (40%), Verifikasi Uji (25%), Dokumentasi (15%).',
          },
        ];

  return {
    pilihan_ganda: pg.slice(0, 15).map((q, idx) => ({ ...q, nomor: idx + 1 })),
    esai: esai.map((e, idx) => ({ ...e, nomor: idx + 1 })),
    praktik: ulangan.praktik?.trim() || formatPraktikDetailToString(praktikDetail),
    praktik_detail: praktikDetail,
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
