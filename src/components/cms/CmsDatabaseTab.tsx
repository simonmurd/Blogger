import React, { useEffect, useMemo, useState } from 'react';
import type {
  BloggerArchiveFeedSummary,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  FirebaseSyncStatus,
  ScannedBloggerPostItem,
} from '../../types/erlanggaCms';
import {
  buildSubjectGroupOptions,
  DEFAULT_DATABASE_FILTER_CRITERIA,
  enrichDatabasePosts,
  filterDatabasePosts,
  hasActiveDatabaseFilters,
  type ChapterPhaseFilter,
  type ChapterRangeFilter,
  type DatabaseBulkProgressState,
  type DatabaseFilterCriteria,
  type DatabaseStatusFilter,
  type UploadReadinessFilter,
} from '../../utils/databaseFilterHelper';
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
  RotateCcw,
  CheckSquare,
  Square,
  X,
} from 'lucide-react';
import { FaseFCatalogPanel } from './FaseFCatalogPanel';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  type FaseFCatalogChapter,
} from '../../data/tjktFaseFCatalog';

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
  onBulkPublishToBlogger?: (
    targetPosts: ErlanggaCmsPost[],
    onProgress?: (state: DatabaseBulkProgressState) => void
  ) => Promise<DatabaseBulkProgressState>;
  onBulkAuditQa?: (
    targetPosts: ErlanggaCmsPost[],
    onProgress?: (state: DatabaseBulkProgressState) => void
  ) => Promise<DatabaseBulkProgressState>;
  onOpenSettings: () => void;
  onScanBloggerBatch: (loadNextPage: boolean) => Promise<void>;
  onInspectScannedBloggerPost: (item: ScannedBloggerPostItem) => void;
  onImportScannedPostToStudio: (item: ScannedBloggerPostItem, target: 'editor' | 'visuals') => Promise<void>;
  onGenerateFaseFChapterAi: (
    item: FaseFCatalogChapter,
    options?: { openInEditor?: boolean }
  ) => Promise<ErlanggaCmsPost>;
  onCreateFaseFDraft: (item: FaseFCatalogChapter, openInEditor?: boolean) => Promise<void>;
  onEnqueueBookToBackground?: (bookNumber: 6 | 7 | 8) => Promise<void>;
  firebaseStatus: FirebaseSyncStatus;
  questionBankCount: number;
  onFirebaseSignIn: () => Promise<void>;
  isFetchingXmlFeed?: boolean;
  bloggerArchiveSummary?: BloggerArchiveFeedSummary | null;
  onFetchBloggerXmlFeed?: (blogUrl?: string, loadNextPage?: boolean) => Promise<void>;
  remasteringPostId?: string | null;
  onCreateNewPostFromLegacy?: (item: ScannedBloggerPostItem) => Promise<void>;
  onSendLegacyBatchToNewsroom?: (items: ScannedBloggerPostItem[]) => Promise<void>;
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
  onBulkPublishToBlogger,
  onBulkAuditQa,
  onOpenSettings,
  onScanBloggerBatch,
  onInspectScannedBloggerPost,
  onImportScannedPostToStudio,
  onGenerateFaseFChapterAi,
  onCreateFaseFDraft,
  onEnqueueBookToBackground,
  firebaseStatus,
  questionBankCount,
  onFirebaseSignIn,
  isFetchingXmlFeed = false,
  bloggerArchiveSummary = null,
  onFetchBloggerXmlFeed,
  remasteringPostId = null,
  onCreateNewPostFromLegacy,
  onSendLegacyBatchToNewsroom,
  onRemasterLegacyPost,
  onOpenLegacyDiff,
  isProducingFiveGate = false,
  onProduceFiveGateFromRaw,
}) => {
  const [dbSection, setDbSection] = useState<'studio' | 'fase_f_catalog'>('studio');
  const [filterCriteria, setFilterCriteria] = useState<DatabaseFilterCriteria>(
    DEFAULT_DATABASE_FILTER_CRITERIA
  );
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>([]);
  const [confirmBulkPublishPosts, setConfirmBulkPublishPosts] = useState<ErlanggaCmsPost[] | null>(
    null
  );
  const [bulkProgress, setBulkProgress] = useState<DatabaseBulkProgressState | null>(null);
  const [importUrl, setImportUrl] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmPublishPost, setConfirmPublishPost] = useState<ErlanggaCmsPost | null>(null);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [importingRemoteId, setImportingRemoteId] = useState<string | null>(null);
  const [xmlBlogUrl, setXmlBlogUrl] = useState('https://www.simonmurd.com');
  const [archiveSearchQuery, setArchiveSearchQuery] = useState('');
  const [archiveFilterMode, setArchiveFilterMode] = useState<'all' | 'below100' | 'pre_ai'>('all');
  const [archiveYearFilter, setArchiveYearFilter] = useState<string>('all');
  const [archiveVisibleLimit, setArchiveVisibleLimit] = useState<number>(40);
  const [selectedArchiveIds, setSelectedArchiveIds] = useState<string[]>([]);
  const [isSendingArchiveBatch, setIsSendingArchiveBatch] = useState<boolean>(false);

  const archiveYears = useMemo(() => {
    const yearMap = new Map<string, number>();
    for (const item of scannedBloggerPosts) {
      const y =
        item.publishedYear ||
        (typeof item.published === 'string' && /^\d{4}/.test(item.published)
          ? item.published.slice(0, 4)
          : 'Tanpa Tahun');
      yearMap.set(y, (yearMap.get(y) || 0) + 1);
    }
    return Array.from(yearMap.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year.localeCompare(a.year));
  }, [scannedBloggerPosts]);

  const computedArchiveStats = useMemo(() => {
    const fetchedCount = scannedBloggerPosts.length;
    const below100Count = scannedBloggerPosts.filter(
      (i) => (i.report?.publicationScore ?? 0) < 100
    ).length;
    const preAiCount = scannedBloggerPosts.filter((i) => {
      if (typeof i.isPreAiLegacy === 'boolean') return i.isPreAiLegacy;
      const yearNum = Number(i.publishedYear || (i.published || '').slice(0, 4));
      return (Number.isFinite(yearNum) && yearNum > 0 && yearNum <= 2024) || (i.report?.publicationScore ?? 0) < 95;
    }).length;
    return {
      totalResults: bloggerArchiveSummary?.totalResults || fetchedCount,
      fetchedCount,
      below100Count: bloggerArchiveSummary?.legacyBelow100Count ?? below100Count,
      preAiCount: bloggerArchiveSummary?.preAiCount ?? preAiCount,
      pagesFetched: bloggerArchiveSummary?.pagesFetched ?? (fetchedCount > 0 ? 1 : 0),
      hasMorePages: bloggerArchiveSummary?.hasMorePages ?? false,
    };
  }, [bloggerArchiveSummary, scannedBloggerPosts]);

  const filteredScannedPosts = useMemo(() => {
    const q = archiveSearchQuery.trim().toLowerCase();
    return scannedBloggerPosts.filter((item) => {
      const score = item.report?.publicationScore ?? 0;
      const year =
        item.publishedYear ||
        (typeof item.published === 'string' && /^\d{4}/.test(item.published)
          ? item.published.slice(0, 4)
          : 'Tanpa Tahun');
      if (archiveFilterMode === 'below100' && score >= 100) return false;
      if (archiveFilterMode === 'pre_ai') {
        const yearNum = Number(year);
        const isPre =
          typeof item.isPreAiLegacy === 'boolean'
            ? item.isPreAiLegacy
            : (Number.isFinite(yearNum) && yearNum > 0 && yearNum <= 2024) || score < 95;
        if (!isPre) return false;
      }
      if (archiveYearFilter !== 'all' && year !== archiveYearFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.bloggerPostId.toLowerCase().includes(q) ||
        (item.url || '').toLowerCase().includes(q) ||
        item.labels.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [archiveFilterMode, archiveSearchQuery, archiveYearFilter, scannedBloggerPosts]);

  const visibleScannedPosts = useMemo(
    () => filteredScannedPosts.slice(0, archiveVisibleLimit),
    [archiveVisibleLimit, filteredScannedPosts]
  );

  const toggleArchiveSelection = (bloggerPostId: string) => {
    setSelectedArchiveIds((prev) =>
      prev.includes(bloggerPostId)
        ? prev.filter((id) => id !== bloggerPostId)
        : [...prev, bloggerPostId]
    );
  };

  const handleSelectLowest5Archive = () => {
    const lowest = [...filteredScannedPosts]
      .filter((item) => (item.report?.publicationScore ?? 0) < 100)
      .sort((a, b) => (a.report?.publicationScore ?? 0) - (b.report?.publicationScore ?? 0))
      .slice(0, 5)
      .map((item) => item.bloggerPostId);
    setSelectedArchiveIds(lowest);
  };

  const handleSendSelectedToNewsroom = async () => {
    if (!onSendLegacyBatchToNewsroom || selectedArchiveIds.length === 0) return;
    const picked = scannedBloggerPosts.filter((item) =>
      selectedArchiveIds.includes(item.bloggerPostId)
    );
    if (picked.length === 0) return;
    setIsSendingArchiveBatch(true);
    try {
      await onSendLegacyBatchToNewsroom(picked);
      setSelectedArchiveIds([]);
    } finally {
      setIsSendingArchiveBatch(false);
    }
  };
  const [showRawFactory, setShowRawFactory] = useState(false);
  const [rawTitle, setRawTitle] = useState('');
  const [rawMapel, setRawMapel] = useState('Teknik Jaringan Komputer dan Telekomunikasi');
  const [rawMaterial, setRawMaterial] = useState('');
  const [rawError, setRawError] = useState<string | null>(null);

  const enrichedPosts = useMemo(() => enrichDatabasePosts(posts), [posts]);

  const subjectGroupOptions = useMemo(
    () => buildSubjectGroupOptions(enrichedPosts),
    [enrichedPosts]
  );

  const filteredEnrichedPosts = useMemo(
    () => filterDatabasePosts(enrichedPosts, filterCriteria),
    [enrichedPosts, filterCriteria]
  );

  const statusCounts = useMemo(() => {
    let published = 0;
    let needsSync = 0;
    let draft = 0;
    let readyUpload = 0;
    for (const item of enrichedPosts) {
      if (item.post.status === 'published') published += 1;
      else if (item.post.status === 'needs_sync') needsSync += 1;
      else draft += 1;
      if (item.isReadyToUpload) readyUpload += 1;
    }
    return {
      all: enrichedPosts.length,
      published,
      needs_sync: needsSync,
      draft,
      readyUpload,
    };
  }, [enrichedPosts]);

  // Prune stale selections if any chapter is removed
  useEffect(() => {
    const validIds = new Set(posts.map((p) => p.id));
    setSelectedChapterIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [posts]);

  const selectedIdSet = useMemo(() => new Set(selectedChapterIds), [selectedChapterIds]);

  const selectedEnrichedPosts = useMemo(
    () => enrichedPosts.filter((item) => selectedIdSet.has(item.post.id)),
    [enrichedPosts, selectedIdSet]
  );

  const selectedBreakdown = useMemo(() => {
    let publishNew = 0;
    let updateInPlace = 0;
    let below95 = 0;
    for (const item of selectedEnrichedPosts) {
      if (item.post.blogger_post_id) updateInPlace += 1;
      else publishNew += 1;
      if (item.effectiveScore < 95) below95 += 1;
    }
    return {
      total: selectedEnrichedPosts.length,
      publishNew,
      updateInPlace,
      below95,
    };
  }, [selectedEnrichedPosts]);

  const filteredReadyUploadPosts = useMemo(
    () => filteredEnrichedPosts.filter((item) => item.isReadyToUpload),
    [filteredEnrichedPosts]
  );

  const allFilteredSelected = useMemo(
    () =>
      filteredEnrichedPosts.length > 0 &&
      filteredEnrichedPosts.every((item) => selectedIdSet.has(item.post.id)),
    [filteredEnrichedPosts, selectedIdSet]
  );

  const updateFilter = <K extends keyof DatabaseFilterCriteria>(
    key: K,
    value: DatabaseFilterCriteria[K]
  ) => {
    setFilterCriteria((prev) => ({ ...prev, [key]: value }));
  };

  const resetAllFilters = () => {
    setFilterCriteria(DEFAULT_DATABASE_FILTER_CRITERIA);
  };

  const toggleChapterSelection = (postId: string) => {
    setSelectedChapterIds((prev) =>
      prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
  };

  const handleToggleSelectFiltered = () => {
    if (filteredEnrichedPosts.length === 0) return;
    if (allFilteredSelected) {
      const filteredIdSet = new Set(filteredEnrichedPosts.map((item) => item.post.id));
      setSelectedChapterIds((prev) => prev.filter((id) => !filteredIdSet.has(id)));
    } else {
      const merged = new Set(selectedChapterIds);
      for (const item of filteredEnrichedPosts) {
        merged.add(item.post.id);
      }
      setSelectedChapterIds(Array.from(merged));
    }
  };

  const handleSelectReadyUploadInFilter = () => {
    const readyIds = filteredReadyUploadPosts.map((item) => item.post.id);
    if (readyIds.length === 0) return;
    setSelectedChapterIds(readyIds);
  };

  const handleClearChapterSelection = () => {
    setSelectedChapterIds([]);
  };

  const handleStartBulkPublish = async () => {
    if (!confirmBulkPublishPosts || confirmBulkPublishPosts.length === 0 || !onBulkPublishToBlogger) {
      return;
    }
    const batch = confirmBulkPublishPosts;
    setConfirmBulkPublishPosts(null);
    const result = await onBulkPublishToBlogger(batch, (progress) => {
      setBulkProgress(progress);
    });
    if (result.failed === 0 && result.succeeded > 0) {
      const doneIds = new Set(batch.map((p) => p.id));
      setSelectedChapterIds((prev) => prev.filter((id) => !doneIds.has(id)));
    }
  };

  const handleRunBulkAudit = async () => {
    if (selectedEnrichedPosts.length === 0 || !onBulkAuditQa) return;
    const batch = selectedEnrichedPosts.map((item) => item.post);
    await onBulkAuditQa(batch, (progress) => {
      setBulkProgress(progress);
    });
  };

  const isBulkRunning = Boolean(bulkProgress?.running);
  const filtersActive = hasActiveDatabaseFilters(filterCriteria);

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
            Katalog Buku · Fase E &amp; F ({TJKT_FASE_F_BOOKS.length} Buku · {TJKT_FASE_F_CATALOG.length} Bab)
          </button>
        </div>
      </div>

      {dbSection === 'fase_f_catalog' ? (
        <FaseFCatalogPanel
          posts={posts}
          onGenerateChapterAi={onGenerateFaseFChapterAi}
          onCreateCatalogDraft={onCreateFaseFDraft}
          onOpenEditor={onOpenEditor}
          onEnqueueBookToBackground={onEnqueueBookToBackground}
          onPublishToBlogger={(post) => {
            setConfirmPublishPost(post);
            return Promise.resolve();
          }}
        />
      ) : (
      <>
      {/* Safe Read-Only Full Archive Scanner for Existing Live Blogger Articles */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              Arsip &amp; Audit Seluruh Postingan Lama Blogger (Produksi Jadi Postingan Baru)
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tarik seluruh arsip postingan dari XML feed{' '}
              <code className="text-cyan-300">{xmlBlogUrl}</code> (otomatis <code className="text-slate-300">max-results=500</code> + paginasi) atau Blogger API v3 ID{' '}
              <code className="text-cyan-300">{settings.bloggerBlogId || '216030142737289952'}</code>. Pilih artikel lama untuk diolah tim redaksi menjadi{' '}
              <strong className="text-emerald-300">postingan baru standar sekarang</strong> tanpa mengubah atau menghapus artikel lama di Blogger.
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
                  onClick={() => {
                    setArchiveVisibleLimit(40);
                    setSelectedArchiveIds([]);
                    void onFetchBloggerXmlFeed(xmlBlogUrl, false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetchingXmlFeed ? 'animate-spin' : ''}`} />
                  {isFetchingXmlFeed ? 'Menarik Semua Arsip...' : 'Tarik Seluruh Arsip XML (500/Hal)'}
                </button>
                {computedArchiveStats.hasMorePages && (
                  <button
                    type="button"
                    disabled={isFetchingXmlFeed || isScanningBloggerBatch}
                    onClick={() => void onFetchBloggerXmlFeed(xmlBlogUrl, true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg border border-emerald-800/70 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0"
                  >
                    Tarik Halaman Lanjutan
                  </button>
                )}
              </>
            )}

            {!bloggerConnected ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                Masuk OAuth Blogger
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isScanningBloggerBatch || isFetchingXmlFeed}
                  onClick={() => void onScanBloggerBatch(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScanningBloggerBatch ? 'animate-spin' : ''}`} />
                  {scannedBloggerPosts.length > 0 ? 'Muat Ulang API (5 Post)' : 'Pindai API v3 (5 Post)'}
                </button>
                {bloggerBatchNextToken && (
                  <button
                    type="button"
                    disabled={isScanningBloggerBatch}
                    onClick={() => void onScanBloggerBatch(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-lg border border-cyan-700/70 bg-cyan-950/50 hover:bg-cyan-900/50 disabled:opacity-50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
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
          <div className="space-y-3">
            {/* Archive Summary Metrics Bar (Zero static pills, crisp tabular numbers) */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/85 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs tabular-nums">
                <span className="text-slate-300">
                  Total Ditemukan di Blog:{' '}
                  <strong className="text-white">{computedArchiveStats.totalResults}</strong>
                </span>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <span className="text-slate-300">
                  Berhasil Ditarik:{' '}
                  <strong className="text-cyan-300">{computedArchiveStats.fetchedCount}</strong>
                </span>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <span className="text-slate-300">
                  Postingan Lama (Skor &lt; 100):{' '}
                  <strong className="text-amber-300">{computedArchiveStats.below100Count}</strong>
                </span>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <span className="text-slate-300">
                  Sebelum Era AI:{' '}
                  <strong className="text-rose-300">{computedArchiveStats.preAiCount}</strong>
                </span>
                <span className="text-slate-700" aria-hidden="true">·</span>
                <span className="text-slate-400">
                  {computedArchiveStats.pagesFetched} halaman feed
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectLowest5Archive}
                  className="px-2.5 py-1.5 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap"
                >
                  Pilih 5 Skor Terendah
                </button>
                {selectedArchiveIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedArchiveIds([])}
                    className="px-2.5 py-1.5 rounded-md border border-slate-800 bg-slate-950 hover:bg-slate-900 text-[11px] font-semibold text-slate-400 whitespace-nowrap"
                  >
                    Batal Pilih ({selectedArchiveIds.length})
                  </button>
                )}
                {onSendLegacyBatchToNewsroom && (
                  <button
                    type="button"
                    disabled={selectedArchiveIds.length === 0 || isSendingArchiveBatch}
                    onClick={() => void handleSendSelectedToNewsroom()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-xs font-semibold text-white whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {isSendingArchiveBatch
                      ? 'Mengirim ke Redaksi...'
                      : `Kirim ${selectedArchiveIds.length || ''} Terpilih ke Ruang Redaksi (Jadi Post Baru)`}
                  </button>
                )}
              </div>
            </div>

            {/* Archive Filter Controls: Search + Status Filter + Publication Year */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={archiveSearchQuery}
                  onChange={(e) => {
                    setArchiveSearchQuery(e.target.value);
                    setArchiveVisibleLimit(40);
                  }}
                  placeholder="Cari judul, ID, atau label arsip lama..."
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500"
                />
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
                {(
                  [
                    { id: 'all', label: `Semua (${scannedBloggerPosts.length})` },
                    { id: 'below100', label: `Skor < 100 (${computedArchiveStats.below100Count})` },
                    { id: 'pre_ai', label: `Arsip Lama (${computedArchiveStats.preAiCount})` },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setArchiveFilterMode(opt.id);
                      setArchiveVisibleLimit(40);
                    }}
                    className={`px-2.5 py-1.5 rounded-md text-[11px] font-semibold whitespace-nowrap transition-colors ${
                      archiveFilterMode === opt.id
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={archiveYearFilter}
                onChange={(e) => {
                  setArchiveYearFilter(e.target.value);
                  setArchiveVisibleLimit(40);
                }}
                aria-label="Filter Tahun Publikasi Arsip"
                className="rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-slate-200 tabular-nums"
              >
                <option value="all">Semua Tahun ({archiveYears.length})</option>
                {archiveYears.map((y) => (
                  <option key={y.year} value={y.year}>
                    Tahun {y.year} ({y.count} post)
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/75 divide-y divide-slate-800/80 overflow-hidden">
              {visibleScannedPosts.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Tidak ada arsip postingan Blogger yang cocok dengan filter tahun atau pencarian saat ini.
                </div>
              ) : (
                visibleScannedPosts.map((item) => {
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
                  const isSelectedArchive = selectedArchiveIds.includes(item.bloggerPostId);
                  const pubYear =
                    item.publishedYear ||
                    (typeof item.published === 'string' && /^\d{4}/.test(item.published)
                      ? item.published.slice(0, 4)
                      : '—');
                  const matchedRemaster = item.remasteredPostId
                    ? posts.find((p) => p.id === item.remasteredPostId)
                    : undefined;
                  const isRemastering = remasteringPostId === item.bloggerPostId;

                  return (
                    <div
                      key={item.bloggerPostId}
                      className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                        isSelectedArchive ? 'bg-blue-950/25' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <input
                          type="checkbox"
                          checked={isSelectedArchive}
                          onChange={() => toggleArchiveSelection(item.bloggerPostId)}
                          aria-label={`Pilih ${item.title} untuk diproduksi jadi postingan baru`}
                          className="mt-1 h-4 w-4 rounded border-slate-600 bg-slate-900 text-blue-500 focus:ring-blue-500 shrink-0 cursor-pointer"
                        />
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className={`font-bold tabular-nums ${scoreCls}`}>
                              Skor {score}/100
                            </span>
                            <span className="text-slate-600" aria-hidden="true">·</span>
                            <span className="font-semibold text-cyan-300 tabular-nums">
                              Tahun {pubYear}
                            </span>
                            <span className="text-slate-600" aria-hidden="true">·</span>
                            <span className="font-mono text-[11px] text-slate-400">
                              ID {item.bloggerPostId}
                            </span>
                            {item.isPreAiLegacy && (
                              <>
                                <span className="text-slate-600" aria-hidden="true">·</span>
                                <span className="text-amber-300 font-semibold">Arsip Lama</span>
                              </>
                            )}
                            {upgradeImgCount > 0 && (
                              <>
                                <span className="text-slate-600" aria-hidden="true">·</span>
                                <span className="text-rose-300 font-semibold">
                                  {upgradeImgCount} gambar perlu upgrade
                                </span>
                              </>
                            )}
                            {compressImgCount > 0 && (
                              <>
                                <span className="text-slate-600" aria-hidden="true">·</span>
                                <span className="text-amber-300 font-semibold">
                                  {compressImgCount} gambar perlu kompresi
                                </span>
                              </>
                            )}
                            {upgradeImgCount === 0 && compressImgCount === 0 && (
                              <>
                                <span className="text-slate-600" aria-hidden="true">·</span>
                                <span className="text-emerald-400 font-semibold">Media OK</span>
                              </>
                            )}
                          </div>

                          <div className="text-sm font-bold text-white truncate">{item.title}</div>
                          <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2">
                            <span>{item.report.mediaAudit.length} media</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {item.report.groupedIssues.contentAndSeo.length} catatan SEO/struktur
                            </span>
                            {matchedRemaster && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-300 font-semibold">
                                  Sudah dibuat edisi baru ({matchedRemaster.last_audit_score ?? 0}/100)
                                </span>
                              </>
                            )}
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
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 pl-7 lg:pl-0">
                        {onCreateNewPostFromLegacy ? (
                          <button
                            type="button"
                            disabled={isRemastering || isBusyRemote}
                            onClick={() => void onCreateNewPostFromLegacy(item)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                          >
                            {isRemastering ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                Memproduksi...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                {matchedRemaster ? 'Buat Edisi Baru Lagi' : 'Jadikan Post Baru (Arsip Utuh)'}
                              </>
                            )}
                          </button>
                        ) : (
                          onRemasterLegacyPost && (
                            <button
                              type="button"
                              disabled={isRemastering || isBusyRemote}
                              onClick={() => void onRemasterLegacyPost(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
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
                          )
                        )}

                        {matchedRemaster && onOpenLegacyDiff && (
                          <button
                            type="button"
                            onClick={() => onOpenLegacyDiff(matchedRemaster)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-emerald-700/70 bg-emerald-950/40 hover:bg-emerald-900/50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0"
                          >
                            <GitCompare className="w-3.5 h-3.5" />
                            Split Diff
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onInspectScannedBloggerPost(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Audit Lengkap
                        </button>

                        <button
                          type="button"
                          disabled={isBusyRemote}
                          onClick={() => void handleImportScanned(item, 'editor')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                          Edit JSON
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {filteredScannedPosts.length > visibleScannedPosts.length && (
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="tabular-nums">
                  Menampilkan {visibleScannedPosts.length} dari {filteredScannedPosts.length} arsip terfilter
                </span>
                <button
                  type="button"
                  onClick={() => setArchiveVisibleLimit((prev) => prev + 40)}
                  className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200"
                >
                  Tampilkan +40 Berikutnya
                </button>
              </div>
            )}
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

      {/* Filter Kelompok & Pencarian Multi-Kriteria */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterCriteria.searchQuery}
              onChange={(e) => updateFilter('searchQuery', e.target.value)}
              placeholder="Cari judul bab, nomor bab, mapel, buku, label, atau ID Blogger..."
              className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none pl-9 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
            {(
              [
                { id: 'all', label: 'Semua', count: statusCounts.all },
                { id: 'published', label: 'Tersinkron', count: statusCounts.published },
                { id: 'needs_sync', label: 'Perlu Update', count: statusCounts.needs_sync },
                { id: 'draft', label: 'Draft', count: statusCounts.draft },
              ] as Array<{ id: DatabaseStatusFilter; label: string; count: number }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => updateFilter('statusFilter', f.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 tabular-nums transition-colors ${
                  filterCriteria.statusFilter === f.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Criteria Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor="db-filter-subject"
              className="block text-[11px] font-medium text-slate-400"
            >
              Mata Pelajaran / Buku
            </label>
            <select
              id="db-filter-subject"
              value={filterCriteria.subjectGroup}
              onChange={(e) => updateFilter('subjectGroup', e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-slate-100"
            >
              <option value="all">Semua Mata Pelajaran / Buku ({posts.length})</option>
              {subjectGroupOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="db-filter-phase"
              className="block text-[11px] font-medium text-slate-400"
            >
              Fase / Jenjang
            </label>
            <select
              id="db-filter-phase"
              value={filterCriteria.phaseFilter}
              onChange={(e) => updateFilter('phaseFilter', e.target.value as ChapterPhaseFilter)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-slate-100"
            >
              <option value="all">Semua Fase</option>
              <option value="fase_e">Fase E (Kelas X)</option>
              <option value="fase_f">Fase F (Kelas XI–XII)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="db-filter-range"
              className="block text-[11px] font-medium text-slate-400"
            >
              Rentang Nomor Bab
            </label>
            <select
              id="db-filter-range"
              value={filterCriteria.chapterRange}
              onChange={(e) => updateFilter('chapterRange', e.target.value as ChapterRangeFilter)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-slate-100"
            >
              <option value="all">Semua Rentang Bab</option>
              <option value="1-5">Bab 1–5</option>
              <option value="6-10">Bab 6–10</option>
              <option value="11+">Bab 11+</option>
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="db-filter-readiness"
              className="block text-[11px] font-medium text-slate-400"
            >
              Kesiapan Upload & Skor Audit
            </label>
            <select
              id="db-filter-readiness"
              value={filterCriteria.readinessFilter}
              onChange={(e) =>
                updateFilter('readinessFilter', e.target.value as UploadReadinessFilter)
              }
              className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-slate-100"
            >
              <option value="all">Semua Kesiapan</option>
              <option value="ready_upload">
                Siap Upload (Skor &gt;= 95 &amp; Belum Tersinkron) ({statusCounts.readyUpload})
              </option>
              <option value="below_95">Skor &lt; 95 / Perlu Perbaikan</option>
              <option value="draft_local">Draft Lokal</option>
              <option value="new_from_legacy">Edisi Baru dari Arsip</option>
            </select>
          </div>
        </div>

        {/* Bulk Selection & Group Action Toolbar */}
        <div className="pt-3 border-t border-slate-800/90 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-300 tabular-nums">
            <span>
              Menampilkan <strong className="text-white">{filteredEnrichedPosts.length}</strong> dari{' '}
              <strong className="text-white">{posts.length}</strong> bab
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className={selectedBreakdown.total > 0 ? 'text-blue-300 font-semibold' : 'text-slate-400'}>
              {selectedBreakdown.total} dipilih
            </span>
            {selectedBreakdown.total > 0 && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-emerald-300">{selectedBreakdown.publishNew} Publish Baru</span>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-cyan-300">{selectedBreakdown.updateInPlace} Update In-Place</span>
                {selectedBreakdown.below95 > 0 && (
                  <>
                    <span className="text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-amber-300">
                      {selectedBreakdown.below95} skor &lt; 95
                    </span>
                  </>
                )}
              </>
            )}
            {filtersActive && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Filter
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={filteredEnrichedPosts.length === 0 || isBulkRunning}
              onClick={handleToggleSelectFiltered}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-950 hover:bg-slate-800 disabled:opacity-45 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
            >
              {allFilteredSelected ? (
                <CheckSquare className="w-3.5 h-3.5 text-blue-400" />
              ) : (
                <Square className="w-3.5 h-3.5 text-slate-400" />
              )}
              {allFilteredSelected
                ? 'Batal Pilih Hasil Filter'
                : `Pilih Hasil Filter (${filteredEnrichedPosts.length})`}
            </button>

            <button
              type="button"
              disabled={filteredReadyUploadPosts.length === 0 || isBulkRunning}
              onClick={handleSelectReadyUploadInFilter}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-800/70 bg-emerald-950/35 hover:bg-emerald-900/45 disabled:opacity-45 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Pilih Siap Upload ({filteredReadyUploadPosts.length})
            </button>

            {selectedBreakdown.total > 0 && (
              <button
                type="button"
                disabled={isBulkRunning}
                onClick={handleClearChapterSelection}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 disabled:opacity-45 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                Bersihkan
              </button>
            )}

            {onBulkAuditQa && (
              <button
                type="button"
                disabled={selectedBreakdown.total === 0 || isBulkRunning}
                onClick={() => void handleRunBulkAudit()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cyan-800/70 bg-cyan-950/40 hover:bg-cyan-900/50 disabled:opacity-45 text-xs font-semibold text-cyan-200 whitespace-nowrap shrink-0 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                Audit QA Kelompok ({selectedBreakdown.total})
              </button>
            )}

            {onBulkPublishToBlogger && (
              <button
                type="button"
                disabled={selectedBreakdown.total === 0 || isBulkRunning}
                onClick={() =>
                  setConfirmBulkPublishPosts(selectedEnrichedPosts.map((item) => item.post))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Publish / Update Kelompok ({selectedBreakdown.total})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Inline Bulk Progress & Completion Report */}
      {bulkProgress && (
        <div
          className={`rounded-xl border p-4 space-y-3 ${
            bulkProgress.running
              ? 'border-blue-800/70 bg-blue-950/25'
              : bulkProgress.failed > 0
                ? 'border-amber-800/70 bg-amber-950/20'
                : 'border-emerald-800/70 bg-emerald-950/20'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              {bulkProgress.running ? (
                <RefreshCw className="w-4 h-4 text-blue-400 animate-spin shrink-0" />
              ) : bulkProgress.failed > 0 ? (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">
                  {bulkProgress.kind === 'publish'
                    ? bulkProgress.running
                      ? 'Mengunggah Kelompok Bab ke Blogger...'
                      : 'Laporan Upload Kelompok ke Blogger'
                    : bulkProgress.running
                      ? 'Menjalankan Audit QA AI Kelompok...'
                      : 'Laporan Audit QA AI Kelompok'}
                </p>
                <p className="text-[11px] text-slate-300 tabular-nums truncate">
                  Progres {bulkProgress.completed}/{bulkProgress.total} bab · Berhasil{' '}
                  {bulkProgress.succeeded}
                  {bulkProgress.kind === 'publish'
                    ? ` (${bulkProgress.publishedNewCount ?? 0} Publish Baru, ${bulkProgress.updatedInPlaceCount ?? 0} Update In-Place)`
                    : ''}
                  {bulkProgress.failed > 0 ? ` · Gagal ${bulkProgress.failed}` : ''}
                  {bulkProgress.running && bulkProgress.currentTitle
                    ? ` · Sedang memproses: ${bulkProgress.currentTitle}`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {bulkProgress.syncedToFirestore && (
                <span className="text-[11px] font-medium text-emerald-300 whitespace-nowrap">
                  Tersinkron otomatis ke Firestore ({firebaseStatus.firestoreProjectId || 'eco-pilot-22w8r'})
                </span>
              )}
              {!bulkProgress.running && (
                <button
                  type="button"
                  onClick={() => setBulkProgress(null)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 text-[11px] font-semibold text-slate-200 whitespace-nowrap shrink-0"
                >
                  <X className="w-3 h-3" />
                  Tutup
                </button>
              )}
            </div>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                bulkProgress.failed > 0 && !bulkProgress.running
                  ? 'bg-amber-400'
                  : bulkProgress.running
                    ? 'bg-blue-500'
                    : 'bg-emerald-500'
              }`}
              style={{
                width: `${
                  bulkProgress.total > 0
                    ? Math.min(100, Math.round((bulkProgress.completed / bulkProgress.total) * 100))
                    : 0
                }%`,
              }}
            />
          </div>

          {bulkProgress.errors.length > 0 && (
            <div className="rounded-lg border border-rose-900/60 bg-slate-950/70 p-3 space-y-1.5">
              <p className="text-[11px] font-semibold text-rose-300">
                Detail kendala ({bulkProgress.errors.length} bab):
              </p>
              <ul className="space-y-1 text-[11px] text-slate-300">
                {bulkProgress.errors.map((err) => (
                  <li key={`${err.chapterId}-${err.message}`} className="leading-relaxed">
                    <strong className="text-slate-100">{err.title}:</strong> {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Structured Chapters List with Pro Blogger Score */}
      {filteredEnrichedPosts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-slate-900/50 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-200">Tidak ada bab yang cocok dengan filter.</p>
          <p className="text-xs text-slate-400">
            Ubah kriteria kelompok, kata kunci pencarian, atau reset filter untuk melihat seluruh bab.
          </p>
          {filtersActive && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Semua Filter
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 divide-y divide-slate-800/80 overflow-hidden">
          {filteredEnrichedPosts.map((item) => {
            const { post, effectiveScore, visualUpgradeCount, subjectGroupLabel, phaseLabel, isReadyToUpload } = item;
            const isSelected = post.id === activePostId;
            const isChecked = selectedIdSet.has(post.id);
            const st = statusTextMap[post.status];
            const isBusy = busyPostId === post.id || isBulkRunning;
            const totalQuestions =
              post.ulangan_akhir.pilihan_ganda.length + post.ulangan_akhir.esai.length;
            const scoreCls =
              effectiveScore >= 95
                ? 'text-emerald-400'
                : effectiveScore >= 75
                  ? 'text-amber-400'
                  : 'text-rose-400';

            return (
              <div
                key={post.id}
                onClick={() => onSelectPost(post.id)}
                className={`p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-blue-950/30 hover:bg-blue-950/40'
                    : isSelected
                      ? 'bg-slate-800/70'
                      : 'hover:bg-slate-800/35'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="pt-0.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isBulkRunning}
                      onChange={() => toggleChapterSelection(post.id)}
                      aria-label={`Pilih ${post.meta.nomor_bab} ${post.meta.judul_bab}`}
                      className="h-4 w-4 rounded border-slate-600 bg-slate-950 text-blue-600 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-200">{post.meta.nomor_bab}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-300 font-medium">{subjectGroupLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phaseLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${st.cls}`}>{st.label}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-bold tabular-nums ${scoreCls}`}>
                        Skor {effectiveScore}/100
                      </span>
                      {isReadyToUpload && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-300">Siap Upload</span>
                        </>
                      )}
                      {visualUpgradeCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-medium">
                            {visualUpgradeCount} visual perlu perbaikan
                          </span>
                        </>
                      )}
                      {post.meta.edition_mode === 'new_from_legacy' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-emerald-300">
                            Edisi Baru dari Arsip Lama (Publish = Post Baru)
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
                      {post.meta.edition_mode === 'new_from_legacy' && post.meta.legacy_source_url && (
                        <>
                          <span aria-hidden="true">·</span>
                          <a
                            href={post.meta.legacy_source_url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-emerald-400 hover:underline"
                          >
                            Arsip Asli Utuh
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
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
                </div>

                <div
                  className="flex flex-wrap items-center gap-2 shrink-0 pl-7 lg:pl-0"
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

      {/* Bulk Blogger Publish / Update Confirmation Modal */}
      {confirmBulkPublishPosts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">
                Konfirmasi Upload Kelompok ke Blogger ({confirmBulkPublishPosts.length} Bab)
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed tabular-nums">
                Target Blog ID:{' '}
                <code className="text-cyan-300">{settings.bloggerBlogId || '(belum diisi)'}</code> ·{' '}
                <strong className="text-emerald-300">{selectedBreakdown.publishNew} Publish Baru</strong>{' '}
                ·{' '}
                <strong className="text-cyan-300">{selectedBreakdown.updateInPlace} Update In-Place</strong>
                . Status Blogger &amp; URL hasil upload otomatis disinkronkan ke Firebase Firestore (
                <code className="text-slate-200">{firebaseStatus.firestoreProjectId || 'eco-pilot-22w8r'}</code>).
              </p>
            </div>

            {!bloggerConnected && (
              <div className="rounded-lg border border-rose-800/70 bg-rose-950/35 p-3 text-xs text-rose-200 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    Token OAuth Google Blogger belum aktif. Hubungkan akun Blogger terlebih dahulu pada tab Bank Soal &amp; Koneksi.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmBulkPublishPosts(null);
                    onOpenSettings();
                  }}
                  className="px-2.5 py-1 rounded-md bg-rose-700 hover:bg-rose-600 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  Buka Koneksi
                </button>
              </div>
            )}

            {selectedBreakdown.below95 > 0 && (
              <div className="rounded-lg border border-amber-800/70 bg-amber-950/30 p-3 text-xs text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Terdapat <strong className="tabular-nums">{selectedBreakdown.below95}</strong> bab terpilih dengan skor audit di bawah 95/100. Anda tetap dapat melanjutkan atau jalankan Audit QA / perbaikan terlebih dahulu.
                </span>
              </div>
            )}

            <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-800 bg-slate-950/80 divide-y divide-slate-800/80">
              {confirmBulkPublishPosts.map((p) => (
                <div
                  key={p.id}
                  className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-slate-200 truncate">
                    <strong className="text-slate-100">{p.meta.nomor_bab}</strong> — {p.meta.judul_bab}
                  </span>
                  <span
                    className={`font-semibold whitespace-nowrap shrink-0 ${
                      p.blogger_post_id ? 'text-cyan-300' : 'text-emerald-300'
                    }`}
                  >
                    {p.blogger_post_id ? 'Update In-Place' : 'Publish Baru'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmBulkPublishPosts(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!bloggerConnected || !settings.bloggerBlogId.trim()}
                onClick={() => void handleStartBulkPublish()}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-xs font-semibold text-white"
              >
                Publish &amp; Update Sekarang ({confirmBulkPublishPosts.length} Bab)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
