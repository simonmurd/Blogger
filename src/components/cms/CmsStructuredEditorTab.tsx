import React, { useEffect, useMemo, useState } from 'react';
import type {
  ErlanggaCmsPost,
  ErlanggaEsai,
  ErlanggaPilihanGanda,
  ErlanggaSubBab,
  ErlanggaTugasPraktik,
  ErlanggaUlanganAkhir,
} from '../../types/erlanggaCms';
import { renderToBloggerHTML } from '../../utils/erlanggaHtmlRenderer';
import { buildProBloggerAuditReport } from '../../utils/cmsQaAudit';
import {
  formatPraktikDetailToString,
  parsePraktikStringToTasks,
  type GenerateBankSoalPayload,
} from '../../utils/bankSoalGenerator';
import { FiveGateQcCard } from './FiveGateQcCard';
import {
  Wand2,
  Save,
  Send,
  Copy,
  Check,
  Plus,
  Trash2,
  Eye,
  Code2,
  RefreshCw,
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
} from 'lucide-react';

interface CmsStructuredEditorTabProps {
  post: ErlanggaCmsPost;
  isPublishing: boolean;
  isRunningFiveGate?: boolean;
  suggestedAiPrompt?: string | null;
  onConsumeSuggestedPrompt?: () => void;
  onChangePost: (updated: ErlanggaCmsPost) => void;
  onSavePost: (postToSave: ErlanggaCmsPost) => Promise<void>;
  onPublishToBlogger: (postToPublish: ErlanggaCmsPost) => Promise<void>;
  onTargetedEditAi: (
    postData: ErlanggaCmsPost,
    instruction: string
  ) => Promise<{ updatedPost: ErlanggaCmsPost; changeSummary: string }>;
  onGenerateBankSoal?: (
    payload: GenerateBankSoalPayload
  ) => Promise<{ ulanganAkhir: ErlanggaUlanganAkhir; ringkasanCakupan: string; modelUsed: string }>;
  onOpenBankSoal?: () => void;
  onRunFiveGateQc?: (post: ErlanggaCmsPost) => Promise<void>;
  onOpenLegacyDiff?: (post: ErlanggaCmsPost) => void;
}

const TARGETED_QUICK_PROMPTS = [
  'Tambahkan 1 contoh soal beserta penyelesaian di Sub-Bab A',
  'Perjelas keterangan caption seluruh visual aset agar selaras materi',
  'Perkaya poin rangkuman menjadi 4 poin padat untuk siswa SMK',
  'Tambahkan 1 kotak Info TIK praktis di Sub-Bab terakhir',
];

export const CmsStructuredEditorTab: React.FC<CmsStructuredEditorTabProps> = ({
  post,
  isPublishing,
  isRunningFiveGate = false,
  suggestedAiPrompt,
  onConsumeSuggestedPrompt,
  onChangePost,
  onSavePost,
  onPublishToBlogger,
  onTargetedEditAi,
  onGenerateBankSoal,
  onOpenBankSoal,
  onRunFiveGateQc,
  onOpenLegacyDiff,
}) => {
  const [activeSubIdx, setActiveSubIdx] = useState(0);
  const [previewMode, setPreviewMode] = useState<'visual' | 'html'>('visual');
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [isApplyingAi, setIsApplyingAi] = useState(false);
  const [subBabAiBusy, setSubBabAiBusy] = useState<'kasus' | 'readability' | null>(null);
  const [isGeneratingQuizAi, setIsGeneratingQuizAi] = useState(false);
  const [showQuizInlineEditor, setShowQuizInlineEditor] = useState(false);
  const [aiChangeNotice, setAiChangeNotice] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmSyncModal, setConfirmSyncModal] = useState(false);

  useEffect(() => {
    if (!suggestedAiPrompt) return;
    setAiInstruction(suggestedAiPrompt);
    onConsumeSuggestedPrompt?.();
  }, [suggestedAiPrompt, onConsumeSuggestedPrompt]);

  const safeSubIdx = Math.min(activeSubIdx, Math.max(0, post.sub_bab.length - 1));
  const currentSub = post.sub_bab[safeSubIdx];

  const liveAuditSummary = useMemo(() => buildProBloggerAuditReport(post), [post]);
  const currentSubNeedsReadabilityFix = useMemo(() => {
    if (!currentSub) return false;
    return liveAuditSummary.groupedIssues.contentAndSeo.some(
      (n) => n.id === `seo-readability-${currentSub.kode_sub}`
    );
  }, [currentSub, liveAuditSummary]);

  const renderedBloggerHtml = useMemo(() => renderToBloggerHTML(post), [post]);

  // Sandboxed document prevents any script execution while rendering exact Blogger inline styles cleanly
  const previewSrcDoc = useMemo(() => {
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"/><style>body{margin:0;padding:24px;font-family:'Plus Jakarta Sans',system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.7;color:#0f172a;background:#ffffff;}h2,h3,h4{font-family:'Outfit','Plus Jakarta Sans',sans-serif;}svg{max-width:100%;height:auto;}</style></head><body>${renderedBloggerHtml}</body></html>`;
  }, [renderedBloggerHtml]);

  const markDirty = (next: ErlanggaCmsPost) => {
    const refreshedReport = buildProBloggerAuditReport(next);
    onChangePost({
      ...next,
      status: next.blogger_post_id ? 'needs_sync' : next.status,
      last_audit_score: refreshedReport.publicationScore,
      last_audit_report: {
        ...refreshedReport,
        overallSummary: next.last_audit_report?.overallSummary,
      },
      updated_at: new Date().toISOString(),
    });
  };

  const updateSubBab = (idx: number, patch: Partial<ErlanggaSubBab>) => {
    const nextSubs = post.sub_bab.map((s, i) => (i === idx ? { ...s, ...patch } : s));
    markDirty({ ...post, sub_bab: nextSubs });
  };

  const handleAddSubBab = () => {
    const nextLetter = String.fromCharCode(65 + post.sub_bab.length);
    const nextSub: ErlanggaSubBab = {
      kode_sub: nextLetter,
      judul_sub: `Materi Bagian ${nextLetter}`,
      uraian_html: '<p>Tuliskan uraian konsep utama sub-bab ini dengan bahasa lugas bagi siswa SMK.</p>',
      info_tik: '',
      arti_kata: [{ istilah: 'Istilah Baru', definisi: 'Definisi ringkas istilah teknis.' }],
      contoh_soal: { soal: '', penyelesaian: '' },
      zona_aktivitas: { uji_pengetahuan: [''], praktikum: [], eksperimen: [] },
    };
    const next = { ...post, sub_bab: [...post.sub_bab, nextSub] };
    markDirty(next);
    setActiveSubIdx(next.sub_bab.length - 1);
  };

  const handleRemoveSubBab = (idx: number) => {
    if (post.sub_bab.length <= 1) return;
    const nextSubs = post.sub_bab.filter((_, i) => i !== idx);
    markDirty({ ...post, sub_bab: nextSubs });
    setActiveSubIdx(Math.max(0, idx - 1));
  };

  const handleCopyRenderedHtml = async () => {
    await navigator.clipboard.writeText(renderedBloggerHtml);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSavePost(post);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTargetedEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInstruction.trim()) return;
    setAiError(null);
    setAiChangeNotice(null);
    setIsApplyingAi(true);
    try {
      const res = await onTargetedEditAi(post, aiInstruction.trim());
      onChangePost(res.updatedPost);
      setAiChangeNotice(res.changeSummary);
      setAiInstruction('');
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Gagal menjalankan AI Targeted Edit.');
    } finally {
      setIsApplyingAi(false);
    }
  };

  const handleSubBabQuickAi = async (kind: 'kasus' | 'readability') => {
    if (!currentSub) return;
    setAiError(null);
    setAiChangeNotice(null);
    setSubBabAiBusy(kind);
    const instruction =
      kind === 'kasus'
        ? `Hanya ubah field contoh_soal pada Sub-Bab ${currentSub.kode_sub} (${currentSub.judul_sub}) via sub_bab_updates: susun 1 studi kasus nyata TJKT beserta soal dan penyelesaian langkah demi langkah yang jelas & aplikatif.`
        : `Hanya rapikan field uraian_html pada Sub-Bab ${currentSub.kode_sub} (${currentSub.judul_sub}) via sub_bab_updates: pecah paragraf panjang menjadi paragraf pendek (2-3 kalimat per <p>) disertai sub-heading <h3> dan daftar <ul>/<ol> atau <table> ringkas tanpa mengurangi substansi teknisnya.`;
    try {
      const res = await onTargetedEditAi(post, instruction);
      onChangePost(res.updatedPost);
      setAiChangeNotice(res.changeSummary);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Gagal memproses Sub-Bab dengan AI.');
    } finally {
      setSubBabAiBusy(null);
    }
  };

  const quizTasks = useMemo(
    () =>
      parsePraktikStringToTasks(
        post.ulangan_akhir.praktik,
        post.ulangan_akhir.praktik_detail
      ),
    [post.ulangan_akhir.praktik, post.ulangan_akhir.praktik_detail]
  );

  const quizIssues = useMemo(
    () =>
      liveAuditSummary.groupedIssues.curriculumAndQuiz.filter((n) =>
        n.section.includes('Ulangan')
      ),
    [liveAuditSummary]
  );

  const updateQuizSection = (nextUlangan: ErlanggaUlanganAkhir) => {
    markDirty({ ...post, ulangan_akhir: nextUlangan });
  };

  const handleUpdatePg = (idx: number, patch: Partial<ErlanggaPilihanGanda>) => {
    const nextPg = post.ulangan_akhir.pilihan_ganda.map((q, i) =>
      i === idx ? { ...q, ...patch, nomor: i + 1 } : q
    );
    updateQuizSection({ ...post.ulangan_akhir, pilihan_ganda: nextPg });
  };

  const handleAddPg = () => {
    const nextNum = post.ulangan_akhir.pilihan_ganda.length + 1;
    const nextPg: ErlanggaPilihanGanda[] = [
      ...post.ulangan_akhir.pilihan_ganda,
      {
        nomor: nextNum,
        pertanyaan: '',
        opsi: ['', '', '', '', ''],
        kunci: 'a',
        pembahasan: '',
      },
    ];
    updateQuizSection({ ...post.ulangan_akhir, pilihan_ganda: nextPg });
    setShowQuizInlineEditor(true);
  };

  const handleRemovePg = (idx: number) => {
    const nextPg = post.ulangan_akhir.pilihan_ganda
      .filter((_, i) => i !== idx)
      .map((q, i) => ({ ...q, nomor: i + 1 }));
    updateQuizSection({ ...post.ulangan_akhir, pilihan_ganda: nextPg });
  };

  const handleUpdateEsai = (idx: number, patch: Partial<ErlanggaEsai>) => {
    const nextEsai = post.ulangan_akhir.esai.map((e, i) =>
      i === idx ? { ...e, ...patch, nomor: i + 1 } : e
    );
    updateQuizSection({ ...post.ulangan_akhir, esai: nextEsai });
  };

  const handleAddEsai = () => {
    const nextNum = post.ulangan_akhir.esai.length + 1;
    const nextEsai: ErlanggaEsai[] = [
      ...post.ulangan_akhir.esai,
      {
        nomor: nextNum,
        pertanyaan: '',
        kunci_jawaban: '',
        rubrik_penilaian: '',
      },
    ];
    updateQuizSection({ ...post.ulangan_akhir, esai: nextEsai });
    setShowQuizInlineEditor(true);
  };

  const handleRemoveEsai = (idx: number) => {
    const nextEsai = post.ulangan_akhir.esai
      .filter((_, i) => i !== idx)
      .map((e, i) => ({ ...e, nomor: i + 1 }));
    updateQuizSection({ ...post.ulangan_akhir, esai: nextEsai });
  };

  const handleUpdatePraktikTask = (idx: number, patch: Partial<ErlanggaTugasPraktik>) => {
    const nextDetails = quizTasks.map((t, i) =>
      i === idx ? { ...t, ...patch, nomor: i + 1 } : t
    );
    updateQuizSection({
      ...post.ulangan_akhir,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    });
  };

  const handleAddPraktikTask = () => {
    const nextNum = quizTasks.length + 1;
    const nextDetails: ErlanggaTugasPraktik[] = [
      ...quizTasks,
      {
        nomor: nextNum,
        judul: `Tugas Praktik ${nextNum}`,
        instruksi: '',
        panduan_kerja: '',
        rubrik_penilaian: '',
      },
    ];
    updateQuizSection({
      ...post.ulangan_akhir,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    });
    setShowQuizInlineEditor(true);
  };

  const handleRemovePraktikTask = (idx: number) => {
    const nextDetails = quizTasks
      .filter((_, i) => i !== idx)
      .map((t, i) => ({ ...t, nomor: i + 1 }));
    updateQuizSection({
      ...post.ulangan_akhir,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    });
  };

  const handleCompleteQuizWithAi = async () => {
    setAiError(null);
    setAiChangeNotice(null);
    setIsGeneratingQuizAi(true);
    try {
      if (onGenerateBankSoal) {
        const res = await onGenerateBankSoal({
          mode: 'active_post',
          mapel: post.meta.mapel,
          judulBab: post.meta.judul_bab,
          customContext: '',
          difficultyFocus: 'standar_smk',
          postData: post,
        });
        updateQuizSection(res.ulanganAkhir);
        setAiChangeNotice(
          `Bank soal Ulangan Akhir disusun AI (${res.modelUsed}): 10 PG, 5 Esai berubrik, dan 2 Tugas Praktik.`
        );
      } else {
        const res = await onTargetedEditAi(
          post,
          'Lengkapi bagian ulangan_akhir agar memiliki minimal 10 soal pilihan_ganda (5 opsi bersih a-e + kunci + pembahasan), 5 soal esai (+ kunci_jawaban & rubrik_penilaian), dan 2 tugas praktik_detail.'
        );
        onChangePost(res.updatedPost);
        setAiChangeNotice(res.changeSummary);
      }
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Gagal melengkapi soal evaluasi dengan AI.');
    } finally {
      setIsGeneratingQuizAi(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar & AI Targeted Edit */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {post.meta.nomor_bab} — {post.meta.judul_bab}
            </h2>
            <p className="text-xs text-slate-400">
              {post.meta.mapel} · Single Source of Truth JSON
              {post.blogger_post_id ? ` · Blogger ID ${post.blogger_post_id}` : ' · Belum dipublikasikan'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              {isSaving ? 'Menyimpan...' : 'Simpan Draft/Sheets'}
            </button>

            <button
              type="button"
              onClick={() => setConfirmSyncModal(true)}
              disabled={isPublishing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {isPublishing
                ? 'Menyinkronkan...'
                : post.blogger_post_id
                ? 'Update ke Blogger'
                : 'Publish ke Blogger'}
            </button>
          </div>
        </div>

        {/* AI Targeted Edit Bar */}
        <form onSubmit={handleTargetedEditSubmit} className="pt-3 border-t border-slate-800 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5" />
              AI Targeted Edit (Ubah Bagian Tertentu Tanpa Merusak Struktur Lain)
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiInstruction}
              onChange={(e) => setAiInstruction(e.target.value)}
              placeholder='Contoh: "Tambahkan 1 contoh soal di Sub-Bab B" atau "Perjelas keterangan gambar pertama"'
              className="flex-1 rounded-lg bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={isApplyingAi || aiInstruction.trim().length < 5}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              {isApplyingAi ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Menyunting...
                </>
              ) : (
                'Terapkan Revisi AI'
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {TARGETED_QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setAiInstruction(q)}
                className="px-2.5 py-1 rounded-md border border-slate-800 bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {aiError && (
            <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>{aiError}</span>
            </div>
          )}

          {aiChangeNotice && (
            <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-800/60 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Revisi Diterapkan:</strong> {aiChangeNotice}
              </span>
              <button
                type="button"
                onClick={() => setConfirmSyncModal(true)}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold whitespace-nowrap shrink-0"
              >
                Simpan &amp; Update Blogger
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Kartu Rapor QC 5 Gerbang Standar Buku Erlangga */}
      <FiveGateQcCard
        post={post}
        isRunning={isRunningFiveGate}
        onRunFiveGateQc={onRunFiveGateQc}
        onOpenLegacyDiff={onOpenLegacyDiff}
      />

      {/* Main Split Workspace: Structured Form (Left) + Live Blogger Preview (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PANE: RUBRIC FORM */}
        <div className="xl:col-span-6 space-y-4">
          {/* Metadata & KD */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              1. Identitas Bab &amp; Kompetensi Dasar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nomor Bab</label>
                <input
                  type="text"
                  value={post.meta.nomor_bab}
                  onChange={(e) => markDirty({ ...post, meta: { ...post.meta, nomor_bab: e.target.value } })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] text-slate-400 mb-1">Mata Pelajaran / Fase</label>
                <input
                  type="text"
                  value={post.meta.mapel}
                  onChange={(e) => markDirty({ ...post, meta: { ...post.meta, mapel: e.target.value } })}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-[11px] text-slate-400">Judul Bab</label>
                <span
                  className={`text-[10px] font-mono tabular-nums ${
                    post.meta.judul_bab.trim().length >= 25 && post.meta.judul_bab.trim().length <= 80
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {post.meta.judul_bab.trim().length} karakter · target 30–75
                </span>
              </div>
              <input
                type="text"
                value={post.meta.judul_bab}
                onChange={(e) => markDirty({ ...post, meta: { ...post.meta, judul_bab: e.target.value } })}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white font-semibold"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="block text-[11px] text-slate-400">
                  Meta Description (Ringkasan SEO Blogger)
                </label>
                <span
                  className={`text-[10px] font-mono tabular-nums ${
                    (post.meta.seo_description || '').trim().length >= 70 &&
                    (post.meta.seo_description || '').trim().length <= 165
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }`}
                >
                  {(post.meta.seo_description || '').trim().length} karakter · target 90–155
                </span>
              </div>
              <textarea
                rows={2}
                value={post.meta.seo_description || ''}
                onChange={(e) =>
                  markDirty({ ...post, meta: { ...post.meta, seo_description: e.target.value } })
                }
                placeholder="Ringkasan SEO padat 120–150 karakter untuk mesin pencari & pratinjau Blogger..."
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">KD Pengetahuan</label>
                <textarea
                  rows={2}
                  value={post.meta.kd_pengetahuan}
                  onChange={(e) =>
                    markDirty({ ...post, meta: { ...post.meta, kd_pengetahuan: e.target.value } })
                  }
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">KD Keterampilan</label>
                <textarea
                  rows={2}
                  value={post.meta.kd_keterampilan}
                  onChange={(e) =>
                    markDirty({ ...post, meta: { ...post.meta, kd_keterampilan: e.target.value } })
                  }
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                Label Blogger (pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={post.meta.labels.join(', ')}
                onChange={(e) =>
                  markDirty({
                    ...post,
                    meta: {
                      ...post.meta,
                      labels: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  })
                }
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
              />
            </div>
          </section>

          {/* Pendahuluan */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              2. Pendahuluan &amp; Pertanyaan Pemantik
            </h3>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Teks Pengantar</label>
              <textarea
                rows={3}
                value={post.pendahuluan.teks_pengantar}
                onChange={(e) =>
                  markDirty({
                    ...post,
                    pendahuluan: { ...post.pendahuluan, teks_pengantar: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Pertanyaan Pemantik</label>
              <input
                type="text"
                value={post.pendahuluan.pertanyaan_pemantik}
                onChange={(e) =>
                  markDirty({
                    ...post,
                    pendahuluan: { ...post.pendahuluan, pertanyaan_pemantik: e.target.value },
                  })
                }
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
              />
            </div>
          </section>

          {/* Sub-Bab Editor */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                3. Rubrik Sub-Bab ({post.sub_bab.length})
              </h3>
              <button
                type="button"
                onClick={handleAddSubBab}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white"
              >
                <Plus className="w-3 h-3" />
                Tambah Sub-Bab
              </button>
            </div>

            {/* Sub-Bab Switcher */}
            <div className="flex flex-wrap gap-1.5">
              {post.sub_bab.map((s, idx) => (
                <button
                  key={`${s.kode_sub}-${idx}`}
                  type="button"
                  onClick={() => setActiveSubIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    idx === safeSubIdx
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  Sub-Bab {s.kode_sub}
                </button>
              ))}
            </div>

            {currentSub && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={currentSub.kode_sub}
                    onChange={(e) => updateSubBab(safeSubIdx, { kode_sub: e.target.value })}
                    className="w-16 rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-white text-center font-bold"
                  />
                  <input
                    type="text"
                    value={currentSub.judul_sub}
                    onChange={(e) => updateSubBab(safeSubIdx, { judul_sub: e.target.value })}
                    className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white font-semibold"
                  />
                  {post.sub_bab.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSubBab(safeSubIdx)}
                      className="p-2 rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-rose-400"
                      title="Hapus Sub-Bab"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/75 px-3 py-2">
                  <span className="text-[11px] text-slate-300 font-medium">
                    Alat Cepat AI — Sub-Bab {currentSub.kode_sub}
                    <span className="text-slate-500"> · Skor Bab: </span>
                    <strong className="font-mono tabular-nums text-cyan-300">
                      {liveAuditSummary.publicationScore}/100
                    </strong>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isApplyingAi || Boolean(subBabAiBusy)}
                      onClick={() => void handleSubBabQuickAi('kasus')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-50 text-[11px] font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                    >
                      {subBabAiBusy === 'kasus' ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wand2 className="w-3 h-3" />
                      )}
                      Isi Contoh Kasus AI
                    </button>
                    <button
                      type="button"
                      disabled={isApplyingAi || Boolean(subBabAiBusy)}
                      onClick={() => void handleSubBabQuickAi('readability')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                    >
                      {subBabAiBusy === 'readability' ? (
                        <RefreshCw className="w-3 h-3 animate-spin" />
                      ) : (
                        <Wand2 className="w-3 h-3 text-blue-400" />
                      )}
                      Rapikan Paragraf &amp; Poin AI
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-[11px] text-slate-400">
                      Uraian Materi (HTML Bersih)
                    </label>
                    {currentSubNeedsReadabilityFix && (
                      <span className="text-[10px] font-medium text-amber-400">
                        Paragraf panjang / minim &lt;h3&gt; atau daftar poin (-3 poin SEO)
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={5}
                    value={currentSub.uraian_html}
                    onChange={(e) => updateSubBab(safeSubIdx, { uraian_html: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Kotak Info TIK</label>
                  <textarea
                    rows={2}
                    value={currentSub.info_tik}
                    onChange={(e) => updateSubBab(safeSubIdx, { info_tik: e.target.value })}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Arti Kata (format baris: Istilah: Definisi)
                  </label>
                  <textarea
                    rows={2}
                    value={(currentSub.arti_kata || []).map((a) => `${a.istilah}: ${a.definisi}`).join('\n')}
                    onChange={(e) => {
                      const items = e.target.value
                        .split(/\r?\n/)
                        .map((line) => {
                          const idx = line.indexOf(':');
                          if (idx === -1) return { istilah: line.trim(), definisi: '' };
                          return {
                            istilah: line.slice(0, idx).trim(),
                            definisi: line.slice(idx + 1).trim(),
                          };
                        })
                        .filter((x) => x.istilah);
                      updateSubBab(safeSubIdx, { arti_kata: items });
                    }}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-slate-300">
                      Studi Kasus / Contoh Soal &amp; Penyelesaian
                    </span>
                    {((currentSub.contoh_soal?.soal || '').trim().length < 15 ||
                      (currentSub.contoh_soal?.penyelesaian || '').trim().length < 15) && (
                      <span className="text-[10px] font-medium text-amber-400">
                        Belum lengkap (isi kasus &amp; penyelesaian minimal 15 karakter)
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        Contoh Kasus / Pertanyaan
                      </label>
                      <textarea
                        rows={3}
                        value={currentSub.contoh_soal?.soal || ''}
                        onChange={(e) =>
                          updateSubBab(safeSubIdx, {
                            contoh_soal: {
                              soal: e.target.value,
                              penyelesaian: currentSub.contoh_soal?.penyelesaian || '',
                            },
                          })
                        }
                        placeholder="Tuliskan skenario kasus lapangan atau pertanyaan latihan..."
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        Langkah Penyelesaian
                      </label>
                      <textarea
                        rows={3}
                        value={currentSub.contoh_soal?.penyelesaian || ''}
                        onChange={(e) =>
                          updateSubBab(safeSubIdx, {
                            contoh_soal: {
                              soal: currentSub.contoh_soal?.soal || '',
                              penyelesaian: e.target.value,
                            },
                          })
                        }
                        placeholder="Jelaskan langkah analisis atau penyelesaian kasus..."
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Uji Pengetahuan</label>
                    <textarea
                      rows={2}
                      value={(currentSub.zona_aktivitas?.uji_pengetahuan || []).join('\n')}
                      onChange={(e) =>
                        updateSubBab(safeSubIdx, {
                          zona_aktivitas: {
                            uji_pengetahuan: e.target.value.split(/\r?\n/).filter(Boolean),
                            praktikum: currentSub.zona_aktivitas?.praktikum || [],
                            eksperimen: currentSub.zona_aktivitas?.eksperimen || [],
                          },
                        })
                      }
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Praktikum</label>
                    <textarea
                      rows={2}
                      value={(currentSub.zona_aktivitas?.praktikum || []).join('\n')}
                      onChange={(e) =>
                        updateSubBab(safeSubIdx, {
                          zona_aktivitas: {
                            uji_pengetahuan: currentSub.zona_aktivitas?.uji_pengetahuan || [],
                            praktikum: e.target.value.split(/\r?\n/).filter(Boolean),
                            eksperimen: currentSub.zona_aktivitas?.eksperimen || [],
                          },
                        })
                      }
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Eksperimen</label>
                    <textarea
                      rows={2}
                      value={(currentSub.zona_aktivitas?.eksperimen || []).join('\n')}
                      onChange={(e) =>
                        updateSubBab(safeSubIdx, {
                          zona_aktivitas: {
                            uji_pengetahuan: currentSub.zona_aktivitas?.uji_pengetahuan || [],
                            praktikum: currentSub.zona_aktivitas?.praktikum || [],
                            eksperimen: e.target.value.split(/\r?\n/).filter(Boolean),
                          },
                        })
                      }
                      className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Rangkuman */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              4. Rangkuman Bab (1 poin per baris)
            </h3>
            <textarea
              rows={3}
              value={post.rangkuman.join('\n')}
              onChange={(e) =>
                markDirty({
                  ...post,
                  rangkuman: e.target.value.split(/\r?\n/).filter(Boolean),
                })
              }
              className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-200"
            />
          </section>

          {/* Ulangan Akhir & Bank Soal */}
          <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                  5. Evaluasi Ulangan Akhir &amp; Bank Soal
                </h3>
                <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                  {post.ulangan_akhir.pilihan_ganda.length} PG · {post.ulangan_akhir.esai.length} Esai · {quizTasks.length} Tugas Praktik
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={isGeneratingQuizAi || isApplyingAi || Boolean(subBabAiBusy)}
                  onClick={() => void handleCompleteQuizWithAi()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  {isGeneratingQuizAi ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Wand2 className="w-3 h-3" />
                  )}
                  {isGeneratingQuizAi ? 'Menyusun Soal...' : 'Susun Soal AI'}
                </button>

                <button
                  type="button"
                  onClick={() => setShowQuizInlineEditor((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                >
                  {showQuizInlineEditor ? 'Tutup Editor Soal' : 'Edit Soal di Sini'}
                  {showQuizInlineEditor ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                {onOpenBankSoal && (
                  <button
                    type="button"
                    onClick={onOpenBankSoal}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-[11px] font-medium text-cyan-300 whitespace-nowrap shrink-0"
                  >
                    Bank Soal
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {quizIssues.length > 0 && (
              <div className="rounded-lg border border-amber-800/60 bg-amber-950/30 px-3 py-2 text-[11px] text-amber-200 space-y-1">
                {quizIssues.map((issue) => (
                  <div key={issue.id} className="flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{issue.message}</span>
                  </div>
                ))}
              </div>
            )}

            {showQuizInlineEditor && (
              <div className="space-y-4 pt-2 border-t border-slate-800">
                {/* Inline Pilihan Ganda */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                      A. Pilihan Ganda ({post.ulangan_akhir.pilihan_ganda.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddPg}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      Tambah PG
                    </button>
                  </div>

                  {post.ulangan_akhir.pilihan_ganda.map((q, qIdx) => (
                    <div
                      key={`ed-pg-${qIdx}`}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-cyan-300 tabular-nums">
                          PG #{qIdx + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1 text-[11px] text-slate-300">
                            Kunci:
                            <select
                              value={(q.kunci || 'a').toLowerCase()}
                              onChange={(e) => handleUpdatePg(qIdx, { kunci: e.target.value })}
                              className="rounded bg-slate-900 border border-slate-700 px-1.5 py-0.5 text-emerald-300 font-bold"
                            >
                              {['a', 'b', 'c', 'd', 'e'].map((l) => (
                                <option key={l} value={l}>
                                  {l.toUpperCase()}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() => handleRemovePg(qIdx)}
                            className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                            title="Hapus soal PG"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={q.pertanyaan}
                        onChange={(e) => handleUpdatePg(qIdx, { pertanyaan: e.target.value })}
                        placeholder="Pertanyaan pilihan ganda..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {['a', 'b', 'c', 'd', 'e'].map((letter, optIdx) => (
                          <div key={letter} className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-400 w-4">{letter}.</span>
                            <input
                              type="text"
                              value={q.opsi[optIdx] || ''}
                              onChange={(e) => {
                                const nextOpts = [...q.opsi];
                                while (nextOpts.length < 5) nextOpts.push('');
                                nextOpts[optIdx] = e.target.value;
                                handleUpdatePg(qIdx, { opsi: nextOpts });
                              }}
                              placeholder={`Opsi ${letter}`}
                              className="flex-1 rounded bg-slate-900 border border-slate-800 px-2 py-1 text-xs text-slate-200"
                            />
                          </div>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={q.pembahasan}
                        onChange={(e) => handleUpdatePg(qIdx, { pembahasan: e.target.value })}
                        placeholder="Pembahasan kunci jawaban..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1 text-xs text-slate-300"
                      />
                    </div>
                  ))}
                </div>

                {/* Inline Esai */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                      B. Soal Esai ({post.ulangan_akhir.esai.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddEsai}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      Tambah Esai
                    </button>
                  </div>

                  {post.ulangan_akhir.esai.map((item, eIdx) => (
                    <div
                      key={`ed-esai-${eIdx}`}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-cyan-300 tabular-nums">
                          Esai #{eIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveEsai(eIdx)}
                          className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                          title="Hapus soal Esai"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.pertanyaan}
                        onChange={(ev) => handleUpdateEsai(eIdx, { pertanyaan: ev.target.value })}
                        placeholder="Pertanyaan esai..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={item.kunci_jawaban}
                        onChange={(ev) => handleUpdateEsai(eIdx, { kunci_jawaban: ev.target.value })}
                        placeholder="Kunci jawaban..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-emerald-200"
                      />
                      <input
                        type="text"
                        value={item.rubrik_penilaian || ''}
                        onChange={(ev) => handleUpdateEsai(eIdx, { rubrik_penilaian: ev.target.value })}
                        placeholder="Rubrik penilaian (kriteria skor 1-4 / bobot poin)..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                      />
                    </div>
                  ))}
                </div>

                {/* Inline Praktik */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-slate-300 tabular-nums">
                      C. Tugas Proyek &amp; Praktik ({quizTasks.length})
                    </span>
                    <button
                      type="button"
                      onClick={handleAddPraktikTask}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3" />
                      Tambah Tugas Praktik
                    </button>
                  </div>

                  {quizTasks.map((task, tIdx) => (
                    <div
                      key={`ed-prak-${tIdx}`}
                      className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-violet-300 tabular-nums">
                          Tugas #{tIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemovePraktikTask(tIdx)}
                          className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                          title="Hapus tugas praktik"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={task.judul}
                        onChange={(ev) => handleUpdatePraktikTask(tIdx, { judul: ev.target.value })}
                        placeholder="Judul tugas praktik..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={task.instruksi}
                        onChange={(ev) => handleUpdatePraktikTask(tIdx, { instruksi: ev.target.value })}
                        placeholder="Instruksi kerja siswa..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                      />
                      <textarea
                        rows={2}
                        value={task.panduan_kerja || ''}
                        onChange={(ev) => handleUpdatePraktikTask(tIdx, { panduan_kerja: ev.target.value })}
                        placeholder="Panduan kerja bertahap..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-cyan-200"
                      />
                      <textarea
                        rows={2}
                        value={task.rubrik_penilaian || ''}
                        onChange={(ev) => handleUpdatePraktikTask(tIdx, { rubrik_penilaian: ev.target.value })}
                        placeholder="Rubrik & indikator penilaian..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT PANE: RENDERED BLOGGER HTML PREVIEW & SOURCE */}
        <div className="xl:col-span-6 space-y-3 xl:sticky xl:top-24">
          <div className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/70">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewMode('visual')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                    previewMode === 'visual' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  Pratinjau Simonmurd
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('html')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                    previewMode === 'html' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  HTML Blogger
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleCopyRenderedHtml()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                {copiedHtml ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedHtml ? 'HTML Tersalin' : 'Salin HTML Blogger'}
              </button>
            </div>

            {previewMode === 'visual' ? (
              <iframe
                title="Pratinjau Artikel Simonmurd Blogger"
                srcDoc={previewSrcDoc}
                sandbox=""
                className="w-full h-[680px] bg-white border-0"
              />
            ) : (
              <pre className="p-4 text-[11px] font-mono text-cyan-200 overflow-auto h-[680px] whitespace-pre-wrap break-all bg-slate-950">
                {renderedBloggerHtml}
              </pre>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Blogger Publish / Update */}
      {confirmSyncModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {post.blogger_post_id ? 'Update Postingan Blogger In-Place?' : 'Publikasikan Artikel ke Blogger?'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {post.blogger_post_id
                ? `Aksi ini akan memperbarui postingan ID ${post.blogger_post_id} langsung di Blogger dengan hasil render terbaru sambil mempertahankan permalink lama.`
                : `Aksi ini akan membuat postingan baru pada Blogger dengan judul "${post.meta.nomor_bab} — ${post.meta.judul_bab}".`}
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSyncModal(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSyncModal(false);
                  void onPublishToBlogger(post);
                }}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                {post.blogger_post_id ? 'Update Sekarang' : 'Publikasikan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
