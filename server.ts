import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import dns from 'node:dns/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  sharedAiKeyPool,
  callOpenAiChatRaw,
  callClaudeMessagesRaw,
} from './server/aiKeyPool.ts';
import { runMultiAgentOrchestration } from './server/agentOrchestrator.ts';
import { runKepalaAgenConversation } from './server/agentChatRouter.ts';
import {
  buildBelow100QueuePayloads,
  buildDasarTjktFaseEQueuePayloads,
  buildKkaFaseFQueuePayloads,
  buildKkaUmumFaseFQueuePayloads,
  sharedBackgroundQueueEngine,
} from './server/agentQueueEngine.ts';
import { verifyOwnerOrCronRequest } from './server/ownerRouteAuth.ts';
import { generateCompleteFaseFChapter } from './server/faseFGenerator.ts';
import {
  buildNewPostIdFromLegacy,
  runFiveGateErlanggaPipeline,
  type FiveGateLegacySource,
  type LegacyEditionOutputMode,
} from './server/fiveGatePipeline.ts';
import { fetchAllBloggerXmlFeedPages } from './server/bloggerXmlArchive.ts';
import { sanitizeTheorySvg } from './src/utils/svgSanitizer.ts';
import {
  stripHtmlToTheoryText,
  extractImageBlocksFromHtml,
} from './src/utils/articleDiagramAssembler.ts';
import {
  validateBloggerPostUrl,
  isPrivateOrReservedIp,
  extractBloggerPostFromHtml,
  inferTheoryCategory,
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
import {
  runDeterministicErlanggaAudit,
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
  auditRawBloggerPostHtml,
} from './src/utils/cmsQaAudit.ts';
import {
  normalizeGeneratedBankSoal,
  parsePraktikStringToTasks,
} from './src/utils/bankSoalGenerator.ts';
import {
  MalformedAiJsonError,
  applyTargetedEditPatch,
  normalizeSubBabCode,
  parseStructuredJsonObject,
  type TargetedEditPatch,
} from './src/utils/targetedEditMerge.ts';
import type {
  AuditNoteCategory,
  ErlanggaAuditNote,
  ErlanggaCmsPost,
  ProBloggerAuditReport,
} from './src/types/erlanggaCms.ts';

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
const FALLBACK_TEXT_MODEL = 'gemini-3.5-flash-lite';
const AUTO_SVG_CACHE_FILE = path.resolve(__dirname, '.cache', 'auto-svg-cache.json');
const dailyExhaustedModels = new Map<string, { until: number; lastError: unknown }>();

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
  if (err instanceof MalformedAiJsonError) return err.retryable;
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

function buildCmsThinkingAndTokenConfig(modelName: string, maxOutputTokens = 8192) {
  return {
    maxOutputTokens,
    ...(modelName.startsWith('gemini-4')
      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
      : {}),
  };
}

function assertValidFinishAndText(
  response: { text?: string; candidates?: Array<{ finishReason?: unknown }> },
  emptyMsg: string,
  maxTokensMsg: string
): string {
  const finishReason = String(response.candidates?.[0]?.finishReason || '');
  const raw = response.text?.trim() || '';
  if (finishReason === 'RECITATION') {
    throw new MalformedAiJsonError(
      'Model menahan output karena terlalu mirip teks sumber. Coba gunakan instruksi yang lebih spesifik.',
      false
    );
  }
  if (!raw) {
    throw new MalformedAiJsonError(emptyMsg, false);
  }
  if (finishReason === 'MAX_TOKENS') {
    throw new MalformedAiJsonError(maxTokensMsg, false);
  }
  return raw;
}

function markModelDailyExhausted(modelName: string, err: unknown) {
  const rawMsg = String((err as { message?: string })?.message || '');
  const retrySecs = extractRetrySeconds(rawMsg);
  const cooldownMs =
    retrySecs && retrySecs > 0
      ? Math.min(15 * 60 * 1000, Math.max(60 * 1000, retrySecs * 1000))
      : 15 * 60 * 1000;
  dailyExhaustedModels.set(modelName, {
    until: Date.now() + cooldownMs,
    lastError: err,
  });
}

const modelHighDemandUntil = new Map<string, number>();

function isHighDemandModelSpike(err: unknown): boolean {
  const errorObj = (err && typeof err === 'object' ? err : {}) as {
    status?: number;
    statusCode?: number;
    message?: string;
  };
  const status = Number(errorObj.status || errorObj.statusCode || 0);
  const msg = String(errorObj.message || '');
  return (
    (status === 503 || /\b503\b|UNAVAILABLE/i.test(msg)) &&
    /high demand|temporarily overloaded|overloaded|model is currently experiencing/i.test(msg)
  );
}

function orderCandidatesByRecentHealth(candidates: string[]): string[] {
  const now = Date.now();
  const healthy: string[] = [];
  const congested: string[] = [];
  for (const modelName of candidates) {
    const until = modelHighDemandUntil.get(modelName) || 0;
    if (until > now) {
      congested.push(modelName);
    } else {
      if (until > 0) modelHighDemandUntil.delete(modelName);
      healthy.push(modelName);
    }
  }
  return [...healthy, ...congested];
}

async function callGeminiWithRetry<T>(fn: () => Promise<T>, routeTag = 'api/gemini'): Promise<T> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isTransientGeminiError(err)) {
        const backoffMs = 650 * attempt + Math.floor(Math.random() * 350);
        console.info(
          `[${routeTag}] Percobaan ke-${attempt} terkena kendala sementara, mencoba ulang dalam ${backoffMs}ms...`
        );
        await sleep(backoffMs);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callGeminiWithModelFallback<T>(
  routeTag: string,
  invokeWithModel: (ai: GoogleGenAI, modelName: string) => Promise<T>
): Promise<{ result: T; modelUsed: string }> {
  const candidates = orderCandidatesByRecentHealth([PRIMARY_TEXT_MODEL, FALLBACK_TEXT_MODEL]);
  let lastError: unknown;
  let cooldownError: unknown;

  for (const modelName of candidates) {
    const cooldown = dailyExhaustedModels.get(modelName);
    if (cooldown && cooldown.until > Date.now()) {
      cooldownError = cooldown.lastError;
      continue;
    }
    try {
      const { result } = await sharedAiKeyPool.executeWithRotation({
        provider: 'gemini',
        onFailover: (trace) => console.info(`[${routeTag}:${modelName}] ${trace.message}`),
        runner: ({ apiKey }) =>
          callGeminiWithRetry(
            () => invokeWithModel(createGeminiClient(apiKey), modelName),
            `${routeTag}:${modelName}`
          ),
      });
      modelHighDemandUntil.delete(modelName);
      return { result, modelUsed: modelName };
    } catch (err) {
      lastError = err;
      if (isDailyQuotaExhausted(err)) {
        markModelDailyExhausted(modelName, err);
      } else if (isHighDemandModelSpike(err)) {
        modelHighDemandUntil.set(modelName, Date.now() + 25_000);
      }
      if (!isQuotaOrUnavailableError(err)) {
        throw err;
      }
      console.info(
        `[${routeTag}] Model ${modelName} terkena batas kuota/kapasitas sementara, beralih ke model cadangan berikutnya...`
      );
    }
  }

  if (lastError !== undefined) {
    throw lastError;
  }
  if (cooldownError !== undefined) {
    throw cooldownError;
  }
  const quotaErr = new Error('Kuota Gemini API harian sementara penuh. Silakan coba beberapa saat lagi.') as Error & {
    status: number;
  };
  quotaErr.status = 429;
  throw quotaErr;
}

function sendGeminiErrorResponse(res: express.Response, routeTag: string, err: unknown, fallbackLabel: string) {
  const errorObj = (err && typeof err === 'object' ? err : {}) as {
    status?: number;
    statusCode?: number;
    message?: string;
  };
  const status = Number(errorObj.status || errorObj.statusCode || 500);
  const rawMsg =
    typeof err === 'string' && err.trim()
      ? err
      : errorObj.message || 'Terjadi kesalahan saat memanggil Gemini API.';

  if (err instanceof MalformedAiJsonError) {
    console.info(`[${routeTag}] Malformed AI JSON:`, err.message);
    res.status(502).json({ error: err.message });
    return;
  }

  if (
    status === 429 ||
    status === 503 ||
    /quota|rate|resource_exhausted|UNAVAILABLE|high demand/i.test(rawMsg)
  ) {
    console.info(`[${routeTag}] Gemini quota/capacity (${status}):`, rawMsg.slice(0, 260));
  } else {
    console.error(`[${routeTag}] Gemini error:`, status, rawMsg);
  }

  if (status === 401 || status === 403 || /API_KEY|permission|unauthorized/i.test(rawMsg)) {
    res.status(502).json({
      error: 'Kunci Gemini API ditolak atau tidak valid. Periksa kembali GEMINI_API_KEY di Settings > Secrets.',
    });
    return;
  }
  if (status === 429 || /quota|rate|resource_exhausted/i.test(rawMsg)) {
    const isDaily = isDailyQuotaExhausted(err);
    const waitStr = formatIndonesianWaitTime(extractRetrySeconds(rawMsg));
    const limitMatch = rawMsg.match(/limit:\s*(\d+)/i)?.[1];
    const modelMatch = rawMsg.match(/model:\s*([a-z0-9._-]+)/i)?.[1];
    const quotaDetail = limitMatch
      ? `${limitMatch} request/hari${modelMatch ? ` pada ${modelMatch}` : ''}`
      : 'Free Tier';
    res.status(429).json({
      error: isDaily
        ? `Kuota harian gratis (${quotaDetail}) pada kunci Gemini API saat ini sudah habis${waitStr ? ` (reset dalam ${waitStr})` : ''}. Buka Settings > Secrets di AI Studio untuk memakai API key berbayar (billing aktif) agar batas kuota jauh lebih besar, atau tunggu hingga kuota harian di-reset.`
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

async function generateTheoryWithModelFallback(userPrompt: string) {
  return callGeminiWithModelFallback('api/svg-theory', async (ai, modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        ...buildCmsThinkingAndTokenConfig(modelName, 6144),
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
    });

    const rawText = assertValidFinishAndText(
      response,
      'Model AI tidak mengembalikan konten diagram SVG. Silakan coba ulangi.',
      'Diagram SVG terlalu kompleks sehingga terpotong batas output AI. Coba ringkas teks input atau ulangi.'
    );

    const parsed = parseStructuredJsonObject<{
      conceptSummary?: string;
      diagramType?: string;
      caption?: string;
      svgCode?: string;
    }>(rawText, 'Respons SVG AI bukan JSON yang valid. Silakan coba buat ulang.');

    let candidateSvg = String(parsed.svgCode || '').trim();
    if (!candidateSvg) {
      throw new MalformedAiJsonError('Respons AI belum menyertakan kode SVG. Silakan coba lagi.', true);
    }

    // Repair truncated closing </svg> if opening <svg ...> and geometric elements exist
    if (/<svg\b/i.test(candidateSvg) && !/<\/svg>/i.test(candidateSvg)) {
      candidateSvg = `${candidateSvg}</svg>`;
    }

    let sanitized: { svg: string; viewBox: string };
    try {
      sanitized = sanitizeTheorySvg(candidateSvg);
    } catch (svgErr: unknown) {
      const msg = svgErr instanceof Error ? svgErr.message : 'Respons tidak memuat elemen <svg> yang valid.';
      throw new MalformedAiJsonError(msg, true);
    }

    return {
      conceptSummary: (parsed.conceptSummary || '').trim(),
      diagramType: (parsed.diagramType || '').trim(),
      caption: (parsed.caption || '').trim(),
      svg: scopeSvgDefsIds(sanitized.svg),
      viewBox: sanitized.viewBox,
    };
  });
}

async function runArticleAnalysisPlan(params: {
  title: string;
  category: string;
  rawArticle: string;
  analysisScope: AutoSvgScope;
  maxConsolidatedSlots?: number;
}): Promise<{ payload: AnalyzeCacheEntry; modelUsed: string }> {
  const { title, category, rawArticle, analysisScope, maxConsolidatedSlots = 10 } = params;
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

  const { result: parsed, modelUsed } = await callGeminiWithModelFallback('api/svg-theory/analyze', async (ai, modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: userPrompt,
      config: {
        ...buildCmsThinkingAndTokenConfig(modelName, 6144),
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
    });
    const rawText = assertValidFinishAndText(
      response,
      'Model AI tidak mengembalikan hasil analisis naskah.',
      'Hasil analisis naskah terlalu panjang dan terpotong.'
    );
    return parseStructuredJsonObject<{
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
    }>(rawText, 'Respons analisis AI bukan JSON yang valid. Silakan coba lagi.');
  });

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
  app.use(express.json({ limit: '4mb' }));

  const autoSvgDiskCache = await loadAutoSvgCacheFromDisk(AUTO_SVG_CACHE_FILE);
  const inFlightAutoSvg = new Map<string, Promise<AutoSvgCachedEntry>>();

  app.get('/api/health', (_req, res) => {
    const slots = sharedAiKeyPool.getStatusSnapshot();
    const queueSnap = sharedBackgroundQueueEngine.getStateSnapshot();
    res.json({
      ok: true,
      geminiConfigured: sharedAiKeyPool.hasAnyConfiguredKey('gemini'),
      openaiConfigured: sharedAiKeyPool.hasAnyConfiguredKey('openai'),
      claudeConfigured: sharedAiKeyPool.hasAnyConfiguredKey('claude'),
      configuredKeyCount: slots.filter((s) => s.configuredOnServer).length,
      backgroundQueueActive: !queueSnap.control.isPaused,
      adaptivePacingMode: queueSnap.control.pacingMode || 'normal',
    });
  });

  // Centralized Owner-Only Gate for all private /api/* routes.
  // Public Blogger widget endpoints (/api/public/auto-svg*) remain CORS-allowlisted.
  // Headless cron endpoints (/api/agent/queue/status & /api/agent/queue/process-batch) accept Owner ID Token OR AGENT_QUEUE_SECRET.
  app.use('/api', async (req, res, next) => {
    if (req.path === '/health' || req.path.startsWith('/public/auto-svg')) {
      next();
      return;
    }
    const allowCronSecret =
      req.path === '/agent/queue/status' || req.path === '/agent/queue/process-batch';
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }
    next();
  });

  app.get('/api/ai/keys/status', (req, res) => {
    const rawDisabled = typeof req.query.disabled === 'string' ? req.query.disabled : '';
    const disabledSet = new Set(
      rawDisabled
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    res.json({
      ok: true,
      slots: sharedAiKeyPool.getStatusSnapshot(disabledSet),
      workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSet),
    });
  });

  app.get('/api/ai/keys/workforce', (req, res) => {
    const rawDisabled = typeof req.query.disabled === 'string' ? req.query.disabled : '';
    const disabledSet = new Set(
      rawDisabled
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    res.json({
      ok: true,
      workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSet),
      slots: sharedAiKeyPool.getStatusSnapshot(disabledSet),
    });
  });

  app.post('/api/ai/keys/test', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const disabledList = Array.isArray(body.disabledKeySlots)
      ? body.disabledKeySlots.map(String)
      : [];
    const disabledSet = new Set(disabledList);
    const slots = await sharedAiKeyPool.testAllConfiguredKeys(disabledSet);
    res.json({
      ok: true,
      slots,
      workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSet),
    });
  });

  app.post('/api/ai/openai/chat', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const prompt = sanitizePromptText(body.prompt, 16000);
    const systemPrompt = sanitizePromptText(body.systemPrompt, 4000);
    const model = sanitizePromptText(body.model, 80) || 'gpt-4o-mini';
    const jsonMode = Boolean(body.jsonMode);
    const disabledSet = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!prompt || prompt.length < 2) {
      res.status(400).json({ error: 'Prompt OpenAI wajib diisi.' });
      return;
    }

    try {
      const result = await sharedAiKeyPool.executeAcrossSmartPool({
        preferredProvider: 'openai',
        allowCrossProviderFailover: true,
        disabledSlots: disabledSet,
        systemPrompt: systemPrompt || undefined,
        userPrompt: prompt,
        jsonMode,
      });
      res.json({
        ok: true,
        provider: result.provider,
        engine: result.engine,
        slotId: result.slotId,
        model: result.model,
        text: result.text,
      });
    } catch (err: unknown) {
      const status = Number((err as { status?: number })?.status || 502);
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi OpenAI/Smart AI proxy.';
      res.status(status >= 400 && status < 600 ? status : 502).json({ error: msg });
    }
  });

  app.post('/api/ai/claude/messages', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const prompt = sanitizePromptText(body.prompt, 16000);
    const systemPrompt = sanitizePromptText(body.systemPrompt, 4000);
    const disabledSet = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!prompt || prompt.length < 2) {
      res.status(400).json({ error: 'Prompt Claude AI wajib diisi.' });
      return;
    }

    try {
      const result = await sharedAiKeyPool.executeAcrossSmartPool({
        preferredProvider: 'claude',
        allowCrossProviderFailover: true,
        disabledSlots: disabledSet,
        systemPrompt: systemPrompt || undefined,
        userPrompt: prompt,
      });
      res.json({
        ok: true,
        provider: result.provider,
        engine: result.engine,
        slotId: result.slotId,
        model: result.model,
        text: result.text,
      });
    } catch (err: unknown) {
      const status = Number((err as { status?: number })?.status || 502);
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi Claude/Smart AI proxy.';
      res.status(status >= 400 && status < 600 ? status : 502).json({ error: msg });
    }
  });

  app.post('/api/agent/orchestrate', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const command = sanitizePromptText(body.command, 1500);
    const posts = Array.isArray(body.posts) ? (body.posts as ErlanggaCmsPost[]) : [];
    const activePostId = sanitizePromptText(body.activePostId, 128) || undefined;
    const autoPilot = Boolean(body.autoPilot);
    const legacyPosts = Array.isArray(body.legacyPosts)
      ? (body.legacyPosts as FiveGateLegacySource[]).slice(0, 20)
      : [];
    const rawLegacyOutputMode = typeof body.legacyOutputMode === 'string' ? body.legacyOutputMode : '';
    const legacyOutputMode: LegacyEditionOutputMode | undefined =
      rawLegacyOutputMode === 'new_post_from_archive' ||
      rawLegacyOutputMode === 'update_legacy_post'
        ? rawLegacyOutputMode
        : undefined;
    const targetChapterIds = Array.isArray(body.targetChapterIds)
      ? body.targetChapterIds.map(String).filter(Boolean).slice(0, 60)
      : undefined;
    const rawScanMode = typeof body.scanMode === 'string' ? body.scanMode : '';
    const scanMode =
      rawScanMode === 'auto_loop_100' ||
      rawScanMode === 'audit_below_100' ||
      rawScanMode === 'apply_suggestion'
        ? rawScanMode
        : undefined;
    const allowCrossProviderFailover = body.allowCrossProviderFailover !== false;
    const disabledSet = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!command || command.length < 4) {
      res.status(400).json({ error: 'Perintah untuk Kepala Agen AI CMS wajib diisi (minimal 4 karakter).' });
      return;
    }
    if (
      posts.length === 0 &&
      legacyPosts.length === 0 &&
      !autoPilot &&
      !/\b(fase\s*f|buku\s*[1-6]|45\s*bab|59\s*bab|14\s*bab|kka|kerangka\s*kurikulum)\b/i.test(command)
    ) {
      res.status(400).json({ error: 'Daftar bab CMS tidak boleh kosong.' });
      return;
    }

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no');

    const abortController = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    const emit = (event: unknown) => {
      if (!res.writableEnded) {
        res.write(`${JSON.stringify(event)}\n`);
      }
    };

    try {
      await runMultiAgentOrchestration({
        command,
        posts,
        activePostId,
        autoPilot,
        legacyPosts,
        legacyOutputMode,
        targetChapterIds,
        scanMode,
        disabledSlots: disabledSet,
        allowCrossProviderFailover,
        svgSystemInstruction: SYSTEM_INSTRUCTION,
        scopeSvgDefsIds,
        signal: abortController.signal,
        emit,
      });
    } catch (err: unknown) {
      emit({
        type: 'error',
        message: err instanceof Error ? err.message : 'Kepala Agen AI CMS mengalami kegagalan eksekusi.',
      });
    } finally {
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  // Contextual conversational AI + automatic intent router for Kepala Agen AI CMS
  app.post('/api/agent/chat', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: false });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const message = sanitizePromptText(body.message, 2500);
    if (!message || message.length < 2) {
      res.status(400).json({ error: 'Pesan untuk Kepala Agen AI CMS tidak boleh kosong.' });
      return;
    }

    const posts = Array.isArray(body.posts) ? (body.posts as ErlanggaCmsPost[]).slice(0, 120) : [];
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role?: string; content?: string; intent?: string; speakerRole?: string }>)
          .slice(-12)
          .map((m) => ({
            role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
            content: sanitizePromptText(m.content, 1200),
            intent: (m.intent === 'execute_command' ||
            m.intent === 'queue_action' ||
            m.intent === 'system_summary'
              ? m.intent
              : 'chat_analysis') as 'chat_analysis' | 'execute_command' | 'queue_action' | 'system_summary',
            speakerRole: typeof m.speakerRole === 'string' ? (m.speakerRole as any) : undefined,
          }))
      : [];
    const targetRole = typeof body.targetRole === 'string' ? (body.targetRole as any) : 'all_redaksi';
    const disabledSet = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );
    const allowCrossProviderFailover = body.allowCrossProviderFailover !== false;
    const sessionRepairedIds = Array.isArray(body.sessionRepairedIds)
      ? body.sessionRepairedIds.map(String).slice(0, 120)
      : [];
    const sessionAuditedIds = Array.isArray(body.sessionAuditedIds)
      ? body.sessionAuditedIds.map(String).slice(0, 120)
      : [];
    const clientHandoffs = Array.isArray(body.recentHandoffs)
      ? (body.recentHandoffs as any[]).slice(0, 20)
      : [];
    const clientDivisionProgress = Array.isArray(body.divisionProgress)
      ? (body.divisionProgress as any[]).slice(0, 6)
      : [];

    try {
      const queueSnap = sharedBackgroundQueueEngine.getStateSnapshot();
      const workforce = sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSet);
      const mergedHandoffs =
        clientHandoffs.length > 0 ? clientHandoffs : queueSnap.recentHandoffs || [];
      const mergedDivisionProgress =
        clientDivisionProgress.length > 0
          ? clientDivisionProgress
          : queueSnap.divisionProgress || [];
      const response = await runKepalaAgenConversation({
        message,
        targetRole,
        history,
        posts,
        workforce,
        queueJobs: queueSnap.jobs,
        queueControl: queueSnap.control,
        recentHandoffs: mergedHandoffs,
        divisionProgress: mergedDivisionProgress,
        disabledSlots: disabledSet,
        allowCrossProviderFailover,
        sessionRepairedIds,
        sessionAuditedIds,
      });
      res.json(response);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses dialog Kepala Agen.';
      res.status(502).json({ error: msg });
    }
  });

  // Persistent background queue status + stale recovery check (owner ID token OR cron secret)
  app.get('/api/agent/queue/status', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: true });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const snap = sharedBackgroundQueueEngine.getStateSnapshot();
    res.json({
      ok: true,
      callerMode: authCheck.mode,
      cronSecretConfigured: Boolean(String(process.env.AGENT_QUEUE_SECRET || '').trim()),
      ...snap,
    });
  });

  // Sync browser chapters, Firestore queue state, and pool settings to server background engine
  app.post('/api/agent/queue/sync', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: false });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const posts = Array.isArray(body.posts) ? (body.posts as ErlanggaCmsPost[]).slice(0, 120) : undefined;
    const jobs = Array.isArray(body.jobs) ? (body.jobs as any[]).slice(0, 120) : undefined;
    const control = body.control && typeof body.control === 'object' ? (body.control as any) : undefined;
    const disabledKeySlots = Array.isArray(body.disabledKeySlots)
      ? body.disabledKeySlots.map(String).slice(0, 40)
      : undefined;
    const allowCrossProviderFailover =
      typeof body.allowCrossProviderFailover === 'boolean'
        ? body.allowCrossProviderFailover
        : undefined;

    const snap = sharedBackgroundQueueEngine.syncFromClient({
      posts,
      jobs,
      control,
      disabledKeySlots,
      allowCrossProviderFailover,
    });
    res.json({
      ok: true,
      cronSecretConfigured: Boolean(String(process.env.AGENT_QUEUE_SECRET || '').trim()),
      ...snap,
    });
  });

  // Enqueue specific jobs or all chapters scoring < 100/100 into persistent background queue
  app.post('/api/agent/queue/enqueue', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: false });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const posts = Array.isArray(body.posts) ? (body.posts as ErlanggaCmsPost[]).slice(0, 120) : [];
    const mode = typeof body.mode === 'string' ? body.mode : 'custom';
    const disabledKeySlots = Array.isArray(body.disabledKeySlots)
      ? body.disabledKeySlots.map(String).slice(0, 40)
      : undefined;
    const allowCrossProviderFailover =
      typeof body.allowCrossProviderFailover === 'boolean'
        ? body.allowCrossProviderFailover
        : undefined;

    const jobInputs =
      mode === 'below_100'
        ? buildBelow100QueuePayloads(posts)
        : mode === 'kka_fase_f'
        ? buildKkaFaseFQueuePayloads(posts)
        : mode === 'dasar_tjkt_fase_e'
        ? buildDasarTjktFaseEQueuePayloads(posts)
        : mode === 'kka_umum_fase_f'
        ? buildKkaUmumFaseFQueuePayloads(posts)
        : Array.isArray(body.jobs)
        ? (body.jobs as any[]).slice(0, 60)
        : [];

    if (jobInputs.length === 0) {
      res.status(400).json({ error: 'Tidak ada item bab yang perlu dimasukkan ke antrean.' });
      return;
    }

    const result = sharedBackgroundQueueEngine.enqueueJobs({
      jobs: jobInputs,
      posts,
      disabledKeySlots,
      allowCrossProviderFailover,
    });
    res.json({ ok: true, ...result });
  });

  // Pause, resume, remove job, clear completed, or acknowledge Firestore reconciliation
  app.post('/api/agent/queue/control', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: false });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'pause') {
      const out = sharedBackgroundQueueEngine.setPaused(true);
      res.json({ ok: true, ...out });
      return;
    }
    if (action === 'resume') {
      const out = sharedBackgroundQueueEngine.setPaused(false);
      res.json({ ok: true, ...out });
      return;
    }
    if (action === 'remove') {
      const jobId = sanitizePromptText(body.jobId, 128);
      if (!jobId) {
        res.status(400).json({ error: 'jobId wajib diisi.' });
        return;
      }
      const out = sharedBackgroundQueueEngine.removeJob(jobId);
      res.json({ ok: true, ...out });
      return;
    }
    if (action === 'clear_done') {
      const out = sharedBackgroundQueueEngine.clearCompletedAndFailed();
      res.json({ ok: true, ...out });
      return;
    }
    if (action === 'ack_sync') {
      const chapterIds = Array.isArray(body.chapterIds)
        ? body.chapterIds.map(String).slice(0, 120)
        : [];
      sharedBackgroundQueueEngine.acknowledgeFirestoreSync(chapterIds);
      res.json({ ok: true });
      return;
    }

    res.status(400).json({ error: 'Aksi kontrol antrean tidak dikenali.' });
  });

  // Headless / Manual Batch Processor (works via Owner Firebase ID Token OR Bearer AGENT_QUEUE_SECRET cron)
  app.post('/api/agent/queue/process-batch', async (req, res) => {
    const authCheck = await verifyOwnerOrCronRequest(req, { allowCronSecret: true });
    if (!authCheck.ok) {
      res.status(authCheck.status).json({ error: authCheck.error });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const batchSize =
      typeof body.batchSize === 'number' && Number.isFinite(body.batchSize)
        ? Math.max(1, Math.min(2, Math.trunc(body.batchSize)))
        : undefined;
    const forceRun = authCheck.mode === 'firebase_owner' && Boolean(body.forceRun);
    const latestPosts = Array.isArray(body.posts)
      ? (body.posts as ErlanggaCmsPost[]).slice(0, 120)
      : undefined;
    const disabledKeySlots = Array.isArray(body.disabledKeySlots)
      ? body.disabledKeySlots.map(String).slice(0, 40)
      : undefined;
    const allowCrossProviderFailover =
      typeof body.allowCrossProviderFailover === 'boolean'
        ? body.allowCrossProviderFailover
        : undefined;

    const triggerSource =
      authCheck.mode === 'cron_secret'
        ? authCheck.source
        : sanitizePromptText(body.triggerSource, 80) || 'manual_ui_batch';

    try {
      const result = await sharedBackgroundQueueEngine.processNextBatch({
        triggerSource,
        batchSize,
        forceRun,
        svgSystemInstruction: SYSTEM_INSTRUCTION,
        scopeSvgDefsIds,
        latestPosts,
        disabledKeySlots,
        allowCrossProviderFailover,
      });
      const latestSnap = sharedBackgroundQueueEngine.getStateSnapshot();
      res.json({
        ok: true,
        callerMode: authCheck.mode,
        ...result,
        allJobs: latestSnap.jobs,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menjalankan batch antrean latar belakang.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/svg-theory', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({
        error:
          'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio.',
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
      const { result: svgResult } = await generateTheoryWithModelFallback(userPrompt);

      res.json({
        conceptSummary: svgResult.conceptSummary || `Diagram konsep ${title}`,
        diagramType: svgResult.diagramType || 'Diagram Konseptual',
        caption: svgResult.caption || `Ilustrasi konsep ${title}`,
        svg: svgResult.svg,
        viewBox: svgResult.viewBox,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/svg-theory', err, 'Gagal menghasilkan SVG dari AI');
    }
  });

  app.post('/api/svg-theory/analyze', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({
        error:
          'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio.',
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

      if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
        res.status(503).json({
          error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi di server.',
        });
        return;
      }

      let pending = !refresh ? inFlightAutoSvg.get(cacheKey) : undefined;
      if (!pending) {
        pending = (async (): Promise<AutoSvgCachedEntry> => {
          const effectiveMaxConsolidated =
            extracted.imageCount <= 0
              ? 1
              : extracted.hasExistingAiDiagram
              ? Math.min(5, extracted.imageCount)
              : Math.min(5, Math.max(3, Math.ceil(extracted.imageCount * 0.65)));
          const effectiveScope: AutoSvgScope =
            extracted.imageCount === 0 ? 'recommended' : scope;

          const { payload: plan, modelUsed: planModel } = await runArticleAnalysisPlan({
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

                const { result: svgResult, modelUsed } = await generateTheoryWithModelFallback(userPrompt);
                lastModelUsed = modelUsed;

                return {
                  id: slot.id,
                  placement: slot.placement,
                  sectionHeading: slot.sectionHeading,
                  diagramTitle: slot.diagramTitle,
                  diagramStyle: slot.diagramStyle,
                  caption: svgResult.caption || `Ilustrasi konsep ${slot.diagramTitle}`,
                  replaceImageIndices: slot.replaceImageIndices || [],
                  insertAfterHint: slot.insertAfterHint || '',
                  svg: svgResult.svg,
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
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({
        error:
          'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi di server. Buka Settings > Secrets pada AI Studio.',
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
      const { result: parsed } = await callGeminiWithModelFallback('api/svg-theory/polish-pro', async (ai, modelName) => {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            ...buildCmsThinkingAndTokenConfig(modelName, 8192),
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
        });
        const rawText = assertValidFinishAndText(
          response,
          'Model AI tidak mengembalikan hasil perbaikan HTML.',
          'Hasil perbaikan HTML terlalu panjang sehingga terpotong.'
        );
        return parseStructuredJsonObject<{ polishedMaskedHtml?: string; summaryOfFixes?: string[] }>(
          rawText,
          'Respons perbaikan HTML AI bukan JSON valid.'
        );
      });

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

  // ========================================================
  // SIMONMURD AI CMS ENDPOINTS (QA AUDIT, TARGETED EDIT, STRUCTURE, ON-DEMAND RASTER)
  // ========================================================

  async function callCmsModelWithPreferredFallback<T>(
    routeTag: string,
    preferredModel: string,
    invokeWithModel: (ai: GoogleGenAI, modelName: string) => Promise<T>
  ): Promise<{ result: T; modelUsed: string }> {
    const candidates = orderCandidatesByRecentHealth(
      [preferredModel, PRIMARY_TEXT_MODEL, FALLBACK_TEXT_MODEL].filter(
        (m, idx, arr) => arr.indexOf(m) === idx
      )
    );
    let lastError: unknown;
    let cooldownError: unknown;
    for (const modelName of candidates) {
      const cooldown = dailyExhaustedModels.get(modelName);
      if (cooldown && cooldown.until > Date.now()) {
        cooldownError = cooldown.lastError;
        continue;
      }
      try {
        const { result } = await sharedAiKeyPool.executeWithRotation({
          provider: 'gemini',
          onFailover: (trace) => console.info(`[${routeTag}:${modelName}] ${trace.message}`),
          runner: ({ apiKey }) =>
            callGeminiWithRetry(
              () => invokeWithModel(createGeminiClient(apiKey), modelName),
              `${routeTag}:${modelName}`
            ),
        });
        modelHighDemandUntil.delete(modelName);
        return { result, modelUsed: modelName };
      } catch (err) {
        lastError = err;
        if (isDailyQuotaExhausted(err)) {
          markModelDailyExhausted(modelName, err);
        } else if (isHighDemandModelSpike(err)) {
          modelHighDemandUntil.set(modelName, Date.now() + 25_000);
        }
        const msg = String((err as { message?: string })?.message || '');
        const status = Number((err as { status?: number })?.status || 0);
        if (!isQuotaOrUnavailableError(err) && status !== 404 && !/not found/i.test(msg)) {
          throw err;
        }
        console.info(
          `[${routeTag}] Model ${modelName} tidak tersedia / lonjakan kapasitas sementara, mencoba fallback berikutnya...`
        );
      }
    }
    if (lastError !== undefined) {
      throw lastError;
    }
    if (cooldownError !== undefined) {
      throw cooldownError;
    }
    const quotaErr = new Error('Kuota Gemini API harian sementara penuh. Silakan coba beberapa saat lagi.') as Error & {
      status: number;
    };
    quotaErr.status = 429;
    throw quotaErr;
  }

  app.post('/api/cms/audit-qa', async (req, res) => {
    const reqBody = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null;
    const rawBloggerPost =
      reqBody?.rawBloggerPost && typeof reqBody.rawBloggerPost === 'object'
        ? (reqBody.rawBloggerPost as {
            id?: string;
            title?: string;
            url?: string;
            labels?: string[];
            contentHtml?: string;
          })
        : null;
    const postDataCandidate = reqBody
      ? reqBody.postData && typeof reqBody.postData === 'object'
        ? reqBody.postData
        : 'meta' in reqBody
        ? reqBody
        : null
      : null;

    if (!postDataCandidate && !rawBloggerPost) {
      res.status(400).json({ error: 'Payload postData atau rawBloggerPost wajib dikirim.' });
      return;
    }

    const postData = postDataCandidate ? (postDataCandidate as ErlanggaCmsPost) : null;
    const deterministic = postData
      ? runDeterministicErlanggaAudit(postData)
      : { completedRubrics: 0, totalRubrics: 0, notes: [] as ErlanggaAuditNote[] };
    const baseReport: ProBloggerAuditReport = postData
      ? buildProBloggerAuditReport(postData)
      : auditRawBloggerPostHtml({
          id: String(rawBloggerPost?.id || 'raw'),
          title: String(rawBloggerPost?.title || 'Artikel Blogger'),
          url: String(rawBloggerPost?.url || ''),
          labels: Array.isArray(rawBloggerPost?.labels) ? rawBloggerPost.labels.map(String) : [],
          contentHtml: String(rawBloggerPost?.contentHtml || ''),
        });

    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({
        error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.',
      });
      return;
    }

    try {

      const auditSubject = postData
        ? {
            mode: 'structured_cms',
            meta: postData.meta,
            pendahuluan: postData.pendahuluan,
            sub_bab: postData.sub_bab.map((s) => ({
              kode_sub: s.kode_sub,
              judul_sub: s.judul_sub,
              uraian_text: stripHtmlToTheoryText(s.uraian_html).slice(0, 1800),
              info_tik: s.info_tik,
              arti_kata: s.arti_kata,
              contoh_soal: s.contoh_soal,
              zona_aktivitas: s.zona_aktivitas,
            })),
            rangkuman: postData.rangkuman,
            ulangan_akhir: {
              pilihan_ganda: postData.ulangan_akhir.pilihan_ganda.map((q) => ({
                nomor: q.nomor,
                pertanyaan: q.pertanyaan,
                opsi: q.opsi,
                kunci: q.kunci,
              })),
              esai: postData.ulangan_akhir.esai.map((e) => ({ nomor: e.nomor, pertanyaan: e.pertanyaan })),
              praktik: postData.ulangan_akhir.praktik,
            },
            visual_assets: postData.visual_assets.map((v) => ({
              id: v.id,
              placement: v.placement,
              target_sub_kode: v.target_sub_kode || '',
              type: v.type,
              judul: v.judul,
              caption: v.caption,
            })),
            detected_media_audit: baseReport.mediaAudit.map((m) => ({
              title: m.title,
              section: m.sectionLabel,
              statusLabel: m.statusLabel,
              reasons: m.reasons,
            })),
          }
        : {
            mode: 'raw_blogger_readonly',
            id: String(rawBloggerPost?.id || ''),
            title: String(rawBloggerPost?.title || ''),
            url: String(rawBloggerPost?.url || ''),
            labels: Array.isArray(rawBloggerPost?.labels) ? rawBloggerPost.labels : [],
            plainTextExcerpt: stripHtmlToTheoryText(String(rawBloggerPost?.contentHtml || '')).slice(0, 6500),
            detected_media_audit: baseReport.mediaAudit.map((m) => ({
              title: m.title,
              srcPreview: m.srcPreview,
              altText: m.altText,
              statusLabel: m.statusLabel,
              reasons: m.reasons,
            })),
          };

      type ParsedAuditPayload = {
        overallSummary?: string;
        scoreAdjustment?: number;
        missingDiagramSuggestions?: string[];
        findings?: Array<{
          severity?: string;
          category?: string;
          section?: string;
          message?: string;
          suggested_fix?: string;
          quick_target?: string;
        }>;
      };

      const auditUserPrompt =
        `Lakukan audit editorial komprehensif sebagai Senior Pro Blogger, SEO Editor, dan Visual & Curriculum Auditor untuk blog edukasi kejuruan SMK (TJKT / TKJ / Koding & KA, standar simonmurd.com).\n` +
        `Periksa: (1) keterbacaan & struktur heading H2/H3, paragraf pendek, poin/tabel ringkas, judul SEO, meta description, label; ` +
        `(2) kualitas media & gambar (potensi buram/low-res, alt kosong, ukuran >800px, bagian teknis Topologi/VLAN/K3LH/Alur yang butuh SVG/diagram dengan label [PERLU UPGRADE GAMBAR] / [PERLU KOMPRESI/RESIZE]); ` +
        `(3) keakuratan teknis materi TJKT/KKA, kelengkapan rubrik (termasuk Contoh Kasus & Penyelesaian), dan kesesuaian soal evaluasi & kunci jawaban.\n\n` +
        JSON.stringify(auditSubject);

      const auditSystemInstruction =
        'Anda adalah Senior Pro Blogger, SEO Editor, dan Visual & Curriculum Auditor khusus blog edukasi kejuruan TJKT/TKJ/Koding & KA (simonmurd.com). Berikan audit terstruktur, jujur, tajam, dan siap ditindaklanjuti dalam JSON sesuai skema. Kelompokkan tiap temuan ke category: visual, seo_structure, atau curriculum_quiz; dan tentukan quick_target: visuals (jika perbaikan gambar/SVG/kompresi) atau editor (jika perbaikan teks/heading/SEO/soal). Jangan mengarang URL baru.';

      let parsedAudit: ParsedAuditPayload;
      let modelUsed: string;

      try {
        const geminiAuditRes = await callCmsModelWithPreferredFallback(
          'api/cms/audit-qa',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: auditUserPrompt,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 4096),
                systemInstruction: auditSystemInstruction,
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    overallSummary: {
                      type: Type.STRING,
                      description: 'Ringkasan editorial kelayakan tayang, kekuatan artikel, dan prioritas perbaikan dalam 2-3 kalimat Bahasa Indonesia.',
                    },
                    scoreAdjustment: {
                      type: Type.NUMBER,
                      description: 'Penyesuaian skor (-10 sampai +10) terhadap skor dasar kelayakan publikasi.',
                    },
                    missingDiagramSuggestions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Daftar sub-bagian teknis (mis. Topologi, VLAN, K3LH, Alur Kerja) yang butuh diagram SVG atau ilustrasi tambahan.',
                    },
                    findings: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          severity: { type: Type.STRING, description: 'critical, warning, atau info' },
                          category: { type: Type.STRING, description: 'visual, seo_structure, atau curriculum_quiz' },
                          section: { type: Type.STRING, description: 'Misal: Sub-Bab B, Media Artikel, Metadata SEO, Ulangan Akhir' },
                          message: { type: Type.STRING, description: 'Masalah spesifik yang ditemukan (sertakan [PERLU UPGRADE GAMBAR] atau [PERLU KOMPRESI/RESIZE] bila terkait gambar).' },
                          suggested_fix: { type: Type.STRING, description: 'Saran perbaikan konkret untuk Editor Terstruktur atau Studio Visual.' },
                          quick_target: { type: Type.STRING, description: 'visuals atau editor' },
                        },
                        required: ['severity', 'category', 'section', 'message', 'suggested_fix', 'quick_target'],
                      },
                    },
                  },
                  required: ['overallSummary', 'findings'],
                },
              },
            });

            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan hasil audit. Silakan ulangi.',
              'Hasil audit terlalu panjang sehingga terpotong.'
            );
            return parseStructuredJsonObject<ParsedAuditPayload>(
              raw,
              'Format JSON hasil Audit QA tidak valid.'
            );
          }
        );
        parsedAudit = geminiAuditRes.result;
        modelUsed = geminiAuditRes.modelUsed;
      } catch (geminiErr: unknown) {
        if (!isQuotaOrUnavailableError(geminiErr) || !sharedAiKeyPool.hasConfiguredNonGeminiSlot()) {
          throw geminiErr;
        }
        console.info(
          '[api/cms/audit-qa] Seluruh model Gemini sedang lonjakan kapasitas/kuota -> Auto-failover ke pool provider non-Gemini...'
        );
        const smartRes = await sharedAiKeyPool.executeWithSmartRetry<ParsedAuditPayload>({
          preferredProvider: 'auto',
          allowCrossProviderFailover: true,
          excludeEngines: new Set(['gemini']),
          maxAttempts: 3,
          jsonMode: true,
          maxTokens: 4096,
          systemPrompt:
            `${auditSystemInstruction}\n\n` +
            'Kembalikan HANYA JSON object valid tanpa markdown dengan struktur: {"overallSummary": string, "scoreAdjustment": number (-10..10), "missingDiagramSuggestions": string[], "findings": [{"severity": "critical"|"warning"|"info", "category": "visual"|"seo_structure"|"curriculum_quiz", "section": string, "message": string, "suggested_fix": string, "quick_target": "visuals"|"editor"}]}.',
          userPrompt: auditUserPrompt,
          parseAndValidate: (rawText) =>
            parseStructuredJsonObject<ParsedAuditPayload>(
              rawText,
              'Format JSON hasil Audit QA tidak valid.'
            ),
          onFailover: (trace) => console.info(`[api/cms/audit-qa:cross-provider] ${trace.message}`),
        });
        parsedAudit = smartRes.data;
        modelUsed = `${smartRes.engine}:${smartRes.model}`;
      }

      let aiNotes: ErlanggaAuditNote[] = [];
      let overallSummary = 'Audit Senior Pro Blogger, SEO, Visual & Kurikulum selesai dijalankan.';
      let scoreDelta = 0;
      let aiDiagramSuggestions: string[] = [];

      if (parsedAudit) {
        const parsed = parsedAudit;
        if (parsed.overallSummary) overallSummary = sanitizePromptText(parsed.overallSummary, 550);
        if (typeof parsed.scoreAdjustment === 'number' && Number.isFinite(parsed.scoreAdjustment)) {
          scoreDelta = Math.max(-10, Math.min(10, Math.round(parsed.scoreAdjustment)));
        }
        if (Array.isArray(parsed.missingDiagramSuggestions)) {
          aiDiagramSuggestions = parsed.missingDiagramSuggestions
            .map((s) => sanitizePromptText(s, 220))
            .filter(Boolean)
            .slice(0, 6);
        }
        if (Array.isArray(parsed.findings)) {
          aiNotes = parsed.findings.slice(0, 14).map((f, idx) => {
            const cat: AuditNoteCategory =
              f.category === 'visual' || f.category === 'seo_structure' ? f.category : 'curriculum_quiz';
            const quickTarget: 'visuals' | 'editor' =
              f.quick_target === 'visuals' || cat === 'visual' ? 'visuals' : 'editor';
            return {
              id: `ai-qa-${Date.now()}-${idx + 1}`,
              severity:
                f.severity === 'critical' || f.severity === 'info' ? f.severity : 'warning',
              category: cat,
              section: sanitizePromptText(f.section, 80) || 'Materi',
              message: sanitizePromptText(f.message, 340),
              suggested_fix: sanitizePromptText(f.suggested_fix, 340),
              quick_target: quickTarget,
              resolved: false,
            };
          });
        }
      }

      const visualsAndMedia = [
        ...baseReport.groupedIssues.visualsAndMedia,
        ...aiNotes.filter((n) => n.category === 'visual'),
      ].slice(0, 12);
      const contentAndSeo = [
        ...baseReport.groupedIssues.contentAndSeo,
        ...aiNotes.filter((n) => n.category === 'seo_structure'),
      ].slice(0, 12);
      const curriculumAndQuiz = [
        ...baseReport.groupedIssues.curriculumAndQuiz,
        ...aiNotes.filter((n) => !n.category || n.category === 'curriculum_quiz'),
      ].slice(0, 12);

      const finalScore = Math.max(0, Math.min(100, baseReport.publicationScore + scoreDelta));
      const report: ProBloggerAuditReport = {
        ...baseReport,
        publicationScore: finalScore,
        groupedIssues: {
          visualsAndMedia,
          contentAndSeo,
          curriculumAndQuiz,
        },
        missingDiagramSuggestions: Array.from(
          new Set([...baseReport.missingDiagramSuggestions, ...aiDiagramSuggestions])
        ).slice(0, 8),
        overallSummary,
        auditedAt: new Date().toISOString(),
      };

      const mergedNotes = [...visualsAndMedia, ...contentAndSeo, ...curriculumAndQuiz].slice(0, 24);

      res.json({
        ok: true,
        modelUsed,
        overallSummary,
        completedRubrics: deterministic.completedRubrics,
        totalRubrics: deterministic.totalRubrics,
        report,
        auditNotes: mergedNotes,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/cms/audit-qa', err, 'Gagal menjalankan Audit QA AI');
    }
  });

  const createSubBabSchema = (requireAll: boolean) => ({
    type: Type.OBJECT,
    properties: {
      kode_sub: { type: Type.STRING, description: 'Kode huruf sub-bab, mis. A, B, C, atau D.' },
      judul_sub: { type: Type.STRING, description: 'Judul sub-bab.' },
      uraian_html: {
        type: Type.STRING,
        description: 'Konten HTML semantik bersih (<p>, <h3>, <ul>, <ol>, <li>, <table>, <strong>, <em>, <code>, <sup>).',
      },
      info_tik: { type: Type.STRING, description: 'Fakta singkat Info TIK relevan.' },
      arti_kata: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            istilah: { type: Type.STRING },
            definisi: { type: Type.STRING },
          },
          required: ['istilah', 'definisi'],
        },
      },
      contoh_soal: {
        type: Type.OBJECT,
        properties: {
          soal: { type: Type.STRING },
          penyelesaian: { type: Type.STRING },
        },
      },
      zona_aktivitas: {
        type: Type.OBJECT,
        properties: {
          uji_pengetahuan: { type: Type.ARRAY, items: { type: Type.STRING } },
          praktikum: { type: Type.ARRAY, items: { type: Type.STRING } },
          eksperimen: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
      },
    },
    required: requireAll
      ? ['kode_sub', 'judul_sub', 'uraian_html', 'info_tik', 'arti_kata', 'contoh_soal', 'zona_aktivitas']
      : ['kode_sub'],
  });

  const ERLANGGA_POST_SCHEMA_PROPERTIES = {
    meta: {
      type: Type.OBJECT,
      properties: {
        nomor_bab: { type: Type.STRING },
        judul_bab: { type: Type.STRING },
        mapel: { type: Type.STRING },
        kd_pengetahuan: { type: Type.STRING },
        kd_keterampilan: { type: Type.STRING },
        labels: { type: Type.ARRAY, items: { type: Type.STRING } },
        seo_description: { type: Type.STRING },
      },
    },
    pendahuluan: {
      type: Type.OBJECT,
      properties: {
        teks_pengantar: { type: Type.STRING },
        pertanyaan_pemantik: { type: Type.STRING },
      },
    },
    rangkuman: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    ulangan_akhir: {
      type: Type.OBJECT,
      properties: {
        pilihan_ganda: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              pertanyaan: { type: Type.STRING },
              opsi: { type: Type.ARRAY, items: { type: Type.STRING } },
              kunci: { type: Type.STRING },
              pembahasan: { type: Type.STRING },
            },
            required: ['nomor', 'pertanyaan', 'opsi', 'kunci', 'pembahasan'],
          },
        },
        esai: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              pertanyaan: { type: Type.STRING },
              kunci_jawaban: { type: Type.STRING },
              rubrik_penilaian: { type: Type.STRING },
            },
            required: ['nomor', 'pertanyaan', 'kunci_jawaban'],
          },
        },
        praktik: { type: Type.STRING },
        praktik_detail: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nomor: { type: Type.INTEGER },
              judul: { type: Type.STRING },
              instruksi: { type: Type.STRING },
              panduan_kerja: { type: Type.STRING },
              rubrik_penilaian: { type: Type.STRING },
            },
            required: ['nomor', 'judul', 'instruksi', 'panduan_kerja', 'rubrik_penilaian'],
          },
        },
      },
    },
  };

  async function generateBankSoalWithAi(params: {
    routeTag: string;
    mapel: string;
    judulBab: string;
    materialDigest: string;
    difficultyFocus?: string;
  }) {
    const { routeTag, mapel, judulBab, materialDigest, difficultyFocus = 'standar_smk' } = params;
    const difficultyDirective =
      difficultyFocus === 'hots_analisis'
        ? 'Fokus HOTS (C4-C6): prioritaskan soal analisis studi kasus, troubleshooting, perhitungan, dan evaluasi keputusan teknis.'
        : difficultyFocus === 'praktik_industri'
        ? 'Fokus Praktik Industri / Lab SMK: tekankan SOP konfigurasi nyata, keselamatan kerja, alat ukur/perintah CLI, dan skenario bengkel.'
        : 'Fokus Standar SMK Kurikulum Merdeka: seimbang antara pemahaman konsep inti (C2), aplikasi teknis (C3), dan analisis kasus (C4).';

    const { result: parsedSoal, modelUsed } = await callCmsModelWithPreferredFallback(
      routeTag,
      PRIMARY_TEXT_MODEL,
      async (ai, modelName) => {
        const response = await ai.models.generateContent({
          model: modelName,
          contents:
            `Susun Bank Soal lengkap & dinamis dalam Bahasa Indonesia yang akurat secara teknis.\n` +
            `Mata Pelajaran: ${mapel}\nJudul Bab: ${judulBab}\n` +
            `${difficultyDirective}\n\n` +
            `SUMBER MATERI / KONTEKS:\n${materialDigest.slice(0, 18000)}`,
          config: {
            ...buildCmsThinkingAndTokenConfig(modelName, 8192),
            systemInstruction:
              'Anda adalah Penyusun Asesmen & Penulis Modul Ajar SMK Kejuruan (TJKT, TKJ, ASJ, TJKN, KJD, Keamanan Jaringan, Pemrograman Web, Koding & Kecerdasan Artifisial, DDPK, standar Simonmurd / blog simonmurd.com). ' +
              'Berdasarkan konteks materi yang diberikan, susun evaluasi lengkap dengan struktur WAJIB: ' +
              '(1) pilihan_ganda: TEPAT 10 soal bernomor 1..10, masing-masing memiliki TEPAT 5 opsi jawaban (a, b, c, d, e ditulis sebagai teks opsi bersih TANPA awalan huruf "a. "), kunci tepat satu huruf ("a"|"b"|"c"|"d"|"e") yang bervariasi merata, dan pembahasan singkat padat; ' +
              '(2) esai: TEPAT 5 soal uraian tingkat pemahaman, analisis, dan penerapan bernomor 1..5 beserta kunci_jawaban rinci dan rubrik_penilaian (kriteria skor 1-4 atau bobot poin); ' +
              '(3) praktik_detail: TEPAT 2 tugas proyek/praktik aplikatif bernomor 1..2 sesuai konteks topik, masing-masing memiliki judul, instruksi jelas untuk siswa, panduan_kerja langkah demi langkah, dan rubrik_penilaian terukur. ' +
              'Gunakan kalimat orisinal, istilah teknis akurat, dan pastikan seluruh field terisi ringkas namun padat.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                ringkasan_cakupan: {
                  type: Type.STRING,
                  description: 'Ringkasan 1-2 kalimat topik/kompetensi yang diujikan pada paket bank soal.',
                },
                pilihan_ganda: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nomor: { type: Type.INTEGER },
                      pertanyaan: { type: Type.STRING },
                      opsi: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: 'Tepat 5 opsi jawaban bersih tanpa awalan huruf a./b.',
                      },
                      kunci: { type: Type.STRING, description: 'Satu huruf: a, b, c, d, atau e' },
                      pembahasan: { type: Type.STRING },
                    },
                    required: ['nomor', 'pertanyaan', 'opsi', 'kunci', 'pembahasan'],
                  },
                },
                esai: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nomor: { type: Type.INTEGER },
                      pertanyaan: { type: Type.STRING },
                      kunci_jawaban: { type: Type.STRING },
                      rubrik_penilaian: { type: Type.STRING },
                    },
                    required: ['nomor', 'pertanyaan', 'kunci_jawaban', 'rubrik_penilaian'],
                  },
                },
                praktik_detail: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nomor: { type: Type.INTEGER },
                      judul: { type: Type.STRING },
                      instruksi: { type: Type.STRING },
                      panduan_kerja: { type: Type.STRING },
                      rubrik_penilaian: { type: Type.STRING },
                    },
                    required: ['nomor', 'judul', 'instruksi', 'panduan_kerja', 'rubrik_penilaian'],
                  },
                },
              },
              required: ['ringkasan_cakupan', 'pilihan_ganda', 'esai', 'praktik_detail'],
            },
          },
        });

        const raw = assertValidFinishAndText(
          response,
          'Model AI tidak mengembalikan data bank soal.',
          'Output bank soal terpotong oleh batas panjang AI. Coba lagi.'
        );
        return parseStructuredJsonObject<Record<string, unknown>>(
          raw,
          'Format JSON bank soal AI tidak valid. Silakan coba ulang.'
        );
      }
    );

    const normalized = normalizeGeneratedBankSoal(parsedSoal, judulBab);
    return { ...normalized, modelUsed };
  }

  function buildPostDigestForQuiz(postData: ErlanggaCmsPost, extraNote = ''): string {
    const subBabSummaries = (postData.sub_bab || []).map((sub) => ({
      kode_sub: sub.kode_sub,
      judul_sub: sub.judul_sub,
      ringkasan: stripHtmlToTheoryText(sub.uraian_html).slice(0, 1400),
      info_tik: sub.info_tik,
    }));
    return JSON.stringify({
      meta: {
        nomor_bab: postData.meta?.nomor_bab,
        judul_bab: postData.meta?.judul_bab,
        mapel: postData.meta?.mapel,
        kd_pengetahuan: postData.meta?.kd_pengetahuan,
        kd_keterampilan: postData.meta?.kd_keterampilan,
      },
      pendahuluan: postData.pendahuluan,
      sub_bab: subBabSummaries,
      rangkuman: postData.rangkuman,
      ...(extraNote ? { catatan_tambahan: extraNote } : {}),
    });
  }

  app.post('/api/cms/targeted-edit', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({ error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const postData = body.postData as ErlanggaCmsPost | undefined;
    const instruction = sanitizePromptText(body.instruction, 1500);

    if (!postData || typeof postData !== 'object' || !postData.meta) {
      res.status(400).json({ error: 'Data JSON bab tidak valid.' });
      return;
    }
    if (!instruction || instruction.length < 5) {
      res.status(400).json({ error: 'Instruksi revisi terarah wajib diisi.' });
      return;
    }

    try {

      const subList = Array.isArray(postData.sub_bab) ? postData.sub_bab : [];
      const subMatch = instruction.match(/Sub[-\s]*Bab\s+([A-Z])\b/i);
      const isLastSubTarget = /\bsub[-\s]*bab\s+terakhir\b/i.test(instruction);
      const requestedCode = subMatch
        ? subMatch[1].toUpperCase()
        : isLastSubTarget && subList.length > 0
        ? String(subList[subList.length - 1].kode_sub || 'A').toUpperCase()
        : null;
      const matchedSub =
        (requestedCode
          ? subList.find((s) => String(s.kode_sub || '').trim().toUpperCase() === requestedCode)
          : undefined) || (subList.length === 1 ? subList[0] : undefined);

      const asksQuiz = /\b(ulangan_akhir|ulangan akhir|pilihan_ganda|pilihan ganda|bank soal|esai|tugas praktik|soal evaluasi)\b/i.test(
        instruction
      );
      const asksVisualCaption = /\b(caption|visual_caption|keterangan gambar|keterangan seluruh visual|visual aset)\b/i.test(
        instruction
      );
      const asksContohKasus = /\b(contoh_soal|contoh soal|contoh kasus|studi kasus|penyelesaian)\b/i.test(
        instruction
      );
      const asksSubContent =
        Boolean(subMatch || isLastSubTarget) ||
        /\b(uraian_html|uraian|paragraf|info_tik|info tik|arti_kata|arti kata|zona_aktivitas|zona aktivitas|readability|sub[-\s]*bab)\b/i.test(
          instruction
        );
      const asksMetaOrSummary = /\b(judul_bab|judul seo|meta description|seo_description|labels|label|kd_pengetahuan|kd_keterampilan|pendahuluan|pemantik|rangkuman)\b/i.test(
        instruction
      );

      // Fast path 1: Dedicated Bank Soal / Ulangan Akhir regeneration
      if (asksQuiz && !asksSubContent && !asksContohKasus && !asksMetaOrSummary && !asksVisualCaption) {
        const bankRes = await generateBankSoalWithAi({
          routeTag: 'api/cms/targeted-edit',
          mapel: postData.meta.mapel,
          judulBab: postData.meta.judul_bab,
          materialDigest: buildPostDigestForQuiz(postData, instruction),
        });
        const updatedPost = applyTargetedEditPatch(postData, {
          ulangan_akhir: bankRes.ulanganAkhir,
        });
        res.json({
          ok: true,
          modelUsed: bankRes.modelUsed,
          changeSummary: `Ulangan Akhir & Bank Soal diperbarui (${bankRes.ulanganAkhir.pilihan_ganda.length} PG, ${bankRes.ulanganAkhir.esai.length} Esai, ${bankRes.ulanganAkhir.praktik_detail?.length || 0} Praktik).`,
          updatedPost,
        });
        return;
      }

      // Fast path 2: Contoh Kasus / Contoh Soal only (avoids sending full HTML/quiz & avoids RECITATION)
      if (asksContohKasus && !asksQuiz && !asksVisualCaption && !/\b(uraian_html|paragraf|rangkuman|meta)\b/i.test(instruction)) {
        const targetSub = matchedSub || subList[0];
        if (!targetSub) {
          res.status(400).json({ error: 'Bab belum memiliki sub-bab untuk ditambahkan contoh kasus.' });
          return;
        }
        const topicExcerpt = stripHtmlToTheoryText(targetSub.uraian_html).slice(0, 1200);
        const { result: parsedPatch, modelUsed } = await callCmsModelWithPreferredFallback(
          'api/cms/targeted-edit',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents:
                `Instruksi Guru: "${instruction}"\n\n` +
                `Konteks Materi:\n` +
                `- Mata Pelajaran: ${postData.meta.mapel}\n` +
                `- Bab: ${postData.meta.nomor_bab} — ${postData.meta.judul_bab}\n` +
                `- Kode Sub-Bab Target: ${targetSub.kode_sub}\n` +
                `- Judul Sub-Bab: ${targetSub.judul_sub}\n` +
                `- Ringkasan Topik: ${topicExcerpt}\n\n` +
                `Buat 1 studi kasus nyata SMK TJKT yang ORISINAL dan spesifik (skenario bengkel/sekolah/jaringan baru) beserta langkah penyelesaian teknis yang terstruktur. Kembalikan kode_sub PERSIS "${targetSub.kode_sub}".`,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 2048),
                systemInstruction:
                  'Anda adalah Guru Produktif TJKT & Penulis Modul Simonmurd (simonmurd.com). Susun studi kasus lapangan yang orisinal, praktis, dan penyelesaian langkah-demi-langkah dalam Bahasa Indonesia yang jelas. Jangan menyalin teks contoh lama.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    changeSummary: { type: Type.STRING },
                    sub_bab_updates: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          kode_sub: { type: Type.STRING },
                          contoh_soal: {
                            type: Type.OBJECT,
                            properties: {
                              soal: { type: Type.STRING },
                              penyelesaian: { type: Type.STRING },
                            },
                            required: ['soal', 'penyelesaian'],
                          },
                        },
                        required: ['kode_sub', 'contoh_soal'],
                      },
                    },
                  },
                  required: ['changeSummary', 'sub_bab_updates'],
                },
              },
            });
            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan contoh kasus. Silakan coba lagi.',
              'Output contoh kasus AI terpotong. Silakan coba lagi.'
            );
            return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              raw,
              'Format JSON contoh kasus AI tidak valid. Silakan ulangi.'
            );
          }
        );

        const normalizedUpdates = (parsedPatch.sub_bab_updates || []).map((u) => ({
          ...u,
          kode_sub: u.kode_sub || targetSub.kode_sub,
        }));
        const updatedPost = applyTargetedEditPatch(postData, {
          sub_bab_updates:
            normalizedUpdates.length > 0 ? normalizedUpdates : undefined,
        });
        res.json({
          ok: true,
          modelUsed,
          changeSummary:
            sanitizePromptText(parsedPatch.changeSummary, 400) ||
            `Contoh kasus & penyelesaian Sub-Bab ${targetSub.kode_sub} diperbarui.`,
          updatedPost,
        });
        return;
      }

      // Fast path 3: Visual Captions only
      if (asksVisualCaption && !asksSubContent && !asksMetaOrSummary && !asksQuiz) {
        const visualDigest = (postData.visual_assets || []).map((v) => ({
          id: v.id,
          placement: v.placement,
          target_sub_kode: v.target_sub_kode || '',
          judul: v.judul,
          caption: v.caption,
        }));
        if (visualDigest.length === 0) {
          res.status(400).json({ error: 'Belum ada aset visual pada bab ini untuk diperbarui caption-nya.' });
          return;
        }
        const { result: parsedPatch, modelUsed } = await callCmsModelWithPreferredFallback(
          'api/cms/targeted-edit',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents:
                `Instruksi Guru: "${instruction}"\n` +
                `Judul Bab: ${postData.meta.judul_bab} (${postData.meta.mapel})\n` +
                `Daftar Sub-Bab: ${subList.map((s) => `${s.kode_sub}. ${s.judul_sub}`).join('; ')}\n` +
                `Aset Visual:\n${JSON.stringify(visualDigest)}`,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 2048),
                systemInstruction:
                  'Perjelas judul dan caption aset visual agar deskriptif (>20 karakter) dan selaras dengan materi TJKT. Kembalikan visual_caption_updates berdasarkan id yang ada.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    changeSummary: { type: Type.STRING },
                    visual_caption_updates: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          judul: { type: Type.STRING },
                          caption: { type: Type.STRING },
                          consistency_note: { type: Type.STRING },
                        },
                        required: ['id', 'caption'],
                      },
                    },
                  },
                  required: ['changeSummary', 'visual_caption_updates'],
                },
              },
            });
            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan pembaruan caption visual.',
              'Output pembaruan caption terpotong.'
            );
            return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              raw,
              'Format JSON pembaruan caption tidak valid.'
            );
          }
        );

        const updatedPost = applyTargetedEditPatch(postData, parsedPatch);
        res.json({
          ok: true,
          modelUsed,
          changeSummary:
            sanitizePromptText(parsedPatch.changeSummary, 400) ||
            'Caption aset visual diperbarui.',
          updatedPost,
        });
        return;
      }

      // Fast path 4: Meta / Pendahuluan / Rangkuman only
      if (asksMetaOrSummary && !asksSubContent && !asksContohKasus && !asksQuiz) {
        const metaContext = {
          meta: postData.meta,
          pendahuluan: postData.pendahuluan,
          rangkuman: postData.rangkuman,
          ringkasan_sub_bab: subList.map((s) => ({
            kode_sub: s.kode_sub,
            judul_sub: s.judul_sub,
            inti: stripHtmlToTheoryText(s.uraian_html).slice(0, 400),
          })),
        };
        const { result: parsedPatch, modelUsed } = await callCmsModelWithPreferredFallback(
          'api/cms/targeted-edit',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: `Instruksi Revisi Terarah dari Guru:\n"${instruction}"\n\nKonteks Bab:\n${JSON.stringify(metaContext)}`,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 3072),
                systemInstruction:
                  'Anda adalah Editor Kurikulum & SEO Simonmurd AI CMS (simonmurd.com). Perbarui HANYA bagian meta, pendahuluan, atau rangkuman yang diminta instruksi guru.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    changeSummary: { type: Type.STRING },
                    meta: ERLANGGA_POST_SCHEMA_PROPERTIES.meta,
                    pendahuluan: ERLANGGA_POST_SCHEMA_PROPERTIES.pendahuluan,
                    rangkuman: ERLANGGA_POST_SCHEMA_PROPERTIES.rangkuman,
                  },
                  required: ['changeSummary'],
                },
              },
            });
            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan hasil revisi metadata/rangkuman.',
              'Output revisi metadata terpotong.'
            );
            return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              raw,
              'Format JSON revisi metadata tidak valid.'
            );
          }
        );

        const updatedPost = applyTargetedEditPatch(postData, parsedPatch);
        res.json({
          ok: true,
          modelUsed,
          changeSummary:
            sanitizePromptText(parsedPatch.changeSummary, 400) ||
            'Metadata / rangkuman bab diperbarui.',
          updatedPost,
        });
        return;
      }

      // Fast path 5: Sub-Bab focused edit (single targeted sub-bab or sub-bab fields only, compact schema)
      if (asksSubContent && !asksQuiz) {
        const targetSubs = matchedSub ? [matchedSub] : subList;
        const compactSubContext = {
          meta: {
            nomor_bab: postData.meta.nomor_bab,
            judul_bab: postData.meta.judul_bab,
            mapel: postData.meta.mapel,
          },
          sub_bab: targetSubs.map((s) => ({
            kode_sub: s.kode_sub,
            judul_sub: s.judul_sub,
            uraian_html: s.uraian_html,
            info_tik: s.info_tik,
            arti_kata: s.arti_kata,
            zona_aktivitas: s.zona_aktivitas,
          })),
        };

        const { result: parsedPatch, modelUsed } = await callCmsModelWithPreferredFallback(
          'api/cms/targeted-edit',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents:
                `Instruksi Revisi Terarah dari Guru:\n"${instruction}"\n\n` +
                `Data Sub-Bab Target:\n${JSON.stringify(compactSubContext)}`,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 6144),
                systemInstruction:
                  'Anda adalah Editor Kurikulum Simonmurd AI CMS (simonmurd.com). Kembalikan sub_bab_updates berisi kode_sub persis (mis. "A") dan HANYA field yang diminta diperbarui oleh instruksi guru. Gunakan HTML semantik bersih (<p>, <h3>, <ul>, <ol>, <li>, <table>, <strong>, <code>) tanpa inline style/script.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    changeSummary: { type: Type.STRING },
                    sub_bab_updates: {
                      type: Type.ARRAY,
                      items: createSubBabSchema(false),
                    },
                  },
                  required: ['changeSummary', 'sub_bab_updates'],
                },
              },
            });
            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan hasil revisi sub-bab.',
              'Hasil revisi sub-bab terlalu panjang sehingga terpotong. Persempit instruksi ke satu field saja.'
            );
            return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              raw,
              'Format JSON revisi sub-bab tidak valid. Silakan ulangi.'
            );
          }
        );

        const updatedPost = applyTargetedEditPatch(postData, parsedPatch);
        res.json({
          ok: true,
          modelUsed,
          changeSummary:
            sanitizePromptText(parsedPatch.changeSummary, 400) ||
            'Pembaruan sub-bab diterapkan.',
          updatedPost,
        });
        return;
      }

      // General fallback: compact post digest (no duplicate sub_bab array, no bloated quiz options)
      const compactGeneralPost = {
        meta: postData.meta,
        pendahuluan: postData.pendahuluan,
        sub_bab: subList.map((s) => ({
          kode_sub: s.kode_sub,
          judul_sub: s.judul_sub,
          uraian_ringkas: stripHtmlToTheoryText(s.uraian_html).slice(0, 1000),
          info_tik: s.info_tik,
          arti_kata: s.arti_kata,
          zona_aktivitas: s.zona_aktivitas,
        })),
        rangkuman: postData.rangkuman,
        visual_assets: (postData.visual_assets || []).map((v) => ({
          id: v.id,
          placement: v.placement,
          target_sub_kode: v.target_sub_kode,
          judul: v.judul,
          caption: v.caption,
        })),
      };

      const { result: parsedPatch, modelUsed } = await callCmsModelWithPreferredFallback(
        'api/cms/targeted-edit',
        PRIMARY_TEXT_MODEL,
        async (ai, modelName) => {
          const response = await ai.models.generateContent({
            model: modelName,
            contents:
              `Instruksi Revisi Terarah dari Guru:\n"${instruction}"\n\n` +
              `Data JSON Bab Saat Ini (hanya kembalikan field yang berubah agar bagian lain tetap utuh):\n` +
              JSON.stringify(compactGeneralPost),
            config: {
              ...buildCmsThinkingAndTokenConfig(modelName, 6144),
              systemInstruction:
                'Anda adalah Editor Kurikulum Simonmurd AI CMS (simonmurd.com). Lakukan AI Targeted Edit secara hemat & presisi: HANYA isi properti JSON yang benar-benar diminta instruksi guru. Untuk sub-bab gunakan sub_bab_updates dengan kode_sub persis ("A", "B", dst.).',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  changeSummary: { type: Type.STRING },
                  meta: ERLANGGA_POST_SCHEMA_PROPERTIES.meta,
                  pendahuluan: ERLANGGA_POST_SCHEMA_PROPERTIES.pendahuluan,
                  rangkuman: ERLANGGA_POST_SCHEMA_PROPERTIES.rangkuman,
                  sub_bab_updates: {
                    type: Type.ARRAY,
                    items: createSubBabSchema(false),
                  },
                  visual_caption_updates: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        judul: { type: Type.STRING },
                        caption: { type: Type.STRING },
                        consistency_note: { type: Type.STRING },
                      },
                      required: ['id'],
                    },
                  },
                },
                required: ['changeSummary'],
              },
            },
          });

          const raw = assertValidFinishAndText(
            response,
            'AI tidak mengembalikan hasil revisi. Silakan coba lagi.',
            'Hasil revisi terlalu panjang sehingga terpotong oleh batas output AI. Coba persempit instruksi ke satu sub-bab atau satu bagian saja.'
          );
          return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
            raw,
            'Format JSON hasil revisi AI tidak valid. Silakan ulangi atau persempit instruksi revisi.'
          );
        }
      );

      const updatedPost = applyTargetedEditPatch(postData, parsedPatch);
      res.json({
        ok: true,
        modelUsed,
        changeSummary: sanitizePromptText(parsedPatch.changeSummary, 400) || 'Perubahan terarah diterapkan.',
        updatedPost,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/cms/targeted-edit', err, 'Gagal menerapkan AI Targeted Edit');
    }
  });

  app.post('/api/cms/structure-from-raw', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({ error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const title = sanitizePromptText(body.title, 200) || 'Materi TJKT';
    const category = sanitizePromptText(body.category, 100) || 'TJKT SMK';
    const rawContent = stripHtmlToTheoryText(sanitizePromptText(body.rawContent, 120000));

    if (!rawContent || rawContent.length < 40) {
      res.status(400).json({ error: 'Konten artikel terlalu pendek untuk disusun menjadi bab terstruktur.' });
      return;
    }

    try {
      const { result: parsedPost } = await callCmsModelWithPreferredFallback(
        'api/cms/structure-from-raw',
        PRIMARY_TEXT_MODEL,
        async (ai, modelName) => {
          const response = await ai.models.generateContent({
            model: modelName,
            contents:
              `Konversi artikel berikut menjadi JSON rubrik modul Simonmurd (simonmurd.com).\nJudul: ${title}\nMapel: ${category}\n\nNaskah:\n${rawContent.slice(0, 18000)}`,
            config: {
              ...buildCmsThinkingAndTokenConfig(modelName, 8192),
              systemInstruction:
                'Ubah naskah artikel pendidikan menjadi JSON bab modul Simonmurd lengkap: meta (nomor_bab, judul_bab, mapel, kd_pengetahuan, kd_keterampilan, labels, seo_description), pendahuluan (teks_pengantar, pertanyaan_pemantik), sub_bab (array berisi kode_sub A/B/C, judul_sub, uraian_html memakai <p> bersih, info_tik, arti_kata, contoh_soal, zona_aktivitas), rangkuman (array string), ulangan_akhir (pilihan_ganda, esai, praktik).',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  ...ERLANGGA_POST_SCHEMA_PROPERTIES,
                  sub_bab: {
                    type: Type.ARRAY,
                    items: createSubBabSchema(true),
                  },
                },
                required: ['meta', 'pendahuluan', 'sub_bab', 'rangkuman', 'ulangan_akhir'],
              },
            },
          });

          const raw = assertValidFinishAndText(
            response,
            'AI gagal menyusun struktur bab. Silakan coba lagi.',
            'Output strukturisasi terlalu panjang. Coba ringkas naskah sebelum diimpor.'
          );
          return parseStructuredJsonObject<Record<string, unknown>>(
            raw,
            'Format JSON hasil strukturisasi artikel AI tidak valid. Silakan coba lagi.'
          );
        }
      );

      res.json({ ok: true, structured: parsedPost });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/cms/structure-from-raw', err, 'Gagal mengonversi naskah ke JSON terstruktur');
    }
  });

  app.post('/api/cms/generate-bank-soal', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({ error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const mode = body.mode === 'custom_topic' ? 'custom_topic' : 'active_post';
    const mapelInput = sanitizePromptText(body.mapel, 160);
    const judulBabInput = sanitizePromptText(body.judulBab, 220);
    const customContext = sanitizePromptText(body.customContext, 8000);
    const difficultyFocus = sanitizePromptText(body.difficultyFocus, 40) || 'standar_smk';
    const postData =
      body.postData && typeof body.postData === 'object' ? (body.postData as ErlanggaCmsPost) : null;

    const mapel = mapelInput || postData?.meta?.mapel || 'TJKT / Kejuruan SMK';
    const judulBab = judulBabInput || postData?.meta?.judul_bab || 'Materi Pembelajaran';

    let materialDigest = '';
    if (mode === 'active_post' && postData) {
      materialDigest = buildPostDigestForQuiz(postData, customContext);
    } else {
      if (!judulBabInput && customContext.length < 10) {
        res.status(400).json({
          error: 'Isi Judul Bab/Topik atau rincian materi/CP/TP minimal 10 karakter sebelum generate soal.',
        });
        return;
      }
      materialDigest = [
        `Mata Pelajaran: ${mapel}`,
        `Judul Bab / Topik: ${judulBab}`,
        customContext ? `Konteks Materi / CP / TP / LKPD:\n${customContext}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');
    }

    try {
      const { modelUsed, ...normalized } = await generateBankSoalWithAi({
        routeTag: 'api/cms/generate-bank-soal',
        mapel,
        judulBab,
        materialDigest,
        difficultyFocus,
      });

      if (normalized.ulanganAkhir.pilihan_ganda.length === 0) {
        res.status(502).json({ error: 'Hasil bank soal AI kosong. Silakan coba generate ulang.' });
        return;
      }

      res.json({
        ok: true,
        modelUsed,
        ...normalized,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/cms/generate-bank-soal', err, 'Gagal membuat bank soal otomatis dengan AI');
    }
  });

  app.post('/api/cms/generate-raster-image', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({ error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const prompt = sanitizePromptText(body.prompt, 800);
    const aspectRatio = sanitizePromptText(body.aspectRatio, 10) || '16:9';

    if (!prompt || prompt.length < 10) {
      res.status(400).json({ error: 'Deskripsi gambar raster wajib diisi minimal 10 karakter.' });
      return;
    }

    const allowedAspect = new Set(['1:1', '3:4', '4:3', '9:16', '16:9']);
    const safeAspectRatio = allowedAspect.has(aspectRatio) ? aspectRatio : '16:9';

    try {
      const { result: response } = await sharedAiKeyPool.executeWithRotation({
        provider: 'gemini',
        onFailover: (trace) => console.info(`[api/cms/generate-raster-image] ${trace.message}`),
        runner: ({ apiKey }) =>
          createGeminiClient(apiKey).models.generateContent({
            model: 'gemini-3.1-flash-lite-image',
            contents: {
              parts: [
                {
                  text: `Educational SMK TJKT technical textbook photograph/illustration on clean bright studio background: ${prompt}`,
                },
              ],
            },
            config: {
              imageConfig: {
                aspectRatio: safeAspectRatio,
              },
            },
          }),
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const imgPart = parts.find((p) => Boolean(p.inlineData?.data));
      if (!imgPart?.inlineData?.data) {
        res.status(502).json({ error: 'Model gambar tidak mengembalikan data visual.' });
        return;
      }

      const mimeType = imgPart.inlineData.mimeType || 'image/png';
      const dataUrl = `data:${mimeType};base64,${imgPart.inlineData.data}`;
      res.json({ ok: true, dataUrl, mimeType });
    } catch (err: unknown) {
      sendGeminiErrorResponse(
        res,
        'api/cms/generate-raster-image',
        err,
        'Gagal menghasilkan gambar raster on-demand (memerlukan kunci API berbayar di Settings > Secrets)'
      );
    }
  });

  app.post('/api/cms/generate-chapter', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const disabledSlots = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!sharedAiKeyPool.hasAnyUsableSmartKey(disabledSlots)) {
      res.status(503).json({
        error: 'Belum ada API key AI yang aktif di Settings > Secrets server. Silakan cek panel Pool API Key.',
      });
      return;
    }

    const chapterId = sanitizePromptText(body.id, 120) || `bab-${Date.now()}`;
    const bookNumber = Number(body.bookNumber) || 1;
    const bookTitle = sanitizePromptText(body.bookTitle, 180) || 'TJKT Fase F';
    const nomorBab = sanitizePromptText(body.nomorBab, 40) || 'Bab 1';
    const title = sanitizePromptText(body.title, 220);
    const focus = sanitizePromptText(body.focus, 500);
    const mapel = sanitizePromptText(body.mapel, 180) || `${bookTitle} (Fase F TJKT)`;
    const diagramHint = sanitizePromptText(body.diagramHint, 400);
    const includeHeroSvg = body.includeHeroSvg !== false;
    const allowCrossProviderFailover = body.allowCrossProviderFailover !== false;
    const preferredProviderRaw = sanitizePromptText(body.preferredProvider, 20);
    const preferredProvider =
      preferredProviderRaw === 'gemini' ||
      preferredProviderRaw === 'openai' ||
      preferredProviderRaw === 'claude'
        ? preferredProviderRaw
        : 'auto';
    const rawSubOutline = Array.isArray(body.subBabOutline)
      ? body.subBabOutline.map((s) => sanitizePromptText(s, 180)).filter(Boolean).slice(0, 4)
      : [];
    const defaultLabels = Array.isArray(body.labels)
      ? body.labels.map((l) => sanitizePromptText(l, 60)).filter(Boolean).slice(0, 8)
      : [bookTitle, 'Fase F', 'TJKT'];

    if (!title || title.length < 4) {
      res.status(400).json({ error: 'Judul bab wajib diisi (minimal 4 karakter).' });
      return;
    }

    try {
      const result = await generateCompleteFaseFChapter({
        id: chapterId,
        bookNumber,
        bookTitle,
        nomorBab,
        title,
        focus,
        mapel,
        diagramHint,
        subBabOutline: rawSubOutline,
        labels: defaultLabels,
        includeHeroSvg,
        preferredProvider,
        allowCrossProviderFailover,
        disabledSlots,
        svgSystemInstruction: SYSTEM_INSTRUCTION,
        scopeSvgDefsIds,
      });

      res.json({
        ok: true,
        modelUsed: result.modelUsed,
        primaryEngine: result.primaryEngine,
        primarySlotId: result.primarySlotId,
        traces: result.traces,
        post: result.post,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(res, 'api/cms/generate-chapter', err, 'Gagal membuat artikel bab otomatis dari AI');
    }
  });

  app.post('/api/cms/five-gate-produce', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const disabledSlots = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!sharedAiKeyPool.hasAnyUsableSmartKey(disabledSlots)) {
      res.status(503).json({
        error: 'Belum ada API key AI yang aktif di Settings > Secrets server.',
      });
      return;
    }

    const existingPost =
      body.existingPost && typeof body.existingPost === 'object'
        ? (body.existingPost as ErlanggaCmsPost)
        : undefined;
    const rawMaterial = sanitizePromptText(body.rawMaterial, 14000);
    const title =
      sanitizePromptText(body.title, 220) ||
      existingPost?.meta?.judul_bab ||
      (rawMaterial ? rawMaterial.split(/\r?\n/)[0].slice(0, 120) : '');
    const mapel =
      sanitizePromptText(body.mapel, 180) ||
      existingPost?.meta?.mapel ||
      'TJKT Fase F (SMK)';
    const nomorBab =
      sanitizePromptText(body.nomorBab, 40) ||
      existingPost?.meta?.nomor_bab ||
      'Bab 1';
    const bookTitle = sanitizePromptText(body.bookTitle, 180) || 'Buku Teks Kejuruan Erlangga';
    const focus = sanitizePromptText(body.focus, 500);
    const allowCrossProviderFailover = body.allowCrossProviderFailover !== false;
    const preferredProviderRaw = sanitizePromptText(body.preferredProvider, 20);
    const preferredProvider =
      preferredProviderRaw === 'gemini' ||
      preferredProviderRaw === 'openai' ||
      preferredProviderRaw === 'claude'
        ? preferredProviderRaw
        : 'auto';

    if (!existingPost && (!title || title.length < 4) && rawMaterial.length < 20) {
      res.status(400).json({
        error: 'Isi Judul/Topik (minimal 4 karakter) atau Bahan Mentah (minimal 20 karakter), atau kirimkan bab aktif.',
      });
      return;
    }

    const stageLogs: Array<{
      stage: string;
      status: string;
      provider: string;
      slotId: string;
      message: string;
    }> = [];

    try {
      const result = await runFiveGateErlanggaPipeline({
        id: existingPost?.id || sanitizePromptText(body.id, 120) || `pro-${Date.now()}`,
        bookTitle,
        nomorBab,
        title: title || 'Modul Kejuruan Standar Erlangga',
        focus,
        mapel,
        rawMaterial,
        existingPost,
        includeHeroSvg: true,
        preferredProvider,
        allowCrossProviderFailover,
        disabledSlots,
        svgSystemInstruction: SYSTEM_INSTRUCTION,
        scopeSvgDefsIds,
        onLog: (evt) => {
          stageLogs.push({
            stage: evt.stage,
            status: evt.status,
            provider: evt.provider,
            slotId: String(evt.slotId),
            message: evt.message,
          });
        },
      });

      res.json({
        ok: true,
        post: result.post,
        fiveGateQc: result.fiveGateQc,
        modelUsed: result.modelUsed,
        primaryEngine: result.primaryEngine,
        primarySlotId: result.primarySlotId,
        traces: result.traces,
        logs: stageLogs,
        workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSlots),
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(
        res,
        'api/cms/five-gate-produce',
        err,
        'Gagal menjalankan Alur Quality Control 5 Gerbang Standar Buku Erlangga'
      );
    }
  });

  app.post('/api/cms/remaster-legacy', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const disabledSlots = new Set(
      Array.isArray(body.disabledKeySlots) ? body.disabledKeySlots.map(String) : []
    );

    if (!sharedAiKeyPool.hasAnyUsableSmartKey(disabledSlots)) {
      res.status(503).json({
        error: 'Belum ada API key AI yang aktif di Settings > Secrets server.',
      });
      return;
    }

    const rawLegacy =
      body.legacyPost && typeof body.legacyPost === 'object'
        ? (body.legacyPost as Record<string, unknown>)
        : null;
    if (!rawLegacy) {
      res.status(400).json({ error: 'Data postingan lama Blogger tidak valid.' });
      return;
    }

    const bloggerPostId = sanitizePromptText(rawLegacy.bloggerPostId || rawLegacy.id, 80);
    const title = sanitizePromptText(rawLegacy.title, 220);
    const url = sanitizePromptText(rawLegacy.url, 500);
    const published = sanitizePromptText(rawLegacy.published, 80);
    const updated = sanitizePromptText(rawLegacy.updated, 80);
    const contentHtml = String(rawLegacy.contentHtml || rawLegacy.content || '').slice(0, 120000);
    const labels = Array.isArray(rawLegacy.labels)
      ? rawLegacy.labels.map((l) => sanitizePromptText(l, 60)).filter(Boolean).slice(0, 12)
      : [];

    if (!bloggerPostId || !title || contentHtml.length < 20) {
      res.status(400).json({
        error: 'ID postingan, judul, dan konten HTML lama wajib tersedia sebelum modernisasi.',
      });
      return;
    }

    const legacySource: FiveGateLegacySource = {
      bloggerPostId,
      title,
      url,
      published,
      updated,
      labels,
      contentHtml,
    };

    const inferredMapel = inferTheoryCategory(title, labels, stripHtmlToTheoryText(contentHtml));
    const allowCrossProviderFailover = body.allowCrossProviderFailover !== false;
    const rawOutputMode = sanitizePromptText(body.outputMode, 40);
    const outputMode: LegacyEditionOutputMode =
      rawOutputMode === 'new_post_from_archive' ? 'new_post_from_archive' : 'update_legacy_post';
    const preferredProviderRaw = sanitizePromptText(body.preferredProvider, 20);
    const preferredProvider =
      preferredProviderRaw === 'gemini' ||
      preferredProviderRaw === 'openai' ||
      preferredProviderRaw === 'claude'
        ? preferredProviderRaw
        : 'auto';

    const stageLogs: Array<{
      stage: string;
      status: string;
      provider: string;
      slotId: string;
      message: string;
    }> = [];

    try {
      const result = await runFiveGateErlanggaPipeline({
        id:
          outputMode === 'new_post_from_archive'
            ? buildNewPostIdFromLegacy(title, bloggerPostId)
            : `blogger-${bloggerPostId}`,
        bookTitle:
          outputMode === 'new_post_from_archive'
            ? 'Edisi Baru dari Arsip Simonmurd'
            : 'Artikel Pro Simonmurd',
        nomorBab: outputMode === 'new_post_from_archive' ? 'Edisi Baru' : 'Artikel Pro',
        title,
        mapel: inferredMapel,
        labels: labels.length > 0 ? labels : ['TJKT', 'Kurikulum Merdeka'],
        legacySource,
        outputMode,
        includeHeroSvg: true,
        preferredProvider,
        allowCrossProviderFailover,
        disabledSlots,
        svgSystemInstruction: SYSTEM_INSTRUCTION,
        scopeSvgDefsIds,
        onLog: (evt) => {
          stageLogs.push({
            stage: evt.stage,
            status: evt.status,
            provider: evt.provider,
            slotId: String(evt.slotId),
            message: evt.message,
          });
        },
      });

      res.json({
        ok: true,
        outputMode,
        post: result.post,
        fiveGateQc: result.fiveGateQc,
        legacySnapshot: result.legacySnapshot,
        modelUsed: result.modelUsed,
        primaryEngine: result.primaryEngine,
        primarySlotId: result.primarySlotId,
        traces: result.traces,
        logs: stageLogs,
        workforce: sharedAiKeyPool.getWorkforceRosterSnapshot(disabledSlots),
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(
        res,
        'api/cms/remaster-legacy',
        err,
        'Gagal memodernisasi postingan lama Blogger ke Standar Buku Pro'
      );
    }
  });

  app.post('/api/blogger/fetch-xml-feed', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const rawBlogUrl = sanitizePromptText(body.blogUrl, 300) || 'https://www.simonmurd.com';
    const startIndex = Math.max(1, Math.min(5000, Number(body.startIndex) || 1));
    const maxResults = Math.max(1, Math.min(500, Number(body.maxResults) || 500));
    const fetchAll = body.fetchAll !== false;

    try {
      const validated = validateBloggerPostUrl(rawBlogUrl);
      const records = await dns.lookup(validated.hostname, { all: true }).catch(() => []);
      if (!records.length || records.some((r) => isPrivateOrReservedIp(r.address))) {
        res.status(400).json({
          error: 'Alamat domain blog tidak valid atau mengarah ke jaringan privat.',
        });
        return;
      }

      const archiveResult = await fetchAllBloggerXmlFeedPages({
        validatedOrigin: validated.origin,
        hostname: validated.hostname,
        startIndex,
        maxResults,
        fetchAll,
      });

      res.json({
        ok: true,
        blogTitle: archiveResult.summary.blogTitle,
        totalResults: archiveResult.summary.totalResults,
        fetchedCount: archiveResult.summary.fetchedCount,
        legacyBelow100Count: archiveResult.summary.legacyBelow100Count,
        preAiCount: archiveResult.summary.preAiCount,
        pagesFetched: archiveResult.summary.pagesFetched,
        yearBreakdown: archiveResult.summary.yearBreakdown,
        startIndex: archiveResult.startIndex,
        items: archiveResult.items,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menarik XML feed Blogger.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/cms/optimize-to-100', async (req, res) => {
    if (!sharedAiKeyPool.hasAnyConfiguredKey('gemini')) {
      res.status(503).json({ error: 'GEMINI_KEY_1 / GEMINI_API_KEY belum dikonfigurasi pada Settings > Secrets.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const postData = body.postData as ErlanggaCmsPost | undefined;
    if (!postData || typeof postData !== 'object' || !postData.meta) {
      res.status(400).json({ error: 'Data JSON bab tidak valid.' });
      return;
    }

    const actionPlan = buildScore100ActionPlan(postData);
    const nonVisualGaps = actionPlan.gaps.filter(
      (g) => g.fixTool === 'ai_text_seo' || g.fixTool === 'ai_bank_soal'
    );
    const visualCaptionGaps = (postData.visual_assets || []).filter((v) => !v.caption?.trim());

    if (nonVisualGaps.length === 0 && visualCaptionGaps.length === 0) {
      res.json({
        ok: true,
        modelUsed: 'deterministic',
        changeSummary: 'Seluruh aspek teks, SEO, contoh kasus, dan soal evaluasi sudah optimal (poin maksimal).',
        updatedPost: postData,
        remainingReport: actionPlan.report,
      });
      return;
    }

    try {

      let workingPost: ErlanggaCmsPost = postData;
      const summaryNotes: string[] = [];
      let lastModelUsed = PRIMARY_TEXT_MODEL;

      const topLevelSections = new Set([
        'Metadata SEO',
        'Meta Description',
        'Label Blogger',
        'Kompetensi Dasar (KD)',
        'Pendahuluan',
        'Rangkuman',
      ]);
      const topGaps = nonVisualGaps.filter((g) => topLevelSections.has(g.section));
      const needsQuizFix = nonVisualGaps.some((g) => g.fixTool === 'ai_bank_soal');

      // Group sub-bab gaps by normalized kode_sub
      const subGapMap = new Map<string, typeof nonVisualGaps>();
      for (const gap of nonVisualGaps) {
        if (gap.targetSubKode) {
          const code = normalizeSubBabCode(gap.targetSubKode);
          const list = subGapMap.get(code) || [];
          list.push(gap);
          subGapMap.set(code, list);
        }
      }

      // If no sub-bab exists at all, ask the consolidated content pass to supply Sub-Bab A
      const missingAnySubBab = workingPost.sub_bab.length === 0;
      const needsMeta = topGaps.some((g) =>
        ['Metadata SEO', 'Meta Description', 'Label Blogger', 'Kompetensi Dasar (KD)'].includes(g.section)
      );
      const needsPendahuluan = topGaps.some((g) => g.section === 'Pendahuluan');
      const needsRangkuman = topGaps.some((g) => g.section === 'Rangkuman');
      const needsCaptions = visualCaptionGaps.length > 0;
      const needsContentRepair =
        topGaps.length > 0 || needsCaptions || subGapMap.size > 0 || missingAnySubBab;

      // Consolidated Stage A + B: Single compact call for all metadata, SEO, captions, and sub-bab gaps
      // (reduces Gemini Free Tier request burn from up to 4 calls down to 1 call).
      if (needsContentRepair) {
        const subGapSpecs = Array.from(subGapMap.entries())
          .map(([code, gaps]) => {
            const sub = workingPost.sub_bab.find((s) => normalizeSubBabCode(s.kode_sub) === code);
            if (!sub) return null;

            const needsUraian = gaps.some(
              (g) => /uraian materi|paragraf|readability/i.test(g.reason) || g.id.includes('seo-readability')
            );
            const needsContoh = gaps.some((g) => /Contoh & Penyelesaian|contoh_soal/i.test(g.reason));
            const needsInfo = gaps.some((g) => /Info TIK/i.test(g.reason));
            const needsArtiKata = gaps.some((g) => /Arti Kata/i.test(g.reason));
            const needsZona = gaps.some((g) => /Zona Aktivitas/i.test(g.reason));

            const fieldRequirements = [
              needsUraian
                ? 'uraian_html: HTML bersih dengan paragraf pendek (<p> 2-4 kalimat) + sub-heading <h3> + daftar poin <ul>/<ol> atau <table> minimal 140 kata.'
                : '',
              needsContoh
                ? 'contoh_soal: objek { soal, penyelesaian } studi kasus nyata SMK TJKT dan langkah penyelesaian teknis jelas (>60 karakter).'
                : '',
              needsInfo ? 'info_tik: 1-2 kalimat wawasan praktis/standar industri.' : '',
              needsArtiKata ? 'arti_kata: minimal 2 istilah teknis beserta definisi singkat.' : '',
              needsZona ? 'zona_aktivitas: minimal 2 uji_pengetahuan dan 1 praktikum relevan.' : '',
            ].filter(Boolean);

            return {
              kode_sub: sub.kode_sub,
              judul_sub: sub.judul_sub,
              masalah: gaps.map((g) => g.reason),
              field_wajib: fieldRequirements,
              ringkasan_materi: stripHtmlToTheoryText(sub.uraian_html).slice(0, 1200),
              ...(needsUraian ? { uraian_html_saat_ini: String(sub.uraian_html || '').slice(0, 2200) } : {}),
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item));

        const topGapLines = [
          ...topGaps.map((g, i) => `${i + 1}. [${g.section}] ${g.reason}`),
          ...visualCaptionGaps.map(
            (v, i) =>
              `${topGaps.length + i + 1}. [Visual ${v.id}] Isi caption deskriptif (>15 karakter) untuk "${v.judul}".`
          ),
        ];

        const compactContext: Record<string, unknown> = {
          judul_bab: workingPost.meta.judul_bab,
          mapel: workingPost.meta.mapel,
          daftar_sub_bab: workingPost.sub_bab.map((s) => `${s.kode_sub}. ${s.judul_sub}`),
          ...(needsMeta ? { meta_saat_ini: workingPost.meta } : {}),
          ...(needsPendahuluan ? { pendahuluan_saat_ini: workingPost.pendahuluan } : {}),
          ...(needsRangkuman ? { rangkuman_saat_ini: workingPost.rangkuman } : {}),
          ...(needsCaptions
            ? { visual_tanpa_caption: visualCaptionGaps.map((v) => ({ id: v.id, judul: v.judul })) }
            : {}),
          ...(subGapSpecs.length > 0 ? { perbaikan_sub_bab: subGapSpecs } : {}),
        };

        const responseSchemaProperties: Record<string, unknown> = {
          changeSummary: { type: Type.STRING },
          ...(needsMeta ? { meta: ERLANGGA_POST_SCHEMA_PROPERTIES.meta } : {}),
          ...(needsPendahuluan ? { pendahuluan: ERLANGGA_POST_SCHEMA_PROPERTIES.pendahuluan } : {}),
          ...(needsRangkuman ? { rangkuman: ERLANGGA_POST_SCHEMA_PROPERTIES.rangkuman } : {}),
          ...(needsCaptions
            ? {
                visual_caption_updates: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      judul: { type: Type.STRING },
                      caption: { type: Type.STRING },
                    },
                    required: ['id'],
                  },
                },
              }
            : {}),
          ...(subGapSpecs.length > 0
            ? {
                sub_bab_updates: {
                  type: Type.ARRAY,
                  items: createSubBabSchema(false),
                },
              }
            : {}),
          ...(missingAnySubBab
            ? {
                sub_bab: {
                  type: Type.ARRAY,
                  items: createSubBabSchema(true),
                },
              }
            : {}),
        };

        const promptInstructions: string[] = [];
        if (topGapLines.length > 0) {
          promptInstructions.push(
            `Perbaikan tingkat Bab/SEO/Visual:\n${topGapLines.join('\n')}`
          );
          if (needsMeta) {
            promptInstructions.push(
              '- meta: pastikan judul_bab 35-72 karakter, seo_description 115-150 karakter, labels 3-5 label, kd_pengetahuan & kd_keterampilan terisi.'
            );
          }
          if (needsPendahuluan) {
            promptInstructions.push(
              '- pendahuluan: teks_pengantar >= 40 karakter dan pertanyaan_pemantik terisi.'
            );
          }
          if (needsRangkuman) {
            promptInstructions.push('- rangkuman: 3-5 poin ringkas padat.');
          }
        }
        if (subGapSpecs.length > 0) {
          promptInstructions.push(
            `Perbaikan Sub-Bab di array sub_bab_updates: kembalikan HANYA kode_sub yang tercantum di perbaikan_sub_bab dan lengkapi HANYA field yang diminta di field_wajib masing-masing sub-bab.`
          );
        }
        if (missingAnySubBab) {
          promptInstructions.push(
            'Bab ini belum memiliki sub-bab. Buat 1 Sub-Bab berkode "A" lengkap di array sub_bab (uraian_html <p>+<h3>+<ul>, info_tik, arti_kata, contoh_soal, zona_aktivitas).'
          );
        }

        const contentRes = await callCmsModelWithPreferredFallback(
          'api/cms/optimize-to-100:content',
          PRIMARY_TEXT_MODEL,
          async (ai, modelName) => {
            const response = await ai.models.generateContent({
              model: modelName,
              contents:
                `Tugas Optimasi Skor 100 untuk bab "${workingPost.meta.judul_bab}" (${workingPost.meta.mapel}):\n\n` +
                promptInstructions.join('\n\n') +
                `\n\nKonteks Ringkas:\n${JSON.stringify(compactContext)}`,
              config: {
                ...buildCmsThinkingAndTokenConfig(modelName, 6144),
                systemInstruction:
                  'Anda adalah Editor Kurikulum & SEO Simonmurd AI CMS (simonmurd.com). Perbaiki HANYA bagian dan field yang diminta untuk mencapai skor audit 100 dalam satu respons JSON valid. Tulis konten teknis TJKT/SMK secara orisinal dalam Bahasa Indonesia.',
                responseMimeType: 'application/json',
                responseSchema: {
                  type: Type.OBJECT,
                  properties: responseSchemaProperties,
                  required: ['changeSummary'],
                },
              },
            });
            const raw = assertValidFinishAndText(
              response,
              'AI tidak mengembalikan perbaikan materi & SEO.',
              'Perbaikan materi & SEO melebihi batas output AI.'
            );
            return parseStructuredJsonObject<TargetedEditPatch & { changeSummary?: string }>(
              raw,
              'Format JSON perbaikan materi & SEO tidak valid.'
            );
          }
        );

        lastModelUsed = contentRes.modelUsed;
        workingPost = applyTargetedEditPatch(workingPost, contentRes.result);
        if (contentRes.result.changeSummary) {
          summaryNotes.push(contentRes.result.changeSummary);
        }
      }

      // Stage C: Ulangan Akhir & Bank Soal (runs after Stage A/B so questions reflect enriched content)
      if (needsQuizFix) {
        try {
          const quizRes = await generateBankSoalWithAi({
            routeTag: 'api/cms/optimize-to-100:soal',
            mapel: workingPost.meta.mapel,
            judulBab: workingPost.meta.judul_bab,
            materialDigest: buildPostDigestForQuiz(workingPost),
          });
          lastModelUsed = quizRes.modelUsed;
          workingPost = {
            ...workingPost,
            ulangan_akhir: quizRes.ulanganAkhir,
          };
          summaryNotes.push(
            `Bank Soal diperbarui (${quizRes.ulanganAkhir.pilihan_ganda.length} PG, ${quizRes.ulanganAkhir.esai.length} Esai, ${quizRes.ulanganAkhir.praktik_detail?.length || 0} Praktik).`
          );
        } catch (quizErr: unknown) {
          if (!needsContentRepair) {
            throw quizErr;
          }
          const quizMsg =
            quizErr instanceof Error ? quizErr.message : 'Batas kuota AI tercapai.';
          console.info(
            `[api/cms/optimize-to-100:soal] Pembaruan Bank Soal dilewati agar perbaikan materi/SEO tetap tersimpan:`,
            quizMsg
          );
          summaryNotes.push(
            'Perbaikan materi & SEO disimpan, namun Bank Soal dilewati sementara karena batas kuota AI.'
          );
        }
      }

      const refreshed = buildProBloggerAuditReport(workingPost);
      const updatedPost: ErlanggaCmsPost = {
        ...workingPost,
        last_audit_score: refreshed.publicationScore,
        last_audit_report: refreshed,
      };

      res.json({
        ok: true,
        modelUsed: lastModelUsed,
        changeSummary:
          sanitizePromptText(summaryNotes.join(' '), 500) ||
          'Optimasi AI selesai diterapkan.',
        updatedPost,
        remainingReport: refreshed,
      });
    } catch (err: unknown) {
      sendGeminiErrorResponse(
        res,
        'api/cms/optimize-to-100',
        err,
        'Gagal menjalankan optimasi skor 100 dengan AI'
      );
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
    setTimeout(() => {
      void sharedAiKeyPool.testAllConfiguredKeys().catch(() => undefined);
    }, 1500);

    // Autonomous in-process adaptive background scheduler (keeps running even when all browser tabs are closed)
    const schedulerIntervalMs = 90_000;
    const timer = setInterval(() => {
      const snap = sharedBackgroundQueueEngine.getStateSnapshot();
      const queuedCount = snap.jobs.filter((j) => j.status === 'queued').length;
      if (snap.isProcessingBatch || snap.control.isPaused || queuedCount === 0) {
        return;
      }
      if (snap.control.nextAllowedRunAt) {
        const nextMs = Date.parse(snap.control.nextAllowedRunAt);
        if (Number.isFinite(nextMs) && nextMs > Date.now() + 5_000) {
          return;
        }
      }
      const hasAnyKey =
        sharedAiKeyPool.hasAnyConfiguredKey('gemini') ||
        sharedAiKeyPool.hasAnyConfiguredKey('openai') ||
        sharedAiKeyPool.hasAnyConfiguredKey('claude');
      if (!hasAnyKey) return;

      void sharedBackgroundQueueEngine
        .processNextBatch({
          triggerSource: 'server_adaptive_scheduler',
          svgSystemInstruction: SYSTEM_INSTRUCTION,
          scopeSvgDefsIds,
        })
        .catch((err) => {
          console.info(
            '[adaptive-scheduler] Putaran latar belakang tertunda:',
            err instanceof Error ? err.message : String(err)
          );
        });
    }, schedulerIntervalMs);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server:', err);
  process.exit(1);
});
