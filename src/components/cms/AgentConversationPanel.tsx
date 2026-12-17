import React, { useEffect, useRef } from 'react';
import type {
  AgentChatQuickAction,
  AgentConversationMessage,
  CmsConnectionSettings,
  EditorialDivisionId,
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
  Search,
  Send,
  Sparkles,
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
  targetRole?: EditorialDivisionId;
}

export const EDITORIAL_CHAT_TARGETS: Array<{
  id: EditorialDivisionId;
  label: string;
  shortLabel: string;
}> = [
  { id: 'all_redaksi', label: 'Kepala Agen & Seluruh Redaksi', shortLabel: 'Kepala Agen & Redaksi' },
  { id: 'materi_seo', label: 'Divisi Editor Materi & SEO', shortLabel: 'Editor Materi & SEO' },
  { id: 'visual_svg', label: 'Divisi Visual & SVG Lab', shortLabel: 'Visual & SVG Lab' },
  { id: 'qa_bank_soal', label: 'Divisi Bank Soal', shortLabel: 'Bank Soal' },
  { id: 'qa_auditor', label: 'AI QA Auditor', shortLabel: 'AI QA Auditor' },
];

const ROLE_DISPLAY_NAME: Record<EditorialDivisionId, string> = {
  all_redaksi: 'Kepala Agen & Seluruh Redaksi',
  orchestrator: 'Kepala Agen AI CMS',
  materi_seo: 'Divisi Editor Materi & SEO',
  visual_svg: 'Divisi Visual & SVG Lab',
  qa_bank_soal: 'Divisi Bank Soal',
  qa_auditor: 'AI QA Auditor',
};

interface AgentConversationPanelProps {
  activePost: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  messages: AgentConversationMessage[];
  selectedTargetRole: EditorialDivisionId;
  onSelectTargetRole: (role: EditorialDivisionId) => void;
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
  onSendChat: (text: string, targetRoleOverride?: EditorialDivisionId) => Promise<void>;
  onExecuteDirectCommand: (
    command: string,
    options?: {
      autoPilot?: boolean;
      includeLegacyBatch?: boolean;
      legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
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
  selectedTargetRole,
  onSelectTargetRole,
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
  const activeTargetLabel = ROLE_DISPLAY_NAME[selectedTargetRole] || ROLE_DISPLAY_NAME.all_redaksi;

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isChatting]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed.length < 2 || busy) return;
    await onSendChat(trimmed, selectedTargetRole);
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 space-y-4">
      {/* Panel Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Ruang Redaksi Multi-Agen &amp; Diagnosa Masalah</span>
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span>Diskusi langsung dengan Kepala Agen atau tiap divisi spesialis, minta diagnosa terukur, atau delegasikan revisi</span>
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

      {/* Editorial Target Role Selector */}
      <div className="space-y-1.5">
        <div className="text-[11px] text-slate-400 font-medium">
          Tujuan percakapan redaksi: <strong className="text-cyan-300">{activeTargetLabel}</strong>
        </div>
        <div
          role="group"
          aria-label="Pilih target divisi Ruang Redaksi"
          className="flex flex-wrap items-center gap-1.5"
        >
          {EDITORIAL_CHAT_TARGETS.map((target) => {
            const active = selectedTargetRole === target.id;
            return (
              <button
                key={target.id}
                type="button"
                disabled={busy}
                onClick={() => onSelectTargetRole(target.id)}
                className={`px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 ${
                  active
                    ? 'border-cyan-500/80 bg-cyan-950/60 text-cyan-200'
                    : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {target.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Persistent Conversation Thread */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/85 p-3.5 sm:p-4 max-h-[440px] overflow-y-auto space-y-3.5">
        {messages.length === 0 ? (
          <div className="py-6 text-center space-y-2.5">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-800 bg-slate-900 text-cyan-400 mx-auto">
              <Bot className="w-5 h-5" />
            </div>
            <div className="space-y-1 max-w-lg mx-auto">
              <p className="text-xs sm:text-sm font-semibold text-slate-200">
                Selamat datang di Ruang Redaksi Simonmurd AI CMS.
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Pilih tujuan percakapan di atas untuk berdiskusi langsung dengan Kepala Agen, Editor Materi &amp; SEO, Visual &amp; SVG Lab, Bank Soal, atau AI QA Auditor. Semua jawaban dan diagnosa masalah mengacu pada data aktual Firestore, laporan estafet divisi, serta pool API key.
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
            const speakerLabel = isUser
              ? msg.targetRole && msg.targetRole !== 'all_redaksi'
                ? `Anda → ${ROLE_DISPLAY_NAME[msg.targetRole]}`
                : 'Anda'
              : ROLE_DISPLAY_NAME[msg.speakerRole || 'orchestrator'] || 'Kepala Agen AI CMS';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`w-full sm:max-w-[92%] rounded-xl border p-3.5 space-y-2.5 ${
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
                      <span className="font-semibold text-slate-200">{speakerLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-cyan-300">
                        {msg.diagnostic ? 'Diagnosa Masalah' : INTENT_LABELS[msg.intent] || 'Dialog'}
                      </span>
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

                  {/* Structured 3-part Problem Diagnosis Card when present */}
                  {!isUser && msg.diagnostic ? (
                    <div className="space-y-3 text-xs leading-relaxed">
                      <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1.5">
                        <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                          <Search className="w-3.5 h-3.5 shrink-0" />
                          <span>1. Fakta Tercatat</span>
                        </div>
                        <ul className="space-y-1 text-slate-200 tabular-nums">
                          {msg.diagnostic.facts.map((fact, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-cyan-400 shrink-0" aria-hidden="true">
                                •
                              </span>
                              <span className="break-words">{fact}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1">
                          <div className="font-bold text-amber-300">2. Divisi &amp; Tahap Terkait</div>
                          <p className="text-slate-200 break-words">{msg.diagnostic.relatedDivision}</p>
                        </div>

                        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-1">
                          <div className="font-bold text-emerald-300">
                            3. Penyebab Paling Mungkin &amp; Tindak Lanjut
                          </div>
                          <p className="text-slate-200 break-words">
                            <strong className="text-white">Penyebab:</strong> {msg.diagnostic.likelyCause}
                          </p>
                          <p className="text-slate-300 break-words">
                            <strong className="text-cyan-200">Saran:</strong> {msg.diagnostic.nextStep}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    renderSafeStructuredText(msg.content)
                  )}

                  {/* Natural Multi-Voice Newsroom Replies from Specialist Divisions */}
                  {!isUser &&
                    Array.isArray(msg.editorialReplies) &&
                    msg.editorialReplies.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/80 space-y-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Tanggapan Meja Redaksi Antar-Divisi
                        </div>
                        <div className="space-y-1.5">
                          {msg.editorialReplies.map((voice, vIdx) => {
                            const accentBorder =
                              voice.role === 'materi_seo'
                                ? 'border-l-cyan-500'
                                : voice.role === 'visual_svg'
                                ? 'border-l-indigo-400'
                                : voice.role === 'qa_bank_soal'
                                ? 'border-l-amber-400'
                                : voice.role === 'qa_auditor'
                                ? 'border-l-emerald-400'
                                : 'border-l-blue-400';
                            const roleTextClass =
                              voice.role === 'materi_seo'
                                ? 'text-cyan-300'
                                : voice.role === 'visual_svg'
                                ? 'text-indigo-300'
                                : voice.role === 'qa_bank_soal'
                                ? 'text-amber-300'
                                : voice.role === 'qa_auditor'
                                ? 'text-emerald-300'
                                : 'text-blue-300';
                            return (
                              <div
                                key={`${msg.id}-voice-${vIdx}`}
                                className={`rounded-lg border border-slate-800/90 border-l-2 ${accentBorder} bg-slate-950/75 px-3 py-2 text-xs leading-relaxed`}
                              >
                                <div className={`font-semibold text-[11px] mb-0.5 ${roleTextClass}`}>
                                  {ROLE_DISPLAY_NAME[voice.role] || voice.role}
                                </div>
                                <p className="text-slate-200 break-words">{voice.message}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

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
            <span>
              {activeTargetLabel} sedang memeriksa data Firestore, laporan estafet &amp; menyusun respons...
            </span>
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
                  void onSendChat(inputValue.trim(), selectedTargetRole);
                }
              }
            }}
            placeholder={`Tanya/diagnosa atau beri perintah ke ${activeTargetLabel} (mis. "Diagnosa kenapa skor Bab 9 Buku 3 belum 100")...`}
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
                Kirim ke Redaksi
              </>
            )}
          </button>
        </div>

        {/* Presets (Questions, Diagnostics & Commands) */}
        <div className="space-y-2">
          <div className="text-[11px] text-slate-400 font-medium">
            Preset tanya, diagnosa &amp; perintah cepat:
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
                    if (ex.targetRole) {
                      onSelectTargetRole(ex.targetRole);
                    }
                    if (ex.kind === 'question') {
                      void onSendChat(ex.prompt, ex.targetRole || selectedTargetRole);
                    }
                  }}
                  className={`px-2.5 py-1.5 min-h-[36px] rounded-lg border text-[11px] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 ${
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
                const kkaUmumPrompt =
                  'Kerjakan seluruh 6 bab yang belum dibuat di Buku 8 (Buku KKA Fase F - Versi Umum SMA/MA/SMK/MAK) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok kode Python/SQL/IoT/AI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.';
                onInputChange(kkaUmumPrompt);
                void onExecuteDirectCommand(kkaUmumPrompt, { autoPilot: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-violet-700/70 bg-violet-950/45 hover:bg-violet-900/55 disabled:opacity-50 text-xs font-bold text-violet-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              Produksi KKA Umum (6 Bab)
            </button>

            <button
              type="button"
              disabled={busy || totalConfiguredKeys === 0}
              onClick={() => {
                const faseEPrompt =
                  'Kerjakan seluruh 7 bab yang belum dibuat di Buku 7 (Buku Dasar-Dasar TJKT Fase E - Kelas X Kurikulum Merdeka) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, tabel, blok CLI/SOP <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore.';
                onInputChange(faseEPrompt);
                void onExecuteDirectCommand(faseEPrompt, { autoPilot: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-emerald-700/70 bg-emerald-950/45 hover:bg-emerald-900/55 disabled:opacity-50 text-xs font-bold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Produksi Dasar TJKT Fase E (7 Bab)
            </button>

            <button
              type="button"
              disabled={busy || totalConfiguredKeys === 0}
              onClick={() => {
                const kkaPrompt =
                  'Kerjakan seluruh 14 bab yang belum dibuat di Buku 6 (Buku KKA Fase F - TKJ: Koding dan Kecerdasan Artifisial) secara bertahap dengan Smart Key Pool dan Auto-Retry 4x melewati 5-Gate Pipeline (3–5 sub-bab, blok kode Python/SQL/CLI <pre><code>, diagram SVG ber-viewBox, 15 soal PG HOTS + pembahasan, serta audit QA), lalu simpan otomatis ke Firebase Firestore dan perbarui Kartu Saran Pekerjaan Prioritas.';
                onInputChange(kkaPrompt);
                void onExecuteDirectCommand(kkaPrompt, { autoPilot: true });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-amber-700/70 bg-amber-950/45 hover:bg-amber-900/55 disabled:opacity-50 text-xs font-bold text-amber-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Produksi KKA Fase F (14 Bab)
            </button>

            <button
              type="button"
              disabled={busy || totalConfiguredKeys === 0}
              onClick={() => {
                const autoPrompt =
                  'Mode Pabrik Konten (Auto-Pilot): kerjakan semua sisa bab Fase F (Buku 1 sampai Buku 6, termasuk Buku KKA Fase F - TKJ 14 Bab) melewati QC 5 Gerbang Erlangga (wajib >= 95/100) secara paralel & simpan ke Firebase Firestore.';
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
                    'Olah postingan lama Blogger dari arsip simonmurd.com yang sudah dipindai menjadi POSTINGAN EDISI BARU berstandar Buku Teks Erlangga TJKT (3–5 sub-bab, 1.500–2.500 kata, SVG, 15 PG HOTS, skor 100/100) tanpa mengubah atau menghapus postingan lama di Blogger.';
                  onInputChange(legacyPrompt);
                  void onExecuteDirectCommand(legacyPrompt, {
                    autoPilot: true,
                    includeLegacyBatch: true,
                    legacyOutputMode: 'new_post_from_archive',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-bold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                Jadikan Post Baru ({scannedLegacyCount} Arsip)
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
