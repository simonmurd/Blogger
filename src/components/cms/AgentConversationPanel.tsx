import React, { useEffect, useRef } from 'react';
import type {
  AgentChatQuickAction,
  AgentConversationMessage,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  OrchestratorRetryItem,
} from '../../types/erlanggaCms';
import {
  AlertTriangle,
  ArrowRightLeft,
  Bot,
  CheckCircle2,
  Globe,
  MessageSquare,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Square,
  Trash2,
  User,
  Zap,
} from 'lucide-react';

export interface PresetCommandOption {
  label: string;
  prompt: string;
  kind?: 'question' | 'command';
  includeLegacy?: boolean;
  scanMode?: 'auto_loop_100' | 'audit_below_100';
}

interface AgentConversationPanelProps {
  activePost: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  messages: AgentConversationMessage[];
  inputValue: string;
  onInputChange: (value: string) => void;
  presets: PresetCommandOption[];
  isChatting: boolean;
  isRunning: boolean;
  isProcessingBatch: boolean;
  autoPilot: boolean;
  scannedLegacyCount: number;
  totalConfiguredKeys: number;
  runError: string | null;
  runSummary: string | null;
  retryQueue: OrchestratorRetryItem[];
  onSendChat: (text: string) => Promise<void>;
  onExecuteDirectCommand: (
    command: string,
    options?: {
      autoPilot?: boolean;
      includeLegacyBatch?: boolean;
      scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
    }
  ) => Promise<void>;
  onQuickAction: (action: AgentChatQuickAction) => Promise<void>;
  onClearConversation: () => Promise<void>;
  onStopCommand?: () => void;
  onToggleCrossProviderFailover: () => void;
  onToggleAutoPilot?: () => void;
  onRetryQueueRun: () => Promise<void>;
}

function renderFormattedInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderSafeStructuredText(content: string): React.ReactNode {
  const lines = String(content || '').split('\n');
  return (
    <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-slate-200 break-words">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-cyan-400 mt-0.5 shrink-0" aria-hidden="true">
                •
              </span>
              <span>{renderFormattedInline(line.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderFormattedInline(line)}</p>;
      })}
    </div>
  );
}

const INTENT_LABELS: Record<AgentConversationMessage['intent'], string> = {
  chat_analysis: 'Analisis & Saran',
  execute_command: 'Perintah Eksekusi',
  queue_action: 'Kontrol Antrean',
  system_summary: 'Laporan Hasil',
};

export const AgentConversationPanel: React.FC<AgentConversationPanelProps> = ({
  activePost,
  settings,
  messages,
  inputValue,
  onInputChange,
  presets,
  isChatting,
  isRunning,
  isProcessingBatch,
  autoPilot,
  scannedLegacyCount,
  totalConfiguredKeys,
  runError,
  runSummary,
  retryQueue,
  onSendChat,
  onExecuteDirectCommand,
  onQuickAction,
  onClearConversation,
  onStopCommand,
  onToggleCrossProviderFailover,
  onToggleAutoPilot,
  onRetryQueueRun,
}) => {
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const busy = isChatting || isRunning || isProcessingBatch;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isChatting]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed.length < 2 || busy) return;
    await onSendChat(trimmed);
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Dialog Interaktif &amp; Perintah Kepala Agen AI CMS</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span>Tanya kondisi database, minta saran prioritas, atau beri perintah eksekusi langsung</span>
            <span aria-hidden="true">·</span>
            <span>
              Bab aktif: <strong className="text-slate-200">{activePost.meta.nomor_bab}</strong>
            </span>
          </p>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void onClearConversation()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-[11px] font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400" />
            Bersihkan Chat
          </button>
        )}
      </div>

      {/* Persistent Conversation Thread */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 sm:p-4 max-h-[420px] overflow-y-auto space-y-3.5">
        {messages.length === 0 ? (
          <div className="py-6 text-center space-y-2.5">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 bg-slate-900 text-cyan-400 mx-auto">
              <Bot className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-lg mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-slate-200">
                Halo, saya Kepala Agen AI CMS. Mau diskusi kondisi bab atau langsung kerjakan tugas?
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Saya membaca kondisi nyata seluruh bab di Firestore, skor &lt; 100, kekurangan SVG/soal, status pool API key, serta antrean latar belakang. Riwayat percakapan ini tersimpan aman saat halaman ditutup.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            const timeLabel = msg.createdAtIso
              ? new Date(msg.createdAtIso).toLocaleTimeString('id-ID', {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`w-full sm:max-w-[90%] rounded-xl border p-3.5 space-y-2.5 ${
                    isUser
                      ? 'border-cyan-800/70 bg-cyan-950/35 text-slate-100'
                      : 'border-slate-800 bg-slate-900/90 text-slate-100'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {isUser ? (
                        <User className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      ) : (
                        <Bot className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      )}
                      <span className="font-semibold text-slate-200">
                        {isUser ? 'Anda' : 'Kepala Agen AI CMS'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-cyan-300">{INTENT_LABELS[msg.intent] || 'Dialog'}</span>
                      {!isUser && msg.providerUsed && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[10px] text-slate-400 truncate max-w-[180px]">
                            {msg.providerUsed}
                          </span>
                        </>
                      )}
                    </div>
                    {timeLabel && (
                      <span className="tabular-nums text-[10px] text-slate-500 shrink-0">
                        {timeLabel}
                      </span>
                    )}
                  </div>

                  {renderSafeStructuredText(msg.content)}

                  {!isUser && Array.isArray(msg.quickActions) && msg.quickActions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-800/80">
                      {msg.quickActions.map((qa) => (
                        <button
                          key={qa.id}
                          type="button"
                          disabled={busy}
                          onClick={() => void onQuickAction(qa)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-cyan-800/80 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-50 text-[11px] font-semibold text-cyan-200 transition-colors text-left"
                        >
                          <Play className="w-3 h-3 shrink-0 text-cyan-400" />
                          <span>{qa.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {isChatting && (
          <div className="flex items-center gap-2 text-xs text-cyan-300 px-2 py-1">
            <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>Kepala Agen sedang membaca kondisi database Firestore &amp; menyusun respons...</span>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Conversational Input + Presets */}
      <form onSubmit={handleFormSubmit} className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
          <textarea
            id="orchestrator-command"
            rows={2}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (inputValue.trim().length >= 2 && !busy) {
                  void onSendChat(inputValue.trim());
                }
              }
            }}
            placeholder='Tanya ("Bab mana yang skornya < 90 & kurang SVG?") atau perintah ("Perbaiki Bab 9 Buku 3 sekarang")...'
            className="flex-1 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 focus:outline-none p-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 leading-relaxed min-h-[56px]"
          />

          <button
            type="submit"
            disabled={busy || inputValue.trim().length < 2}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs sm:text-sm font-bold text-white whitespace-nowrap shrink-0 transition-colors"
          >
            {isChatting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Menganalisis...
              </>
            ) : isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Mengeksekusi...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Kirim ke Kepala Agen
              </>
            )}
          </button>
        </div>

        {/* Presets (Questions & Commands) */}
        <div className="space-y-2">
          <div className="text-[11px] text-slate-400 font-medium">
            Preset pertanyaan &amp; perintah cepat:
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {presets.map((ex) => {
              const isActive = inputValue.trim() === ex.prompt.trim();
              return (
                <button
                  key={ex.label}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    onInputChange(ex.prompt);
                    if (ex.kind === 'question') {
                      void onSendChat(ex.prompt);
                    }
                  }}
                  className={`px-2.5 py-1.5 min-h-[34px] rounded-lg border text-[11px] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
                    isActive
                      ? 'border-cyan-600 bg-cyan-950/60 text-cyan-200 font-semibold'
                      : ex.kind === 'question'
                      ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-cyan-200'
                      : 'border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Execution Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggleCrossProviderFailover}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                settings.allowCrossProviderFailover !== false
                  ? 'border-emerald-800 bg-emerald-950/40 text-emerald-300'
                  : 'border-slate-800 bg-slate-950 text-slate-400'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              {settings.allowCrossProviderFailover !== false
                ? 'Failover Lintas Provider: Aktif'
                : 'Failover Lintas Provider: Nonaktif'}
            </button>

            {onToggleAutoPilot && (
              <button
                type="button"
                onClick={onToggleAutoPilot}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  autoPilot
                    ? 'border-cyan-700 bg-cyan-950/60 text-cyan-200'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {autoPilot ? 'Paralel 2x: Aktif' : 'Paralel 2x: Nonaktif'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isRunning && onStopCommand && (
              <button
                type="button"
                onClick={onStopCommand}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-rose-700/70 bg-rose-950/60 hover:bg-rose-900/60 text-xs font-bold text-rose-200 whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Hentikan Eksekusi
              </button>
            )}

            <button
              type="button"
              disabled={busy || totalConfiguredKeys === 0}
              onClick={() => {
                const autoPrompt =
                  'Mode Pabrik Konten (Auto-Pilot): kerjakan semua sisa bab Fase F (Buku 1 sampai Buku 5) melewati QC 5 Gerbang Erlangga (wajib >= 95/100) secara paralel & simpan ke Firebase Firestore.';
                onInputChange(autoPrompt);
                void onExecuteDirectCommand(autoPrompt, { autoPilot: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/60 disabled:opacity-50 text-xs font-bold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              Auto-Pilot Fase F
            </button>

            {scannedLegacyCount > 0 && (
              <button
                type="button"
                disabled={busy || totalConfiguredKeys === 0}
                onClick={() => {
                  const legacyPrompt =
                    'Modernisasi semua postingan lama Blogger yang sudah dipindai menjadi Standar Buku Pro 5 Gerbang tanpa mengubah URL asli, label lama, maupun tanggal terbit.';
                  onInputChange(legacyPrompt);
                  void onExecuteDirectCommand(legacyPrompt, {
                    autoPilot: true,
                    includeLegacyBatch: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-bold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                Modernisasi {scannedLegacyCount} Lama
              </button>
            )}

            <button
              type="button"
              disabled={busy || inputValue.trim().length < 4 || totalConfiguredKeys === 0}
              onClick={() => void onExecuteDirectCommand(inputValue.trim())}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors"
            >
              <Play className="w-3.5 h-3.5 text-cyan-400" />
              Eksekusi Langsung
            </button>
          </div>
        </div>

        {totalConfiguredKeys === 0 && (
          <div className="rounded-lg border border-amber-800/60 bg-amber-950/40 px-3 py-2 text-xs text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Belum ada API Key aktif di Secrets server. Tambahkan minimal satu key di Settings &gt; Secrets AI Studio.
            </span>
          </div>
        )}

        {runError && (
          <div className="rounded-lg border border-rose-800/60 bg-rose-950/40 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{runError}</span>
          </div>
        )}

        {runSummary && (
          <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/40 px-3.5 py-2.5 text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{runSummary}</span>
          </div>
        )}

        {retryQueue.length > 0 && (
          <div className="rounded-lg border border-amber-800/70 bg-amber-950/35 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-amber-200">
                Antrean Ulang (Retry Queue · {retryQueue.length} bab tertunda)
              </div>
              <div className="text-amber-300/90">
                {retryQueue
                  .map((r) => `Buku ${r.bookNumber || '-'} ${r.nomorBab}: ${r.title}`)
                  .join(' | ')}
              </div>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRetryQueueRun()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[38px] rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Jalankan Ulang Antrean Gagal
            </button>
          </div>
        )}
      </form>
    </section>
  );
};
