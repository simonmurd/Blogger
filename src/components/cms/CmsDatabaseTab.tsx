import React, { useMemo, useState } from 'react';
import type {
  CmsConnectionSettings,
  ErlanggaCmsPost,
  FirebaseSyncStatus,
  ScannedBloggerPostItem,
} from '../../types/erlanggaCms';
import { buildProBloggerAuditReport } from '../../utils/cmsQaAudit';
import {
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  Send,
  ExternalLink,
  Search,
  Link2,
  Database,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Image as ImageIcon,
  BookOpen,
  GitCompare,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { FaseFCatalogPanel } from './FaseFCatalogPanel';
import { TJKT_FASE_F_CATALOG, type FaseFCatalogChapter } from '../../data/tjktFaseFCatalog';

interface CmsDatabaseTabProps {
  posts: ErlanggaCmsPost[];
  activePostId: string;
  settings: CmsConnectionSettings;
  isSyncingSheets: boolean;
  sheetsSyncMessage: string | null;
  bloggerConnected: boolean;
  scannedBloggerPosts: ScannedBloggerPostItem[];
  bloggerBatchNextToken?: string;
  isScanningBloggerBatch: boolean;
  bloggerScanError: string | null;
  onSelectPost: (postId: string) => void;
  onOpenEditor: (postId: string) => void;
  onOpenQaAuditor: (postId: string) => void;
  onCreateBlankPost: () => void;
  onImportFromBloggerUrl: (url: string) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onSyncFromSheets: () => Promise<void>;
  onPushPostToSheets: (post: ErlanggaCmsPost) => Promise<void>;
  onPublishToBlogger: (post: ErlanggaCmsPost) => Promise<void>;
  onOpenSettings: () => void;
  onScanBloggerBatch: (loadNextPage: boolean) => Promise<void>;
  onInspectScannedBloggerPost: (item: ScannedBloggerPostItem) => void;
  onImportScannedPostToStudio: (item: ScannedBloggerPostItem, target: 'editor' | 'visuals') => Promise<void>;
  onGenerateFaseFChapterAi: (
    item: FaseFCatalogChapter,
    options?: { openInEditor?: boolean }
  ) => Promise<ErlanggaCmsPost>;
  onCreateFaseFDraft: (item: FaseFCatalogChapter, openInEditor?: boolean) => Promise<void>;
  firebaseStatus: FirebaseSyncStatus;
  questionBankCount: number;
  onFirebaseSignIn: () => Promise<void>;
  isFetchingXmlFeed?: boolean;
  onFetchBloggerXmlFeed?: (blogUrl?: string, loadNextPage?: boolean) => Promise<void>;
  remasteringPostId?: string | null;
  onRemasterLegacyPost?: (item: ScannedBloggerPostItem) => Promise<void>;
  onOpenLegacyDiff?: (post: ErlanggaCmsPost) => void;
  isProducingFiveGate?: boolean;
  onProduceFiveGateFromRaw?: (params: {
    title: string;
    mapel: string;
    rawMaterial: string;
  }) => Promise<void>;
}

export const CmsDatabaseTab: React.FC<CmsDatabaseTabProps> = ({
  posts,
  activePostId,
  settings,
  isSyncingSheets,
  sheetsSyncMessage,
  bloggerConnected,
  scannedBloggerPosts,
  bloggerBatchNextToken,
  isScanningBloggerBatch,
  bloggerScanError,
  onSelectPost,
  onOpenEditor,
  onOpenQaAuditor,
  onCreateBlankPost,
  onImportFromBloggerUrl,
  onDeletePost,
  onSyncFromSheets,
  onPushPostToSheets,
  onPublishToBlogger,
  onOpenSettings,
  onScanBloggerBatch,
  onInspectScannedBloggerPost,
  onImportScannedPostToStudio,
  onGenerateFaseFChapterAi,
  onCreateFaseFDraft,
  firebaseStatus,
  questionBankCount,
  onFirebaseSignIn,
  isFetchingXmlFeed = false,
  onFetchBloggerXmlFeed,
  remasteringPostId = null,
  onRemasterLegacyPost,
  onOpenLegacyDiff,
  isProducingFiveGate = false,
  onProduceFiveGateFromRaw,
}) => {
  const [dbSection, setDbSection] = useState<'studio' | 'fase_f_catalog'>('studio');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'needs_sync' | 'draft'>('all');
  const [importUrl, setImportUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmPublishPost, setConfirmPublishPost] = useState<ErlanggaCmsPost | null>(null);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [importingRemoteId, setImportingRemoteId] = useState<string | null>(null);
  const [xmlBlogUrl, setXmlBlogUrl] = useState('https://www.simonmurd.com');
  const [showRawFactory, setShowRawFactory] = useState(false);
  const [rawTitle, setRawTitle] = useState('');
  const [rawMapel, setRawMapel] = useState('Teknik Jaringan Komputer dan Telekomunikasi');
  const [rawMaterial, setRawMaterial] = useState('');
  const [rawError, setRawError] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.meta.judul_bab.toLowerCase().includes(q) ||
        p.meta.nomor_bab.toLowerCase().includes(q) ||
        p.meta.mapel.toLowerCase().includes(q) ||
        p.meta.labels.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [posts, searchQuery, statusFilter]);

  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importUrl.trim()) return;
    setImportError(null);
    setIsImporting(true);
    try {
      await onImportFromBloggerUrl(importUrl.trim());
      setImportUrl('');
    } catch (err: unknown) {
      setImportError(err instanceof Error ? err.message : 'Gagal mengimpor artikel dari URL.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    const id = confirmDeleteId;
    setConfirmDeleteId(null);
    setBusyPostId(id);
    try {
      await onDeletePost(id);
    } finally {
      setBusyPostId(null);
    }
  };

  const handleConfirmPublish = async () => {
    if (!confirmPublishPost) return;
    const target = confirmPublishPost;
    setConfirmPublishPost(null);
    setBusyPostId(target.id);
    try {
      await onPublishToBlogger(target);
    } finally {
      setBusyPostId(null);
    }
  };

  const handleImportScanned = async (item: ScannedBloggerPostItem, target: 'editor' | 'visuals') => {
    setImportingRemoteId(item.bloggerPostId);
    try {
      await onImportScannedPostToStudio(item, target);
    } finally {
      setImportingRemoteId(null);
    }
  };

  const statusTextMap: Record<ErlanggaCmsPost['status'], { label: string; cls: string }> = {
    published: { label: 'Tersinkron Blogger', cls: 'text-emerald-400' },
    needs_sync: { label: 'Perlu Update Blogger', cls: 'text-amber-400' },
    draft: { label: 'Draft Lokal', cls: 'text-slate-400' },
  };

  const hasAppsScript = Boolean(settings.appsScriptUrl.trim());

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-white tracking-tight">
            Database Postingan Kurikulum
          </h2>
          <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
            <span>
              Sumber data:{' '}
              <strong
                className={
                  firebaseStatus.activeSource === 'firestore' ? 'text-emerald-400' : 'text-slate-200'
                }
              >
                {firebaseStatus.activeSource === 'firestore'
                  ? 'Firebase Firestore (Real-Time) + Cache Lokal'
                  : hasAppsScript
                  ? 'Google Sheets (Apps Script) + Cache Lokal'
                  : 'Cache Lokal (Belum Masuk Firebase)'}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{posts.length} bab tersimpan</span>
            {firebaseStatus.activeSource === 'firestore' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-cyan-300">
                  {questionBankCount} bank soal Firestore
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className={bloggerConnected ? 'text-emerald-400 font-medium' : 'text-amber-400'}>
              {bloggerConnected ? 'OAuth Blogger Aktif' : 'OAuth Blogger Belum Masuk'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {firebaseStatus.activeSource !== 'firestore' && (
            <button
              type="button"
              onClick={() => void onFirebaseSignIn()}
              disabled={firebaseStatus.authLoading || firebaseStatus.migrating}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-emerald-700/70 bg-emerald-950/50 hover:bg-emerald-900/60 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              {firebaseStatus.migrating
                ? 'Migrasi ke Firestore...'
                : 'Hubungkan Firebase Firestore'}
            </button>
          )}

          <button
            type="button"
            onClick={() => void onSyncFromSheets()}
            disabled={isSyncingSheets}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncingSheets ? 'animate-spin' : ''}`} />
            {hasAppsScript ? 'Muat Ulang dari Sheets' : 'Atur Apps Script'}
          </button>

          {onProduceFiveGateFromRaw && (
            <button
              type="button"
              onClick={() => setShowRawFactory((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              Produksi 5 Gerbang (Bahan Mentah)
              {showRawFactory ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onCreateBlankPost}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Buat Bab Baru
          </button>
        </div>
      </div>

      {sheetsSyncMessage && (
        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs text-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{sheetsSyncMessage}</span>
          </div>
          {!hasAppsScript && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="text-cyan-400 hover:underline font-semibold whitespace-nowrap shrink-0"
            >
              Isi URL Apps Script
            </button>
          )}
        </div>
      )}

      {showRawFactory && onProduceFiveGateFromRaw && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!rawTitle.trim()) {
              setRawError('Judul materi/topik wajib diisi.');
              return;
            }
            setRawError(null);
            try {
              await onProduceFiveGateFromRaw({
                title: rawTitle.trim(),
                mapel: rawMapel.trim() || 'Teknik Jaringan Komputer dan Telekomunikasi',
                rawMaterial: rawMaterial.trim(),
              });
              setRawTitle('');
              setRawMaterial('');
              setShowRawFactory(false);
            } catch (err: unknown) {
              setRawError(
                err instanceof Error ? err.message : 'Gagal memproduksi artikel 5 Gerbang.'
              );
            }
          }}
          className="rounded-xl border border-cyan-800/60 bg-slate-900/90 p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Pabrik Artikel Baru — Alur QC 5 Gerbang Standar Buku Erlangga (Wajib ≥ 95/100)
              </h3>
              <p className="text-[11px] text-slate-400">
                Masukkan topik atau catatan singkat. Sistem menyusun 3 sub-bab (1.500–2.200 kata), diagram SVG, 15 soal HOTS, dan sidang redaksi cross-model otomatis.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              value={rawTitle}
              onChange={(e) => setRawTitle(e.target.value)}
              placeholder="Judul bab/materi (misal: Konfigurasi OSPF Multi-Area & Redundansi MikroTik)"
              className="rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
            />
            <input
              type="text"
              value={rawMapel}
              onChange={(e) => setRawMapel(e.target.value)}
              placeholder="Mata Pelajaran (misal: Teknik Jaringan Komputer dan Telekomunikasi)"
              className="rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
            />
          </div>

          <textarea
            rows={3}
            value={rawMaterial}
            onChange={(e) => setRawMaterial(e.target.value)}
            placeholder="Tempel catatan mentah, silabus CP/TP, atau poin CLI (opsional — jika singkat akan otomatis dikembangkan menjadi 3 sub-bab terstruktur)..."
            className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
          />

          {rawError && (
            <div className="text-xs text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span>{rawError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowRawFactory(false)}
              className="px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-300"
            >
              Tutup
            </button>
            <button
              type="submit"
              disabled={isProducingFiveGate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white"
            >
              {isProducingFiveGate ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Menjalankan 5 Gerbang...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Produksi &amp; Audit 5 Gerbang
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Database View Switcher: Saved Posts vs 5-Book 45-Chapter Fase F Catalog */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setDbSection('studio')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              dbSection === 'studio'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Postingan Tersimpan ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setDbSection('fase_f_catalog')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              dbSection === 'fase_f_catalog'
                ? 'bg-blue-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Kurikulum Fase F · 5 Buku ({TJKT_FASE_F_CATALOG.length} Bab)
          </button>
        </div>
      </div>

      {dbSection === 'fase_f_catalog' ? (
        <FaseFCatalogPanel
          posts={posts}
          onGenerateChapterAi={onGenerateFaseFChapterAi}
          onCreateCatalogDraft={onCreateFaseFDraft}
          onOpenEditor={onOpenEditor}
          onPublishToBlogger={(post) => {
            setConfirmPublishPost(post);
            return Promise.resolve();
          }}
        />
      ) : (
      <>
      {/* Safe Read-Only Batch Scanner for Existing Live Blogger Articles */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Audit &amp; Modernisasi Postingan Lama Blogger (Mode Baca-Saja &amp; XML Feed)
            </h3>
            <p className="text-xs text-slate-400">
              Tarik artikel lama dari feed XML <code className="text-cyan-300">{xmlBlogUrl}</code> atau Blogger API v3 ID{' '}
              <code className="text-cyan-300">{settings.bloggerBlogId || '-'}</code>, audit skor awal, lalu modernisasi ke standar Buku Pro tanpa mengubah permalink URL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onFetchBloggerXmlFeed && (
              <>
                <input
                  type="url"
                  value={xmlBlogUrl}
                  onChange={(e) => setXmlBlogUrl(e.target.value)}
                  placeholder="https://www.simonmurd.com"
                  aria-label="Alamat blog Blogger untuk scan XML"
                  className="w-52 rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs font-mono text-slate-100"
                />
                <button
                  type="button"
                  disabled={isFetchingXmlFeed || isScanningBloggerBatch}
                  onClick={() => void onFetchBloggerXmlFeed(xmlBlogUrl, false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingXmlFeed ? 'animate-spin' : ''}`} />
                  Tarik &amp; Audit XML
                </button>
                {scannedBloggerPosts.some((p) => p.sourceKind === 'xml_feed') && (
                  <button
                    type="button"
                    disabled={isFetchingXmlFeed || isScanningBloggerBatch}
                    onClick={() => void onFetchBloggerXmlFeed(xmlBlogUrl, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-800/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0"
                  >
                    +10 XML Berikutnya
                  </button>
                )}
              </>
            )}

            {!bloggerConnected ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                Masuk OAuth Blogger
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isScanningBloggerBatch || isFetchingXmlFeed}
                  onClick={() => void onScanBloggerBatch(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScanningBloggerBatch ? 'animate-spin' : ''}`} />
                  {scannedBloggerPosts.length > 0 ? 'Muat Ulang API (5 Post)' : 'Pindai API v3 (5 Post)'}
                </button>
                {bloggerBatchNextToken && (
                  <button
                    type="button"
                    disabled={isScanningBloggerBatch}
                    onClick={() => void onScanBloggerBatch(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/50 disabled:opacity-50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                  >
                    Batch API (+5)
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {bloggerScanError && (
          <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs text-rose-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{bloggerScanError}</span>
          </div>
        )}

        {scannedBloggerPosts.length > 0 && (
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 divide-y divide-slate-800/80 overflow-hidden">
            {scannedBloggerPosts.map((item) => {
              const score = item.report.publicationScore;
              const scoreCls =
                score >= 85 ? 'text-emerald-400' : score >= 65 ? 'text-amber-400' : 'text-rose-400';
              const upgradeImgCount = item.report.mediaAudit.filter(
                (m) => m.statusLabel === 'PERLU UPGRADE GAMBAR'
              ).length;
              const compressImgCount = item.report.mediaAudit.filter(
                (m) => m.statusLabel === 'PERLU KOMPRESI/RESIZE'
              ).length;
              const isBusyRemote = importingRemoteId === item.bloggerPostId;

              return (
                <div
                  key={item.bloggerPostId}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`font-bold tabular-nums ${scoreCls}`}>
                        Skor {score}/100
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        ID {item.bloggerPostId}
                      </span>
                      {upgradeImgCount > 0 && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-rose-300 font-semibold">
                            [{upgradeImgCount} PERLU UPGRADE GAMBAR]
                          </span>
                        </>
                      )}
                      {compressImgCount > 0 && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-amber-300 font-semibold">
                            [{compressImgCount} PERLU KOMPRESI/RESIZE]
                          </span>
                        </>
                      )}
                      {upgradeImgCount === 0 && compressImgCount === 0 && (
                        <>
                          <span className="text-slate-600" aria-hidden="true">·</span>
                          <span className="text-emerald-400 font-semibold">
                            [MEDIA OK]
                          </span>
                        </>
                      )}
                    </div>

                    <div className="text-sm font-bold text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{item.report.mediaAudit.length} media terdeteksi</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.report.groupedIssues.contentAndSeo.length} catatan SEO/struktur
                      </span>
                      {item.url && (
                        <>
                          <span aria-hidden="true">·</span>
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                          >
                            Buka Artikel Asli
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {(() => {
                      const matchedRemaster = item.remasteredPostId
                        ? posts.find((p) => p.id === item.remasteredPostId)
                        : undefined;
                      const isRemastering = remasteringPostId === item.bloggerPostId;
                      return (
                        <>
                          {onRemasterLegacyPost && (
                            <button
                              type="button"
                              disabled={isRemastering || isBusyRemote}
                              onClick={() => void onRemasterLegacyPost(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                            >
                              {isRemastering ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Modernisasi...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {matchedRemaster ? 'Remaster Ulang' : 'Modernisasi Pro'}
                                </>
                              )}
                            </button>
                          )}

                          {matchedRemaster && onOpenLegacyDiff && (
                            <button
                              type="button"
                              onClick={() => onOpenLegacyDiff(matchedRemaster)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0"
                            >
                              <GitCompare className="w-3.5 h-3.5" />
                              Split Diff
                            </button>
                          )}
                        </>
                      );
                    })()}

                    <button
                      type="button"
                      onClick={() => onInspectScannedBloggerPost(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Audit Lengkap
                    </button>

                    <button
                      type="button"
                      disabled={isBusyRemote}
                      onClick={() => void handleImportScanned(item, 'visuals')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                      {isBusyRemote ? 'Mengimpor...' : 'Upgrade Visual'}
                    </button>

                    <button
                      type="button"
                      disabled={isBusyRemote}
                      onClick={() => void handleImportScanned(item, 'editor')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                      Edit JSON
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Quick Import from Single Blogger URL */}
      <form
        onSubmit={handleImportSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-semibold text-slate-200 flex items-center gap-2">
            <Link2 className="w-3.5 h-3.5 text-cyan-400" />
            Impor 1 URL Artikel Lama Blogger menjadi JSON Terstruktur
          </label>
          <span className="text-[11px] text-slate-400">
            Mendukung simonmurd.com dan *.blogspot.com
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="url"
            value={importUrl}
            onChange={(e) => setImportUrl(e.target.value)}
            placeholder="https://www.simonmurd.com/2021/07/komputer-dan-jaringan-dasar-prinsip.html"
            className="flex-1 rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 font-mono"
          />
          <button
            type="submit"
            disabled={isImporting || !importUrl.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
          >
            {isImporting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                Mengonversi ke Rubrik...
              </>
            ) : (
              'Impor & Susun JSON'
            )}
          </button>
        </div>
        {importError && (
          <div className="text-xs text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{importError}</span>
          </div>
        )}
      </form>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul bab, mapel, atau label..."
            className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none pl-9 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'published', label: 'Tersinkron' },
              { id: 'needs_sync', label: 'Perlu Update' },
              { id: 'draft', label: 'Draft' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === f.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Structured Chapters List with Pro Blogger Score */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-200">Tidak ada bab yang cocok dengan filter.</p>
          <p className="text-xs text-slate-400">
            Ubah kata kunci pencarian atau buat bab materi baru untuk mulai menyusun konten.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 divide-y divide-slate-800/80 overflow-hidden">
          {filteredPosts.map((post) => {
            const isSelected = post.id === activePostId;
            const st = statusTextMap[post.status];
            const isBusy = busyPostId === post.id;
            const totalQuestions =
              post.ulangan_akhir.pilihan_ganda.length + post.ulangan_akhir.esai.length;
            const quickAudit = post.last_audit_report || buildProBloggerAuditReport(post);
            const scoreVal = post.last_audit_score ?? quickAudit.publicationScore;
            const scoreCls =
              scoreVal >= 85 ? 'text-emerald-400' : scoreVal >= 65 ? 'text-amber-400' : 'text-rose-400';
            const visualUpgradeCount = quickAudit.groupedIssues.visualsAndMedia.length;

            return (
              <div
                key={post.id}
                onClick={() => onSelectPost(post.id)}
                className={`p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer transition-colors ${
                  isSelected ? 'bg-slate-800/70' : 'hover:bg-slate-800/35'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-200">{post.meta.nomor_bab}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.meta.mapel}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-medium ${st.cls}`}>{st.label}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-bold tabular-nums ${scoreCls}`}>
                      Skor {scoreVal}/100
                    </span>
                    {visualUpgradeCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-300 font-medium">
                          {visualUpgradeCount} visual perlu perbaikan
                        </span>
                      </>
                    )}
                    {post.blogger_post_id && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          ID {post.blogger_post_id}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-white truncate">
                    {post.meta.judul_bab}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                    <span>{post.sub_bab.length} sub-bab</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.visual_assets.length} aset visual</span>
                    <span aria-hidden="true">·</span>
                    <span>{totalQuestions} soal evaluasi</span>
                    {post.blogger_url && (
                      <>
                        <span aria-hidden="true">·</span>
                        <a
                          href={post.blogger_url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-cyan-400 hover:underline"
                        >
                          Buka di Blogger
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    )}
                  </div>
                </div>

                <div
                  className="flex flex-wrap items-center gap-2 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {post.last_audit_report?.legacySnapshot && onOpenLegacyDiff && (
                    <button
                      type="button"
                      onClick={() => onOpenLegacyDiff(post)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                      Split Diff
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenQaAuditor(post.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Audit QA
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenEditor(post.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                    Edit
                  </button>

                  {hasAppsScript && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onPushPostToSheets(post)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Simpan Sheets
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setConfirmPublishPost(post)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {post.blogger_post_id ? 'Update Blogger' : 'Publish Blogger'}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy || posts.length <= 1}
                    onClick={() => setConfirmDeleteId(post.id)}
                    title={posts.length <= 1 ? 'Minimal 1 bab tersisa di studio' : 'Hapus bab'}
                    className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-rose-950/50 hover:border-rose-700/60 disabled:opacity-40 text-slate-400 hover:text-rose-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      </>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Konfirmasi Hapus Bab</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus bab ini dari penyimpanan studio
              {hasAppsScript ? ' dan Google Sheets' : ''}? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blogger Publish / Update Confirmation Modal */}
      {confirmPublishPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">
              {confirmPublishPost.blogger_post_id
                ? 'Konfirmasi Update In-Place Blogger'
                : 'Konfirmasi Publikasi ke Blogger'}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {confirmPublishPost.blogger_post_id ? (
                <>
                  Konten HTML baru untuk <strong>{confirmPublishPost.meta.judul_bab}</strong> akan
                  menimpa isi postingan ID <code className="text-cyan-300">{confirmPublishPost.blogger_post_id}</code> secara
                  langsung tanpa mengubah permalink URL.
                </>
              ) : (
                <>
                  Artikel <strong>{confirmPublishPost.meta.judul_bab}</strong> akan diterbitkan sebagai
                  postingan baru ke Blog ID{' '}
                  <code className="text-cyan-300">{settings.bloggerBlogId || '(belum diisi)'}</code>.
                </>
              )}
            </p>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmPublishPost(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmPublish()}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                {confirmPublishPost.blogger_post_id ? 'Update Sekarang' : 'Publikasikan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
