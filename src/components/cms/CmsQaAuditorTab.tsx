import React, { useMemo, useState } from 'react';
import type {
  ErlanggaAuditNote,
  ErlanggaCmsPost,
  MediaAuditStatusLabel,
  ProBloggerAuditReport,
  ScannedBloggerPostItem,
  VisualStudioHandoffPayload,
} from '../../types/erlanggaCms';
import {
  buildProBloggerAuditReport,
  buildScore100ActionPlan,
  evaluateFiveGateQc,
  runDeterministicErlanggaAudit,
} from '../../utils/cmsQaAudit';
import { FiveGateQcCard } from './FiveGateQcCard';
import {
  ShieldCheck,
  RefreshCw,
  Wand2,
  CheckCircle2,
  AlertTriangle,
  Info,
  Send,
  Save,
  Sparkles,
  Image as ImageIcon,
  FileEdit,
  Globe,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface CmsQaAuditorTabProps {
  post: ErlanggaCmsPost;
  inspectedBloggerPost: ScannedBloggerPostItem | null;
  isPublishing: boolean;
  isRunningFiveGate?: boolean;
  isRemasteringLegacy?: boolean;
  onClearInspectedBloggerPost: () => void;
  onChangePost: (updated: ErlanggaCmsPost) => void;
  onSavePost: (postToSave: ErlanggaCmsPost) => Promise<void>;
  onPublishToBlogger: (postToPublish: ErlanggaCmsPost) => Promise<void>;
  onRunFiveGateQc?: (post: ErlanggaCmsPost) => Promise<void>;
  onCreateNewPostFromLegacy?: (item: ScannedBloggerPostItem) => Promise<void>;
  onRemasterScannedBloggerPost?: (item: ScannedBloggerPostItem) => Promise<void>;
  onOpenLegacyDiff?: (post: ErlanggaCmsPost) => void;
  onRunAuditQa: (postData: ErlanggaCmsPost) => Promise<{
    overallSummary: string;
    completedRubrics: number;
    totalRubrics: number;
    report?: ProBloggerAuditReport;
    auditNotes: ErlanggaAuditNote[];
  }>;
  onRunRawBloggerAuditAi: (item: ScannedBloggerPostItem) => Promise<{
    overallSummary: string;
    report: ProBloggerAuditReport;
  }>;
  onTargetedEditAi: (
    postData: ErlanggaCmsPost,
    instruction: string
  ) => Promise<{ updatedPost: ErlanggaCmsPost; changeSummary: string }>;
  onOptimizeTo100Ai: (postData: ErlanggaCmsPost) => Promise<{
    updatedPost: ErlanggaCmsPost;
    changeSummary: string;
    remainingReport?: ProBloggerAuditReport;
  }>;
  onAutoGenerateSvgAsset: (
    postData: ErlanggaCmsPost,
    params: {
      placement: 'hero' | 'inline';
      targetSubKode: string;
      title: string;
      content: string;
    }
  ) => Promise<ErlanggaCmsPost>;
  onSendToVisualStudio: (handoff: VisualStudioHandoffPayload) => void;
  onSendToStructuredEditor: (suggestedPrompt?: string) => void;
  onImportScannedPostToDraft: (item: ScannedBloggerPostItem) => Promise<void>;
}

function getScoreTone(score: number): { label: string; colorClass: string } {
  if (score >= 85) return { label: 'Sangat Layak Tayang', colorClass: 'text-emerald-400' };
  if (score >= 65) return { label: 'Layak dengan Revisi Ringan', colorClass: 'text-amber-400' };
  return { label: 'Perlu Upgrade Sebelum Tayang', colorClass: 'text-rose-400' };
}

function getMediaStatusStyle(status: MediaAuditStatusLabel): string {
  if (status === 'OK') {
    return 'border-emerald-800/70 bg-emerald-950/40 text-emerald-300';
  }
  if (status === 'PERLU KOMPRESI/RESIZE') {
    return 'border-amber-800/70 bg-amber-950/40 text-amber-300';
  }
  return 'border-rose-800/70 bg-rose-950/40 text-rose-300';
}

export const CmsQaAuditorTab: React.FC<CmsQaAuditorTabProps> = ({
  post,
  inspectedBloggerPost,
  isPublishing,
  isRunningFiveGate = false,
  isRemasteringLegacy = false,
  onClearInspectedBloggerPost,
  onChangePost,
  onSavePost,
  onPublishToBlogger,
  onRunFiveGateQc,
  onCreateNewPostFromLegacy,
  onRemasterScannedBloggerPost,
  onOpenLegacyDiff,
  onRunAuditQa,
  onRunRawBloggerAuditAi,
  onTargetedEditAi,
  onOptimizeTo100Ai,
  onAutoGenerateSvgAsset,
  onSendToVisualStudio,
  onSendToStructuredEditor,
  onImportScannedPostToDraft,
}) => {
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [fixingNoteId, setFixingNoteId] = useState<string | null>(null);
  const [isFixingAll, setIsFixingAll] = useState(false);
  const [isOptimizing100, setIsOptimizing100] = useState(false);
  const [optimizeStageText, setOptimizeStageText] = useState<string | null>(null);
  const [isImportingDraft, setIsImportingDraft] = useState(false);
  const [fixNotice, setFixNotice] = useState<string | null>(null);
  const [confirmSyncModal, setConfirmSyncModal] = useState(false);

  const isInspectingRaw = Boolean(inspectedBloggerPost);

  const deterministicRubric = useMemo(() => runDeterministicErlanggaAudit(post), [post]);
  const scorePlan = useMemo(() => buildScore100ActionPlan(post), [post]);
  const liveStructuredReport = scorePlan.report;

  // Always compute live score & deterministic rules from current post state so fixes reflect immediately;
  // merge only non-duplicate AI editorial remarks (id: ai-qa-*) when stored on the post.
  const activeReport: ProBloggerAuditReport = useMemo(() => {
    if (inspectedBloggerPost) {
      return inspectedBloggerPost.report;
    }
    const storedAiNotes = [
      ...(post.last_audit_report?.groupedIssues.visualsAndMedia || []),
      ...(post.last_audit_report?.groupedIssues.contentAndSeo || []),
      ...(post.last_audit_report?.groupedIssues.curriculumAndQuiz || []),
    ].filter((n) => n.id.startsWith('ai-qa-') && !n.resolved);

    const mergeUniqueNotes = (
      liveList: ErlanggaAuditNote[],
      category: 'visual' | 'seo_structure' | 'curriculum_quiz'
    ) => {
      const extra = storedAiNotes.filter(
        (n) =>
          (n.category || 'curriculum_quiz') === category &&
          !liveList.some((l) => l.message.toLowerCase() === n.message.toLowerCase())
      );
      return [...liveList, ...extra];
    };

    return {
      ...liveStructuredReport,
      groupedIssues: {
        visualsAndMedia: mergeUniqueNotes(liveStructuredReport.groupedIssues.visualsAndMedia, 'visual'),
        contentAndSeo: mergeUniqueNotes(liveStructuredReport.groupedIssues.contentAndSeo, 'seo_structure'),
        curriculumAndQuiz: mergeUniqueNotes(
          liveStructuredReport.groupedIssues.curriculumAndQuiz,
          'curriculum_quiz'
        ),
      },
      overallSummary: post.last_audit_report?.overallSummary,
    };
  }, [inspectedBloggerPost, liveStructuredReport, post.last_audit_report]);

  const scoreTone = getScoreTone(activeReport.publicationScore);
  const allGroupedNotes = useMemo(
    () => [
      ...activeReport.groupedIssues.visualsAndMedia,
      ...activeReport.groupedIssues.contentAndSeo,
      ...activeReport.groupedIssues.curriculumAndQuiz,
    ],
    [activeReport.groupedIssues]
  );
  const unresolvedCount = allGroupedNotes.filter((n) => !n.resolved).length;
  const isBusyAny = isAuditing || isFixingAll || isOptimizing100 || Boolean(fixingNoteId);

  const handleRunFullAudit = async () => {
    setAuditError(null);
    setFixNotice(null);
    setIsAuditing(true);
    try {
      if (inspectedBloggerPost) {
        await onRunRawBloggerAuditAi(inspectedBloggerPost);
      } else {
        const result = await onRunAuditQa(post);
        const finalReport = result.report || buildProBloggerAuditReport(post);
        const fiveGateQc = evaluateFiveGateQc(post, { baseReport: finalReport });
        const officialScore = Math.min(finalReport.publicationScore, fiveGateQc.totalScore);
        const auditedPost: ErlanggaCmsPost = {
          ...post,
          catatan_audit_ai: result.auditNotes,
          last_audit_score: officialScore,
          last_audit_report: {
            ...finalReport,
            auditedAt: new Date().toISOString(),
            fiveGateQc,
            overallSummary: result.overallSummary,
          },
          updated_at: new Date().toISOString(),
        };
        await onSavePost(auditedPost);
        setFixNotice(
          `Audit AI selesai: Skor ${officialScore}/100 (Pro ${finalReport.publicationScore} · 5-Gate ${fiveGateQc.totalScore}) telah disimpan.`
        );
      }
    } catch (err: unknown) {
      setAuditError(err instanceof Error ? err.message : 'Gagal menjalankan Audit AI.');
    } finally {
      setIsAuditing(false);
    }
  };

  const markNoteResolvedOnPost = (targetPost: ErlanggaCmsPost, resolvedIds: Set<string>): ErlanggaCmsPost => {
    const markList = (list: ErlanggaAuditNote[]) =>
      list.map((item) => (resolvedIds.has(item.id) ? { ...item, resolved: true } : item));
    const currentRep = targetPost.last_audit_report || buildProBloggerAuditReport(targetPost);
    return {
      ...targetPost,
      catatan_audit_ai: markList(targetPost.catatan_audit_ai || []),
      last_audit_report: {
        ...currentRep,
        groupedIssues: {
          visualsAndMedia: markList(currentRep.groupedIssues.visualsAndMedia),
          contentAndSeo: markList(currentRep.groupedIssues.contentAndSeo),
          curriculumAndQuiz: markList(currentRep.groupedIssues.curriculumAndQuiz),
        },
      },
    };
  };

  const handleAutoFixNote = async (note: ErlanggaAuditNote) => {
    if (isInspectingRaw) return;
    setAuditError(null);
    setFixNotice(null);
    setFixingNoteId(note.id);
    try {
      if (note.id.startsWith('vis-missing-diag-') || note.id === 'det-vis-none') {
        const subKodeMatch =
          note.id.match(/^vis-missing-diag-([A-Z0-9]+)$/i)?.[1] ||
          note.section.match(/Sub-Bab\s+([A-Z])/i)?.[1];
        const isHero = note.id === 'det-vis-none' || !subKodeMatch;
        const targetSub = !isHero
          ? post.sub_bab.find(
              (s) => s.kode_sub.toUpperCase() === String(subKodeMatch).toUpperCase()
            )
          : undefined;
        const diagTitle = isHero
          ? `Peta Konsep ${post.meta.judul_bab}`
          : `Diagram ${targetSub?.judul_sub || note.section}`;
        const diagContent = isHero
          ? `${post.meta.judul_bab}. ${post.pendahuluan.teks_pengantar} Sub-bab: ${post.sub_bab
              .map((s) => s.judul_sub)
              .join(', ')}`
          : `${targetSub?.judul_sub || note.section}. ${
              targetSub?.uraian_html.replace(/<[^>]+>/g, ' ') || note.suggested_fix
            }`;

        const svgUpdatedPost = await onAutoGenerateSvgAsset(post, {
          placement: isHero ? 'hero' : 'inline',
          targetSubKode: isHero ? 'hero' : String(subKodeMatch).toUpperCase(),
          title: diagTitle,
          content: diagContent,
        });
        const nextPost = markNoteResolvedOnPost(svgUpdatedPost, new Set([note.id]));
        const refreshedReport = buildProBloggerAuditReport(nextPost);
        onChangePost({
          ...nextPost,
          last_audit_score: refreshedReport.publicationScore,
          last_audit_report: refreshedReport,
        });
        setFixNotice(`Diagram SVG "${diagTitle}" berhasil dibuat dan disematkan otomatis.`);
        return;
      }

      const instruction = `Perbaiki temuan audit pada bagian "${note.section}": ${note.message}. Tindakan yang diharapkan: ${note.suggested_fix}`;
      const { updatedPost, changeSummary } = await onTargetedEditAi(post, instruction);
      const nextPost = markNoteResolvedOnPost(updatedPost, new Set([note.id]));
      const refreshedReport = buildProBloggerAuditReport(nextPost);
      onChangePost({
        ...nextPost,
        last_audit_score: refreshedReport.publicationScore,
        last_audit_report: refreshedReport,
      });
      setFixNotice(changeSummary);
    } catch (err: unknown) {
      setAuditError(err instanceof Error ? err.message : 'Gagal menerapkan perbaikan otomatis via AI.');
    } finally {
      setFixingNoteId(null);
    }
  };

  const handleFixAllUnresolved = async () => {
    if (isInspectingRaw) return;
    const fixable = [
      ...activeReport.groupedIssues.contentAndSeo,
      ...activeReport.groupedIssues.curriculumAndQuiz,
    ].filter((n) => !n.resolved);
    if (fixable.length === 0) return;

    setAuditError(null);
    setFixNotice(null);
    setIsFixingAll(true);
    try {
      const combinedInstructions = fixable
        .slice(0, 6)
        .map((n, i) => `${i + 1}. [${n.section}] ${n.message} -> ${n.suggested_fix}`)
        .join('\n');
      const { updatedPost, changeSummary } = await onTargetedEditAi(
        post,
        `Lakukan perbaikan terarah sekaligus (tanpa merusak bagian yang sudah bagus) untuk menyelesaikan temuan SEO, struktur, dan materi berikut:\n${combinedInstructions}`
      );
      const resolvedIds = new Set(fixable.slice(0, 6).map((n) => n.id));
      const nextPost = markNoteResolvedOnPost(updatedPost, resolvedIds);
      const refreshedReport = buildProBloggerAuditReport(nextPost);
      onChangePost({
        ...nextPost,
        last_audit_score: refreshedReport.publicationScore,
      });
      setFixNotice(changeSummary);
    } catch (err: unknown) {
      setAuditError(err instanceof Error ? err.message : 'Gagal memperbaiki seluruh temuan.');
    } finally {
      setIsFixingAll(false);
    }
  };

  const handleOptimizeTo100 = async () => {
    if (isInspectingRaw) return;
    setAuditError(null);
    setFixNotice(null);
    setIsOptimizing100(true);
    const startScore = scorePlan.report.publicationScore;
    let workingPost = post;
    const summaryParts: string[] = [];

    try {
      const initialPlan = buildScore100ActionPlan(workingPost);
      const needsTextOrQuizFix =
        initialPlan.gaps.some((g) => g.fixTool === 'ai_text_seo' || g.fixTool === 'ai_bank_soal') ||
        workingPost.visual_assets.some((v) => !v.caption?.trim());

      if (needsTextOrQuizFix) {
        setOptimizeStageText(
          'Tahap 1/2: AI Penulis & SEO menyempurnakan metadata, keterbacaan, contoh kasus & soal...'
        );
        const textRes = await onOptimizeTo100Ai(workingPost);
        workingPost = textRes.updatedPost;
        summaryParts.push(textRes.changeSummary);
      }

      const afterTextPlan = buildScore100ActionPlan(workingPost);
      const svgGaps = afterTextPlan.gaps
        .filter((g) => g.fixTool === 'ai_svg_diagram')
        .slice(0, 4);

      if (svgGaps.length > 0) {
        let createdSvgCount = 0;
        for (let idx = 0; idx < svgGaps.length; idx += 1) {
          const gap = svgGaps[idx];
          const subCode = gap.targetSubKode || 'hero';
          const isHero = subCode === 'hero';
          const targetSub = !isHero
            ? workingPost.sub_bab.find(
                (s) => s.kode_sub.toUpperCase() === subCode.toUpperCase()
              )
            : undefined;

          setOptimizeStageText(
            `Tahap 2/2: AI Arsitek SVG membuat diagram ${
              isHero ? 'Cover Utama (Hero)' : `Sub-Bab ${subCode}`
            } (${idx + 1}/${svgGaps.length})...`
          );

          const diagTitle = isHero
            ? `Peta Konsep ${workingPost.meta.judul_bab}`
            : `Diagram ${targetSub?.judul_sub || gap.section}`;
          const diagContent = isHero
            ? `${workingPost.meta.judul_bab}. ${workingPost.pendahuluan.teks_pengantar} Sub-bab: ${workingPost.sub_bab
                .map((s) => s.judul_sub)
                .join(', ')}`
            : `${targetSub?.judul_sub || gap.section}. ${targetSub?.uraian_html.replace(/<[^>]+>/g, ' ') || gap.reason}`;

          try {
            workingPost = await onAutoGenerateSvgAsset(workingPost, {
              placement: isHero ? 'hero' : 'inline',
              targetSubKode: isHero ? 'hero' : subCode,
              title: diagTitle,
              content: diagContent,
            });
            createdSvgCount += 1;
          } catch (svgErr: unknown) {
            const msg =
              svgErr instanceof Error ? svgErr.message : 'Diagram SVG gagal dibuat.';
            summaryParts.push(`Diagram ${subCode} dilewati (${msg})`);
          }
        }
        if (createdSvgCount > 0) {
          summaryParts.push(`${createdSvgCount} diagram SVG (0 token gambar) ditambahkan.`);
        }
      }

      const endScore = buildScore100ActionPlan(workingPost).report.publicationScore;
      setFixNotice(
        `Skor berubah dari ${startScore}/100 menjadi ${endScore}/100. ${summaryParts.join(' ')}`
      );
    } catch (err: unknown) {
      setAuditError(
        err instanceof Error
          ? err.message
          : 'Gagal menjalankan optimasi otomatis menuju skor 100.'
      );
    } finally {
      setOptimizeStageText(null);
      setIsOptimizing100(false);
    }
  };

  const handleImportInspectedToStudio = async () => {
    if (!inspectedBloggerPost) return;
    setAuditError(null);
    setIsImportingDraft(true);
    try {
      await onImportScannedPostToDraft(inspectedBloggerPost);
    } catch (err: unknown) {
      setAuditError(err instanceof Error ? err.message : 'Gagal mengimpor artikel ke draf studio.');
    } finally {
      setIsImportingDraft(false);
    }
  };

  const renderNoteRows = (notes: ErlanggaAuditNote[], emptyText: string) => {
    if (notes.length === 0) {
      return (
        <div className="p-4 text-xs text-slate-400 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{emptyText}</span>
        </div>
      );
    }

    return (
      <div className="divide-y divide-slate-800/80">
        {notes.map((note) => {
          const isBusy = fixingNoteId === note.id;
          const sevColor =
            note.severity === 'critical'
              ? 'text-rose-400'
              : note.severity === 'warning'
              ? 'text-amber-400'
              : 'text-cyan-400';

          return (
            <div
              key={note.id}
              className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                note.resolved ? 'opacity-60 bg-slate-950/35' : ''
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`font-semibold ${sevColor}`}>
                    {note.severity === 'critical'
                      ? 'Prioritas Tinggi'
                      : note.severity === 'warning'
                      ? 'Perlu Perbaikan'
                      : 'Optimasi'}
                  </span>
                  <span className="text-slate-600" aria-hidden="true">·</span>
                  <span className="font-semibold text-slate-200">{note.section}</span>
                  {note.resolved && (
                    <>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-semibold">Selesai</span>
                    </>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-medium text-white">{note.message}</p>
                <p className="text-xs text-slate-400">
                  <strong className="text-slate-300">Saran:</strong> {note.suggested_fix}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {note.quick_target === 'visuals' && !isInspectingRaw && (
                  <button
                    type="button"
                    onClick={() =>
                      onSendToVisualStudio({
                        title: `Diagram / Upgrade Visual — ${note.section}`,
                        caption: note.suggested_fix,
                        promptHint: `${note.section}: ${note.suggested_fix}`,
                        targetSubKode: note.section.match(/Sub-Bab\s+([A-Z])/i)?.[1],
                        preferMode: /kompresi|resize|drive|foto/i.test(note.message) ? 'raster' : 'svg',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Kirim ke Studio Visual
                  </button>
                )}

                {!isInspectingRaw && (
                  <button
                    type="button"
                    onClick={() =>
                      onSendToStructuredEditor(
                        `Perbaiki bagian "${note.section}": ${note.suggested_fix}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
                  >
                    <FileEdit className="w-3.5 h-3.5 text-blue-400" />
                    Buka Editor
                  </button>
                )}

                {!note.resolved && !isInspectingRaw && (
                  <button
                    type="button"
                    disabled={isBusyAny}
                    onClick={() => void handleAutoFixNote(note)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    {isBusy ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Menyunting...
                      </>
                    ) : (
                      <>
                        <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                        Perbaiki AI
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Mode Banner if Inspecting a Read-Only Scanned Blogger Article */}
      {inspectedBloggerPost && (
        <div className="rounded-xl border border-cyan-800/60 bg-cyan-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-cyan-300 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Audit Artikel Live Blogger (Mode Baca-Saja Aman)
            </div>
            <p className="text-xs text-slate-200">
              Sedang mengaudit <strong>{inspectedBloggerPost.title}</strong>. Postingan live di Blogger tidak diubah otomatis.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {inspectedBloggerPost.url && (
              <a
                href={inspectedBloggerPost.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs font-semibold text-slate-200 hover:text-white"
              >
                Lihat Asli
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {onCreateNewPostFromLegacy && (
              <button
                type="button"
                disabled={isRemasteringLegacy || isImportingDraft}
                onClick={() => void onCreateNewPostFromLegacy(inspectedBloggerPost)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                {isRemasteringLegacy ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Memproduksi Post Baru...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Jadikan Postingan Baru (Arsip Utuh)
                  </>
                )}
              </button>
            )}
            {onRemasterScannedBloggerPost && (
              <button
                type="button"
                disabled={isRemasteringLegacy || isImportingDraft}
                onClick={() => void onRemasterScannedBloggerPost(inspectedBloggerPost)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0"
              >
                {isRemasteringLegacy ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Memodernisasi...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Update In-Place (URL Lama)
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              disabled={isImportingDraft || isRemasteringLegacy}
              onClick={() => void handleImportInspectedToStudio()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              {isImportingDraft ? 'Mengimpor ke JSON...' : 'Impor ke Editor JSON Lokal'}
            </button>
            <button
              type="button"
              onClick={onClearInspectedBloggerPost}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
            >
              Kembali ke Bab Aktif
            </button>
          </div>
        </div>
      )}

      {/* Header + 0–100 Publication Readiness Score */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 flex-1 min-w-0">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            Senior Pro Blogger, SEO &amp; Visual Curriculum Auditor
          </h2>
          <p className="text-xs text-slate-300 truncate">
            Objek audit:{' '}
            <strong className="text-white">
              {inspectedBloggerPost
                ? inspectedBloggerPost.title
                : `${post.meta.nomor_bab} — ${post.meta.judul_bab}`}
            </strong>
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 tabular-nums">
            <span>Media &amp; Visual: {activeReport.scoreBreakdown.visualScore}/35</span>
            <span aria-hidden="true">·</span>
            <span>Struktur &amp; SEO: {activeReport.scoreBreakdown.seoStructureScore}/35</span>
            <span aria-hidden="true">·</span>
            <span>Materi &amp; Soal: {activeReport.scoreBreakdown.curriculumQuizScore}/30</span>
            {!isInspectingRaw && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Rubrik Simonmurd: {deterministicRubric.completedRubrics}/{deterministicRubric.totalRubrics}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Score Readout + Audit Triggers */}
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Skor Kelayakan Publikasi
            </div>
            <div className="flex items-baseline justify-end gap-1.5">
              <span className={`font-display text-2xl font-extrabold tabular-nums ${scoreTone.colorClass}`}>
                {activeReport.publicationScore}
              </span>
              <span className="text-xs text-slate-500 font-semibold">/100</span>
            </div>
            <div className={`text-[11px] font-medium ${scoreTone.colorClass}`}>{scoreTone.label}</div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => void handleRunFullAudit()}
              disabled={isBusyAny}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {isAuditing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Mengaudit AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  Audit Pro Blogger + AI
                </>
              )}
            </button>

            {!isInspectingRaw && scorePlan.gaps.length > 0 && (
              <button
                type="button"
                onClick={() => void handleOptimizeTo100()}
                disabled={isBusyAny}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                {isOptimizing100 ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Mengoptimalkan ke 100...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    Optimasi Otomatis ke 100 (AI + SVG)
                  </>
                )}
              </button>
            )}

            {!isInspectingRaw && unresolvedCount > 0 && (
              <button
                type="button"
                onClick={() => void handleFixAllUnresolved()}
                disabled={isBusyAny}
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-cyan-700/70 bg-cyan-950/60 hover:bg-cyan-900/60 disabled:opacity-50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
              >
                {isFixingAll ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Memperbaiki...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    Perbaiki Teks/SEO AI
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {optimizeStageText && (
        <div className="rounded-xl border border-cyan-800/60 bg-cyan-950/35 px-4 py-3 text-xs text-cyan-200 flex items-center gap-2.5">
          <RefreshCw className="w-4 h-4 animate-spin text-cyan-400 shrink-0" />
          <span>{optimizeStageText}</span>
        </div>
      )}

      {!isInspectingRaw && (
        <FiveGateQcCard
          post={post}
          isRunning={isRunningFiveGate}
          onRunFiveGateQc={onRunFiveGateQc}
          onOpenLegacyDiff={onOpenLegacyDiff}
        />
      )}

      {!isInspectingRaw && (
        <section className="rounded-xl border border-slate-800 bg-slate-900/90 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/60">
            <div>
              <h3 className="text-sm font-bold text-white">
                Peta Jalan Menuju Skor 100/100
              </h3>
              <p className="text-[11px] text-slate-400">
                Rincian poin yang menahan skor saat ini serta AI/alat studio yang menangani setiap bagian.
              </p>
            </div>
            <div className="text-xs font-semibold tabular-nums text-slate-300">
              {scorePlan.gaps.length === 0 ? (
                <span className="text-emerald-400">100/100 · Target Terpenuhi</span>
              ) : (
                <span>
                  Potensi tambah{' '}
                  <strong className="text-cyan-300">+{scorePlan.potentialGain} poin</strong> (
                  {scorePlan.gaps.length} item)
                </span>
              )}
            </div>
          </div>

          {scorePlan.gaps.length === 0 ? (
            <div className="p-4 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Seluruh pilar Media/SVG (35), Struktur &amp; SEO (35), serta Materi, Contoh Kasus &amp; Evaluasi (30) sudah meraih skor maksimal 100/100.
              </span>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {scorePlan.gaps.map((gap) => {
                const toolLabel =
                  gap.fixTool === 'ai_svg_diagram'
                    ? 'AI Arsitek SVG (0 Token)'
                    : gap.fixTool === 'ai_bank_soal'
                    ? 'AI Bank Soal / Optimasi 100'
                    : gap.fixTool === 'visual_compress'
                    ? 'Kompresi Canvas & Drive'
                    : 'AI Penulis & SEO';
                const pillarLabel =
                  gap.pillar === 'visual'
                    ? 'Media & Visual'
                    : gap.pillar === 'seo_structure'
                    ? 'Struktur & SEO'
                    : 'Materi, Kasus & Soal';

                return (
                  <div
                    key={gap.id}
                    className="px-5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-white">{gap.section}</span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-400">{pillarLabel}</span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-cyan-300 font-medium">{toolLabel}</span>
                      </div>
                      <p className="text-slate-400">{gap.reason}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-bold tabular-nums text-amber-300">
                        -{gap.pointsLost} poin
                      </span>
                      {gap.fixTool === 'visual_compress' && (
                        <button
                          type="button"
                          onClick={() =>
                            onSendToVisualStudio({
                              title: gap.section,
                              caption: gap.reason,
                              promptHint: gap.reason,
                              targetSubKode: gap.targetSubKode,
                              preferMode: 'raster',
                            })
                          }
                          className="px-2.5 py-1 rounded-md border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-[11px] font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                        >
                          Buka Visual
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(activeReport.overallSummary || inspectedBloggerPost?.aiSummary) && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 text-xs text-slate-200 leading-relaxed">
          <span className="font-bold text-cyan-300 block mb-1">Ringkasan Editorial Senior Pro Blogger:</span>
          {inspectedBloggerPost?.aiSummary || activeReport.overallSummary}
        </div>
      )}

      {fixNotice && !isInspectingRaw && (
        <div className="rounded-xl border border-emerald-800/60 bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-200">
          <div className="space-y-0.5">
            <div className="font-bold text-emerald-300">
              Revisi AI Disimpan ke Draf Lokal (Blogger Belum Diubah Otomatis)
            </div>
            <p>{fixNotice}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onSavePost(post)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-700 bg-emerald-900/40 hover:bg-emerald-800/50 text-xs font-semibold text-white"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan Sheets
            </button>
            <button
              type="button"
              disabled={isPublishing}
              onClick={() => setConfirmSyncModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white"
            >
              <Send className="w-3.5 h-3.5" />
              Simpan &amp; Update Blogger
            </button>
          </div>
        </div>
      )}

      {auditError && (
        <div className="rounded-xl border border-rose-800/60 bg-rose-950/40 p-4 text-xs text-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{auditError}</span>
        </div>
      )}

      {/* GROUP A: AUDIT GAMBAR & VISUAL PRIORITAS */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/85 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-cyan-400" />
              (a) Gambar &amp; Visual yang Perlu Di-upgrade
            </h3>
            <p className="text-[11px] text-slate-400">
              Pemeriksaan resolusi/ketajaman, atribut alt deskriptif, kompresi maksimal 800px, serta kebutuhan diagram teknis (Topologi, VLAN, K3LH, Alur).
            </p>
          </div>
          {!isInspectingRaw && (
            <button
              type="button"
              onClick={() =>
                onSendToVisualStudio({
                  title: `Diagram Teknis — ${post.meta.judul_bab}`,
                  caption:
                    activeReport.missingDiagramSuggestions[0] ||
                    `Ilustrasi visual pendukung materi ${post.meta.judul_bab}`,
                  promptHint:
                    activeReport.missingDiagramSuggestions[0] || post.pendahuluan.teks_pengantar,
                  preferMode: 'svg',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              Buka Studio Visual &amp; Gambar
            </button>
          )}
        </div>

        {/* Detected Media Items with explicit [PERLU UPGRADE GAMBAR] / [PERLU KOMPRESI/RESIZE] / [OK] labels */}
        {activeReport.mediaAudit.length > 0 && (
          <div className="p-4 border-b border-slate-800/80 space-y-2.5 bg-slate-950/35">
            <div className="text-xs font-semibold text-slate-300">
              Inventaris Tag &lt;img&gt;, SVG &amp; Aset Visual ({activeReport.mediaAudit.length} terdeteksi):
            </div>
            <div className="space-y-2">
              {activeReport.mediaAudit.map((media) => (
                <div
                  key={media.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/90 p-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-bold tracking-wide ${getMediaStatusStyle(
                          media.statusLabel
                        )}`}
                      >
                        [{media.statusLabel}]
                      </span>
                      <span className="font-semibold text-white">{media.title}</span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-slate-400">{media.sectionLabel}</span>
                    </div>
                    <p className="text-xs text-slate-300">{media.reasons.join(' ')}</p>
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      Sumber: {media.srcPreview} {media.altText ? `· alt="${media.altText}"` : '· alt=(kosong)'}
                    </p>
                  </div>

                  {media.statusLabel !== 'OK' && !isInspectingRaw && (
                    <button
                      type="button"
                      onClick={() =>
                        onSendToVisualStudio({
                          title: media.title,
                          caption: media.altText || media.recommendedAction,
                          promptHint: `${media.title} — ${media.reasons.join(' ')}`,
                          targetSubKode: media.sectionLabel.match(/Sub-Bab\s+([A-Z])/i)?.[1],
                          preferMode: media.statusLabel === 'PERLU KOMPRESI/RESIZE' ? 'raster' : 'svg',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                    >
                      Upgrade di Studio Visual
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeReport.missingDiagramSuggestions.length > 0 && (
          <div className="px-5 py-3 border-b border-slate-800/80 bg-amber-950/20 text-xs text-amber-200 space-y-1">
            <div className="font-bold text-amber-300">
              Rekomendasi Bagian Teknis yang Sebaiknya Ditambahkan Diagram/SVG:
            </div>
            <ul className="list-disc pl-5 space-y-1">
              {activeReport.missingDiagramSuggestions.map((sug, i) => (
                <li key={i}>{sug}</li>
              ))}
            </ul>
          </div>
        )}

        {renderNoteRows(
          activeReport.groupedIssues.visualsAndMedia,
          'Seluruh aset gambar dan diagram visual terlihat tajam, ringan, dan deskriptif.'
        )}
      </section>

      {/* GROUP B: STRUKTUR KONTEN & SEO BLOGGER */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/85 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-400" />
              (b) Struktur Konten &amp; SEO Blogger
            </h3>
            <p className="text-[11px] text-slate-400">
              Hierarki heading H2/H3, keterbacaan mobile (paragraf pendek, poin/tabel), panjang judul SEO, meta description, dan label Blogger.
            </p>
          </div>
          {!isInspectingRaw && (
            <button
              type="button"
              onClick={() => onSendToStructuredEditor()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <FileEdit className="w-3.5 h-3.5 text-blue-400" />
              Buka Editor Terstruktur
            </button>
          )}
        </div>
        {renderNoteRows(
          activeReport.groupedIssues.contentAndSeo,
          'Struktur heading H2/H3, keterbacaan mobile, dan metadata SEO Blogger sudah rapi.'
        )}
      </section>

      {/* GROUP C: AKURASI MATERI & SOAL */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/85 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              (c) Akurasi Materi Kejuruan (TJKT / TKJ / KKA) &amp; Soal Evaluasi
            </h3>
            <p className="text-[11px] text-slate-400">
              Ketepatan teknis materi, kelengkapan rubrik Simonmurd (KD, Info TIK, Arti Kata, Contoh, Zona Aktivitas), serta keselarasan soal &amp; kunci jawaban.
            </p>
          </div>
        </div>
        {renderNoteRows(
          activeReport.groupedIssues.curriculumAndQuiz,
          'Materi kejuruan, rubrik pembelajaran, dan soal evaluasi sudah lengkap dan selaras.'
        )}
      </section>

      {confirmSyncModal && !isInspectingRaw && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Simpan &amp; Update Blogger Sekarang?</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Hasil revisi QA untuk <strong>{post.meta.judul_bab}</strong> akan disimpan ke database lalu disinkronkan ke Blogger API v3 hanya setelah Anda menyetujui aksi ini.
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
                Simpan &amp; Update Blogger
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
