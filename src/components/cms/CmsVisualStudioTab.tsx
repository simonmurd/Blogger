import React, { useEffect, useMemo, useState } from 'react';
import type {
  CmsConnectionSettings,
  ErlanggaCmsPost,
  ErlanggaVisualAsset,
  VisualStudioHandoffPayload,
} from '../../types/erlanggaCms';
import {
  buildHtmlMockupSnippet,
  type MockupTemplateKind,
} from '../../utils/erlanggaHtmlRenderer';
import { compressImageOnCanvas, type CompressedCanvasImage } from '../../utils/canvasImageProcessor';
import { uploadImageToDriveViaAppsScript, isValidAppsScriptUrl } from '../../utils/appsScriptSync';
import { sanitizeTheorySvg } from '../../utils/svgSanitizer';
import { authorizedFetch } from '../../firebase/firebaseClient';
import {
  Wand2,
  Code2,
  Image as ImageIcon,
  Upload,
  Trash2,
  Plus,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface CmsVisualStudioTabProps {
  post: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  initialHandoff?: VisualStudioHandoffPayload | null;
  onConsumeHandoff?: () => void;
  onChangePost: (updated: ErlanggaCmsPost) => void;
  onSavePost: (postToSave: ErlanggaCmsPost) => Promise<void>;
  onOpenSettings: () => void;
}

export const CmsVisualStudioTab: React.FC<CmsVisualStudioTabProps> = ({
  post,
  settings,
  initialHandoff,
  onConsumeHandoff,
  onChangePost,
  onSavePost,
  onOpenSettings,
}) => {
  const [studioMode, setStudioMode] = useState<'svg' | 'mockup' | 'raster'>('svg');
  const [targetPlacement, setTargetPlacement] = useState<'hero' | 'inline'>('inline');
  const [targetSubKode, setTargetSubKode] = useState<string>(post.sub_bab[0]?.kode_sub || 'A');
  const [assetTitle, setAssetTitle] = useState('');
  const [assetCaption, setAssetCaption] = useState('');

  // Mode 1: SVG (0 image tokens)
  const [svgStyle, setSvgStyle] = useState('architecture');
  const [svgPromptText, setSvgPromptText] = useState('');
  const [isGeneratingSvg, setIsGeneratingSvg] = useState(false);
  const [svgError, setSvgError] = useState<string | null>(null);

  // Mode 2: Mockup HTML (0 image tokens)
  const [mockupKind, setMockupKind] = useState<MockupTemplateKind>('cli-terminal');
  const [mockupLines, setMockupLines] = useState(
    'Switch> enable\nSwitch# configure terminal\nSwitch(config)# vlan 20\nSwitch(config-vlan)# name LAB_TJKT'
  );

  // Mode 3: Raster On-Demand + HTML5 Canvas (maxWidth 800, JPEG 0.8) + Drive Upload
  const [rasterPrompt, setRasterPrompt] = useState('');

  useEffect(() => {
    if (!initialHandoff) return;
    setStudioMode(initialHandoff.preferMode);
    if (initialHandoff.title) setAssetTitle(initialHandoff.title);
    if (initialHandoff.caption) setAssetCaption(initialHandoff.caption);
    if (initialHandoff.targetSubKode) {
      setTargetPlacement('inline');
      setTargetSubKode(initialHandoff.targetSubKode);
    }
    if (initialHandoff.preferMode === 'svg') {
      setSvgPromptText(initialHandoff.promptHint);
    } else {
      setRasterPrompt(initialHandoff.promptHint);
    }
    onConsumeHandoff?.();
  }, [initialHandoff, onConsumeHandoff]);
  const [rasterAspect, setRasterAspect] = useState<'16:9' | '4:3' | '1:1'>('16:9');
  const [isGeneratingRaster, setIsGeneratingRaster] = useState(false);
  const [compressedPreview, setCompressedPreview] = useState<CompressedCanvasImage | null>(null);
  const [isUploadingDrive, setIsUploadingDrive] = useState(false);
  const [rasterError, setRasterError] = useState<string | null>(null);
  const [driveUploadSuccessUrl, setDriveUploadSuccessUrl] = useState<string | null>(null);

  const mockupPreviewHtml = useMemo(
    () =>
      buildHtmlMockupSnippet({
        kind: mockupKind,
        title: assetTitle || 'Simulasi Konfigurasi',
        subtitle: assetCaption || 'Tabel Referensi Materi',
        linesText: mockupLines,
      }),
    [mockupKind, assetTitle, assetCaption, mockupLines]
  );

  const attachAssetToPost = (asset: ErlanggaVisualAsset) => {
    const nextAssets =
      asset.placement === 'hero'
        ? [asset, ...post.visual_assets.filter((v) => v.placement !== 'hero')]
        : [...post.visual_assets, asset];
    const next: ErlanggaCmsPost = {
      ...post,
      visual_assets: nextAssets,
      status: post.blogger_post_id ? 'needs_sync' : post.status,
      updated_at: new Date().toISOString(),
    };
    onChangePost(next);
  };

  const handleRemoveAsset = (assetId: string) => {
    onChangePost({
      ...post,
      visual_assets: post.visual_assets.filter((v) => v.id !== assetId),
      status: post.blogger_post_id ? 'needs_sync' : post.status,
      updated_at: new Date().toISOString(),
    });
  };

  const handleGenerateZeroTokenSvg = async (e: React.FormEvent) => {
    e.preventDefault();
    setSvgError(null);
    const chosenSub = post.sub_bab.find((s) => s.kode_sub === targetSubKode);
    const titleToUse = assetTitle.trim() || chosenSub?.judul_sub || post.meta.judul_bab;
    const contentToUse =
      svgPromptText.trim() ||
      (chosenSub ? chosenSub.uraian_html.replace(/<[^>]+>/g, ' ').trim() : post.pendahuluan.teks_pengantar);

    setIsGeneratingSvg(true);
    try {
      const response = await authorizedFetch('/api/svg-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: titleToUse,
          category: post.meta.mapel,
          diagramStyle: svgStyle,
          content: contentToUse,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        svg?: string;
        caption?: string;
        conceptSummary?: string;
        error?: string;
      };
      if (!response.ok || !data.svg) {
        throw new Error(data.error || `Gagal membuat SVG (HTTP ${response.status}).`);
      }

      const cleanSvg = sanitizeTheorySvg(data.svg).svg;
      const newAsset: ErlanggaVisualAsset = {
        id: `vis-svg-${Date.now()}`,
        placement: targetPlacement,
        target_sub_kode: targetPlacement === 'hero' ? 'hero' : targetSubKode,
        type: 'SVG',
        judul: titleToUse,
        caption: assetCaption.trim() || data.caption || data.conceptSummary || titleToUse,
        svg_code: cleanSvg,
        token_cost: 0,
        consistency_note: `Dibuat dari konteks ${
          targetPlacement === 'hero' ? 'judul bab utama' : `Sub-Bab ${targetSubKode}`
        } (0 token gambar).`,
      };
      attachAssetToPost(newAsset);
      setAssetTitle('');
      setAssetCaption('');
      setSvgPromptText('');
    } catch (err: unknown) {
      setSvgError(err instanceof Error ? err.message : 'Gagal membuat diagram SVG.');
    } finally {
      setIsGeneratingSvg(false);
    }
  };

  const handleAttachMockupHtml = () => {
    const chosenSub = post.sub_bab.find((s) => s.kode_sub === targetSubKode);
    const titleToUse = assetTitle.trim() || `Mockup ${chosenSub?.judul_sub || post.meta.judul_bab}`;
    const newAsset: ErlanggaVisualAsset = {
      id: `vis-mockup-${Date.now()}`,
      placement: targetPlacement,
      target_sub_kode: targetPlacement === 'hero' ? 'hero' : targetSubKode,
      type: 'MOCKUP_HTML',
      judul: titleToUse,
      caption: assetCaption.trim() || 'Simulasi/tabel terstruktur berbasis HTML inline (0 token gambar).',
      mockup_html: mockupPreviewHtml,
      token_cost: 0,
      consistency_note: `Disisipkan pada Sub-Bab ${targetSubKode} tanpa beban gambar eksternal.`,
    };
    attachAssetToPost(newAsset);
    setAssetTitle('');
    setAssetCaption('');
  };

  const handleManualFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRasterError(null);
    setDriveUploadSuccessUrl(null);
    try {
      const processed = await compressImageOnCanvas(file, {
        maxWidth: 800,
        quality: 0.8,
        backgroundColor: '#FFFFFF',
      });
      setCompressedPreview(processed);
      if (!assetTitle.trim()) {
        setAssetTitle(file.name.replace(/\.[^.]+$/, ''));
      }
    } catch (err: unknown) {
      setRasterError(err instanceof Error ? err.message : 'Gagal memproses gambar melalui Canvas.');
    }
  };

  const handleGenerateOnDemandRaster = async () => {
    if (rasterPrompt.trim().length < 10) {
      setRasterError('Isi deskripsi ilustrasi raster minimal 10 karakter.');
      return;
    }
    setRasterError(null);
    setDriveUploadSuccessUrl(null);
    setIsGeneratingRaster(true);
    try {
      const resp = await authorizedFetch('/api/cms/generate-raster-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: rasterPrompt.trim(), aspectRatio: rasterAspect }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        dataUrl?: string;
        error?: string;
      };
      if (!resp.ok || !payload.dataUrl) {
        throw new Error(payload.error || `Gagal generate gambar raster (HTTP ${resp.status}).`);
      }

      // Always pipe through HTML5 Canvas: max 800px width, #FFFFFF background, JPEG quality 0.8
      const compressed = await compressImageOnCanvas(payload.dataUrl, {
        maxWidth: 800,
        quality: 0.8,
        backgroundColor: '#FFFFFF',
      });
      setCompressedPreview(compressed);
    } catch (err: unknown) {
      setRasterError(err instanceof Error ? err.message : 'Gagal menghasilkan gambar raster.');
    } finally {
      setIsGeneratingRaster(false);
    }
  };

  const handleUploadCompressedToDrive = async () => {
    if (!compressedPreview) return;
    if (!isValidAppsScriptUrl(settings.appsScriptUrl)) {
      setRasterError(
        'URL Google Apps Script belum diatur. Buka tab Bank Soal & Koneksi untuk menempelkan Web App URL agar gambar bisa diunggah ke Google Drive.'
      );
      return;
    }

    setRasterError(null);
    setIsUploadingDrive(true);
    try {
      const safeName = `${(assetTitle || post.id || 'asset')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 40)}-${Date.now()}.jpg`;

      const uploaded = await uploadImageToDriveViaAppsScript(settings.appsScriptUrl, {
        fileName: safeName,
        mimeType: compressedPreview.mimeType,
        base64Data: compressedPreview.base64,
      });

      setDriveUploadSuccessUrl(uploaded.url);
      const newAsset: ErlanggaVisualAsset = {
        id: `vis-drive-${Date.now()}`,
        placement: targetPlacement,
        target_sub_kode: targetPlacement === 'hero' ? 'hero' : targetSubKode,
        type: 'RASTER_DRIVE',
        judul: assetTitle.trim() || 'Ilustrasi Praktik TJKT',
        caption: assetCaption.trim() || rasterPrompt.trim() || 'Dokumentasi visual materi praktik.',
        drive_url: uploaded.url,
        width: compressedPreview.width,
        height: compressedPreview.height,
        token_cost: 1,
        consistency_note: `Dikompresi Canvas (${compressedPreview.width}x${compressedPreview.height}px, JPEG 0.8) & tersimpan di Google Drive.`,
      };
      attachAssetToPost(newAsset);
    } catch (err: unknown) {
      setRasterError(err instanceof Error ? err.message : 'Gagal mengunggah gambar ke Google Drive.');
    } finally {
      setIsUploadingDrive(false);
    }
  };

  const subBabCodes = post.sub_bab.map((s) => s.kode_sub);

  return (
    <div className="space-y-6">
      {/* Studio Mode Switcher */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-white">Studio Visual &amp; Gambar</h2>
          <p className="text-xs text-slate-400">
            Strategi hemat token: gunakan SVG &amp; Mockup HTML (0 token gambar), atau proses raster via Canvas 800px + Google Drive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
          <button
            type="button"
            onClick={() => setStudioMode('svg')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
              studioMode === 'svg' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
            SVG Vektor (0 Token)
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('mockup')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
              studioMode === 'mockup' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Mockup HTML (0 Token)
          </button>
          <button
            type="button"
            onClick={() => setStudioMode('raster')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
              studioMode === 'raster' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Raster Canvas + Drive
          </button>
        </div>
      </div>

      {/* Placement & Caption Controls */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Posisi Penempatan</label>
          <select
            value={targetPlacement}
            onChange={(e) => setTargetPlacement(e.target.value === 'hero' ? 'hero' : 'inline')}
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
          >
            <option value="hero">Cover Utama Bab (Hero)</option>
            <option value="inline">Sisip di Sub-Bab</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Target Sub-Bab</label>
          <select
            value={targetSubKode}
            disabled={targetPlacement === 'hero'}
            onChange={(e) => setTargetSubKode(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white disabled:opacity-50"
          >
            {post.sub_bab.map((s) => (
              <option key={s.kode_sub} value={s.kode_sub}>
                Sub-Bab {s.kode_sub} · {s.judul_sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Judul Visual / Gambar</label>
          <input
            type="text"
            value={assetTitle}
            onChange={(e) => setAssetTitle(e.target.value)}
            placeholder="Mis. Gambar 1.2 Topologi Trunk"
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Keterangan / Caption</label>
          <input
            type="text"
            value={assetCaption}
            onChange={(e) => setAssetCaption(e.target.value)}
            placeholder="Penjelasan hubungan visual dengan teks"
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
          />
        </div>
      </div>

      {/* Mode 1: SVG */}
      {studioMode === 'svg' && (
        <form
          onSubmit={handleGenerateZeroTokenSvg}
          className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">Gaya Diagram SVG</label>
              <select
                value={svgStyle}
                onChange={(e) => setSvgStyle(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
              >
                <option value="architecture">Arsitektur / Topologi</option>
                <option value="layers">Diagram Lapisan (Layers)</option>
                <option value="flowchart">Flowchart Logika</option>
                <option value="comparison">Perbandingan A vs B</option>
                <option value="infographic">Infografik Ikon Kartu</option>
                <option value="schematic">Skema Denah / Ergonomi</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Konteks Materi SVG (kosongkan untuk otomatis mengambil dari Sub-Bab terpilih)
              </label>
              <input
                type="text"
                value={svgPromptText}
                onChange={(e) => setSvgPromptText(e.target.value)}
                placeholder="Mis. Gambarkan perbandingan Port Access VLAN 10 vs Port Trunk 802.1Q"
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isGeneratingSvg}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white"
          >
            {isGeneratingSvg ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Membuat SVG Vektor...
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                Buat &amp; Pasang SVG ke Bab (0 Token Gambar)
              </>
            )}
          </button>

          {svgError && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200">
              {svgError}
            </div>
          )}
        </form>
      )}

      {/* Mode 2: Mockup HTML */}
      {studioMode === 'mockup' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">Tipe Mockup Inline</label>
              <select
                value={mockupKind}
                onChange={(e) => setMockupKind(e.target.value as MockupTemplateKind)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
              >
                <option value="cli-terminal">Terminal CLI (Switch / Router / Linux)</option>
                <option value="spec-table">Tabel Spesifikasi (Key: Value)</option>
                <option value="ip-subnet-card">Kartu Alokasi IP / VLAN (Label: Nilai)</option>
                <option value="checklist-sop">Checklist Prosedur Standar (SOP)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-200 mb-1">
                Isi Baris Data (1 baris per item)
              </label>
              <textarea
                rows={5}
                value={mockupLines}
                onChange={(e) => setMockupLines(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100 font-mono"
              />
            </div>

            <button
              type="button"
              onClick={handleAttachMockupHtml}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              Sematkan Mockup HTML ke Bab (0 Token)
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Pratinjau Mockup Inline</div>
            <iframe
              title="Pratinjau Mockup HTML"
              srcDoc={`<!doctype html><html><body style="margin:0;padding:12px;font-family:'Plus Jakarta Sans',sans-serif;background:#fff;">${mockupPreviewHtml}</body></html>`}
              sandbox=""
              className="w-full h-56 rounded-lg border border-slate-800 bg-white"
            />
          </div>
        </div>
      )}

      {/* Mode 3: Raster On-Demand + Canvas Auto-Compress + Drive Upload */}
      {studioMode === 'raster' && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-200">
                  Opsi A: Unggah Gambar Manual (Otomatis Kompresi Canvas 800px JPEG)
                </label>
                <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-dashed border-slate-700 bg-slate-950 hover:border-cyan-500 cursor-pointer text-xs text-slate-300 transition-colors">
                  <Upload className="w-4 h-4 text-cyan-400" />
                  <span>Pilih Berkas Foto / PNG / JPG dari Perangkat</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleManualFileSelect(e)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-2.5">
                <label className="block text-xs font-semibold text-slate-200">
                  Opsi B: Generate Gambar Raster AI (On-Demand — Hanya Saat Diklik)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rasterPrompt}
                    onChange={(e) => setRasterPrompt(e.target.value)}
                    placeholder="Foto dokumentasi crimping kabel UTP Cat6 dengan tang crimping..."
                    className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={rasterAspect}
                    onChange={(e) => setRasterAspect(e.target.value as '16:9' | '4:3' | '1:1')}
                    className="rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-2 text-xs text-white"
                  >
                    <option value="16:9">16:9</option>
                    <option value="4:3">4:3</option>
                    <option value="1:1">1:1</option>
                  </select>
                </div>
                <button
                  type="button"
                  disabled={isGeneratingRaster}
                  onClick={() => void handleGenerateOnDemandRaster()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 text-xs font-semibold text-white"
                >
                  {isGeneratingRaster ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                      Menghasilkan Raster...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                      Generate Gambar (On-Demand)
                    </>
                  )}
                </button>
              </div>

              {rasterError && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p>{rasterError}</p>
                    {!isValidAppsScriptUrl(settings.appsScriptUrl) && (
                      <button
                        type="button"
                        onClick={onOpenSettings}
                        className="text-cyan-300 underline font-semibold"
                      >
                        Buka Pengaturan Apps Script
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Canvas Output Preview & Upload to Drive */}
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Output HTML5 Canvas (JPEG 0.8 · Latar #FFFFFF)</span>
                {compressedPreview && (
                  <span className="font-mono text-[11px] tabular-nums text-emerald-400">
                    {compressedPreview.width}×{compressedPreview.height}px ·{' '}
                    {Math.max(1, Math.round(compressedPreview.compressedBytes / 1024))} KB
                  </span>
                )}
              </div>

              {compressedPreview ? (
                <div className="space-y-3">
                  <img
                    src={compressedPreview.dataUrl}
                    alt="Pratinjau Kompresi Canvas"
                    className="w-full max-h-52 object-contain rounded-lg border border-slate-800 bg-white"
                  />
                  <button
                    type="button"
                    disabled={isUploadingDrive}
                    onClick={() => void handleUploadCompressedToDrive()}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white"
                  >
                    {isUploadingDrive ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Mengunggah ke Google Drive...
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        Upload ke Google Drive &amp; Pasang ke Bab
                      </>
                    )}
                  </button>

                  {driveUploadSuccessUrl && (
                    <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-800/60 text-[11px] text-emerald-200 flex items-center gap-2 break-all">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>Tersimpan ringan via Drive URL: {driveUploadSuccessUrl}</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-44 flex items-center justify-center text-xs text-slate-500 text-center px-4">
                  Pilih file gambar atau klik &ldquo;Generate Gambar (On-Demand)&rdquo; untuk memproses kompresi Canvas maks. lebar 800px sebelum unggah ke Google Drive.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Visual Inventory List & Text-Visual Consistency */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Daftar Aset Visual Bab ({post.visual_assets.length})
            </h3>
            <p className="text-xs text-slate-400">
              Setiap visual dipetakan ke Hero atau Sub-Bab spesifik untuk menjaga keselarasan teks dan gambar.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onSavePost(post)}
            className="px-3.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
          >
            Simpan Perubahan Visual
          </button>
        </div>

        <div className="space-y-3">
          {post.visual_assets.map((asset) => {
            const targetMissing =
              asset.placement === 'inline' && !subBabCodes.includes(asset.target_sub_kode || '');

            return (
              <div
                key={asset.id}
                className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-cyan-400">{asset.type}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {asset.placement === 'hero'
                        ? 'Cover Utama'
                        : `Sub-Bab ${asset.target_sub_kode || '?'}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{asset.token_cost} token gambar</span>
                    {targetMissing && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-400">Sub-bab target tidak ditemukan</span>
                      </>
                    )}
                  </div>
                  <div className="text-sm font-bold text-white">{asset.judul}</div>
                  <p className="text-xs text-slate-300">{asset.caption}</p>
                  {asset.consistency_note && (
                    <p className="text-[11px] text-slate-400">{asset.consistency_note}</p>
                  )}
                  {asset.drive_url && (
                    <p className="text-[11px] font-mono text-emerald-400 truncate">
                      Drive URL: {asset.drive_url}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={asset.placement === 'hero' ? 'hero' : asset.target_sub_kode || subBabCodes[0] || 'A'}
                    onChange={(e) => {
                      const val = e.target.value;
                      onChangePost({
                        ...post,
                        visual_assets: post.visual_assets.map((v) =>
                          v.id === asset.id
                            ? {
                                ...v,
                                placement: val === 'hero' ? 'hero' : 'inline',
                                target_sub_kode: val,
                              }
                            : v
                        ),
                      });
                    }}
                    className="rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="hero">Hero Bab</option>
                    {subBabCodes.map((c) => (
                      <option key={c} value={c}>
                        Sub-Bab {c}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleRemoveAsset(asset.id)}
                    className="p-2 rounded-lg border border-slate-800 bg-slate-900 hover:bg-rose-950/50 text-slate-400 hover:text-rose-300"
                    title="Hapus aset visual"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
