import React, { useMemo, useState } from 'react';
import type { AgentQueueControlState, AgentQueueJob } from '../../types/erlanggaCms';
import {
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
  generate_fase_f: 'Susun Bab Fase F',
  custom_command: 'Tugas Kustom',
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

  const appsScriptSnippet = `// Pasang di script.google.com -> Triggers -> Time-driven (setiap 5 atau 10 menit)
function picuAntreanKepalaAgen() {
  const endpoint = '${batchEndpoint}';
  const secret = PropertiesService.getScriptProperties().getProperty('AGENT_QUEUE_SECRET');
  if (!secret) throw new Error('Simpan AGENT_QUEUE_SECRET di Project Settings > Script Properties');

  const response = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + secret,
      'x-trigger-source': 'google_apps_script_cron'
    },
    payload: JSON.stringify({ batchSize: 1 })
  });

  Logger.log('HTTP ' + response.getResponseCode() + ': ' + response.getContentText());
}`;

  const githubActionsSnippet = `name: Simonmurd Agent Background Queue
on:
  schedule:
    - cron: '*/10 * * * *'
  workflow_dispatch:

jobs:
  process-batch:
    runs-on: ubuntu-latest
    steps:
      - name: Trigger 1 Batch Antrean Kepala Agen
        run: |
          curl -fsS -X POST "${batchEndpoint}" \\
            -H "Authorization: Bearer \${{ secrets.AGENT_QUEUE_SECRET }}" \\
            -H "Content-Type: application/json" \\
            -H "x-trigger-source: github_actions_cron" \\
            -d '{"batchSize":1}'`;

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
