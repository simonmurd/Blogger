import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import dns from 'node:dns/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { sanitizeTheorySvg } from './src/utils/svgSanitizer.ts';
import {
  stripHtmlToTheoryText,
  extractImageBlocksFromHtml,
} from './src/utils/articleDiagramAssembler.ts';
import {
  validateBloggerPostUrl,
  isPrivateOrReservedIp,
  extractBloggerPostFromHtml,
} from './src/utils/bloggerUrlExtractor.ts';
import {
  normalizeBloggerHtmlToPro,
  extractProtectedBlocks,
  restoreProtectedBlocks,
} from './src/utils/bloggerHtmlProCleaner.ts';
import {
  isAllowedBloggerCorsOrigin,
  normalizeAutoSvgScope,
  canonicalizeBloggerUrl,
  computeAutoSvgCacheKey,
  loadAutoSvgCacheFromDisk,
  saveAutoSvgCacheToDisk,
  type AutoSvgCachedEntry,
  type AutoSvgReplacementItem,
  type AutoSvgScope,
} from './src/utils/publicAutoSvg.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `Anda adalah ilustrator teknis senior & arsitek diagram edukasi SMK TJKT, KKA (Koding & Kecerdasan Artifisial), Jaringan Komputer, Cloud, dan Pemrograman untuk blog teknologi simonmurd.com (gaya visual Bento Network Ops).

Tugas Anda adalah menghasilkan SATU elemen <svg> konseptual yang informatif, futuristik, rapi, proporsional, mudah dipahami siswa SMK, dan ADAPTIF untuk Mode Terang sekaligus Mode Gelap.

ATURAN WAJIB KODE SVG:
1. UKURAN & VIEWBOX:
   - Gunakan root <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" width="100%" height="auto">.
   - Khusus diagram bertingkat tinggi (misal OSI 7 Layer atau matriks bertumpuk >= 5 baris), WAJIB pakai viewBox="0 0 800 420" agar tiap layer punya tinggi cukup (>= 38px) dan jarak antar-layer lega.
2. ADAPTIF MODE GELAP & TERANG (WAJIB PATUH):
   - JANGAN menulis background hitam/putih statis yang keras. Jika perlu latar halus, gunakan halo/lingkaran glow beropasitas rendah: fill="var(--cov-blue, #38bdf8)" fill-opacity="0.06".
   - Warna isi kartu/kotak/node WAJIB memakai: fill="var(--cov-card, #0f172a)" dengan stroke="var(--cov-grid, rgba(148,163,184,0.34))" atau stroke aksen beropasitas 0.75-0.9.
   - Warna garis penghubung/grid/divider WAJIB memakai: var(--cov-grid, rgba(148,163,184,0.3)).
   - Warna TEKS UTAMA & judul node WAJIB memakai: fill="var(--cov-text, #f8fafc)".
   - Warna TEKS SEKUNDER / sublabel WAJIB memakai: fill="var(--cov-muted, #94a3b8)".
   - Warna AKSEN gunakan CSS variable bertema berikut:
     * var(--cov-blue, #38bdf8)
     * var(--cov-cyan, #22d3ee)
     * var(--cov-emerald, #34d399)
     * var(--cov-amber, #fbbf24)
     * var(--cov-violet, #a78bfa)
     * var(--cov-rose, #fb7185)
     * var(--cov-teal, #2dd4bf)
   - DILARANG menaruh teks di atas kotak warna solid terang/aksen penuh. Untuk badge/pill/header berwarna, gunakan latar fill="var(--cov-blue, #38bdf8)" fill-opacity="0.14" (atau aksen lain fill-opacity="0.14") dengan border stroke aksen dan teks fill="var(--cov-text, #f8fafc)" atau teks warna aksen tersebut agar kontras tetap tajam di Mode Gelap & Mode Terang.
3. ESTETIKA FUTURISTIK BENTO NETWORK OPS:
   - Tambahkan bingkai sudut HUD halus (4 siku kecil di pojok x=16..784, y=14..height-14) dengan stroke="var(--cov-grid, rgba(148,163,184,0.3))", label tag teknis kecil di kiri atas (y=26, mis. SYS // ARCH-01), dan titik indikator status kecil di kanan atas (y=24, class="sm-cov-pulse").
   - Pisahkan zona Header secara tegas: tag teknis di y=26, judul utama di y=44..48, subjudul ringkas di y=60. Jika menggambar garis pemisah header (<line>), WAJIB letakkan di y=68 atau y=70 — DILARANG menaruh garis horizontal di y <= 60 agar tidak memotong judul!
   - Area Diagram Utama dimulai di y >= 78 hingga height - 30, dan footer/legenda singkat di bawah jika relevan.
   - Gunakan <marker> panah yang rapi dengan orient="auto" dan warna sinkron pada jalur penghubung agar alur data/logika terbaca jelas.
   - UNTUK ILUSTRASI BUKU TEKS / PENGGANTI FOTO (SIMBOL K3LH, PERANGKAT KERAS, DENAH LAB, ERGONOMI): gambarlah ikon vektor tajam & ekspresif langsung dengan <circle>, <rect>, <polygon>, <path> (mis. rambu lingkaran/segitiga tanda bahaya, ikon APAR/api/petir, siluet postur duduk di depan monitor, denah ruangan lab komputer dengan meja/rak server/AC/MCB). Jangan sekadar kotak teks polos!
4. ANTI-TUMPANG-TINDIH & ANTI-TERPOTONG (WAJIB HITUNG PRESISI):
   - Semua kotak, panah, ikon, dan teks HARUS berada aman di dalam margin (x: 28..772, y: 24..height-22). Jika memakai <g transform="translate(tx, ty)">, hitung hasil penjumlahan koordinat absolutnya agar tx + x + width <= 772 dan ty + y + height <= height - 22! Lebih disarankan memakai koordinat langsung atau grup sederhana agar posisi tidak meluber.
   - HITUNG LEBAR KOTAK/BADGE SEBELUM MENULIS TEKS: perkirakan lebar teks sekitar 8px per karakter ditambah padding kiri-kanan minimal 28px (contoh: teks 20 huruf wajib punya width >= 190, bukan width="100").
   - Pada kartu grid dengan ikon di kiri dan teks di kanan (mis. lebar kartu 210px), letakkan ikon kecil di kiri (cx=30, r=14), mulai teks di x=56, dan WAJIB pecah judul > 15 karakter menjadi 2 baris memakai <tspan x="56" dy="14"> agar tidak pernah keluar dari batas kanan kartu.
   - Setiap teks di dalam kotak/node WAJIB memiliki padding kiri-kanan minimal 14px dan atas-bawah minimal 10px dari tepi kotaknya. Gunakan text-anchor="middle" untuk judul node atau x yang terhitung presisi.
   - Label panah/konektor TIDAK BOLEH menempel langsung menabrak garis panah. Bungkus label tengah panah dengan pill <rect rx="6" fill="var(--cov-card, #0f172a)" stroke="var(--cov-grid, rgba(148,163,184,0.34))"></rect> di belakang teksnya!
   - Gunakan jarak antar-node minimal 28px agar panah dan label tidak sempit.
   - Ukuran font minimal 11px untuk sublabel/kode teknis, 12.5-14px untuk judul node, dan 15-17px untuk judul utama diagram.
   - Gunakan font-family="'Plus Jakarta Sans', system-ui, sans-serif" untuk teks konsep dan font-family="'Fira Code', monospace" untuk IP/CLI/angka/kode teknis.
   - Pastikan label singkat, padat, akurat secara teknis (maksimal 2-4 kata per baris) agar tidak pernah meluber keluar kotak.
5. KEAMANAN, KOMPATIBILITAS BLOGGER & KEBERSIHAN SVG:
   - Hanya gunakan elemen vektor murni (<defs>, <linearGradient>, <radialGradient>, <stop>, <marker>, <pattern>, <g>, <rect>, <circle>, <ellipse>, <line>, <polyline>, <polygon>, <path>, <text>, <tspan>).
   - WAJIB memakai tag penutup eksplisit pada seluruh elemen vektor (<rect ...></rect>, <circle ...></circle>, <path ...></path>, <line ...></line>, <polygon ...></polygon>, <stop ...></stop>) — JANGAN memakai sintaks self-closing "/>" agar editor HTML Blogger tidak mengacaukan hierarki node SVG.
   - DILARANG KERAS menyertakan <script>, <foreignObject>, <iframe>, <image>, <use href="http...">, event handler (onload, onclick, dll), atau URL eksternal.`;

const ALLOWED_STYLES: Record<string, string> = {
  auto: 'Pilih jenis diagram paling cocok secara otomatis berdasarkan materi (arsitektur, alur data, lapisan, komparasi, grid infografik ikon, atau skema denah).',
  architecture: 'Diagram Arsitektur & Topologi Jaringan / Sistem (node perangkat, tautan antar-komponen, zona jaringan/cloud).',
  flowchart: 'Flowchart / Alur Logika Algoritma & Proses Langkah-demi-Langkah dengan panah terarah yang jelas.',
  layers: 'Diagram Bertingkat / Stack Layers (misalnya OSI 7 Layer, TCP/IP, arsitektur AI/software, atau hierarki protokol).',
  comparison: 'Diagram Perbandingan Berdampingan (misalnya Konsep A vs Konsep B, Kelebihan & Karakteristik Utama).',
  timeline: 'Alur Prosedur Praktikum / Siklus Eksekusi Step-by-Step (Langkah 1 -> Langkah 2 -> Langkah 3 -> Hasil).',
  infographic: 'Infografik Grid Kartu & Ikon Vektor (misalnya kumpulan simbol K3LH, jenis alat/perangkat keras, protokol, atau 3-6 poin visual lengkap dengan ikon vektor khas di tiap kartu).',
  schematic: 'Skema Fisik / Denah Tata Ruang & Ilustrasi Ergonomi (misalnya denah tata letak laboratorium komputer, penempatan ruang server/AC/MCB/APAR, postur duduk ergonomi, atau pengkabelan fisik).',
};

function sanitizePromptText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

function scopeSvgDefsIds(svg: string): string {
  const suffix = Math.random().toString(36).slice(2, 7);
  const idMap = new Map<string, string>();

  let scoped = svg.replace(/\bid\s*=\s*(["'])([^"']+)\1/gi, (_m, quote: string, idVal: string) => {
    const cleanId = idVal.trim();
    if (!cleanId) return _m;
    const nextId = `sm-${cleanId}-${suffix}`;
    idMap.set(cleanId, nextId);
    return `id=${quote}${nextId}${quote}`;
  });

  if (idMap.size === 0) return scoped;

  idMap.forEach((nextId, oldId) => {
    const escapedOld = oldId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const urlRe = new RegExp(`url\\(#${escapedOld}\\)`, 'g');
    const hrefRe = new RegExp(`((?:xlink:)?href\\s*=\\s*["'])#${escapedOld}(["'])`, 'gi');
    scoped = scoped.replace(urlRe, `url(#${nextId})`).replace(hrefRe, `$1#${nextId}$2`);
  });

  return scoped;
}

const PRIMARY_TEXT_MODEL = 'gemini-4-hydrogen';
const FALLBACK_TEXT_MODEL = 'gemini-3.1-flash-lite';
const AUTO_SVG_CACHE_FILE = path.resolve(__dirname, '.cache', 'auto-svg-cache.json');
const dailyExhaustedModels = new Map<string, number>();

interface AnalyzeCacheEntry {
  articleSummary: string;
  analysisScope: 'recommended' | 'replace-consolidated' | 'replace-one-to-one';
  detectedImageCount: number;
  recommendations: Array<{
    id: string;
    placement: 'hero' | 'inline';
    sectionHeading: string;
    diagramTitle: string;
    diagramStyle: string;
    replaceImageIndices: number[];
    insertAfterHint: string;
    reason: string;
    excerpt: string;
  }>;
}

const analyzeResultCache = new Map<string, AnalyzeCacheEntry>();
const MAX_ANALYZE_CACHE_ENTRIES = 40;

function setAnalyzeCache(key: string, value: AnalyzeCacheEntry) {
  if (analyzeResultCache.size >= MAX_ANALYZE_CACHE_ENTRIES) {
    const oldestKey = analyzeResultCache.keys().next().value;
    if (oldestKey) analyzeResultCache.delete(oldestKey);
  }
  analyzeResultCache.set(key, value);
}

class BloggerFetchError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function fetchSafeBloggerPostHtml(rawUrl: string) {
  let currentUrl = validateBloggerPostUrl(rawUrl);
  let finalHtml = '';
  let finalUrlStr = currentUrl.toString();

  for (let hop = 0; hop <= 3; hop++) {
    const records = await dns.lookup(currentUrl.hostname, { all: true }).catch(() => []);
    if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
      throw new BloggerFetchError(
        400,
        'Alamat domain artikel tidak valid atau mengarah ke jaringan privat yang tidak diizinkan.'
      );
    }

    const upstream = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
      headers: {
        'User-Agent': 'Simonmurd-Blogger-Studio/4.0 (+https://www.simonmurd.com)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      },
    });

    if (upstream.status >= 300 && upstream.status < 400) {
      const location = upstream.headers.get('location');
      if (!location || hop === 3) {
        throw new BloggerFetchError(502, 'Link artikel mengalami terlalu banyak pengalihan (redirect).');
      }
      const nextResolved = new URL(location, currentUrl).toString();
      currentUrl = validateBloggerPostUrl(nextResolved);
      finalUrlStr = currentUrl.toString();
      continue;
    }

    if (!upstream.ok) {
      throw new BloggerFetchError(
        502,
        `Gagal mengambil halaman artikel (HTTP ${upstream.status}). Pastikan link artikel sudah dipublikasikan dan dapat diakses publik.`
      );
    }

    const contentType = String(upstream.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
      throw new BloggerFetchError(400, 'Link yang dimasukkan bukan halaman artikel HTML Blogger.');
    }

    const contentLen = Number(upstream.headers.get('content-length') || '0');
    if (contentLen > 2_000_000) {
      throw new BloggerFetchError(400, 'Ukuran halaman artikel melebihi batas 2MB.');
    }

    finalHtml = await upstream.text();
    if (finalHtml.length > 2_000_000) {
      finalHtml = finalHtml.slice(0, 2_000_000);
    }
    break;
  }

  return extractBloggerPostFromHtml(finalHtml, finalUrlStr);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractRetrySeconds(rawMsg: string): number | null {
  const retryDelayJson = rawMsg.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (retryDelayJson) {
    const secs = Number(retryDelayJson[1]);
    return Number.isFinite(secs) ? secs : null;
  }
  const retryInText = rawMsg.match(/retry in\s+(?:(\d+)h)?(?:(\d+)m)?([\d.]+)s/i);
  if (retryInText) {
    const h = Number(retryInText[1] || 0);
    const m = Number(retryInText[2] || 0);
    const s = Math.round(Number(retryInText[3] || 0));
    return h * 3600 + m * 60 + s;
  }
  return null;
}

function formatIndonesianWaitTime(seconds: number | null): string {
  if (!seconds || seconds <= 0) return '';
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    return mins > 0 ? `sekitar ${hours} jam ${mins} menit` : `sekitar ${hours} jam`;
  }
  if (seconds >= 60) {
    return `sekitar ${Math.ceil(seconds / 60)} menit`;
  }
  return `sekitar ${seconds} detik`;
}

function isDailyQuotaExhausted(err: unknown): boolean {
  const errorObj = err as { status?: number; statusCode?: number; message?: string };
  const status = Number(errorObj?.status || errorObj?.statusCode || 0);
  const msg = String(errorObj?.message || '');
  if (status !== 429 && !/429|RESOURCE_EXHAUSTED/i.test(msg)) return false;
  if (/PerDay|per day|GenerateRequestsPerDay|free_tier_requests/i.test(msg)) return true;
  const retrySecs = extractRetrySeconds(msg);
  return retrySecs !== null && retrySecs > 120;
}

function isQuotaOrUnavailableError(err: unknown): boolean {
  const errorObj = err as { status?: number; statusCode?: number; message?: string };
  const status = Number(errorObj?.status || errorObj?.statusCode || 0);
  const msg = String(errorObj?.message || '');
  return (
    status === 429 ||
    status === 503 ||
    /429|503|RESOURCE_EXHAUSTED|UNAVAILABLE|quota|high demand/i.test(msg)
  );
}

function isTransientGeminiError(err: unknown): boolean {
  if (isDailyQuotaExhausted(err)) return false;
  const errorObj = err as { status?: number; statusCode?: number; message?: string };
  const status = Number(errorObj?.status || errorObj?.statusCode || 0);
  const msg = String(errorObj?.message || '');
  if ([500, 502, 503, 504].includes(status)) return true;
  if (status === 429) {
    const retrySecs = extractRetrySeconds(msg);
    return retrySecs === null || retrySecs <= 15;
  }
  return /503|UNAVAILABLE|high demand|temporarily|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg);
}

const ANALYZE_SYSTEM_INSTRUCTION = `Anda adalah editor instruksional senior & perancang visualisasi kurikulum SMK TJKT, KJD, DDPK, dan KKA untuk simonmurd.com.

Tugas Anda adalah membaca NASKAH LENGKAP artikel modul teori (dan daftar gambar <img> yang sudah ada bila diberikan), lalu merekomendasikan slot diagram SVG yang siap dipakai sebagai Cover Utama maupun pengganti gambar/ilustrasi materi di artikel.

ATURAN REKOMENDASI:
1. Selalu sertakan TEPAT 1 rekomendasi dengan placement="hero" sebagai Cover Utama konsep inti artikel (boleh menggantikan gambar pembuka jika relevan).
2. Jika mode "recommended": sarankan 2 sampai 4 slot total (1 hero + 1..3 inline) untuk sub-bab terpenting.
3. Jika mode "replace-consolidated": artikel memiliki gambar-gambar lama (<img>) yang ingin diganti seluruhnya menjadi SVG modern. Rancang 4 sampai 10 slot SVG (1 hero + 3..9 inline) agar SEMUA nomor gambar [IMG #1..N] tercakup di dalam field replaceImageIndices! Gambar berdekatan yang sejenis (misalnya daftar 4-5 simbol tanda bahaya atau poin berurutan) gabungkan menjadi 1 SVG infografik/skema multi-kartu yang kaya, sementara gambar konsep berbeda diberi slot SVG tersendiri. Pastikan setiap nomor gambar dari daftar <img> masuk ke tepat satu slot.
4. Jika mode "replace-one-to-one": buatkan slot SVG pengganti untuk SETIAP gambar [IMG #1..N] secara individual (1 gambar lama = 1 slot SVG baru, ditambah 1 hero jika gambar #1 bukan hero).
5. Untuk setiap item:
   - diagramStyle WAJIB salah satu dari: "architecture", "layers", "flowchart", "comparison", "timeline", "infographic", "schematic".
   - replaceImageIndices: array bilangan bulat nomor gambar [1..N] yang digantikan oleh SVG ini (isi [] jika bukan mengganti gambar lama atau jika tidak ada gambar lama).
   - insertAfterHint untuk placement="inline" WAJIB berisi kutipan persis 4-8 kata dari subjudul atau kalimat di naskah dekat posisi diagram (kosong "" untuk hero).
   - excerpt WAJIB berisi ringkasan detail & elemen visual konkret dari sub-bab / konteks gambar tersebut (60-220 kata) sehingga generator SVG bisa menggambar simbol, denah, komponen, atau alur dengan akurat.`;

const POLISH_PRO_SYSTEM_INSTRUCTION = `Anda adalah editor buku teks profesional SMK TJKT/KKA & spesialis format HTML bersih untuk simonmurd.com.

Tugas Anda: Mengoreksi naskah artikel HTML agar rapi, profesional, bebas salah ketik (OCR typo), dan terstruktur sempurna TANPA menghilangkan isi materi atau merusak token diagram [[SM_PROTECTED_N]].

ATURAN WAJIB:
1. KOREKSI TYPO & EJAAN:
   - Perbaiki seluruh kesalahan ketik hasil scan/OCR (contoh umum: "Skeria"->"kerja", "keria (63)"->"kerja (K3)", "tenaca"->"tenaga", "Takukan"->"melakukan", "Wakteristik"->"karakteristik", "Cotika"->"ketika", "Casang (overhoul)"->"pasang (overhaul)", "bingan"->"Ringan", "sebe berikut"->"sebagai berikut", "lon Hal"->"longgar. Hal", "Simbauan"->"imbauan", "jarangan"->"larangan", "cimbol"->"simbol", "memdamkan"->"memadamkan", "TK)"->"TKJ)", "sosialiasi"->"sosialisasi", tanda baca/titik/koma/spasi yang terputus).
   - Pada soal pilihan ganda yang terpotong salah (misal opsi b & c terpotong di tengah kalimat), satukan kembali agar soal dan kelima opsi (a–e) utuh dan masuk akal secara tata bahasa.
2. STRUKTUR HTML PRO SEMANTIK:
   - Hanya gunakan tag semantik bersih: <h2>, <h3>, <p>, <ol>, <ol start="...">, <ol type="a">, <ul>, <li>, <strong>, <em>, <code>, <sup>.
   - DILARANG menggunakan <div style="...">, <span style="...">, <font>, <br/> bertumpuk, atau warna inline (#ffa400 / background-color: white).
   - Konsistensikan heading sub-bab utama menjadi <h2> (contoh: <h2>Pendahuluan</h2>, <h2>A. ...</h2>, <h2>B. ...</h2>, <h2>C. ...</h2>, <h2>D. ...</h2>, <h2>Rangkuman</h2>, <h2>Zona Aktivitas</h2>, <h2>Ulangan Akhir Bab 1</h2>) dan sub-poin menjadi <h3> (termasuk melengkapi urutan mis. A., B., C. pada Zona Aktivitas).
   - Gunakan <ol> dan <ol type="a"> bersarang untuk daftar berurut maupun soal pilihan ganda.
   - Tulis satuan luas seperti meter persegi memakai <sup>2</sup> (contoh: 2 m<sup>2</sup>).
3. PERLINDUNGAN TOKEN DIAGRAM (KRITIS):
   - Semua token [[SM_PROTECTED_0]], [[SM_PROTECTED_1]], dst. WAJIB TETAP ADA 100% di output!
   - JANGAN mengubah, menyingkat, atau menghapus nomor token [[SM_PROTECTED_N]] mana pun.
   - Jika daftar metadata menunjukkan ada token diagram yang posisinya salah bab (misalnya "Katalog Simbol K3LH" terletak di atas <h2>D. Simbol dan Tanda Bahaya</h2>), pindahkan token tersebut ke dalam sub-bab yang sesuai (misalnya setelah daftar simbol di dalam bagian D).
   - Jangan menyisakan tag <img ...> lama bila sudah digantikan atau tandai/hapus jika diminta secara eksplisit.`;

const polishResultCache = new Map<
  string,
  { polishedHtml: string; summaryOfFixes: string[] }
>();

function sanitizeAiPolishedMaskedHtml(html: string): string {
  return String(html || '')
    .replace(/<(script|style|iframe|object|embed|form)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*')/gi, '')
    .replace(/<\/?(?:font|span)\b[^>]*>/gi, '')
    .trim();
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>): Promise<T> {
  const maxAttempts = 3;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isTransientGeminiError(err)) {
        const backoffMs = 1100 * attempt + Math.floor(Math.random() * 450);
        console.warn(`[api/svg-theory] Percobaan ke-${attempt} terkena kendala sementara, mencoba ulang dalam ${backoffMs}ms...`);
        await sleep(backoffMs);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

async function callGeminiWithModelFallback<T>(
  routeTag: string,
  invokeWithModel: (modelName: string) => Promise<T>
): Promise<{ result: T; modelUsed: string }> {
  const primaryCooldownUntil = dailyExhaustedModels.get(PRIMARY_TEXT_MODEL) || 0;
  const skipPrimary = primaryCooldownUntil > Date.now();

  if (!skipPrimary) {
    try {
      const result = await callGeminiWithRetry(() => invokeWithModel(PRIMARY_TEXT_MODEL));
      return { result, modelUsed: PRIMARY_TEXT_MODEL };
    } catch (primaryErr) {
      if (isDailyQuotaExhausted(primaryErr)) {
        dailyExhaustedModels.set(PRIMARY_TEXT_MODEL, Date.now() + 15 * 60 * 1000);
      }
      if (!isQuotaOrUnavailableError(primaryErr)) {
        throw primaryErr;
      }
      console.warn(
        `[${routeTag}] Model ${PRIMARY_TEXT_MODEL} terkena batas kuota/kapasitas, beralih ke model cadangan ${FALLBACK_TEXT_MODEL}...`
      );
    }
  }

  const fallbackResult = await callGeminiWithRetry(() =>
    invokeWithModel(FALLBACK_TEXT_MODEL)
  );
  return { result: fallbackResult, modelUsed: FALLBACK_TEXT_MODEL };
}

function sendGeminiErrorResponse(res: express.Response, routeTag: string, err: unknown, fallbackLabel: string) {
  const errorObj = err as { status?: number; statusCode?: number; message?: string };
  const status = Number(errorObj?.status || errorObj?.statusCode || 500);
  const rawMsg = errorObj?.message || 'Terjadi kesalahan saat memanggil Gemini API.';

  console.error(`[${routeTag}] Gemini error:`, status, rawMsg);

  if (status === 401 || status === 403 || /API_KEY|permission|unauthorized/i.test(rawMsg)) {
    res.status(502).json({
      error: 'Kunci Gemini API ditolak atau tidak valid. Periksa kembali GEMINI_API_KEY di Settings > Secrets.',
    });
    return;
  }
  if (status === 429 || /quota|rate|resource_exhausted/i.test(rawMsg)) {
    const isDaily = isDailyQuotaExhausted(err);
    const waitStr = formatIndonesianWaitTime(extractRetrySeconds(rawMsg));
    res.status(429).json({
      error: isDaily
        ? `Kuota harian gratis (Free Tier 20 request/hari) pada kunci Gemini API saat ini sudah habis${waitStr ? ` (reset dalam ${waitStr})` : ''}. Buka Settings > Secrets di AI Studio untuk memakai API key berbayar (billing aktif) agar batas kuota jauh lebih besar, atau tunggu hingga kuota harian di-reset.`
        : `Batas permintaan per menit (kuota) Gemini API sementara tercapai${waitStr ? `. Coba lagi dalam ${waitStr}.` : '. Tunggu sebentar lalu coba lagi.'}`,
    });
    return;
  }
  if (status === 503 || /503|UNAVAILABLE|high demand/i.test(rawMsg)) {
    res.status(503).json({
      error:
        'Server AI Gemini sedang mengalami lonjakan trafik sementara (high demand). Silakan tunggu beberapa detik lalu klik ulang tombol generate.',
    });
    return;
  }
  if (status === 404) {
    res.status(502).json({
      error: 'Model Gemini belum tersedia untuk konfigurasi kunci saat ini.',
    });
    return;
  }

  res.status(502).json({
    error: `${fallbackLabel}: ${rawMsg}`,
  });
}

async function generateTheoryWithModelFallback(ai: GoogleGenAI, userPrompt: string) {
  return callGeminiWithModelFallback('api/svg-theory', (modelName) =>
    ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            conceptSummary: {
              type: Type.STRING,
              description: 'Ringkasan visual diagram dalam 1 kalimat Bahasa Indonesia.',
            },
            diagramType: {
              type: Type.STRING,
              description: 'Nama singkat tipe diagram (mis. Arsitektur Jaringan, Flowchart, Layer Stack).',
            },
            caption: {
              type: Type.STRING,
              description: 'Keterangan gambar informatif untuk bawah diagram (maksimal 14 kata).',
            },
            svgCode: {
              type: Type.STRING,
              description: 'Kode SVG lengkap dari <svg ...> sampai </svg> yang adaptif Light/Dark mode.',
            },
          },
          required: ['conceptSummary', 'diagramType', 'caption', 'svgCode'],
        },
      },
    })
  );
}

async function runArticleAnalysisPlan(params: {
  apiKey: string;
  title: string;
  category: string;
  rawArticle: string;
  analysisScope: AutoSvgScope;
  maxConsolidatedSlots?: number;
}): Promise<{ payload: AnalyzeCacheEntry; modelUsed: string }> {
  const { apiKey, title, category, rawArticle, analysisScope, maxConsolidatedSlots = 10 } = params;
  const cleanText = stripHtmlToTheoryText(rawArticle);
  const detectedImgBlocks = extractImageBlocksFromHtml(rawArticle);

  const effectiveScope: AutoSvgScope =
    analysisScope !== 'recommended' && detectedImgBlocks.length === 0 ? 'recommended' : analysisScope;

  const analyzeCacheKey = createHash('sha256')
    .update(
      `${title}|${category}|${effectiveScope}|${maxConsolidatedSlots}|${detectedImgBlocks.length}|${cleanText.slice(0, 24000)}`
    )
    .digest('hex');

  const cachedAnalysis = analyzeResultCache.get(analyzeCacheKey);
  if (cachedAnalysis) {
    return { payload: cachedAnalysis, modelUsed: 'cache' };
  }

  const imageInventoryText =
    detectedImgBlocks.length > 0 && effectiveScope !== 'recommended'
      ? [
          `Daftar Gambar Lama (<img>) yang Ditemukan (${detectedImgBlocks.length} gambar):`,
          ...detectedImgBlocks.slice(0, 24).map(
            (img) =>
              `[IMG #${img.index}]${img.nearestHeading ? ` Sub-bab: "${img.nearestHeading}"` : ''}${img.alt ? ` Alt: "${img.alt}"` : ''}\n  Teks sebelum: ${img.contextBefore || '-'}\n  Teks sesudah: ${img.contextAfter || '-'}`
          ),
        ].join('\n')
      : '';

  const scopeDirective =
    effectiveScope === 'replace-one-to-one'
      ? `Mode Analisis: replace-one-to-one. WAJIB buatkan SVG pengganti untuk setiap gambar [IMG #1..${Math.min(detectedImgBlocks.length, 20)}] secara individual beserta detail visual konkret di excerpt.`
      : effectiveScope === 'replace-consolidated'
      ? `Mode Analisis: replace-consolidated. WAJIB rencanakan 3 sampai ${maxConsolidatedSlots} slot SVG yang mencakup SELURUH gambar [IMG #1..${detectedImgBlocks.length}] pada field replaceImageIndices (gabungkan gambar berdekatan yang sejenis ke 1 SVG infografik/skema multi-panel, dan pisahkan konsep yang berbeda).`
      : 'Mode Analisis: recommended. Pilih 2 sampai 4 slot diagram SVG terbaik (1 hero + 1..3 inline) yang paling membantu pemahaman siswa.';

  const userPrompt = [
    `Judul Artikel: ${title}`,
    `Kategori / Mapel: ${category}`,
    scopeDirective,
    imageInventoryText,
    `Naskah Artikel Lengkap:\n${cleanText.slice(0, 24000)}`,
    '\nKembalikan hasil perencanaan diagram dalam format JSON sesuai skema.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const { result: response, modelUsed } = await callGeminiWithModelFallback('api/svg-theory/analyze', (modelName) =>
    ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        systemInstruction: ANALYZE_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            articleSummary: {
              type: Type.STRING,
              description: 'Ringkasan inti topik artikel teori dalam 1-2 kalimat Bahasa Indonesia.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  placement: {
                    type: Type.STRING,
                    description: 'Harus bernilai "hero" atau "inline".',
                  },
                  sectionHeading: {
                    type: Type.STRING,
                    description: 'Nama sub-bab atau bagian artikel terkait.',
                  },
                  diagramTitle: {
                    type: Type.STRING,
                    description: 'Judul fokus diagram SVG untuk bagian ini.',
                  },
                  diagramStyle: {
                    type: Type.STRING,
                    description: 'Salah satu dari: architecture, layers, flowchart, comparison, timeline, infographic, schematic.',
                  },
                  replaceImageIndices: {
                    type: Type.ARRAY,
                    items: { type: Type.INTEGER },
                    description: 'Daftar nomor [IMG #] yang digantikan oleh diagram SVG ini (array kosong jika tidak mengganti gambar).',
                  },
                  insertAfterHint: {
                    type: Type.STRING,
                    description: 'Kutipan 4-8 kata persis dari naskah tempat diagram inline disisipkan (kosong untuk hero).',
                  },
                  reason: {
                    type: Type.STRING,
                    description: 'Alasan pedagogis singkat mengapa bagian ini butuh ilustrasi SVG.',
                  },
                  excerpt: {
                    type: Type.STRING,
                    description: 'Ringkasan padat materi & detail objek/ikon visual sub-bab (60-220 kata) sebagai bahan pembuatan SVG.',
                  },
                },
                required: [
                  'placement',
                  'sectionHeading',
                  'diagramTitle',
                  'diagramStyle',
                  'replaceImageIndices',
                  'insertAfterHint',
                  'reason',
                  'excerpt',
                ],
              },
            },
          },
          required: ['articleSummary', 'recommendations'],
        },
      },
    })
  );

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new BloggerFetchError(502, 'Model AI tidak mengembalikan hasil analisis naskah.');
  }

  let parsed: {
    articleSummary?: string;
    recommendations?: Array<{
      placement?: string;
      sectionHeading?: string;
      diagramTitle?: string;
      diagramStyle?: string;
      replaceImageIndices?: number[];
      insertAfterHint?: string;
      reason?: string;
      excerpt?: string;
    }>;
  };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new BloggerFetchError(502, 'Respons analisis AI bukan JSON yang valid. Silakan coba lagi.');
  }

  const validStyles = new Set([
    'architecture',
    'layers',
    'flowchart',
    'comparison',
    'timeline',
    'infographic',
    'schematic',
  ]);
  const maxSlots =
    effectiveScope === 'replace-one-to-one'
      ? Math.max(20, detectedImgBlocks.length + 1)
      : effectiveScope === 'replace-consolidated'
      ? Math.max(4, maxConsolidatedSlots)
      : 5;
  const rawRecs = Array.isArray(parsed.recommendations) ? parsed.recommendations.slice(0, maxSlots) : [];

  let heroAssigned = false;
  const usedImgIndices = new Set<number>();
  const recommendations = rawRecs
    .map((rec, idx) => {
      const wantsHero = rec.placement === 'hero' && !heroAssigned;
      if (wantsHero) heroAssigned = true;
      const placement: 'hero' | 'inline' = wantsHero ? 'hero' : 'inline';
      const styleKey = validStyles.has(String(rec.diagramStyle || '').trim())
        ? String(rec.diagramStyle).trim()
        : 'auto';

      const cleanIndices = Array.isArray(rec.replaceImageIndices)
        ? rec.replaceImageIndices
            .map((n) => Number(n))
            .filter(
              (n) =>
                Number.isInteger(n) &&
                n >= 1 &&
                n <= detectedImgBlocks.length &&
                !usedImgIndices.has(n)
            )
        : [];
      cleanIndices.forEach((n) => usedImgIndices.add(n));

      return {
        id: `slot-${idx + 1}`,
        placement,
        sectionHeading: sanitizePromptText(rec.sectionHeading, 140) || `Bagian ${idx + 1}`,
        diagramTitle: sanitizePromptText(rec.diagramTitle, 180) || title,
        diagramStyle: styleKey,
        replaceImageIndices: cleanIndices,
        insertAfterHint: placement === 'hero' ? '' : sanitizePromptText(rec.insertAfterHint, 160),
        reason: sanitizePromptText(rec.reason, 260) || 'Memvisualisasikan konsep kunci materi teori.',
        excerpt: sanitizePromptText(rec.excerpt, 2400) || cleanText.slice(0, 600),
      };
    })
    .filter((rec) => rec.excerpt.length >= 20);

  if (recommendations.length === 0) {
    throw new BloggerFetchError(502, 'AI belum menemukan bagian materi yang cukup jelas untuk dibuatkan diagram.');
  }

  const analyzePayload: AnalyzeCacheEntry = {
    articleSummary: sanitizePromptText(parsed.articleSummary, 400) || `Analisis materi ${title}`,
    analysisScope: effectiveScope,
    detectedImageCount: detectedImgBlocks.length,
    recommendations,
  };
  setAnalyzeCache(analyzeCacheKey, analyzePayload);
  return { payload: analyzePayload, modelUsed };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const autoSvgDiskCache = await loadAutoSvgCacheFromDisk(AUTO_SVG_CACHE_FILE);
  const inFlightAutoSvg = new Map<string, Promise<AutoSvgCachedEntry>>();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/svg-theory', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio lalu tambahkan GEMINI_API_KEY agar generator SVG AI dapat dijalankan.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = sanitizePromptText((body as Record<string, unknown>).title, 180);
    const content = sanitizePromptText((body as Record<string, unknown>).content, 12000);
    const category = sanitizePromptText((body as Record<string, unknown>).category, 80) || 'Materi Teori TJKT / KKA';
    const diagramStyleKey = sanitizePromptText((body as Record<string, unknown>).diagramStyle, 40) || 'auto';
    const feedback = sanitizePromptText((body as Record<string, unknown>).feedback, 600);

    if (!title || title.length < 3) {
      res.status(400).json({ error: 'Judul artikel teori wajib diisi (minimal 3 karakter).' });
      return;
    }
    if (!content || content.length < 20) {
      res.status(400).json({ error: 'Ringkasan atau isi materi teori wajib diisi (minimal 20 karakter).' });
      return;
    }

    const styleInstruction = ALLOWED_STYLES[diagramStyleKey] || ALLOWED_STYLES.auto;

    const userPrompt = [
      `Judul Artikel Teori: ${title}`,
      `Kategori / Mapel: ${category}`,
      `Gaya Diagram yang Diminta: ${styleInstruction}`,
      `Isi / Ringkasan Materi:\n${content}`,
      feedback
        ? `\nInstruksi Revisi Khusus dari Guru:\n${feedback}\nPastikan revisi ini diterapkan dengan jelas pada diagram SVG.`
        : '',
      '\nBuat diagram konseptual teknis terbaik dalam format JSON sesuai skema. Pastikan semua teks muat nyaman di dalam kotak dan tidak ada garis yang menabrak huruf.',
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const { result: response } = await generateTheoryWithModelFallback(ai, userPrompt);

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model AI tidak mengembalikan konten. Silakan coba ulangi.' });
        return;
      }

      let parsed: {
        conceptSummary?: string;
        diagramType?: string;
        caption?: string;
        svgCode?: string;
      };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: 'Respons AI bukan JSON yang valid. Silakan coba buat ulang.' });
        return;
      }

      if (!parsed.svgCode) {
        res.status(502).json({ error: 'Respons AI belum menyertakan kode SVG. Silakan coba lagi.' });
        return;
      }

      const sanitized = sanitizeTheorySvg(parsed.svgCode);
      const uniqueSvg = scopeSvgDefsIds(sanitized.svg);

      res.json({
        conceptSummary: (parsed.conceptSummary || '').trim() || `Diagram konsep ${title}`,
        diagramType: (parsed.diagramType || '').trim() || 'Diagram Konseptual',
        caption: (parsed.caption || '').trim() || `Ilustrasi konsep ${title}`,
        svg: uniqueSvg,
        viewBox: sanitized.viewBox,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/svg-theory', err, 'Gagal menghasilkan SVG dari AI');
    }
  });

  app.post('/api/svg-theory/analyze', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio lalu tambahkan GEMINI_API_KEY.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = sanitizePromptText((body as Record<string, unknown>).title, 180);
    const rawArticle = sanitizePromptText((body as Record<string, unknown>).content, 250000);
    const category = sanitizePromptText((body as Record<string, unknown>).category, 80) || 'Materi Teori TJKT / KKA';
    const rawScope = sanitizePromptText((body as Record<string, unknown>).analysisScope, 40);
    const analysisScope: AutoSvgScope =
      rawScope === 'replace-one-to-one'
        ? 'replace-one-to-one'
        : rawScope === 'replace-consolidated'
        ? 'replace-consolidated'
        : 'recommended';
    const cleanText = stripHtmlToTheoryText(rawArticle);

    if (!title || title.length < 3) {
      res.status(400).json({ error: 'Judul artikel teori wajib diisi (minimal 3 karakter).' });
      return;
    }
    if (!cleanText || cleanText.length < 60) {
      res.status(400).json({ error: 'Naskah artikel terlalu pendek untuk dianalisis (minimal 60 karakter teks materi).' });
      return;
    }

    try {
      const { payload } = await runArticleAnalysisPlan({
        apiKey,
        title,
        category,
        rawArticle,
        analysisScope,
        maxConsolidatedSlots: 12,
      });
      res.json(payload);
    } catch (err: unknown) {
      if (err instanceof BloggerFetchError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      sendGeminiErrorResponse(res, 'api/svg-theory/analyze', err, 'Gagal menganalisis naskah artikel');
    }
  });

  app.post('/api/svg-theory/fetch-url', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawUrl = sanitizePromptText((body as Record<string, unknown>).url, 1000);

    try {
      const extracted = await fetchSafeBloggerPostHtml(rawUrl);
      res.json(extracted);
    } catch (err: unknown) {
      if (err instanceof BloggerFetchError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      const msg = err instanceof Error ? err.message : 'Gagal mengambil konten dari link artikel.';
      const status =
        /wajib diisi|tidak valid|protokol|kredensial|tidak diizinkan|hanya link artikel|bukan halaman/i.test(msg)
          ? 400
          : 502;
      res.status(status).json({ error: msg });
    }
  });

  function applyPublicAutoSvgCors(req: express.Request, res: express.Response): boolean {
    const origin = req.headers.origin;
    const reqHost = req.headers.host;
    if (origin) {
      if (!isAllowedBloggerCorsOrigin(origin, reqHost)) {
        return false;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      res.setHeader('Access-Control-Max-Age', '86400');
    }
    return true;
  }

  app.options('/api/public/auto-svg', (req, res) => {
    if (!applyPublicAutoSvgCors(req, res)) {
      res.status(403).json({ error: 'Origin tidak diizinkan untuk endpoint Auto-SVG publik.' });
      return;
    }
    res.status(204).end();
  });

  app.get('/api/public/auto-svg/cache-stats', (req, res) => {
    applyPublicAutoSvgCors(req, res);
    res.json({
      ok: true,
      cachedArticles: autoSvgDiskCache.size,
      entries: Array.from(autoSvgDiskCache.values()).map((e) => ({
        postUrl: e.postUrl,
        title: e.title,
        scope: e.scope,
        svgCount: e.replacements.length,
        updatedAt: e.updatedAt,
      })),
    });
  });

  app.post('/api/public/auto-svg', async (req, res) => {
    if (!applyPublicAutoSvgCors(req, res)) {
      res.status(403).json({ error: 'Origin tidak diizinkan. Gunakan simonmurd.com atau blogspot.com.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawPostUrl = sanitizePromptText((body as Record<string, unknown>).postUrl, 1000);
    const scope = normalizeAutoSvgScope((body as Record<string, unknown>).scope);
    const refresh = Boolean((body as Record<string, unknown>).refresh);

    let canonicalUrl = '';
    try {
      canonicalUrl = canonicalizeBloggerUrl(rawPostUrl);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'URL artikel Blogger tidak valid.';
      res.status(400).json({ error: msg });
      return;
    }

    try {
      const extracted = await fetchSafeBloggerPostHtml(canonicalUrl);

      if (extracted.hasGoogleSheet) {
        res.json({
          ok: true,
          cached: true,
          skippedReason: 'google-sheet',
          postUrl: canonicalUrl,
          title: extracted.title,
          removeHeroImage: false,
          detectedImageCount: extracted.imageCount,
          replacements: [],
        });
        return;
      }

      const imageSources = extracted.detectedImages.map((img) => img.src);
      const cacheKey = computeAutoSvgCacheKey(canonicalUrl, scope, imageSources);

      if (!refresh) {
        const cachedEntry = autoSvgDiskCache.get(cacheKey);
        if (cachedEntry) {
          res.json({
            ok: true,
            cached: true,
            ...cachedEntry,
          });
          return;
        }
      }

      if (extracted.imageCount === 0 && extracted.hasExistingAiDiagram) {
        res.json({
          ok: true,
          cached: true,
          skippedReason: 'already-svg',
          postUrl: canonicalUrl,
          title: extracted.title,
          removeHeroImage: false,
          detectedImageCount: 0,
          replacements: [],
        });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'GEMINI_API_KEY belum dikonfigurasi di server.',
        });
        return;
      }

      let pending = !refresh ? inFlightAutoSvg.get(cacheKey) : undefined;
      if (!pending) {
        pending = (async (): Promise<AutoSvgCachedEntry> => {
          const ai = new GoogleGenAI({
            apiKey,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              },
            },
          });

          const effectiveMaxConsolidated =
            extracted.imageCount <= 0
              ? 1
              : extracted.hasExistingAiDiagram
              ? Math.min(5, extracted.imageCount)
              : Math.min(5, Math.max(3, Math.ceil(extracted.imageCount * 0.65)));
          const effectiveScope: AutoSvgScope =
            extracted.imageCount === 0 ? 'recommended' : scope;

          const { payload: plan, modelUsed: planModel } = await runArticleAnalysisPlan({
            apiKey,
            title: extracted.title,
            category: extracted.suggestedCategory,
            rawArticle: extracted.postBodyHtml,
            analysisScope: effectiveScope,
            maxConsolidatedSlots: effectiveMaxConsolidated,
          });

          const slotsToRender =
            extracted.imageCount === 0
              ? plan.recommendations.slice(0, 1)
              : effectiveScope === 'replace-one-to-one'
              ? plan.recommendations.slice(0, 10)
              : plan.recommendations.slice(0, effectiveMaxConsolidated);

          const replacements: AutoSvgReplacementItem[] = [];
          let lastModelUsed = planModel;

          for (let batchStart = 0; batchStart < slotsToRender.length; batchStart += 3) {
            const batch = slotsToRender.slice(batchStart, batchStart + 3);
            const batchResults = await Promise.all(
              batch.map(async (slot) => {
                const styleInstruction = ALLOWED_STYLES[slot.diagramStyle] || ALLOWED_STYLES.auto;
                const userPrompt = [
                  `Judul Artikel Teori: ${slot.diagramTitle}`,
                  `Kategori / Mapel: ${extracted.suggestedCategory}`,
                  `Gaya Diagram yang Diminta: ${styleInstruction}`,
                  `Isi / Ringkasan Materi:\n${slot.excerpt}`,
                  '\nBuat diagram konseptual teknis terbaik dalam format JSON sesuai skema. Pastikan semua teks muat nyaman di dalam kotak dan tidak ada garis yang menabrak huruf.',
                ].join('\n\n');

                const { result: svgResp, modelUsed } = await generateTheoryWithModelFallback(ai, userPrompt);
                lastModelUsed = modelUsed;
                const rawJson = svgResp.text?.trim();
                if (!rawJson) return null;
                let parsedSvg: { caption?: string; svgCode?: string } = {};
                try {
                  parsedSvg = JSON.parse(rawJson);
                } catch {
                  return null;
                }
                if (!parsedSvg.svgCode) return null;

                const sanitized = sanitizeTheorySvg(parsedSvg.svgCode);
                const uniqueSvg = scopeSvgDefsIds(sanitized.svg);

                return {
                  id: slot.id,
                  placement: slot.placement,
                  sectionHeading: slot.sectionHeading,
                  diagramTitle: slot.diagramTitle,
                  diagramStyle: slot.diagramStyle,
                  caption: (parsedSvg.caption || '').trim() || `Ilustrasi konsep ${slot.diagramTitle}`,
                  replaceImageIndices: slot.replaceImageIndices || [],
                  insertAfterHint: slot.insertAfterHint || '',
                  svg: uniqueSvg,
                } satisfies AutoSvgReplacementItem;
              })
            );

            for (const item of batchResults) {
              if (item) replacements.push(item);
            }
          }

          if (replacements.length === 0) {
            throw new BloggerFetchError(502, 'AI gagal menghasilkan SVG untuk artikel ini.');
          }

          const hasHeroSlotCoveringImg1 = replacements.some(
            (r) => r.placement === 'hero' && (r.replaceImageIndices.includes(1) || extracted.imageCount > 0)
          );

          const entry: AutoSvgCachedEntry = {
            cacheKey,
            postUrl: canonicalUrl,
            title: extracted.title,
            scope: effectiveScope,
            removeHeroImage: hasHeroSlotCoveringImg1,
            detectedImageCount: extracted.imageCount,
            replacements,
            updatedAt: new Date().toISOString(),
            modelUsed: lastModelUsed,
          };

          autoSvgDiskCache.set(cacheKey, entry);
          await saveAutoSvgCacheToDisk(AUTO_SVG_CACHE_FILE, autoSvgDiskCache);
          return entry;
        })();

        inFlightAutoSvg.set(cacheKey, pending);
      }

      try {
        const resultEntry = await pending;
        res.json({
          ok: true,
          cached: false,
          ...resultEntry,
        });
      } finally {
        if (inFlightAutoSvg.get(cacheKey) === pending) {
          inFlightAutoSvg.delete(cacheKey);
        }
      }
    } catch (err: unknown) {
      if (err instanceof BloggerFetchError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      sendGeminiErrorResponse(res, 'api/public/auto-svg', err, 'Gagal memproses Auto-SVG artikel');
    }
  });

  app.post('/api/svg-theory/polish-pro', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio lalu tambahkan GEMINI_API_KEY.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = sanitizePromptText((body as Record<string, unknown>).title, 180) || 'Artikel Teori';
    const category =
      sanitizePromptText((body as Record<string, unknown>).category, 80) || 'Materi Teori TJKT / KKA';
    const rawHtml = sanitizePromptText((body as Record<string, unknown>).html, 350000);
    const removeRemainingImages = Boolean((body as Record<string, unknown>).removeRemainingImages);

    if (!rawHtml || rawHtml.length < 40) {
      res.status(400).json({ error: 'Naskah HTML artikel terlalu pendek untuk dirapikan.' });
      return;
    }

    // 1. Structural normalization first (preserves SVGs, groups lists, strips messy spans)
    let baseHtml = rawHtml;
    if (removeRemainingImages) {
      const imgs = extractImageBlocksFromHtml(baseHtml);
      if (imgs.length > 0) {
        const sortedDesc = [...imgs].sort((a, b) => b.start - a.start);
        for (const b of sortedDesc) {
          baseHtml = baseHtml.slice(0, b.start) + baseHtml.slice(b.end);
        }
      }
    }

    const preCleaned = normalizeBloggerHtmlToPro(baseHtml);
    const { maskedHtml, blocks } = extractProtectedBlocks(preCleaned.html);

    const cacheKey = createHash('sha256')
      .update(`${title}|${category}|${blocks.length}|${maskedHtml}`)
      .digest('hex');

    const cached = polishResultCache.get(cacheKey);
    if (cached) {
      res.json({
        polishedHtml: cached.polishedHtml,
        summaryOfFixes: cached.summaryOfFixes,
        stats: preCleaned.stats,
      });
      return;
    }

    const blockMetadata = blocks.map((blk, i) => {
      const aria = blk.match(/\baria-label=["']([^"']+)["']/i)?.[1] || '';
      const role = blk.match(/\bdata-sm-role=["']([^"']+)["']/i)?.[1] || '';
      return `[[SM_PROTECTED_${i}]]: ${role ? `[SVG ${role}] ` : ''}${aria || 'Blok Terlindung'}`;
    });

    const userPrompt = [
      `Judul Artikel: ${title}`,
      `Kategori / Mapel: ${category}`,
      blockMetadata.length > 0
        ? `Daftar Token Terlindung (WAJIB dipertahankan semua di output):\n${blockMetadata.join('\n')}`
        : '',
      `HTML Artikel yang Perlu Dikoreksi & Dirapikan Jadi Pro:\n${maskedHtml.slice(0, 32000)}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const { result: response } = await callGeminiWithModelFallback('api/svg-theory/polish-pro', (modelName) =>
        ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction: POLISH_PRO_SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                polishedMaskedHtml: {
                  type: Type.STRING,
                  description:
                    'HTML artikel utuh yang sudah dikoreksi typo OCR, dirapikan heading/list-nya, dan TETAP menyertakan semua token [[SM_PROTECTED_N]].',
                },
                summaryOfFixes: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3-6 poin ringkas perbaikan yang dilakukan (ejaan, struktur heading, posisi diagram, daftar/soal).',
                },
              },
              required: ['polishedMaskedHtml', 'summaryOfFixes'],
            },
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'Model AI tidak mengembalikan hasil perbaikan HTML.' });
        return;
      }

      let parsed: { polishedMaskedHtml?: string; summaryOfFixes?: string[] };
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: 'Respons perbaikan HTML AI bukan JSON valid.' });
        return;
      }

      let safeMasked = sanitizeAiPolishedMaskedHtml(parsed.polishedMaskedHtml || '');
      if (!safeMasked || safeMasked.length < 40) {
        res.status(502).json({ error: 'Hasil HTML Pro dari AI kosong atau terlalu pendek.' });
        return;
      }

      // Safety guarantee: ensure NO protected diagram/deck token was dropped
      const missingTokens: string[] = [];
      for (let i = 0; i < blocks.length; i++) {
        const token = `[[SM_PROTECTED_${i}]]`;
        if (!safeMasked.includes(token)) {
          missingTokens.push(token);
        }
      }
      if (missingTokens.length > 0) {
        // Prepend hero-like token 0 if missing, append others cleanly
        for (const tok of missingTokens) {
          if (tok === '[[SM_PROTECTED_0]]') {
            safeMasked = `${tok}\n\n${safeMasked}`;
          } else {
            safeMasked = `${safeMasked}\n\n${tok}`;
          }
        }
      }

      const finalHtml = restoreProtectedBlocks(safeMasked, blocks);
      const finalStats = {
        ...preCleaned.stats,
        diagramsPreserved: (finalHtml.match(/\bsm-ai-diagram\b/gi) || []).length,
        imagesRemaining: (finalHtml.match(/<img\b/gi) || []).length,
      };
      const summaryOfFixes = Array.isArray(parsed.summaryOfFixes)
        ? parsed.summaryOfFixes.map((s) => sanitizePromptText(s, 200)).filter(Boolean).slice(0, 8)
        : ['Struktur HTML semantik & tipografi Pro dirapikan.'];

      if (polishResultCache.size >= 25) {
        const oldest = polishResultCache.keys().next().value;
        if (oldest) polishResultCache.delete(oldest);
      }
      polishResultCache.set(cacheKey, { polishedHtml: finalHtml, summaryOfFixes });

      res.json({
        polishedHtml: finalHtml,
        summaryOfFixes,
        stats: finalStats,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/svg-theory/polish-pro', err, 'Gagal merapikan artikel Pro dengan AI');
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server berjalan pada http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
