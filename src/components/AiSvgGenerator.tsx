import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Copy,
  Check,
  Download,
  RefreshCw,
  Sun,
  Moon,
  Columns2,
  Code2,
  AlertTriangle,
  BookOpen,
  Wand2,
  Layers,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { buildBloggerSvgSnippet, sanitizeTheorySvg } from '../utils/svgSanitizer';

interface TheoryPreset {
  id: string;
  label: string;
  title: string;
  category: string;
  diagramStyle: string;
  placement: 'hero' | 'inline';
  content: string;
}

interface GeneratedSvgResult {
  conceptSummary: string;
  diagramType: string;
  caption: string;
  svg: string;
  viewBox: string;
}

const THEORY_PRESETS: TheoryPreset[] = [
  {
    id: 'osi-7-layer',
    label: 'OSI 7 Layer',
    title: 'Konsep Model Referensi OSI 7 Layer & Enkapsulasi Data',
    category: 'X DDPK TJKT',
    diagramStyle: 'layers',
    placement: 'hero',
    content:
      'Model OSI membagi komunikasi jaringan menjadi 7 lapisan: 7. Application (HTTP/DNS), 6. Presentation (enkripsi/format), 5. Session (manajemen sesi), 4. Transport (TCP/UDP, segmen), 3. Network (IP routing, paket), 2. Data Link (MAC address, switch, frame), dan 1. Physical (kabel UTP/fiber optik, bit). Proses enkapsulasi membungkus data dari atas ke bawah sebelum dikirim melalui media fisik.',
  },
  {
    id: 'vlan-trunking',
    label: 'VLAN & Trunk 802.1Q',
    title: 'Arsitektur VLAN & Trunking IEEE 802.1Q pada Switch Layer 2',
    category: 'XI TJKT Jaringan',
    diagramStyle: 'architecture',
    placement: 'hero',
    content:
      'Virtual LAN (VLAN) membagi satu switch fisik menjadi beberapa domain broadcast terisolasi, misalnya VLAN 10 (Ruang Guru) dan VLAN 20 (Lab TJKT). Port Access menghubungkan perangkat akhir ke satu VLAN, sedangkan Port Trunk menggunakan standar IEEE 802.1Q (tagging ID VLAN) untuk melewatkan banyak lalu lintas VLAN sekaligus antar Switch atau menuju Router-on-a-Stick.',
  },
  {
    id: 'subnetting-vlsm',
    label: 'Subnetting IPv4 VLSM',
    title: 'Logika Subnetting IPv4 dan Efisiensi Alamat dengan VLSM',
    category: 'XI TJKT Jaringan',
    diagramStyle: 'comparison',
    placement: 'inline',
    content:
      'Subnetting memecah jaringan IPv4 besar (misalnya 192.168.10.0/24) menjadi segmen kecil agar broadcast terkontrol. Berbeda dengan subnetting tetap (FLSM) yang menyisakan banyak IP terbuang, Variable Length Subnet Mask (VLSM) menyesuaikan panjang prefix (/26 untuk 60 host, /28 untuk 12 host, /30 untuk link point-to-point antar router).',
  },
  {
    id: 'kka-algoritma',
    label: 'Percabangan & Loop KKA',
    title: 'Alur Logika Percabangan (If-Else) & Perulangan (For/While)',
    category: 'XI KKA AI & Koding',
    diagramStyle: 'flowchart',
    placement: 'hero',
    content:
      'Dalam pemrograman dasar dan kecerdasan artifisial, kontrol alur menentukan urutan eksekusi kode. Percabangan (if-elif-else) mengevaluasi kondisi boolean Benar/Salah untuk memilih jalur aksi. Perulangan (for / while) mengulang blok instruksi selama kondisi terpenuhi hingga mencapai titik berhenti, berguna untuk memproses dataset atau iterasi pelatihan model.',
  },
];

const DIAGRAM_STYLE_OPTIONS = [
  { value: 'auto', label: 'Otomatis (AI Pilih Terbaik)' },
  { value: 'architecture', label: 'Arsitektur / Topologi Sistem' },
  { value: 'layers', label: 'Diagram Bertingkat / Stack' },
  { value: 'flowchart', label: 'Flowchart / Alur Logika' },
  { value: 'comparison', label: 'Perbandingan Konsep (A vs B)' },
  { value: 'timeline', label: 'Alur Langkah Praktikum' },
];

const CATEGORY_OPTIONS = [
  'X DDPK TJKT',
  'XI TJKT Jaringan',
  'XI KKA AI & Koding',
  'XII TJKT Cloud & Server',
  'Materi Teori Umum',
];

function SvgSandboxPreview({ svg, mode }: { svg: string; mode: 'dark' | 'light' }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.replaceChildren();

    try {
      const { svg: cleanSvg } = sanitizeTheorySvg(svg);
      const doc = new DOMParser().parseFromString(cleanSvg, 'image/svg+xml');
      const root = doc.documentElement;
      if (root && root.nodeName.toLowerCase() === 'svg' && !doc.querySelector('parsererror')) {
        host.replaceChildren(document.importNode(root, true));
      }
    } catch {
      // Leave host empty if SVG fails verification
    }
  }, [svg]);

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        mode === 'dark' ? 'sm-svg-preview-dark' : 'sm-svg-preview-light'
      }`}
    >
      <div ref={hostRef} className="w-full" />
    </div>
  );
}

export function AiSvgGenerator() {
  const [title, setTitle] = useState(THEORY_PRESETS[0].title);
  const [category, setCategory] = useState(THEORY_PRESETS[0].category);
  const [diagramStyle, setDiagramStyle] = useState(THEORY_PRESETS[0].diagramStyle);
  const [placement, setPlacement] = useState<'hero' | 'inline'>(THEORY_PRESETS[0].placement);
  const [content, setContent] = useState(THEORY_PRESETS[0].content);
  const [feedback, setFeedback] = useState('');

  const [previewTheme, setPreviewTheme] = useState<'both' | 'dark' | 'light'>('both');
  const [showCodeBox, setShowCodeBox] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedSvgResult | null>(null);
  const [copiedHtml, setCopiedHtml] = useState(false);

  const hasSheetMention = useMemo(
    () => /docs\.google\.com\/spreadsheets/i.test(content),
    [content]
  );

  const bloggerHtmlSnippet = useMemo(() => {
    if (!result) return '';
    return buildBloggerSvgSnippet({
      svg: result.svg,
      title,
      caption: result.caption,
      placement,
    });
  }, [result, title, placement]);

  const handleSelectPreset = (preset: TheoryPreset) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setDiagramStyle(preset.diagramStyle);
    setPlacement(preset.placement);
    setContent(preset.content);
    setFeedback('');
    setErrorMsg(null);
  };

  const generateSvg = async (withFeedback: boolean) => {
    setErrorMsg(null);
    setIsLoading(true);
    try {
      const response = await fetch('/api/svg-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          diagramStyle,
          content,
          feedback: withFeedback ? feedback.trim() : '',
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as Partial<GeneratedSvgResult> & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || `Gagal menghasilkan SVG (HTTP ${response.status}).`);
      }

      if (!payload.svg) {
        throw new Error('Server tidak mengembalikan elemen SVG.');
      }

      const verified = sanitizeTheorySvg(payload.svg);
      setResult({
        conceptSummary: payload.conceptSummary || `Diagram konsep ${title}`,
        diagramType: payload.diagramType || 'Diagram Konseptual',
        caption: payload.caption || `Ilustrasi konsep ${title}`,
        svg: verified.svg,
        viewBox: verified.viewBox,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kendala saat membuat diagram SVG.';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void generateSvg(Boolean(feedback.trim()));
  };

  const handleCopySnippet = async () => {
    if (!bloggerHtmlSnippet) return;
    await navigator.clipboard.writeText(bloggerHtmlSnippet);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2200);
  };

  const handleDownloadSvg = () => {
    if (!result) return;
    const slug = (title || 'diagram-teori')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);
    const blob = new Blob([result.svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'diagram-teori'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Intro & Presets Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-col items-start sm:flex-row sm:items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shrink-0 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" />
                AI Diagram Teori
              </span>
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                Generator SVG Khusus Modul &amp; Artikel Teori
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Cocok untuk artikel modul teori TJKT &amp; KKA yang tidak memakai tabel Google Sheet. AI
              membaca ringkasan materi lalu menyusun diagram SVG vektor ringan yang otomatis adaptif di
              Mode Gelap dan Mode Terang tema <strong className="text-slate-200">simonmurd.com</strong>.
            </p>
          </div>
        </div>

        {/* Preset Topic Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Contoh Cepat:
          </span>
          {THEORY_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-cyan-500/40 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace: Left Form / Right Adaptive Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: FORM INPUTS */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5">
              Judul Artikel Teori
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Konsep Model Referensi OSI 7 Layer"
              required
              maxLength={180}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-sm text-white placeholder-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Kategori / Mapel
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2.5 text-xs font-semibold text-white"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-200 mb-1.5">
                Gaya Diagram
              </label>
              <select
                value={diagramStyle}
                onChange={(e) => setDiagramStyle(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2.5 text-xs font-semibold text-white"
              >
                {DIAGRAM_STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Placement Selection */}
          <div>
            <span className="block text-xs font-bold text-slate-200 mb-1.5">
              Penempatan di Artikel Blogger
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPlacement('hero')}
                className={`text-left p-3 rounded-xl border transition-all ${
                  placement === 'hero'
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Cover Utama
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                  Otomatis menggantikan banner cover bawaan artikel.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPlacement('inline')}
                className={`text-left p-3 rounded-xl border transition-all ${
                  placement === 'inline'
                    ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                  Sisip di Materi
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                  Tampil di tengah paragraf lengkap dengan caption.
                </p>
              </button>
            </div>
          </div>

          {/* Content / Material Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-200">
                Ringkasan / Poin Materi Teori
              </label>
              <span className="text-[11px] text-slate-500 font-mono">
                {content.length}/12000
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              required
              maxLength={12000}
              placeholder="Tempelkan paragraf penjelasan atau poin konsep inti materi dari artikel Blogger..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2.5 text-xs leading-relaxed text-slate-100 placeholder-slate-500"
            />
          </div>

          {hasSheetMention && (
            <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-700/40 text-xs text-amber-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Teks terdeteksi menyebut tautan Google Sheets. Fitur SVG AI ini dirancang khusus
                untuk artikel modul teori (tanpa embed Google Sheet).
              </span>
            </div>
          )}

          {/* Optional Revision Instructions */}
          <div>
            <label className="block text-xs font-bold text-slate-200 mb-1.5">
              Instruksi Revisi (Opsional)
            </label>
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              maxLength={600}
              placeholder="Mis. Tambahkan alamat IP 192.168.10.1 atau ubah jadi 4 blok utama"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2 text-xs text-white placeholder-slate-500"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold shadow-lg shadow-blue-500/20 transition-all"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                AI Sedang Merancang Diagram SVG...
              </>
            ) : result ? (
              <>
                <Wand2 className="w-4 h-4" />
                {feedback.trim() ? 'Perbarui SVG Sesuai Revisi' : 'Buat Variasi SVG Baru'}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Buat SVG dengan AI
              </>
            )}
          </button>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMsg}</div>
            </div>
          )}
        </form>

        {/* RIGHT COLUMN: ADAPTIVE PREVIEW & EXPORT */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
            {/* Preview Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white">Pratinjau Adaptif Tema Blog</h3>
                <p className="text-[11px] text-slate-400">
                  Cek keterbacaan teks &amp; kontras di Mode Gelap maupun Mode Terang sebelum disalin.
                </p>
              </div>

              <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPreviewTheme('both')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'both'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Keduanya
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'dark'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Gelap
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-semibold transition-colors ${
                    previewTheme === 'light'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Terang
                </button>
              </div>
            </div>

            {/* Preview Canvas */}
            {!result ? (
              <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-10 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h4 className="text-sm font-bold text-slate-200">
                    Siap Membuat Ilustrasi SVG Artikel Teori
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Pilih salah satu contoh cepat di atas atau masukkan judul serta ringkasan
                    materi di panel kiri, lalu klik <strong className="text-cyan-300">Buat SVG dengan AI</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Result Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {result.diagramType}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        viewBox: {result.viewBox}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{result.conceptSummary}</p>
                  </div>
                </div>

                {/* Dark / Light Preview Panels */}
                <div className="space-y-3">
                  {(previewTheme === 'both' || previewTheme === 'dark') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                        <Moon className="w-3.5 h-3.5" />
                        Tampilan Network Ops Gelap
                      </div>
                      <SvgSandboxPreview svg={result.svg} mode="dark" />
                    </div>
                  )}

                  {(previewTheme === 'both' || previewTheme === 'light') && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        <Sun className="w-3.5 h-3.5" />
                        Tampilan Mode Terang
                      </div>
                      <SvgSandboxPreview svg={result.svg} mode="light" />
                    </div>
                  )}
                </div>

                {placement === 'inline' && result.caption && (
                  <div className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 text-center">
                    <span className="text-slate-500 mr-1.5">Caption:</span>
                    {result.caption}
                  </div>
                )}

                {/* Export Actions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleCopySnippet}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-colors"
                  >
                    {copiedHtml ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copiedHtml ? 'Kode HTML+SVG Tersalin!' : 'Salin HTML+SVG (Blogger)'}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold border border-slate-700 transition-colors"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Unduh .SVG
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCodeBox((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 ml-auto transition-colors"
                  >
                    <Code2 className="w-4 h-4 text-slate-400" />
                    {showCodeBox ? 'Sembunyikan HTML' : 'Lihat Kode HTML'}
                    {showCodeBox ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {showCodeBox && (
                  <pre className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-64 whitespace-pre-wrap break-all">
                    {bloggerHtmlSnippet}
                  </pre>
                )}
              </div>
            )}
          </div>

          {/* Blogger Paste Instructions */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300 space-y-2">
            <div className="flex items-center gap-2 font-bold text-white">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              Cara Menempelkan ke Artikel Teori di Blogger
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-400 leading-relaxed">
              <li>
                Pastikan template <strong className="text-slate-200">.XML</strong> terbaru dari studio
                ini sudah terpasang di <strong className="text-slate-200">Blogger → Tema → Edit HTML</strong>.
              </li>
              <li>
                Buka artikel teori di dashboard Blogger lalu ubah editor ke{' '}
                <strong className="text-slate-200">Tampilan HTML</strong> (ikon pensil /{' '}
                <code className="text-cyan-300">&lt;&gt;</code>).
              </li>
              <li>
                Untuk pilihan <strong className="text-slate-200">Cover Utama</strong>, tempel di baris
                paling atas artikel; untuk <strong className="text-slate-200">Sisip di Materi</strong>,
                tempel di bawah paragraf penjelasan terkait.
              </li>
              <li>
                Klik <strong className="text-slate-200">Perbarui / Publikasikan</strong> dan selesai.
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
