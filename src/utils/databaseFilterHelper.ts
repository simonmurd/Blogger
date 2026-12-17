import type { ErlanggaCmsPost } from '../types/erlanggaCms';
import { TJKT_FASE_F_BOOKS, TJKT_FASE_F_CATALOG, matchCatalogItemToPost } from '../data/tjktFaseFCatalog';
import { buildProBloggerAuditReport, evaluateFiveGateQc } from './cmsQaAudit';

export type DatabaseStatusFilter = 'all' | 'published' | 'needs_sync' | 'draft';
export type ChapterPhaseFilter = 'all' | 'fase_e' | 'fase_f';
export type ChapterRangeFilter = 'all' | '1-5' | '6-10' | '11+';
export type UploadReadinessFilter =
  | 'all'
  | 'ready_upload'
  | 'below_95'
  | 'draft_local'
  | 'new_from_legacy';

export interface DatabaseFilterCriteria {
  searchQuery: string;
  statusFilter: DatabaseStatusFilter;
  subjectGroup: string;
  phaseFilter: ChapterPhaseFilter;
  chapterRange: ChapterRangeFilter;
  readinessFilter: UploadReadinessFilter;
}

export interface EnrichedDatabasePost {
  post: ErlanggaCmsPost;
  effectiveScore: number;
  visualUpgradeCount: number;
  chapterNumber: number | null;
  phase: 'fase_e' | 'fase_f';
  phaseLabel: string;
  subjectGroupId: string;
  subjectGroupLabel: string;
  isReadyToUpload: boolean;
  isNewFromLegacy: boolean;
}

export interface SubjectGroupOption {
  id: string;
  label: string;
  count: number;
  phase: 'fase_e' | 'fase_f';
}

export interface DatabaseBulkProgressState {
  kind: 'publish' | 'audit';
  running: boolean;
  total: number;
  completed: number;
  succeeded: number;
  failed: number;
  publishedNewCount?: number;
  updatedInPlaceCount?: number;
  currentTitle?: string;
  syncedToFirestore: boolean;
  errors: Array<{ chapterId: string; title: string; message: string }>;
  finishedAtIso?: string;
}

export const DEFAULT_DATABASE_FILTER_CRITERIA: DatabaseFilterCriteria = {
  searchQuery: '',
  statusFilter: 'all',
  subjectGroup: 'all',
  phaseFilter: 'all',
  chapterRange: 'all',
  readinessFilter: 'all',
};

export function extractChapterNumber(nomorBab: string, judulBab = ''): number | null {
  const fromNomor = String(nomorBab || '').match(/\d+/);
  if (fromNomor) {
    const parsed = Number.parseInt(fromNomor[0], 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const fromJudul = String(judulBab || '').match(/\b(?:bab|modul|unit)\s*(\d+)\b/i);
  if (fromJudul) {
    const parsed = Number.parseInt(fromJudul[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return null;
}

export function matchesChapterRange(
  chapterNumber: number | null,
  range: ChapterRangeFilter
): boolean {
  if (range === 'all') return true;
  if (chapterNumber === null) return false;
  if (range === '1-5') return chapterNumber >= 1 && chapterNumber <= 5;
  if (range === '6-10') return chapterNumber >= 6 && chapterNumber <= 10;
  if (range === '11+') return chapterNumber >= 11;
  return true;
}

export function getChapterEffectiveScore(post: ErlanggaCmsPost): {
  score: number;
  visualUpgradeCount: number;
} {
  const proReport = post.last_audit_report || buildProBloggerAuditReport(post);
  const fiveGateScore = evaluateFiveGateQc(post).totalScore;
  const baseProScore =
    typeof post.last_audit_score === 'number'
      ? post.last_audit_score
      : proReport.publicationScore;
  const score = Math.min(baseProScore, fiveGateScore);
  const visualUpgradeCount = proReport.groupedIssues?.visualsAndMedia?.length ?? 0;
  return { score, visualUpgradeCount };
}

export function detectChapterPhaseAndBook(post: ErlanggaCmsPost): {
  phase: 'fase_e' | 'fase_f';
  phaseLabel: string;
  subjectGroupId: string;
  subjectGroupLabel: string;
} {
  const mapelRaw = String(post.meta?.mapel || '').trim();
  const labelsJoined = (post.meta?.labels || []).join(' ');
  const combined = `${post.id} ${mapelRaw} ${post.meta?.judul_bab || ''} ${labelsJoined}`.toLowerCase();

  // 1. Check explicit catalog match across Books 1-7 (Fase F + Buku 6 KKA + Buku 7 Dasar-Dasar TJKT Fase E)
  for (const catalogItem of TJKT_FASE_F_CATALOG) {
    if (matchCatalogItemToPost(catalogItem, [post])) {
      const book = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === catalogItem.bookNumber);
      if (book) {
        const isFaseEBook = book.phase === 'fase_e';
        return {
          phase: isFaseEBook ? 'fase_e' : 'fase_f',
          phaseLabel: isFaseEBook ? 'Fase E (Kelas X)' : 'Fase F (Kelas XI–XII)',
          subjectGroupId: book.id,
          subjectGroupLabel: book.shortTitle,
        };
      }
    }
  }

  // 2. Explicit match for Buku 7 (Dasar-Dasar TJKT Fase E), Buku 8 (KKA Umum), & Books 1–6
  if (
    /\b(fase-e-b7|buku\s*7|buku\s+dasar[\s-]+dasar\s+tjkt\s+fase\s*e)\b/i.test(combined)
  ) {
    const b7 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 7)!;
    return {
      phase: 'fase_e',
      phaseLabel: 'Fase E (Kelas X)',
      subjectGroupId: b7.id,
      subjectGroupLabel: b7.shortTitle,
    };
  }

  if (
    /\b(fase-f-b8|buku\s*8|kka\s+(?:fase\s*f\s*[-–·]?\s*)?(?:versi\s+)?umum|kka\s+umum)\b/i.test(
      combined
    )
  ) {
    const b8 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 8)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b8.id,
      subjectGroupLabel: b8.shortTitle,
    };
  }

  if (
    /\b(kka|koding\s+dan\s+kecerdasan\s+artifisial|buku\s*6)\b/i.test(combined)
  ) {
    const kkaBook = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 6)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: kkaBook.id,
      subjectGroupLabel: kkaBook.shortTitle,
    };
  }

  if (/\b(keamanan\s+jaringan|cyber\s+security|firewall|buku\s*3)\b/i.test(combined)) {
    const b3 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 3)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b3.id,
      subjectGroupLabel: b3.shortTitle,
    };
  }

  if (/\b(administrasi\s+sistem\s+jaringan|\basj\b|linux\s+server|buku\s*5)\b/i.test(combined)) {
    const b5 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 5)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b5.id,
      subjectGroupLabel: b5.shortTitle,
    };
  }

  if (/\b(konfigurasi\s+perangkat|pemasangan\s+dan\s+konfigurasi|vlan|ospf|buku\s*4)\b/i.test(combined)) {
    const b4 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 4)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b4.id,
      subjectGroupLabel: b4.shortTitle,
    };
  }

  if (/\b(kabel\s+dan\s+nirkabel|fiber\s+optic|ftth|buku\s*2)\b/i.test(combined)) {
    const b2 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 2)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b2.id,
      subjectGroupLabel: b2.shortTitle,
    };
  }

  if (/\b(perencanaan\s+dan\s+pengalamatan|pengalamatan\s+jaringan|vlsm|buku\s*1)\b/i.test(combined)) {
    const b1 = TJKT_FASE_F_BOOKS.find((b) => b.bookNumber === 1)!;
    return {
      phase: 'fase_f',
      phaseLabel: 'Fase F (Kelas XI–XII)',
      subjectGroupId: b1.id,
      subjectGroupLabel: b1.shortTitle,
    };
  }

  // 3. Detect Fase E (Kelas X / Dasar-Dasar TJKT / KJD)
  const isExplicitFaseF = /\b(fase\s*f|kelas\s*xi|kelas\s*xii|11|12)\b/i.test(combined);
  const isFaseE =
    !isExplicitFaseF &&
    /\b(fase\s*e|kelas\s*x\b|dasar[\s-]+dasar\s+tjkt|komputer\s+dan\s+jaringan\s+dasar|\bkjd\b|k3lh|sistem\s+komputer)\b/i.test(
      combined
    );

  if (isFaseE) {
    return {
      phase: 'fase_e',
      phaseLabel: 'Fase E (Kelas X)',
      subjectGroupId: 'dasar-dasar-tjkt-kelas-x',
      subjectGroupLabel: 'Dasar-Dasar TJKT (Kelas X)',
    };
  }

  // 4. Fallback to normalized mapel name
  const cleanMapel = mapelRaw || 'Modul TJKT Lainnya';
  const slug = cleanMapel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    phase: isExplicitFaseF ? 'fase_f' : 'fase_e',
    phaseLabel: isExplicitFaseF ? 'Fase F (Kelas XI–XII)' : 'Fase E (Kelas X)',
    subjectGroupId: `mapel-${slug || 'lainnya'}`,
    subjectGroupLabel: cleanMapel,
  };
}

export function enrichDatabasePosts(posts: ErlanggaCmsPost[]): EnrichedDatabasePost[] {
  return posts.map((post) => {
    const { score, visualUpgradeCount } = getChapterEffectiveScore(post);
    const chapterNumber = extractChapterNumber(post.meta?.nomor_bab || '', post.meta?.judul_bab || '');
    const bookInfo = detectChapterPhaseAndBook(post);
    const isReadyToUpload = score >= 95 && post.status !== 'published';
    const isNewFromLegacy = post.meta?.edition_mode === 'new_from_legacy';

    return {
      post,
      effectiveScore: score,
      visualUpgradeCount,
      chapterNumber,
      ...bookInfo,
      isReadyToUpload,
      isNewFromLegacy,
    };
  });
}

export function buildSubjectGroupOptions(enriched: EnrichedDatabasePost[]): SubjectGroupOption[] {
  const map = new Map<string, SubjectGroupOption>();
  for (const item of enriched) {
    const existing = map.get(item.subjectGroupId);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(item.subjectGroupId, {
        id: item.subjectGroupId,
        label: item.subjectGroupLabel,
        count: 1,
        phase: item.phase,
      });
    }
  }

  const orderRank = (id: string): number => {
    if (id === 'dasar-dasar-tjkt-kelas-x') return 0;
    const bookIdx = TJKT_FASE_F_BOOKS.findIndex((b) => b.id === id);
    if (bookIdx >= 0) return bookIdx + 1;
    return 100;
  };

  return Array.from(map.values()).sort((a, b) => {
    const diff = orderRank(a.id) - orderRank(b.id);
    if (diff !== 0) return diff;
    return a.label.localeCompare(b.label, 'id');
  });
}

export function filterDatabasePosts(
  enriched: EnrichedDatabasePost[],
  criteria: DatabaseFilterCriteria
): EnrichedDatabasePost[] {
  const q = criteria.searchQuery.trim().toLowerCase();

  return enriched.filter((item) => {
    const { post } = item;

    if (criteria.statusFilter !== 'all' && post.status !== criteria.statusFilter) {
      return false;
    }
    if (criteria.subjectGroup !== 'all' && item.subjectGroupId !== criteria.subjectGroup) {
      return false;
    }
    if (criteria.phaseFilter !== 'all' && item.phase !== criteria.phaseFilter) {
      return false;
    }
    if (!matchesChapterRange(item.chapterNumber, criteria.chapterRange)) {
      return false;
    }
    if (criteria.readinessFilter === 'ready_upload' && !item.isReadyToUpload) {
      return false;
    }
    if (criteria.readinessFilter === 'below_95' && item.effectiveScore >= 95) {
      return false;
    }
    if (criteria.readinessFilter === 'draft_local' && post.status !== 'draft') {
      return false;
    }
    if (criteria.readinessFilter === 'new_from_legacy' && !item.isNewFromLegacy) {
      return false;
    }

    if (!q) return true;
    return (
      post.meta.judul_bab.toLowerCase().includes(q) ||
      post.meta.nomor_bab.toLowerCase().includes(q) ||
      post.meta.mapel.toLowerCase().includes(q) ||
      item.subjectGroupLabel.toLowerCase().includes(q) ||
      item.phaseLabel.toLowerCase().includes(q) ||
      (post.blogger_post_id || '').toLowerCase().includes(q) ||
      post.meta.labels.some((l) => l.toLowerCase().includes(q))
    );
  });
}

export function hasActiveDatabaseFilters(criteria: DatabaseFilterCriteria): boolean {
  return (
    criteria.searchQuery.trim().length > 0 ||
    criteria.statusFilter !== 'all' ||
    criteria.subjectGroup !== 'all' ||
    criteria.phaseFilter !== 'all' ||
    criteria.chapterRange !== 'all' ||
    criteria.readinessFilter !== 'all'
  );
}
