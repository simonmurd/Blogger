import React, { useMemo, useState } from 'react';
import type {
  ActiveEditorialRoleId,
  AdaptivePacingMode,
  AgentQueueControlState,
  AgentQueueJob,
} from '../../types/erlanggaCms';
import {
  Activity,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ListChecks,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Server,
  Trash2,
  X,
} from 'lucide-react';

interface AgentBackgroundQueuePanelProps {
  jobs: AgentQueueJob[];
  control: AgentQueueControlState;
  below100Count: number;
  cronSecretConfigured: boolean;
  isProcessingBatch: boolean;
  isSyncingQueue: boolean;
  onPauseQueue: () => Promise<void>;
  onResumeQueue: () => Promise<void>;
  onProcessOneBatch: () => Promise<void>;
  onEnqueueBelow100: () => Promise<void>;
  onEnqueueKkaFaseF?: () => Promise<void>;
  onEnqueueDasarTjktFaseE?: () => Promise<void>;
  onEnqueueKkaUmumFaseF?: () => Promise<void>;
  onRefreshAndRecover: () => Promise<void>;
  onRemoveJob: (jobId: string) => Promise<void>;
  onClearDoneJobs: () => Promise<void>;
}

const JOB_STATUS_META: Record<
  AgentQueueJob['status'],
  { label: string; textCls: string }
> = {
  queued: { label: 'Menunggu (Queued)', textCls: 'text-cyan-300' },
  running: { label: 'Berjalan (Running)', textCls: 'text-amber-300' },
  completed: { label: 'Selesai (Completed)', textCls: 'text-emerald-400' },
  paused: { label: 'Dijeda (Paused)', textCls: 'text-slate-400' },
  failed: { label: 'Gagal (Failed)', textCls: 'text-rose-400' },
};

const TASK_TYPE_LABEL: Record<AgentQueueJob['taskType'], string> = {
  upgrade_100: 'Tuntaskan -> 100',
  audit_below_100: 'Audit Skor < 100',
  fix_svg: 'Perbaiki SVG',
  optimize_materi_seo: 'Perdalam Materi',
  bank_soal: 'Lengkapi 15 Soal',
  generate_fase_f: 'Produksi Bab Buku',
  generate_kka: 'Produksi Buku KKA',
  new_post_from_archive: 'Edisi Baru Arsip',
  custom_command: 'Tugas Kustom',
};

const PACING_MODE_META: Record<
  AdaptivePacingMode,
  { label: string; textCls: string; borderCls: string }
> = {
  dipercepat: {
    label: 'Dipercepat (Pool Sehat)',
    textCls: 'text-emerald-400',
    borderCls: 'border-emerald-900/70',
  },
  normal: {
    label: 'Normal (Stabil)',
    textCls: 'text-cyan-300',
    borderCls: 'border-cyan-900/70',
  },
  hati_hati: {
    label: 'Hati-Hati (Jeda Aman)',
    textCls: 'text-amber-300',
    borderCls: 'border-amber-900/70',
  },
  jeda_sementara: {
    label: 'Jeda Sementara (Pulihkan Kuota)',
    textCls: 'text-rose-400',
    borderCls: 'border-rose-900/70',
  },
};

const DIVISION_SHORT_LABEL: Record<ActiveEditorialRoleId, string> = {
  orchestrator: 'Kepala Agen',
  materi_seo: 'Editor Materi & SEO',
  visual_svg: 'Visual & SVG Lab',
  qa_bank_soal: 'Bank Soal',
  qa_auditor: 'AI QA Auditor',
};

export const AgentBackgroundQueuePanel: React.FC<AgentBackgroundQueuePanelProps> = ({
  jobs,
  control,
  below100Count,
  cronSecretConfigured,
  isProcessingBatch,
  isSyncingQueue,
  onPauseQueue,
  onResumeQueue,
  onProcessOneBatch,
  onEnqueueBelow100,
  onEnqueueKkaFaseF,
  onEnqueueDasarTjktFaseE,
  onEnqueueKkaUmumFaseF,
  onRefreshAndRecover,
  onRemoveJob,
  onClearDoneJobs,
}) => {
  const [showTriggerGuide, setShowTriggerGuide] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<'apps_script' | 'github_actions' | null>(null);

  const stats = useMemo(() => {
    const queued = jobs.filter((j) => j.status === 'queued').length;
    const running = jobs.filter((j) => j.status === 'running').length;
    const paused = jobs.filter((j) => j.status === 'paused').length;
    const completed = jobs.filter((j) => j.status === 'completed').length;
    const failed = jobs.filter((j) => j.status === 'failed').length;
    return { queued, running, paused, completed, failed };
  }, [jobs]);

  const appOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://APP_URL_ANDA';
  const batchEndpoint = `${appOrigin}/api/agent/queue/process-batch`;

  const appsScriptSnippet = `// Pasang di script.google.com -> Triggers -> Time-driven (setiap 5 menit)
// Mendukung Ritme Kerja Adaptif Gemini API (menghormati jeda hati_hati / jeda_sementara)
function picuAntreanKepalaAgen() {
  const props = PropertiesService.getScriptProperties();
  const endpoint = '${batchEndpoint}';
  const secret = props.getProperty('AGENT_QUEUE_SECRET');
  if (!secret) throw new Error('Simpan AGENT_QUEUE_SECRET di Project Settings > Script Properties');

  const nextAllowedIso = props.getProperty('NEXT_ALLOWED_RUN_AT');
  if (nextAllowedIso) {
    const nextMs = Date.parse(nextAllowedIso);
    if (!isNaN(nextMs) && Date.now() < nextMs) {
      Logger.log('Menunggu ritme adaptif Gemini hingga: ' + nextAllowedIso);
      return;
    }
  }

  const response = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + secret,
      'x-trigger-source': 'google_apps_script_cron'
    },
    payload: JSON.stringify({})
  });

  const code = response.getResponseCode();
  const text = response.getContentText();
  Logger.log('HTTP ' + code + ': ' + text);

  try {
    const data = JSON.parse(text);
    if (data && data.control && data.control.nextAllowedRunAt) {
      props.setProperty('NEXT_ALLOWED_RUN_AT', String(data.control.nextAllowedRunAt));
    }
  } catch (e) {
    Logger.log('Skip parse JSON: ' + e);
  }
}`;

  const githubActionsSnippet = `name: Simonmurd Agent Background Queue (Adaptive Gemini Pacing)
on:
  schedule:
    - cron: '*/10 * * * *'
  workflow_dispatch:

concurrency:
  group: simonmurd-agent-background-queue
  cancel-in-progress: false

jobs:
  process-batch:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Batch Antrean dengan Ritme Adaptif Gemini
        run: |
          RESP=$(curl -fsS -X POST "${batchEndpoint}" \\
            -H "Authorization: Bearer \${{ secrets.AGENT_QUEUE_SECRET }}" \\
            -H "Content-Type: application/json" \\
            -H "x-trigger-source: github_actions_cron" \\
            -d '{}')
          echo "$RESP"
          echo "$RESP" | node -e "
            const fs = require('fs');
            const d = JSON.parse(fs.readFileSync(0, 'utf8'));
            const mode = d.adaptivePacing?.mode || d.control?.pacingMode || 'normal';
            console.log('Executed:', d.executed, '| Mode:', mode, '| Sisa:', d.remainingQueuedCount, '| NextDelaySec:', d.nextRecommendedDelaySeconds);
            console.log('Summary:', d.summary || d.skippedReason || '-');
          "`;

  const handleCopy = async (kind: 'apps_script' | 'github_actions', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippet(kind);
      setTimeout(() => setCopiedSnippet(null), 2000);
    } catch {
      // Clipboard blocked in strict iframe
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
      {/* Header + Live Counters */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Antrean Latar Belakang Persisten (Firestore &amp; Cron)</span>
          </h3>
          <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
            <span className={control.isPaused ? 'text-amber-300 font-semibold' : 'text-emerald-400 font-semibold'}>
              Status: {control.isPaused ? 'Dijeda (Paused)' : 'Aktif'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Antre: <strong className="text-cyan-300">{stats.queued}</strong>
            </span>
            {stats.paused > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Dijeda: <strong className="text-slate-300">{stats.paused}</strong>
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>
              Berjalan: <strong className="text-amber-300">{stats.running}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Selesai: <strong className="text-emerald-400">{stats.completed}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Gagal: <strong className={stats.failed > 0 ? 'text-rose-400' : 'text-slate-300'}>{stats.failed}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>Pemulihan macet otomatis &gt; {control.staleThresholdMinutes || 4} menit</span>
          </p>
          {control.lastBatchSummary && (
            <p className="text-[11px] text-slate-400 flex flex-wrap items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-500 shrink-0" />
              <span>{control.lastBatchSummary}</span>
              {control.lastBatchAt && (
                <span className="tabular-nums text-slate-500">
                  ({new Date(control.lastBatchAt).toLocaleTimeString('id-ID')})
                </span>
              )}
            </p>
          )}
        </div>
      </div>

      {/* Adaptive Gemini API Pacing Status */}
      {(() => {
        const mode: AdaptivePacingMode = control.pacingMode || 'normal';
        const pacingMeta = PACING_MODE_META[mode] || PACING_MODE_META.normal;
        const delayMinutes = Math.max(
          1,
          Math.round((control.recommendedDelaySeconds ?? 360) / 60)
        );
        const batchNum = control.recommendedBatchSize ?? control.batchSize ?? 1;
        const divLabel = control.pacingPriorityDivision
          ? DIVISION_SHORT_LABEL[control.pacingPriorityDivision] || control.pacingPriorityDivision
          : 'Kepala Agen';

        return (
          <div
            className={`rounded-lg border ${pacingMeta.borderCls} bg-slate-950/75 px-3.5 py-3 space-y-1.5`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-bold text-slate-200">Ritme Kerja Adaptif (Gemini API):</span>
                <span className={`font-bold ${pacingMeta.textCls}`}>{pacingMeta.label}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 tabular-nums">
                <span>
                  Batch: <strong className="text-slate-200">{batchNum} tugas</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Jeda: <strong className="text-slate-200">{delayMinutes} mnt</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Prioritas: <strong className="text-slate-200">{divLabel}</strong>
                </span>
                {control.nextAllowedRunAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Berikutnya:{' '}
                      <strong className="text-cyan-300">
                        {new Date(control.nextAllowedRunAt).toLocaleTimeString('id-ID')}
                      </strong>
                    </span>
                  </>
                )}
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {control.pacingReason ||
                'Gemini API otomatis mengevaluasi kedalaman antrean, skor bab < 100/100, tingkat error, dan kesehatan Smart Key Pool pada setiap putaran latar belakang agar kuota tetap aman.'}
              {control.pacingProviderUsed && (
                <span className="text-slate-500"> · Mesin: {control.pacingProviderUsed}</span>
              )}
            </p>
          </div>
        );
      })()}

      {/* Action Controls */}
      <div className="flex flex-wrap items-center gap-2">
        {control.isPaused ? (
          <button
            type="button"
            disabled={isSyncingQueue}
            onClick={() => void onResumeQueue()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            Lanjutkan Antrean
          </button>
        ) : (
          <button
            type="button"
            disabled={isSyncingQueue}
            onClick={() => void onPauseQueue()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-amber-700/80 bg-amber-950/50 hover:bg-amber-900/60 disabled:opacity-50 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <Pause className="w-3.5 h-3.5" />
            Jeda Antrean
          </button>
        )}

        <button
          type="button"
          disabled={isProcessingBatch || control.isPaused || stats.queued === 0}
          onClick={() => void onProcessOneBatch()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
        >
          {isProcessingBatch ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Memproses 1 Batch...
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              Proses 1 Batch Sekarang
            </>
          )}
        </button>

        {below100Count > 0 && (
          <button
            type="button"
            disabled={isSyncingQueue || isProcessingBatch}
            onClick={() => void onEnqueueBelow100()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-cyan-800/80 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Antrekan Semua Skor &lt; 100 ({below100Count})
          </button>
        )}

        {onEnqueueKkaUmumFaseF && (
          <button
            type="button"
            disabled={isSyncingQueue || isProcessingBatch}
            onClick={() => void onEnqueueKkaUmumFaseF()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-violet-700/80 bg-violet-950/40 hover:bg-violet-900/50 disabled:opacity-50 text-xs font-semibold text-violet-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Antrekan Buku KKA Umum (6 Bab)
          </button>
        )}

        {onEnqueueDasarTjktFaseE && (
          <button
            type="button"
            disabled={isSyncingQueue || isProcessingBatch}
            onClick={() => void onEnqueueDasarTjktFaseE()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-emerald-700/80 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Antrekan Buku Dasar TJKT Fase E (7 Bab)
          </button>
        )}

        {onEnqueueKkaFaseF && (
          <button
            type="button"
            disabled={isSyncingQueue || isProcessingBatch}
            onClick={() => void onEnqueueKkaFaseF()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-amber-800/80 bg-amber-950/40 hover:bg-amber-900/50 disabled:opacity-50 text-xs font-semibold text-amber-200 whitespace-nowrap shrink-0 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Antrekan Buku KKA (14 Bab)
          </button>
        )}

        <button
          type="button"
          disabled={isSyncingQueue}
          onClick={() => void onRefreshAndRecover()}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncingQueue ? 'animate-spin' : ''}`} />
          Sinkron &amp; Pulihkan Macet
        </button>

        {(stats.completed > 0 || stats.failed > 0) && (
          <button
            type="button"
            disabled={isSyncingQueue || isProcessingBatch}
            onClick={() => void onClearDoneJobs()}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            Bersihkan Selesai
          </button>
        )}
      </div>

      {/* Queue Job List */}
      {jobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 bg-slate-950/60 p-5 text-xs text-slate-400 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ListChecks className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              Belum ada tugas di antrean latar belakang Firestore. Klik <strong className="text-slate-200">Antrekan Semua Skor &lt; 100</strong> atau kirim perintah melalui chat agar Kepala Agen menyusun antrean persisten yang tetap aman saat tab ditutup.
            </span>
          </div>
        </div>
      ) : (
        <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-slate-950/75 max-h-[340px] overflow-y-auto">
          {jobs.map((job, idx) => {
            const st = JOB_STATUS_META[job.status] || JOB_STATUS_META.queued;
            return (
              <div
                key={job.id}
                className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-cyan-300 tabular-nums">
                      #{idx + 1}
                    </span>
                    <span className="font-bold text-white truncate">{job.title}</span>
                    <span className="text-slate-600" aria-hidden="true">·</span>
                    <span className={`font-semibold ${st.textCls}`}>{st.label}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                    <span>{TASK_TYPE_LABEL[job.taskType] || job.taskType}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Percobaan {job.attempts}/{job.maxAttempts}
                    </span>
                    {typeof job.scoreBefore === 'number' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-200">
                          Skor {job.scoreBefore}
                          {typeof job.scoreAfter === 'number' ? ` → ${job.scoreAfter}/100` : '/100'}
                        </span>
                      </>
                    )}
                    {job.heartbeatAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          Heartbeat {new Date(job.heartbeatAt).toLocaleTimeString('id-ID')}
                        </span>
                      </>
                    )}
                  </div>
                  {(job.lastResultSummary || job.lastError) && (
                    <p
                      className={`text-[11px] leading-snug ${
                        job.lastError && job.status !== 'completed'
                          ? 'text-rose-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {job.lastResultSummary || job.lastError}
                    </p>
                  )}
                </div>

                {job.status !== 'running' && (
                  <button
                    type="button"
                    disabled={isSyncingQueue || isProcessingBatch}
                    onClick={() => void onRemoveJob(job.id)}
                    aria-label={`Hapus ${job.title} dari antrean`}
                    className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-[11px] text-slate-300 self-end sm:self-center shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Collapsible External Cron Trigger Guide */}
      <div className="rounded-lg border border-slate-800 bg-slate-950/75 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowTriggerGuide((prev) => !prev)}
          className="w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-900/80 transition-colors"
        >
          <span className="flex flex-wrap items-center gap-2">
            <span>Panduan Trigger Otomatis Saat Tab HP / Browser Ditutup (Apps Script &amp; GitHub Actions)</span>
            <span
              className={`text-[11px] font-medium ${
                cronSecretConfigured ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              · {cronSecretConfigured ? 'AGENT_QUEUE_SECRET aktif' : 'Set AGENT_QUEUE_SECRET di Secrets'}
            </span>
          </span>
          {showTriggerGuide ? (
            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          )}
        </button>

        {showTriggerGuide && (
          <div className="p-3.5 sm:p-4 border-t border-slate-800 space-y-4 text-xs text-slate-300">
            <div className="space-y-1.5 leading-relaxed">
              <p>
                1. Tambahkan secret <code className="font-mono text-cyan-300">AGENT_QUEUE_SECRET</code> (password acak panjang) di <strong>AI Studio Settings &gt; Secrets</strong>.
              </p>
              <p>
                2. Panggil endpoint <code className="font-mono text-cyan-300 break-all">POST {batchEndpoint}</code> secara berkala tiap 5–10 menit. Saat tab dibuka kembali di HP/desktop, seluruh hasil bab latar belakang otomatis tersinkron ke Firestore (<code className="font-mono text-slate-200">eco-pilot-22w8r</code>).
              </p>
            </div>

            {/* Apps Script Snippet */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-100">
                  Opsi A · Google Apps Script (Time-Driven Trigger)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('apps_script', appsScriptSnippet)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-cyan-300 whitespace-nowrap shrink-0"
                >
                  {copiedSnippet === 'apps_script' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Salin Apps Script
                    </>
                  )}
                </button>
              </div>
              <pre className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed">
                <code>{appsScriptSnippet}</code>
              </pre>
            </div>

            {/* GitHub Actions Snippet */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-100">
                  Opsi B · GitHub Actions Cron (.github/workflows/agent-queue-cron.yml)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy('github_actions', githubActionsSnippet)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-cyan-300 whitespace-nowrap shrink-0"
                >
                  {copiedSnippet === 'github_actions' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Salin YAML
                    </>
                  )}
                </button>
              </div>
              <pre className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] font-mono text-slate-300 overflow-x-auto leading-relaxed">
                <code>{githubActionsSnippet}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
