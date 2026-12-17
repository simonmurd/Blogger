import type {
  ActiveEditorialRoleId,
  DivisionProgressState,
  DivisionTaskStatus,
  EditorialHandoffMetrics,
  EditorialHandoffReport,
  EditorialHandoffStatus,
  ErlanggaCmsPost,
} from '../src/types/erlanggaCms.ts';
import { countPostWords, evaluateFiveGateQc } from '../src/utils/cmsQaAudit.ts';

export const MAX_EDITORIAL_REVISION_CYCLES = 3;

export const EDITORIAL_ROLE_LABELS: Record<ActiveEditorialRoleId, string> = {
  orchestrator: 'Kepala Agen AI CMS',
  materi_seo: 'Divisi Editor Materi & SEO',
  visual_svg: 'Divisi Visual & SVG Lab',
  qa_bank_soal: 'Divisi Bank Soal',
  qa_auditor: 'AI QA Auditor',
};

export function createInitialDivisionStates(): DivisionProgressState[] {
  return [
    {
      roleId: 'orchestrator',
      title: EDITORIAL_ROLE_LABELS.orchestrator,
      status: 'siaga',
      progressPercent: 0,
      completedCount: 0,
      revisionCount: 0,
      lastSummary: 'Siap mengoordinasikan 4 divisi redaksi & antrean latar belakang.',
    },
    {
      roleId: 'materi_seo',
      title: EDITORIAL_ROLE_LABELS.materi_seo,
      status: 'siaga',
      progressPercent: 0,
      completedCount: 0,
      revisionCount: 0,
      lastSummary: 'Menunggu penugasan struktur 3–5 sub-bab, 1.500–2.500 kata & CLI.',
    },
    {
      roleId: 'visual_svg',
      title: EDITORIAL_ROLE_LABELS.visual_svg,
      status: 'siaga',
      progressPercent: 0,
      completedCount: 0,
      revisionCount: 0,
      lastSummary: 'Menunggu penugasan diagram <svg> topologi responsif & audit media.',
    },
    {
      roleId: 'qa_bank_soal',
      title: EDITORIAL_ROLE_LABELS.qa_bank_soal,
      status: 'siaga',
      progressPercent: 0,
      completedCount: 0,
      revisionCount: 0,
      lastSummary: 'Menunggu penugasan 15 PG HOTS, 5 Esai & 2 Tugas Praktik.',
    },
    {
      roleId: 'qa_auditor',
      title: EDITORIAL_ROLE_LABELS.qa_auditor,
      status: 'siaga',
      progressPercent: 0,
      completedCount: 0,
      revisionCount: 0,
      lastSummary: 'Siap menjalankan Audit 5 Gerbang Erlangga & batas revisi terukur.',
    },
  ];
}

export function extractPostEditorialMetrics(
  post: ErlanggaCmsPost,
  overrides: Partial<EditorialHandoffMetrics> = {}
): EditorialHandoffMetrics {
  const qc = evaluateFiveGateQc(post);
  const wordCount = countPostWords(post);
  const svgCount = (post.visual_assets || []).filter(
    (v) => v.type === 'SVG' && /<svg\b[\s\S]*<\/svg>/i.test(String(v.svg_code || ''))
  ).length;
  return {
    wordCount,
    subBabCount: (post.sub_bab || []).length,
    svgValid: qc.hasValidSvg,
    svgCount,
    mcCount: qc.mcCount,
    scoreAfter: typeof post.last_audit_score === 'number' ? post.last_audit_score : qc.totalScore,
    ...overrides,
  };
}

export function detectWeakestDivisionFromPost(
  post: ErlanggaCmsPost
): { division: ActiveEditorialRoleId; reason: string } {
  const qc = evaluateFiveGateQc(post);
  const words = countPostWords(post);
  if (!qc.hasValidSvg || qc.breakdown.validitasSvg < 20) {
    return {
      division: 'visual_svg',
      reason: `Validitas visual SVG masih ${qc.breakdown.validitasSvg}/20 (perlu diagram <svg> valid/inline).`,
    };
  }
  if (qc.mcCount < 15 || qc.breakdown.kualitasSoal < 20) {
    return {
      division: 'qa_bank_soal',
      reason: `Kelengkapan Bank Soal ${qc.mcCount}/15 PG (skor soal ${qc.breakdown.kualitasSoal}/20).`,
    };
  }
  if (
    words < 1450 ||
    post.sub_bab.length < 3 ||
    !qc.hasCliBlock ||
    !qc.hasComparisonTable ||
    qc.breakdown.akurasiTeknis < 25 ||
    qc.breakdown.pedagogiErlangga < 20 ||
    qc.breakdown.bahasaHtml < 15
  ) {
    return {
      division: 'materi_seo',
      reason: `Kedalaman materi ${words} kata (${post.sub_bab.length} sub-bab, CLI: ${qc.hasCliBlock ? 'ada' : 'kurang'}, Tabel: ${qc.hasComparisonTable ? 'ada' : 'kurang'}).`,
    };
  }
  return {
    division: 'qa_auditor',
    reason: 'Perlu sinkronisasi akhir audit Pro Blogger & 5 Gerbang menuju 100/100.',
  };
}

export interface AuditVerdictDecision {
  status: EditorialHandoffStatus;
  toRole: ActiveEditorialRoleId;
  shouldContinueRevision: boolean;
  summary: string;
  errorReason?: string;
}

/**
 * Enforces disciplined editorial governance: max 2–3 automated revision cycles per item per run.
 * Prevents endless retry loops when quota/key/format issues persist.
 */
export function evaluateAuditRevisionVerdict(params: {
  chapterTitle: string;
  scoreBefore: number;
  scoreAfter: number;
  cycle: number;
  maxCycles: number;
  weakestDivision: ActiveEditorialRoleId;
  weakestReason: string;
  hadFallbackError?: string;
}): AuditVerdictDecision {
  const {
    chapterTitle,
    scoreBefore,
    scoreAfter,
    cycle,
    maxCycles,
    weakestDivision,
    weakestReason,
    hadFallbackError,
  } = params;
  const boundedMax = Math.max(1, Math.min(MAX_EDITORIAL_REVISION_CYCLES, maxCycles));

  if (scoreAfter >= 100) {
    return {
      status: 'selesai',
      toRole: 'orchestrator',
      shouldContinueRevision: false,
      summary: `${chapterTitle} lolos audit sempurna 100/100 (skor ${scoreBefore} → ${scoreAfter}/100) pada siklus ${cycle}/${boundedMax}.`,
    };
  }

  if (cycle < boundedMax) {
    return {
      status: 'revisi',
      toRole: weakestDivision,
      shouldContinueRevision: true,
      summary: `Skor ${scoreBefore} → ${scoreAfter}/100 pada siklus ${cycle}/${boundedMax}. Dikembalikan ke ${EDITORIAL_ROLE_LABELS[weakestDivision]} untuk revisi terarah: ${weakestReason}`,
      errorReason: hadFallbackError,
    };
  }

  const reasonParts = [
    `Batas maksimal ${boundedMax} siklus revisi otomatis tercapai pada skor ${scoreAfter}/100.`,
    weakestReason,
    hadFallbackError ? `Kendala provider terakhir: ${hadFallbackError}` : '',
  ].filter(Boolean);

  return {
    status: 'perlu_tinjauan',
    toRole: 'orchestrator',
    shouldContinueRevision: false,
    summary: `Perlu Tinjauan Lanjutan: ${chapterTitle} berhenti di skor ${scoreAfter}/100 setelah ${boundedMax}/${boundedMax} siklus revisi otomatis (anti-looping aktif). ${weakestReason}`,
    errorReason: reasonParts.join(' '),
  };
}

export class EditorialDivisionTracker {
  private readonly runId: string;
  private readonly states: Map<ActiveEditorialRoleId, DivisionProgressState>;
  private readonly handoffs: Array<Omit<EditorialHandoffReport, 'ownerUid'>> = [];
  private seq = 0;
  private readonly onHandoff: (handoff: Omit<EditorialHandoffReport, 'ownerUid'>) => void;
  private readonly onProgress: (divisions: DivisionProgressState[]) => void;

  constructor(params: {
    runId: string;
    onHandoff: (handoff: Omit<EditorialHandoffReport, 'ownerUid'>) => void;
    onProgress: (divisions: DivisionProgressState[]) => void;
  }) {
    this.runId = params.runId;
    this.onHandoff = params.onHandoff;
    this.onProgress = params.onProgress;
    this.states = new Map(createInitialDivisionStates().map((s) => [s.roleId, { ...s }]));
  }

  getSnapshot(): DivisionProgressState[] {
    const order: ActiveEditorialRoleId[] = [
      'orchestrator',
      'materi_seo',
      'visual_svg',
      'qa_bank_soal',
      'qa_auditor',
    ];
    return order.map((id) => ({ ...(this.states.get(id) as DivisionProgressState) }));
  }

  getRecordedHandoffs(): Array<Omit<EditorialHandoffReport, 'ownerUid'>> {
    return [...this.handoffs];
  }

  emitProgress(): void {
    this.onProgress(this.getSnapshot());
  }

  updateDivision(
    roleId: ActiveEditorialRoleId,
    patch: Partial<Omit<DivisionProgressState, 'roleId' | 'title'>>
  ): void {
    const current = this.states.get(roleId);
    if (!current) return;
    this.states.set(roleId, {
      ...current,
      ...patch,
      lastUpdatedIso: new Date().toISOString(),
    });
    this.emitProgress();
  }

  recordHandoff(params: {
    fromRole: ActiveEditorialRoleId;
    toRole: ActiveEditorialRoleId;
    chapterId?: string;
    chapterTitle: string;
    status: EditorialHandoffStatus;
    summary: string;
    errorReason?: string;
    metrics: EditorialHandoffMetrics;
    providerUsed?: string;
    senderProgressPercent?: number;
    receiverNextTask?: string;
  }): Omit<EditorialHandoffReport, 'ownerUid'> {
    const nowIso = new Date().toISOString();
    const handoff: Omit<EditorialHandoffReport, 'ownerUid'> = {
      id: `hoff-${Date.now()}-${++this.seq}-${Math.random().toString(36).slice(2, 5)}`,
      runId: this.runId,
      fromRole: params.fromRole,
      toRole: params.toRole,
      ...(params.chapterId ? { chapterId: params.chapterId } : {}),
      chapterTitle: params.chapterTitle.slice(0, 300),
      status: params.status,
      summary: params.summary.slice(0, 1200),
      ...(params.errorReason ? { errorReason: params.errorReason.slice(0, 600) } : {}),
      metrics: params.metrics,
      ...(params.providerUsed ? { providerUsed: params.providerUsed.slice(0, 120) } : {}),
      createdAtIso: nowIso,
    };

    const sender = this.states.get(params.fromRole);
    if (sender) {
      const senderStatus: DivisionTaskStatus =
        params.status === 'kendala_fallback' || params.status === 'perlu_tinjauan'
          ? 'kendala'
          : params.status === 'revisi'
          ? 'revisi'
          : 'selesai';
      this.states.set(params.fromRole, {
        ...sender,
        status: senderStatus,
        activeChapterTitle: params.chapterTitle,
        progressPercent:
          typeof params.senderProgressPercent === 'number'
            ? params.senderProgressPercent
            : params.status === 'selesai'
            ? 100
            : 75,
        completedCount:
          params.status === 'selesai' ? sender.completedCount + 1 : sender.completedCount,
        revisionCount:
          params.status === 'revisi' ? sender.revisionCount + 1 : sender.revisionCount,
        lastSummary: params.summary.slice(0, 380),
        activeSlotLabel: params.providerUsed || sender.activeSlotLabel,
        lastUpdatedIso: nowIso,
      });
    }

    if (params.toRole !== params.fromRole && params.receiverNextTask) {
      const receiver = this.states.get(params.toRole);
      if (receiver) {
        this.states.set(params.toRole, {
          ...receiver,
          status: params.status === 'revisi' ? 'revisi' : 'bekerja',
          activeChapterTitle: params.chapterTitle,
          activeTask: params.receiverNextTask,
          progressPercent: params.status === 'revisi' ? 35 : 20,
          revisionCount:
            params.status === 'revisi' ? receiver.revisionCount + 1 : receiver.revisionCount,
          lastUpdatedIso: nowIso,
        });
      }
    }

    this.handoffs.unshift(handoff);
    if (this.handoffs.length > 60) this.handoffs.length = 60;

    this.onHandoff(handoff);
    this.emitProgress();
    return handoff;
  }

  finalizeRun(summary: string, hadIssues: boolean): void {
    const nowIso = new Date().toISOString();
    const orch = this.states.get('orchestrator');
    if (orch) {
      this.states.set('orchestrator', {
        ...orch,
        status: hadIssues ? 'kendala' : 'selesai',
        progressPercent: 100,
        activeTask: undefined,
        lastSummary: summary.slice(0, 380),
        lastUpdatedIso: nowIso,
      });
    }
    for (const roleId of ['materi_seo', 'visual_svg', 'qa_bank_soal', 'qa_auditor'] as const) {
      const st = this.states.get(roleId);
      if (st && st.status === 'bekerja') {
        this.states.set(roleId, {
          ...st,
          status: st.completedCount > 0 ? 'selesai' : 'siaga',
          progressPercent: st.completedCount > 0 ? 100 : st.progressPercent,
          activeTask: undefined,
          lastUpdatedIso: nowIso,
        });
      }
    }
    this.emitProgress();
  }
}
