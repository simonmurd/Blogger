import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  FilePlus2,
  Loader2,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  TJKT_FASE_F_BOOKS,
  TJKT_FASE_F_CATALOG,
  getBookMeta,
  matchCatalogItemToPost,
  type FaseFBookNumber,
  type FaseFCatalogChapter,
} from '../../data/tjktFaseFCatalog';
import type { ErlanggaCmsPost } from '../../types/erlanggaCms';

interface FaseFCatalogPanelProps {
  posts: ErlanggaCmsPost[];
  onGenerateChapterAi: (
    item: FaseFCatalogChapter,
    options?: { openInEditor?: boolean }
  ) => Promise<ErlanggaCmsPost>;
  onCreateCatalogDraft: (item: FaseFCatalogChapter, openInEditor?: boolean) => Promise<void>;
  onOpenEditor: (postId: string) => void;
  onPublishToBlogger: (post: ErlanggaCmsPost) => Promise<void>;
  onEnqueueBookToBackground?: (bookNumber: 6 | 7 | 8) => Promise<void>;
}

export const FaseFCatalogPanel: React.FC<FaseFCatalogPanelProps> = ({
  posts,
  onGenerateChapterAi,
  onCreateCatalogDraft,
  onOpenEditor,
  onPublishToBlogger,
  onEnqueueBookToBackground,
}) => {
  const [selectedBook, setSelectedBook] = useState<'all' | FaseFBookNumber>(8);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [busyChapterId, setBusyChapterId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<{
    active: boolean;
    bookNumber: FaseFBookNumber;
    currentTitle: string;
    completed: number;
    total: number;
    failedCount: number;
    phaseLabel?: string;
  } | null>(null);
  const [retryQueueItems, setRetryQueueItems] = useState<
    Array<{ item: FaseFCatalogChapter; error: string }>
  >([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const cancelBatchRef = useRef(false);

  const chapterMatches = useMemo(() => {
    const map = new Map<string, ErlanggaCmsPost | null>();
    for (const item of TJKT_FASE_F_CATALOG) {
      map.set(item.id, matchCatalogItemToPost(item, posts));
    }
    return map;
  }, [posts]);

  const totalCompletedCount = useMemo(() => {
    let count = 0;
    for (const item of TJKT_FASE_F_CATALOG) {
      if (chapterMatches.get(item.id)) count += 1;
    }
    return count;
  }, [chapterMatches]);

  const bookCounts = useMemo(() => {
    return TJKT_FASE_F_BOOKS.map((book) => {
      const chapters = TJKT_FASE_F_CATALOG.filter((c) => c.bookNumber === book.bookNumber);
      const ready = chapters.filter((c) => Boolean(chapterMatches.get(c.id))).length;
      return {
        bookNumber: book.bookNumber,
        total: chapters.length,
        ready,
      };
    });
  }, [chapterMatches]);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TJKT_FASE_F_CATALOG.filter((item) => {
      if (selectedBook !== 'all' && item.bookNumber !== selectedBook) return false;
      const matched = chapterMatches.get(item.id);
      if (onlyMissing && matched) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.focus.toLowerCase().includes(q) ||
        item.bookTitle.toLowerCase().includes(q) ||
        item.nomorBab.toLowerCase().includes(q) ||
        item.labels.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [chapterMatches, onlyMissing, searchQuery, selectedBook]);

  const activeBookMeta = selectedBook === 'all' ? null : getBookMeta(selectedBook);
  const missingInSelectedBook = useMemo(() => {
    if (selectedBook === 'all') {
      return TJKT_FASE_F_CATALOG.filter((c) => !chapterMatches.get(c.id));
    }
    return TJKT_FASE_F_CATALOG.filter(
      (c) => c.bookNumber === selectedBook && !chapterMatches.get(c.id)
    );
  }, [chapterMatches, selectedBook]);

  const handleSingleGenerateAi = async (item: FaseFCatalogChapter, openInEditor: boolean) => {
    setActionError(null);
    setBusyChapterId(item.id);
    try {
      await onGenerateChapterAi(item, { openInEditor });
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Gagal membuat artikel AI.');
    } finally {
      setBusyChapterId(null);
    }
  };

  const handleSingleDraft = async (item: FaseFCatalogChapter) => {
    setActionError(null);
    setBusyChapterId(item.id);
    try {
      await onCreateCatalogDraft(item, true);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Gagal membuat draf.');
    } finally {
      setBusyChapterId(null);
    }
  };

  const runBatchQueue = async (
    queue: FaseFCatalogChapter[],
    bookNum: FaseFBookNumber
  ) => {
    if (queue.length === 0) return;

    setActionError(null);
    setRetryQueueItems([]);
    cancelBatchRef.current = false;
    setBatchProgress({
      active: true,
      bookNumber: bookNum,
      currentTitle: queue[0].title,
      completed: 0,
      total: queue.length,
      failedCount: 0,
      phaseLabel: 'Putaran Utama (4x Auto-Retry Lintas Provider)',
    });

    let completed = 0;
    const firstPassFailures: Array<{ item: FaseFCatalogChapter; error: string }> = [];

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      if (cancelBatchRef.current) break;
      setBusyChapterId(item.id);
      setBatchProgress((prev) =>
        prev
          ? {
              ...prev,
              currentTitle: `${item.nomorBab}: ${item.title}`,
              phaseLabel: 'Menyusun + Jeda Aman Lintas Provider',
            }
          : null
      );
      try {
        await onGenerateChapterAi(item, { openInEditor: false });
        completed += 1;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Kesalahan jaringan AI';
        firstPassFailures.push({ item, error: msg });
        setActionError(
          `[Buku ${item.bookNumber} - ${item.nomorBab}] Masuk Antrean Ulang (${msg}). Melanjutkan otomatis ke bab berikutnya...`
        );
      } finally {
        setBusyChapterId(null);
        setBatchProgress((prev) =>
          prev
            ? { ...prev, completed, failedCount: firstPassFailures.length }
            : null
        );
      }

      if (i < queue.length - 1 && !cancelBatchRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
      }
    }

    // Automatic 1-pass Recovery over Retry Queue without stopping earlier book progress
    let remainingFailures = firstPassFailures;
    if (firstPassFailures.length > 0 && !cancelBatchRef.current) {
      setBatchProgress((prev) =>
        prev
          ? {
              ...prev,
              phaseLabel: `Pemulihan Otomatis (${firstPassFailures.length} bab Antrean Ulang)...`,
              currentTitle: `Jeda aman 3 detik sebelum mengulang ${firstPassFailures.length} bab...`,
            }
          : null
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const stillFailed: Array<{ item: FaseFCatalogChapter; error: string }> = [];
      for (let r = 0; r < firstPassFailures.length; r++) {
        const failed = firstPassFailures[r];
        if (cancelBatchRef.current) {
          stillFailed.push(failed);
          continue;
        }
        setBusyChapterId(failed.item.id);
        setBatchProgress((prev) =>
          prev
            ? {
                ...prev,
                currentTitle: `[Pemulihan] ${failed.item.nomorBab}: ${failed.item.title}`,
              }
            : null
        );
        try {
          await onGenerateChapterAi(failed.item, { openInEditor: false });
          completed += 1;
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Masih gagal pada pemulihan otomatis';
          stillFailed.push({ item: failed.item, error: msg });
        } finally {
          setBusyChapterId(null);
          setBatchProgress((prev) =>
            prev
              ? { ...prev, completed, failedCount: stillFailed.length }
              : null
          );
        }
        if (r < firstPassFailures.length - 1 && !cancelBatchRef.current) {
          await new Promise((resolve) => setTimeout(resolve, 2500));
        }
      }
      remainingFailures = stillFailed;
    }

    setRetryQueueItems(remainingFailures);
    if (remainingFailures.length === 0 && firstPassFailures.length > 0) {
      setActionError(null);
    } else if (remainingFailures.length > 0) {
      setActionError(
        `${remainingFailures.length} bab masuk Antrean Ulang setelah putaran pemulihan otomatis. Anda dapat mencoba ulang khusus bab yang gagal di bawah.`
      );
    }

    setBatchProgress(null);
  };

  const handleBatchGenerateBook = async (bookNum: FaseFBookNumber) => {
    const queue = TJKT_FASE_F_CATALOG.filter(
      (c) => c.bookNumber === bookNum && !chapterMatches.get(c.id)
    );
    await runBatchQueue(queue, bookNum);
  };

  const handleRetryQueuedChapters = async () => {
    if (retryQueueItems.length === 0) return;
    const itemsToRetry = retryQueueItems.map((r) => r.item);
    await runBatchQueue(itemsToRetry, itemsToRetry[0].bookNumber);
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/85 p-5 space-y-5">
      {/* Header & Overall Fase F Progress */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
            Katalog Buku Kurikulum Fase E &amp; Fase F ({TJKT_FASE_F_BOOKS.length} Buku ·{' '}
            {TJKT_FASE_F_CATALOG.length} Artikel Bab)
          </h3>
          <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
            <span>
              Progres tersusun di studio:{' '}
              <strong className="text-slate-100 tabular-nums">
                {totalCompletedCount} / {TJKT_FASE_F_CATALOG.length} bab
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>Setiap bab disiapkan granular sebagai 1 artikel mendalam siap tayang ke simonmurd.com</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyMissing((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              onlyMissing
                ? 'border-cyan-600 bg-cyan-950/60 text-cyan-200'
                : 'border-slate-700 bg-slate-950 text-slate-300 hover:text-white'
            }`}
          >
            {onlyMissing ? 'Menampilkan Belum Dibuat' : 'Saring Belum Dibuat'}
          </button>

          {selectedBook !== 'all' && missingInSelectedBook.length > 0 && !batchProgress && (
            <>
              {(selectedBook === 6 || selectedBook === 7 || selectedBook === 8) &&
                onEnqueueBookToBackground && (
                  <button
                    type="button"
                    disabled={Boolean(busyChapterId)}
                    onClick={() => void onEnqueueBookToBackground(selectedBook)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-700/80 bg-emerald-950/40 hover:bg-emerald-900/50 disabled:opacity-50 text-xs font-semibold text-emerald-200 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Antrekan di Latar Belakang
                  </button>
                )}
              <button
                type="button"
                disabled={Boolean(busyChapterId)}
                onClick={() => void handleBatchGenerateBook(selectedBook)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {selectedBook === 8
                  ? `Produksi Sisa Buku 8 · KKA Fase F Umum (${missingInSelectedBook.length} Bab)`
                  : selectedBook === 7
                  ? `Produksi Sisa Buku 7 · Dasar TJKT Fase E (${missingInSelectedBook.length} Bab)`
                  : selectedBook === 6
                  ? `Generate Sisa Buku 6 · KKA - TKJ (${missingInSelectedBook.length} Bab)`
                  : `Generate Sisa Buku ${selectedBook} (${missingInSelectedBook.length} Bab)`}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Book Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
        <button
          type="button"
          onClick={() => setSelectedBook('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
            selectedBook === 'all'
              ? 'bg-blue-600 text-white'
              : 'text-slate-400 hover:text-white hover:bg-slate-900'
          }`}
        >
          Semua Buku{' '}
          <span className="tabular-nums">
            ({totalCompletedCount}/{TJKT_FASE_F_CATALOG.length})
          </span>
        </button>

        {TJKT_FASE_F_BOOKS.map((book) => {
          const cnt = bookCounts.find((c) => c.bookNumber === book.bookNumber);
          const isActive = selectedBook === book.bookNumber;
          const shortTabLabel =
            book.bookNumber === 8
              ? 'Buku 8 · KKA Umum'
              : book.bookNumber === 7
              ? 'Buku 7 · Dasar TJKT Fase E'
              : book.bookNumber === 6
              ? 'Buku 6 · KKA TKJ'
              : `Buku ${book.bookNumber}`;
          return (
            <button
              key={book.id}
              type="button"
              onClick={() => setSelectedBook(book.bookNumber)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? book.bookNumber === 8
                    ? 'bg-violet-600 text-white'
                    : book.bookNumber === 7
                    ? 'bg-emerald-600 text-white'
                    : 'bg-blue-600 text-white'
                  : book.bookNumber === 8
                  ? 'text-violet-300 hover:text-white hover:bg-violet-950/60'
                  : book.bookNumber === 7
                  ? 'text-emerald-300 hover:text-white hover:bg-emerald-950/60'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {shortTabLabel}{' '}
              <span className="tabular-nums opacity-85">
                ({cnt?.ready || 0}/{cnt?.total || 0})
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Book Description & Batch Progress */}
      {activeBookMeta && (
        <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs text-cyan-400 font-semibold">
              Buku {activeBookMeta.bookNumber} · {activeBookMeta.gradeLabel} · Label:{' '}
              <span className="text-slate-200">{activeBookMeta.primaryLabel}</span>
            </div>
            <h4 className="text-sm font-bold text-white">{activeBookMeta.title}</h4>
            <p className="text-xs text-slate-400 leading-relaxed">{activeBookMeta.summary}</p>
          </div>
        </div>
      )}

      {batchProgress && (
        <div className="rounded-lg border border-cyan-800/70 bg-cyan-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-cyan-200 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              Menyusun artikel AI Buku {batchProgress.bookNumber} ({batchProgress.completed}/
              {batchProgress.total} selesai) · {batchProgress.phaseLabel || 'Berjalan'}
            </div>
            <div className="text-xs text-slate-300">{batchProgress.currentTitle}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              cancelBatchRef.current = true;
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-700/70 bg-rose-950/60 hover:bg-rose-900/60 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0"
          >
            <Square className="w-3 h-3 fill-current" />
            Hentikan Antrean
          </button>
        </div>
      )}

      {retryQueueItems.length > 0 && !batchProgress && (
        <div className="rounded-lg border border-amber-800/70 bg-amber-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 text-xs">
            <div className="font-bold text-amber-200">
              Antrean Ulang (Retry Queue · {retryQueueItems.length} bab)
            </div>
            <div className="text-amber-300/90">
              {retryQueueItems.map((r) => `Buku ${r.item.bookNumber} ${r.item.nomorBab}`).join(', ')}
            </div>
          </div>
          <button
            type="button"
            disabled={Boolean(busyChapterId)}
            onClick={() => void handleRetryQueuedChapters()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Coba Ulang Antrean Gagal
          </button>
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-rose-800/70 bg-rose-950/40 px-4 py-3 text-xs text-rose-200">
          {actionError}
        </div>
      )}

      {/* Search within Catalog */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Cari materi dalam ${TJKT_FASE_F_CATALOG.length} bab Fase E & Fase F (mis. Berpikir Komputasional, Literasi Digital, OOP/IoT, Big Data, LLM, Etika KA, Proses Bisnis, Alat Ukur, K3LH 5R)...`}
          className="w-full rounded-lg bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none pl-9 pr-3.5 py-2 text-xs text-slate-100 placeholder-slate-500"
        />
      </div>

      {/* Chapters List */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
          Tidak ada bab Fase F yang sesuai filter saat ini.
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-950/75 divide-y divide-slate-800/80 overflow-hidden">
          {filteredChapters.map((item) => {
            const matchedPost = chapterMatches.get(item.id) || null;
            const isBusy = busyChapterId === item.id;
            const isPublished = matchedPost?.status === 'published';

            return (
              <div
                key={item.id}
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-900/50 transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-semibold text-slate-200 tabular-nums">
                      Buku {item.bookNumber} · {item.nomorBab}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.primaryLabel}</span>
                    <span aria-hidden="true">·</span>
                    {matchedPost ? (
                      <span
                        className={`font-medium inline-flex items-center gap-1 ${
                          isPublished ? 'text-emerald-400' : 'text-cyan-400'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {isPublished ? 'Tersinkron Blogger' : 'Tersedia di Studio'}
                      </span>
                    ) : (
                      <span className="text-slate-400">Belum dibuat</span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>

                  <p className="text-xs text-slate-400 leading-relaxed">{item.focus}</p>

                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>Sub-Bab:</span>
                    <span>A. {item.subBabOutline[0]}</span>
                    <span aria-hidden="true">/</span>
                    <span>B. {item.subBabOutline[1]}</span>
                    <span aria-hidden="true">/</span>
                    <span>C. {item.subBabOutline[2]}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {matchedPost ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenEditor(matchedPost.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-blue-400" />
                        Buka di Editor
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyChapterId)}
                        onClick={() => void onPublishToBlogger(matchedPost)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {matchedPost.blogger_post_id ? 'Update Blogger' : 'Publish Blogger'}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={Boolean(busyChapterId)}
                        onClick={() => void handleSingleDraft(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <FilePlus2 className="w-3.5 h-3.5 text-slate-300" />
                        Draf Cepat
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyChapterId)}
                        onClick={() => void handleSingleGenerateAi(item, true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                      >
                        {isBusy ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Menyusun AI...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Generate Artikel AI
                          </>
                        )}
                      </button>
                    </>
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
