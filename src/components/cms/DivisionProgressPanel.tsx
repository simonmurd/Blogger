import React, { useMemo, useState } from 'react';
import type {
  ActiveEditorialRoleId,
  DivisionProgressState,
  DivisionTaskStatus,
  EditorialDivisionId,
} from '../../types/erlanggaCms';
import {
  Activity,
  Bot,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  MessageSquare,
  PenTool,
  ShieldCheck,
} from 'lucide-react';

interface DivisionProgressPanelProps {
  divisions: DivisionProgressState[];
  isRunning: boolean;
  onSelectDivisionChat?: (roleId: EditorialDivisionId) => void;
}

const STATUS_META: Record<
  DivisionTaskStatus,
  { label: string; textClass: string; barClass: string }
> = {
  siaga: {
    label: 'Siaga',
    textClass: 'text-slate-400',
    barClass: 'bg-slate-600',
  },
  bekerja: {
    label: 'Bekerja',
    textClass: 'text-cyan-300',
    barClass: 'bg-cyan-400',
  },
  revisi: {
    label: 'Revisi',
    textClass: 'text-amber-300',
    barClass: 'bg-amber-400',
  },
  selesai: {
    label: 'Selesai',
    textClass: 'text-emerald-400',
    barClass: 'bg-emerald-400',
  },
  kendala: {
    label: 'Kendala / Tinjauan',
    textClass: 'text-rose-400',
    barClass: 'bg-rose-400',
  },
};

function renderDivisionIcon(roleId: ActiveEditorialRoleId) {
  switch (roleId) {
    case 'orchestrator':
      return <Bot className="w-4 h-4 text-cyan-400 shrink-0" />;
    case 'materi_seo':
      return <FileText className="w-4 h-4 text-blue-400 shrink-0" />;
    case 'visual_svg':
      return <PenTool className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'qa_bank_soal':
      return <HelpCircle className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'qa_auditor':
      return <ShieldCheck className="w-4 h-4 text-cyan-300 shrink-0" />;
  }
}

export const DivisionProgressPanel: React.FC<DivisionProgressPanelProps> = ({
  divisions,
  isRunning,
  onSelectDivisionChat,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const totals = useMemo(() => {
    let activeCount = 0;
    let completedTotal = 0;
    let revisionTotal = 0;
    let issueCount = 0;
    for (const d of divisions) {
      if (d.status === 'bekerja' || d.status === 'revisi') activeCount += 1;
      if (d.status === 'kendala') issueCount += 1;
      completedTotal += Number(d.completedCount || 0);
      revisionTotal += Number(d.revisionCount || 0);
    }
    return { activeCount, completedTotal, revisionTotal, issueCount };
  }, [divisions]);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Kemajuan Tugas Per Divisi Redaksi (5 Peran)</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span>
              Aktif sekarang:{' '}
              <strong className={totals.activeCount > 0 || isRunning ? 'text-cyan-300' : 'text-slate-200'}>
                {totals.activeCount} divisi
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Tugas selesai: <strong className="text-emerald-400">{totals.completedTotal}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Siklus revisi: <strong className="text-amber-300">{totals.revisionTotal}</strong>
            </span>
            {totals.issueCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Perlu perhatian: <strong className="text-rose-400">{totals.issueCount}</strong>
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
        >
          {collapsed ? (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              Tampilkan 5 Divisi
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
              Ringkas Panel
            </>
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {divisions.map((div) => {
            const meta = STATUS_META[div.status] || STATUS_META.siaga;
            const pct = Math.max(0, Math.min(100, Math.round(div.progressPercent || 0)));
            const timeLabel = div.lastUpdatedIso
              ? new Date(div.lastUpdatedIso).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : null;

            return (
              <div
                key={div.roleId}
                className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 flex flex-col justify-between gap-2.5 min-w-0"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {renderDivisionIcon(div.roleId)}
                      <span className="text-xs font-bold text-slate-100 leading-tight truncate">
                        {div.title}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
                    <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                    <span className="font-mono font-bold text-slate-200">{pct}%</span>
                  </div>

                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${meta.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {div.activeChapterTitle && (
                    <div className="text-[11px] text-cyan-200/90 font-medium truncate">
                      Bab: {div.activeChapterTitle}
                    </div>
                  )}

                  {div.activeTask && (
                    <div className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                      {div.activeTask}
                    </div>
                  )}

                  <p className="text-[11px] text-slate-400 leading-snug line-clamp-2">
                    {div.lastSummary || 'Siap menerima delegasi.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 text-[10px] text-slate-400 tabular-nums">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <span>
                      Selesai <strong className="text-emerald-400">{div.completedCount}</strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Revisi <strong className="text-amber-300">{div.revisionCount}</strong>
                    </span>
                    {timeLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{timeLabel}</span>
                      </>
                    )}
                  </div>

                  {onSelectDivisionChat && (
                    <button
                      type="button"
                      onClick={() => onSelectDivisionChat(div.roleId)}
                      title={`Arahkan obrolan Ruang Redaksi ke ${div.title}`}
                      className="inline-flex items-center gap-1 px-2 py-1 min-h-[28px] rounded border border-slate-800 bg-slate-900 hover:border-cyan-700 hover:text-cyan-200 text-[10px] font-semibold text-slate-300 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <MessageSquare className="w-3 h-3 text-cyan-400" />
                      Dialog
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
