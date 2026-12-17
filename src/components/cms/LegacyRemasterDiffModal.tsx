import React, { useMemo, useState } from 'react';
import type { ErlanggaCmsPost } from '../../types/erlanggaCms';
import { renderToBloggerHTML } from '../../utils/erlanggaHtmlRenderer';
import { countPostWords } from '../../utils/cmsQaAudit';
import {
  X,
  Send,
  FileEdit,
  ArrowRight,
  ExternalLink,
  Code2,
  Eye,
  CheckCircle2,
  GitCompare,
} from 'lucide-react';

interface LegacyRemasterDiffModalProps {
  post: ErlanggaCmsPost | null;
  isPublishing: boolean;
  onClose: () => void;
  onOpenEditor: (postId: string) => void;
  onPublishToBlogger: (post: ErlanggaCmsPost) => Promise<void>;
}

export const LegacyRemasterDiffModal: React.FC<LegacyRemasterDiffModalProps> = ({
  post,
  isPublishing,
  onClose,
  onOpenEditor,
  onPublishToBlogger,
}) => {
  const [viewMode, setViewMode] = useState<'preview' | 'html'>('preview');
  const [confirmUpdate, setConfirmUpdate] = useState(false);

  const snapshot = post?.last_audit_report?.legacySnapshot;
  const renderedNewHtml = useMemo(() => (post ? renderToBloggerHTML(post) : ''), [post]);
  const newWordCount = useMemo(() => (post ? countPostWords(post) : 0), [post]);

  const beforeSrcDoc = useMemo(() => {
    const raw = (snapshot?.originalContentHtml || '')
      .replace(/<script\b[\s\S]*?<\/script>/gi, '')
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"/><style>body{margin:0;padding:20px;font-family:system-ui,sans-serif;font-size:14px;line-height:1.65;color:#1e293b;background:#ffffff;}img{max-width:100%;height:auto;}</style></head><body>${raw}</body></html>`;
  }, [snapshot?.originalContentHtml]);

  const afterSrcDoc = useMemo(() => {
    return `<!doctype html><html lang="id"><head><meta charset="utf-8"/><style>body{margin:0;padding:20px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;font-size:14px;line-height:1.7;color:#0f172a;background:#ffffff;}svg{max-width:100%;height:auto;}</style></head><body>${renderedNewHtml}</body></html>`;
  }, [renderedNewHtml]);

  if (!post || !snapshot) return null;

  const newScore = post.last_audit_report?.fiveGateQc?.totalScore ?? post.last_audit_score ?? 0;
  const delta = newScore - snapshot.originalScore;
  const isNewPostEdition =
    post.meta.edition_mode === 'new_from_legacy' ||
    snapshot.editionMode === 'new_post_from_archive' ||
    !post.blogger_post_id;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-sm">
      <div className="w-full max-w-7xl max-h-[92vh] flex flex-col rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-cyan-400 shrink-0" />
              {isNewPostEdition
                ? 'Perbandingan Arsip Lama vs Draft Postingan Baru (Standar Buku Pro)'
                : 'Split Diff Modernisasi Artikel Blogger (Standar Buku Pro)'}
            </h3>
            <p className="text-xs text-slate-300 truncate">{snapshot.originalTitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
              <button
                type="button"
                onClick={() => setViewMode('preview')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                  viewMode === 'preview' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Pratinjau Visual
              </button>
              <button
                type="button"
                onClick={() => setViewMode('html')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold ${
                  viewMode === 'html' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                Kode HTML
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              aria-label="Tutup Split Diff"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Metadata Preservation & Score Jump Bar */}
        <div className="px-5 py-3 border-b border-slate-800 bg-slate-900/95 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 tabular-nums">
            <span className="text-slate-400">
              Skor QA:{' '}
              <strong className="text-rose-400">{snapshot.originalScore}</strong>
              <ArrowRight className="w-3.5 h-3.5 inline mx-1 text-slate-500" />
              <strong className="text-emerald-400">{newScore}/100</strong>
              <span className="ml-1 text-cyan-300 font-semibold">
                ({delta >= 0 ? `+${delta}` : delta} poin)
              </span>
            </span>
            <span className="text-slate-700" aria-hidden="true">|</span>
            <span className="text-slate-400">
              Kata:{' '}
              <strong className="text-slate-200">{snapshot.originalWordCount}</strong>
              <ArrowRight className="w-3.5 h-3.5 inline mx-1 text-slate-500" />
              <strong className="text-emerald-300">{newWordCount} kata</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">|</span>
            <span className="text-emerald-300 inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isNewPostEdition
                ? `Mode Postingan Baru — Artikel Lama di Blogger Tetap Utuh (${snapshot.originalLabels.length} Label Disalin)`
                : `Permalink, Tanggal & ${snapshot.originalLabels.length} Label Asli Dipertahankan`}
            </span>
          </div>

          {snapshot.originalUrl && (
            <a
              href={snapshot.originalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-cyan-400 hover:underline font-mono text-[11px]"
            >
              {snapshot.originalUrl}
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          )}
        </div>

        {/* Split Diff Panes */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800 overflow-hidden">
          <div className="flex flex-col min-h-[320px] overflow-hidden">
            <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">
                SEBELUM — Postingan Lama Blogger
              </span>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                ID {snapshot.bloggerPostId} · {snapshot.originalWordCount} kata
              </span>
            </div>
            {viewMode === 'preview' ? (
              <iframe
                title="Sebelum Modernisasi"
                srcDoc={beforeSrcDoc}
                sandbox=""
                className="w-full flex-1 bg-white border-0"
              />
            ) : (
              <pre className="p-4 text-[11px] font-mono text-slate-300 overflow-auto flex-1 whitespace-pre-wrap break-all bg-slate-950">
                {snapshot.originalContentHtml}
              </pre>
            )}
          </div>

          <div className="flex flex-col min-h-[320px] overflow-hidden">
            <div className="px-4 py-2 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-300">
                SESUDAH — Standar Buku Pro Erlangga
              </span>
              <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
                Skor {newScore}/100 · {post.ulangan_akhir.pilihan_ganda.length} PG + SVG
              </span>
            </div>
            {viewMode === 'preview' ? (
              <iframe
                title="Sesudah Modernisasi"
                srcDoc={afterSrcDoc}
                sandbox=""
                className="w-full flex-1 bg-white border-0"
              />
            ) : (
              <pre className="p-4 text-[11px] font-mono text-cyan-200 overflow-auto flex-1 whitespace-pre-wrap break-all bg-slate-950">
                {renderedNewHtml}
              </pre>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950/90 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-400">
            Label dipertahankan: <span className="text-slate-200">{post.meta.labels.join(', ') || '-'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenEditor(post.id);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <FileEdit className="w-3.5 h-3.5 text-blue-400" />
              Buka di Editor
            </button>

            {!confirmUpdate ? (
              <button
                type="button"
                disabled={isPublishing}
                onClick={() => setConfirmUpdate(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {isNewPostEdition
                  ? 'Publikasikan sebagai Postingan Baru (Arsip Utuh)'
                  : 'Update Postingan Asli di Blogger'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-300 font-medium">
                  {isNewPostEdition
                    ? 'Terbitkan sebagai postingan baru (artikel lama tidak diubah)?'
                    : 'Update URL & ID asli via PATCH?'}
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmUpdate(false)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs text-slate-300"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={isPublishing}
                  onClick={() => {
                    setConfirmUpdate(false);
                    void onPublishToBlogger(post);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0"
                >
                  {isPublishing
                    ? isNewPostEdition
                      ? 'Menerbitkan Post Baru...'
                      : 'Memperbarui...'
                    : isNewPostEdition
                    ? 'Konfirmasi Terbit Post Baru'
                    : 'Konfirmasi Update Asli'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
