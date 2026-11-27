import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import { sanitizeTheorySvg } from './src/utils/svgSanitizer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION = `Anda adalah ilustrator teknis senior & arsitek diagram edukasi SMK TJKT, KKA (Koding & Kecerdasan Artifisial), Jaringan Komputer, Cloud, dan Pemrograman untuk blog teknologi simonmurd.com.

Tugas Anda adalah menghasilkan SATU elemen <svg> konseptual yang informatif, futuristik, rapi, mudah dipahami siswa SMK, dan ADAPTIF untuk Mode Terang sekaligus Mode Gelap.

ATURAN WAJIB KODE SVG:
1. Gunakan root <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 340" width="100%" height="auto">. (Untuk diagram bertingkat kompleks atau matriks, boleh memakai viewBox="0 0 800 380").
2. ADAPTIF MODE GELAP & TERANG (SANGAT PENTING):
   - JANGAN menulis background hitam/putih statis yang keras. Jika perlu latar halus, gunakan opacity rendah seperti fill="var(--cov-blue, #38bdf8)" fill-opacity="0.06".
   - Warna isi kartu/kotak/node WAJIB memakai: fill="var(--cov-card, #0f172a)" dengan stroke="var(--cov-grid, rgba(148,163,184,0.34))" atau aksen CSS var.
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
   - Jika memakai teks di atas blok aksen solid, pastikan kontras tetap jelas atau gunakan pill/kotak berlatar fill="var(--cov-card, #0f172a)" dengan stroke berwarna aksen.
3. KETERBACAAN & TATA LETAK PRESISI:
   - Semua elemen, kotak, garis panah, ikon, dan label teks HARUS berada aman di dalam margin (x: 24..776, y: 24..316 pada 800x340). Tidak ada teks yang terpotong di tepi atau saling menimpa!
   - Gunakan ukuran huruf minimal 11px untuk sublabel, 13–15px untuk judul node, dan 16–18px untuk header konsep.
   - Gunakan font-family="'Plus Jakarta Sans', system-ui, sans-serif" untuk teks konsep dan font-family="'Fira Code', monospace" untuk kode/IP/CLI/angka teknis.
   - Pastikan label singkat, padat, akurat secara teknis dalam Bahasa Indonesia / istilah teknis standar (maksimal 2–4 kata per label agar tidak meluber dari kotak).
4. KEAMANAN & KEBERSIHAN SVG:
   - Hanya gunakan elemen vektor murni (<defs>, <linearGradient>, <marker>, <pattern>, <g>, <rect>, <circle>, <ellipse>, <line>, <polyline>, <polygon>, <path>, <text>, <tspan>).
   - DILARANG KERAS menyertakan <script>, <foreignObject>, <iframe>, <image>, <use href="http...">, event handler (onload, onclick, dll), atau URL eksternal.`;

const ALLOWED_STYLES: Record<string, string> = {
  auto: 'Pilih jenis diagram paling cocok secara otomatis berdasarkan materi (arsitektur, alur data, lapisan, atau komparasi konsep).',
  architecture: 'Diagram Arsitektur & Topologi Jaringan / Sistem (node perangkat, tautan antar-komponen, zona jaringan/cloud).',
  flowchart: 'Flowchart / Alur Logika Algoritma & Proses Langkah-demi-Langkah dengan panah terarah yang jelas.',
  layers: 'Diagram Bertingkat / Stack Layers (misalnya OSI 7 Layer, TCP/IP, arsitektur AI/software, atau hierarki protokol).',
  comparison: 'Diagram Perbandingan Berdampingan (misalnya Konsep A vs Konsep B, Kelebihan & Karakteristik Utama).',
  timeline: 'Alur Prosedur Praktikum / Siklus Eksekusi Step-by-Step (Langkah 1 → Langkah 2 → Langkah 3 → Hasil).',
};

function sanitizePromptText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n/g, '\n').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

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
      '\nBuat diagram konseptual teknis terbaik dalam format JSON sesuai skema.',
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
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
      });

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

      res.json({
        conceptSummary: (parsed.conceptSummary || '').trim() || `Diagram konsep ${title}`,
        diagramType: (parsed.diagramType || '').trim() || 'Diagram Konseptual',
        caption: (parsed.caption || '').trim() || `Ilustrasi konsep ${title}`,
        svg: sanitized.svg,
        viewBox: sanitized.viewBox,
      });
    } catch (err: unknown) {
      const errorObj = err as { status?: number; statusCode?: number; message?: string };
      const status = Number(errorObj?.status || errorObj?.statusCode || 500);
      const rawMsg = errorObj?.message || 'Terjadi kesalahan saat memanggil Gemini API.';

      console.error('[api/svg-theory] Gemini error:', status, rawMsg);

      if (status === 401 || status === 403 || /API_KEY|permission|unauthorized/i.test(rawMsg)) {
        res.status(502).json({
          error:
            'Kunci Gemini API ditolak atau tidak valid. Periksa kembali GEMINI_API_KEY di Settings > Secrets.',
        });
        return;
      }
      if (status === 429 || /quota|rate|resource_exhausted/i.test(rawMsg)) {
        res.status(429).json({
          error: 'Batas permintaan (kuota) Gemini API sementara tercapai. Tunggu sebentar lalu coba lagi.',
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
        error: `Gagal menghasilkan SVG dari AI: ${rawMsg}`,
      });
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
