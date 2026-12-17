export type CmsPostStatus = 'draft' | 'published' | 'needs_sync';

export interface ErlanggaArtiKata {
  istilah: string;
  definisi: string;
}

export interface ErlanggaContohSoal {
  soal: string;
  penyelesaian: string;
}

export interface ErlanggaZonaAktivitas {
  uji_pengetahuan: string[];
  praktikum: string[];
  eksperimen: string[];
}

export interface ErlanggaSubBab {
  kode_sub: string;
  judul_sub: string;
  uraian_html: string;
  info_tik: string;
  arti_kata: ErlanggaArtiKata[];
  contoh_soal: ErlanggaContohSoal;
  zona_aktivitas: ErlanggaZonaAktivitas;
}

export interface ErlanggaPilihanGanda {
  nomor: number;
  pertanyaan: string;
  opsi: string[];
  kunci: string;
  pembahasan: string;
}

export interface ErlanggaEsai {
  nomor: number;
  pertanyaan: string;
  kunci_jawaban: string;
  rubrik_penilaian?: string;
}

export interface ErlanggaTugasPraktik {
  nomor: number;
  judul: string;
  instruksi: string;
  panduan_kerja: string;
  rubrik_penilaian: string;
}

export interface ErlanggaUlanganAkhir {
  pilihan_ganda: ErlanggaPilihanGanda[];
  esai: ErlanggaEsai[];
  praktik: string;
  praktik_detail?: ErlanggaTugasPraktik[];
}

export type ErlanggaVisualAssetType = 'SVG' | 'MOCKUP_HTML' | 'RASTER_DRIVE';

export interface ErlanggaVisualAsset {
  id: string;
  placement: 'hero' | 'inline';
  target_sub_kode?: string;
  type: ErlanggaVisualAssetType;
  judul: string;
  caption: string;
  svg_code?: string;
  mockup_html?: string;
  drive_url?: string;
  width?: number;
  height?: number;
  token_cost: number;
  consistency_note?: string;
}

export type AuditNoteCategory = 'visual' | 'seo_structure' | 'curriculum_quiz';

export interface ErlanggaAuditNote {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category?: AuditNoteCategory;
  section: string;
  message: string;
  suggested_fix: string;
  quick_target?: 'visuals' | 'editor';
  resolved?: boolean;
}

export type MediaAuditStatusLabel =
  | 'PERLU UPGRADE GAMBAR'
  | 'PERLU KOMPRESI/RESIZE'
  | 'OK';

export interface ProMediaAuditItem {
  id: string;
  sourceType: 'IMG_HTML' | 'SVG_HTML' | 'SVG' | 'MOCKUP_HTML' | 'RASTER_DRIVE';
  title: string;
  sectionLabel: string;
  srcPreview: string;
  altText: string;
  statusLabel: MediaAuditStatusLabel;
  reasons: string[];
  recommendedAction: string;
  quickTarget: 'visuals' | 'editor';
}

export interface FiveGateScoreBreakdown {
  akurasiTeknis: number; // max 25
  pedagogiErlangga: number; // max 20
  validitasSvg: number; // max 20
  bahasaHtml: number; // max 15
  kualitasSoal: number; // max 20
}

export interface FiveGateStatusItem {
  gate: 1 | 2 | 3 | 4 | 5;
  name: string;
  passed: boolean;
  scoreLabel: string;
  detail: string;
  executorSlotId?: string;
  executorEngine?: string;
}

export interface FiveGateQcReport {
  totalScore: number; // 0 - 100
  passed: boolean; // >= 95
  editorialStatus: 'LOLOS_TERBIT' | 'REVISI_REDAKSI';
  revisionCyclesUsed: number;
  writerEngine?: string;
  writerSlotId?: string;
  auditorEngine?: string;
  auditorSlotId?: string;
  wordCount: number;
  mcCount: number;
  hasCliBlock: boolean;
  hasComparisonTable: boolean;
  hasValidSvg: boolean;
  breakdown: FiveGateScoreBreakdown;
  gates: FiveGateStatusItem[];
  weakestArea?: string;
  editorialNotes: string[];
  evaluatedAt: string;
}

export interface LegacyRemasterSnapshot {
  bloggerPostId: string;
  originalTitle: string;
  originalUrl: string;
  originalPublished: string;
  originalLabels: string[];
  originalWordCount: number;
  originalScore: number;
  originalContentHtml: string;
  remasteredAt: string;
  remasteredScore: number;
  editionMode?: 'new_post_from_archive' | 'update_legacy_post';
}

export interface ProBloggerAuditReport {
  publicationScore: number; // 0 - 100
  scoreBreakdown: {
    visualScore: number; // max 35
    seoStructureScore: number; // max 35
    curriculumQuizScore: number; // max 30
  };
  mediaAudit: ProMediaAuditItem[];
  groupedIssues: {
    visualsAndMedia: ErlanggaAuditNote[];
    contentAndSeo: ErlanggaAuditNote[];
    curriculumAndQuiz: ErlanggaAuditNote[];
  };
  missingDiagramSuggestions: string[];
  overallSummary?: string;
  auditedAt: string;
  fiveGateQc?: FiveGateQcReport;
  legacySnapshot?: LegacyRemasterSnapshot;
}

export interface ScannedBloggerPostItem {
  bloggerPostId: string;
  title: string;
  url: string;
  published: string;
  updated: string;
  labels: string[];
  contentHtml: string;
  sourceKind?: 'blogger_api' | 'xml_feed';
  report: ProBloggerAuditReport;
  aiSummary?: string;
  aiAudited?: boolean;
  remasteredPostId?: string;
  publishedYear?: string;
  isPreAiLegacy?: boolean;
}

export interface BloggerArchiveFeedSummary {
  blogTitle: string;
  totalResults: number;
  fetchedCount: number;
  legacyBelow100Count: number;
  preAiCount: number;
  pagesFetched: number;
  hasMorePages?: boolean;
  nextStartIndex?: number;
  yearBreakdown: Array<{ year: string; count: number }>;
}

export interface VisualStudioHandoffPayload {
  title: string;
  caption: string;
  promptHint: string;
  targetSubKode?: string;
  preferMode: 'svg' | 'raster';
}

export interface ErlanggaCmsPost {
  id: string;
  blogger_post_id: string;
  blogger_url: string;
  status: CmsPostStatus;
  updated_at: string;
  meta: {
    nomor_bab: string;
    judul_bab: string;
    mapel: string;
    kd_pengetahuan: string;
    kd_keterampilan: string;
    labels: string[];
    seo_description?: string;
    legacy_published_at?: string;
    edition_mode?: 'standard' | 'new_from_legacy';
    legacy_source_title?: string;
    legacy_source_url?: string;
    legacy_source_published?: string;
    legacy_source_blogger_id?: string;
  };
  pendahuluan: {
    teks_pengantar: string;
    pertanyaan_pemantik: string;
  };
  sub_bab: ErlanggaSubBab[];
  rangkuman: string[];
  ulangan_akhir: ErlanggaUlanganAkhir;
  visual_assets: ErlanggaVisualAsset[];
  catatan_audit_ai: ErlanggaAuditNote[];
  last_audit_score?: number;
  last_audit_report?: ProBloggerAuditReport;
}

export type AiProviderId = 'gemini' | 'openai' | 'claude';

export type ApiKeySlotId =
  | 'GEMINI_KEY_1'
  | 'GEMINI_KEY_2'
  | 'GEMINI_KEY_3'
  | 'GEMINI_KEY_4'
  | 'GEMINI_KEY_5'
  | 'GEMINI_KEY_6'
  | 'GEMINI_KEY_7'
  | 'GEMINI_KEY_8'
  | 'GEMINI_KEY_9'
  | 'GEMINI_KEY_10'
  | 'GEMINI_KEY_11'
  | 'GEMINI_KEY_12'
  | 'OPENAI_KEY_1'
  | 'OPENAI_KEY_2'
  | 'OPENAI_KEY_3'
  | 'OPENAI_KEY_4'
  | 'OPENAI_KEY_5'
  | 'OPENAI_KEY_6'
  | 'OPENAI_KEY_7'
  | 'OPENAI_KEY_8'
  | 'CLAUDE_KEY_1'
  | 'CLAUDE_KEY_2'
  | 'CLAUDE_KEY_3'
  | 'CLAUDE_KEY_4'
  | 'CLAUDE_KEY_5'
  | 'CLAUDE_KEY_6'
  | 'CLAUDE_KEY_7'
  | 'CLAUDE_KEY_8';

export type ApiKeySlotStatus =
  | 'configured'
  | 'active'
  | 'quota_limited'
  | 'invalid'
  | 'unconfigured'
  | 'disabled';

export type WorkforceAttendanceStatus = 'hadir' | 'cooldown' | 'offline';

export type WorkforceDivisionId =
  | 'materi_seo'
  | 'visual_svg'
  | 'qa_bank_soal'
  | 'qa_auditor';

export interface WorkforceWorkerSummary {
  slotId: ApiKeySlotId;
  provider: AiProviderId;
  engine: string;
  model?: string;
  attendance: WorkforceAttendanceStatus;
  cooldownRemainingSec: number;
  assignedDivision?: WorkforceDivisionId;
  usageCount: number;
  lastError?: string;
}

export interface WorkforceDivisionSummary {
  divisionId: WorkforceDivisionId;
  title: string;
  subtitle: string;
  assignedSlots: WorkforceWorkerSummary[];
}

export interface WorkforceRosterSnapshot {
  hadirCount: number;
  cooldownCount: number;
  offlineCount: number;
  totalConfigured: number;
  updatedAtIso: string;
  workers: WorkforceWorkerSummary[];
  divisions: WorkforceDivisionSummary[];
}

export interface ApiKeySlotMetadata {
  slotId: ApiKeySlotId;
  provider: AiProviderId;
  detectedEngine?: string;
  detectedModel?: string;
  label: string;
  envVarName: string;
  configuredOnServer: boolean;
  maskedPreview: string;
  enabled: boolean;
  status: ApiKeySlotStatus;
  attendanceStatus?: WorkforceAttendanceStatus;
  cooldownRemainingSec?: number;
  assignedDivision?: WorkforceDivisionId;
  lastCheckedAt?: string;
  lastLatencyMs?: number;
  lastError?: string;
  usageCount: number;
  cooldownUntil?: number;
}

export type AgentRoleId =
  | 'orchestrator'
  | 'materi_seo'
  | 'visual_svg'
  | 'qa_bank_soal'
  | 'qa_auditor'
  | 'fase_f_generator'
  | 'legacy_remaster'
  | 'upgrade_to_100'
  | 'system';

export type Below100DivisionTarget =
  | 'visual_svg'
  | 'materi_seo'
  | 'qa_bank_soal'
  | 'qa_auditor';

export type ChapterAuditProcessStatus =
  | 'tuntas_100'
  | 'repaired_session_below_100'
  | 'audited_below_100'
  | 'unaudited';

export interface Below100WorkSuggestion {
  chapterId: string;
  bookOrClassLabel?: string;
  nomorBab: string;
  judulBab: string;
  mapel: string;
  currentScore: number;
  proScore: number;
  fiveGateScore: number;
  unaudited: boolean;
  processStatus: Exclude<ChapterAuditProcessStatus, 'tuntas_100'>;
  statusLabel: string;
  targetScore: 100;
  recommendedDivision: Below100DivisionTarget;
  recommendedDivisionLabel: string;
  recommendedAction:
    | 'fix_svg'
    | 'optimize_materi_seo'
    | 'bank_soal'
    | 'audit'
    | 'five_gate_upgrade';
  primaryIssue: string;
  issues: string[];
  suggestedInstruction: string;
  priorityRank: number;
}

export interface Below100ScanSummary {
  scannedAtIso: string;
  totalChapters: number;
  perfectCount: number;
  below100Count: number;
  unauditedCount: number;
  auditedBelow100Count: number;
  repairedInSessionCount: number;
  readyToFinishCount: number;
  roundNumber: number;
  suggestions: Below100WorkSuggestion[];
}

export interface OrchestratorRetryItem {
  chapterId: string;
  bookNumber?: number;
  nomorBab: string;
  title: string;
  action: string;
  attempts: number;
  lastError: string;
  queuedAtIso: string;
}

export interface AgentDelegationLog {
  id: string;
  ownerUid?: string;
  runId: string;
  command: string;
  agentRole: AgentRoleId | string;
  provider: AiProviderId | 'system';
  keySlotId: string;
  chapterId?: string;
  chapterTitle?: string;
  status: 'running' | 'success' | 'failover' | 'error' | 'skipped';
  detail: string;
  timestampIso?: string;
}

export interface FirebaseSyncStatus {
  configured: boolean;
  connectionChecked: boolean;
  connectionHealthy: boolean;
  connectionError?: string;
  userUid: string | null;
  userEmail: string | null;
  emailVerified: boolean;
  authLoading: boolean;
  migrating: boolean;
  migratedCount: number;
  lastSyncAt?: string;
  activeSource: 'firestore' | 'local_fallback';
  firestoreProjectId: string;
  firestoreDatabaseId: string;
}

export interface FirestoreQuestionBankDoc {
  id: string;
  ownerUid: string;
  chapterId: string;
  mapel: string;
  judulBab: string;
  pilihan_ganda: ErlanggaPilihanGanda[];
  esai: ErlanggaEsai[];
  praktik: string;
  praktik_detail?: ErlanggaTugasPraktik[];
  sourceModel?: string;
  updated_at: string;
}

export interface CmsConnectionSettings {
  appsScriptUrl: string;
  oauthClientId: string;
  bloggerBlogId: string;
  activePostId: string;
  allowCrossProviderFailover?: boolean;
  disabledKeySlots?: string[];
}

export type AgentQueueJobStatus = 'queued' | 'running' | 'completed' | 'paused' | 'failed';

export type AgentQueueTaskType =
  | 'upgrade_100'
  | 'audit_below_100'
  | 'fix_svg'
  | 'optimize_materi_seo'
  | 'bank_soal'
  | 'generate_fase_f'
  | 'generate_kka'
  | 'new_post_from_archive'
  | 'custom_command';

export type AdaptivePacingMode =
  | 'normal'
  | 'dipercepat'
  | 'hati_hati'
  | 'jeda_sementara';

export interface AdaptivePacingDecision {
  mode: AdaptivePacingMode;
  recommendedBatchSize: number;
  recommendedDelaySeconds: number;
  nextAllowedRunAt: string;
  priorityChapterId?: string;
  priorityDivision?: ActiveEditorialRoleId;
  reason: string;
  providerUsed: string;
  decidedAtIso: string;
}

export interface AgentQueueJob {
  id: string;
  ownerUid?: string;
  chapterId: string;
  catalogId?: string;
  title: string;
  nomorBab?: string;
  mapel?: string;
  taskType: AgentQueueTaskType;
  instruction: string;
  priority: number;
  attempts: number;
  maxAttempts: number;
  status: AgentQueueJobStatus;
  scoreBefore?: number;
  scoreAfter?: number;
  heartbeatAt?: string;
  startedAt?: string;
  completedAt?: string;
  lastError?: string;
  lastResultSummary?: string;
  providerUsed?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface AgentQueueControlState {
  id: string;
  ownerUid?: string;
  isPaused: boolean;
  staleThresholdMinutes: number;
  batchSize: number;
  lastBatchAt?: string;
  lastBatchSummary?: string;
  lastTriggerSource?: string;
  totalCompletedCount: number;
  pacingMode?: AdaptivePacingMode;
  recommendedBatchSize?: number;
  recommendedDelaySeconds?: number;
  nextAllowedRunAt?: string;
  pacingReason?: string;
  pacingPriorityChapterId?: string;
  pacingPriorityDivision?: ActiveEditorialRoleId;
  pacingProviderUsed?: string;
  pacingDecidedAt?: string;
  updatedAtIso?: string;
}

export type AgentChatIntent =
  | 'chat_analysis'
  | 'execute_command'
  | 'queue_action'
  | 'system_summary';

export interface AgentChatQuickAction {
  id: string;
  label: string;
  actionType:
    | 'run_orchestrator'
    | 'enqueue_below_100'
    | 'enqueue_chapter'
    | 'process_batch'
    | 'pause_queue'
    | 'resume_queue'
    | 'open_qa';
  command?: string;
  scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
  targetChapterIds?: string[];
  chapterId?: string;
}

export type EditorialDivisionId =
  | 'all_redaksi'
  | 'orchestrator'
  | 'materi_seo'
  | 'visual_svg'
  | 'qa_bank_soal'
  | 'qa_auditor';

export type ActiveEditorialRoleId = Exclude<EditorialDivisionId, 'all_redaksi'>;

export type EditorialHandoffStatus =
  | 'selesai'
  | 'revisi'
  | 'kendala_fallback'
  | 'perlu_tinjauan';

export interface EditorialHandoffMetrics {
  wordCount?: number;
  subBabCount?: number;
  svgValid?: boolean;
  svgCount?: number;
  mcCount?: number;
  scoreBefore?: number;
  scoreAfter?: number;
  revisionCycle?: number;
  maxRevisionCycles?: number;
}

export interface EditorialHandoffReport {
  id: string;
  ownerUid?: string;
  runId: string;
  fromRole: ActiveEditorialRoleId;
  toRole: ActiveEditorialRoleId;
  chapterId?: string;
  chapterTitle: string;
  status: EditorialHandoffStatus;
  summary: string;
  errorReason?: string;
  metrics: EditorialHandoffMetrics;
  providerUsed?: string;
  createdAtIso?: string;
}

export type DivisionTaskStatus = 'siaga' | 'bekerja' | 'revisi' | 'selesai' | 'kendala';

export interface DivisionProgressState {
  roleId: ActiveEditorialRoleId;
  title: string;
  status: DivisionTaskStatus;
  activeChapterTitle?: string;
  activeTask?: string;
  progressPercent: number;
  completedCount: number;
  revisionCount: number;
  lastSummary: string;
  lastUpdatedIso?: string;
  activeSlotLabel?: string;
}

export interface EditorialDiagnosticBlock {
  facts: string[];
  relatedDivision: string;
  likelyCause: string;
  nextStep: string;
}

export interface EditorialReplyBubble {
  role: ActiveEditorialRoleId;
  message: string;
}

export interface AgentConversationMessage {
  id: string;
  ownerUid?: string;
  sessionId: string;
  role: 'user' | 'assistant';
  intent: AgentChatIntent;
  targetRole?: EditorialDivisionId;
  speakerRole?: EditorialDivisionId;
  content: string;
  editorialReplies?: EditorialReplyBubble[];
  diagnostic?: EditorialDiagnosticBlock;
  quickActions?: AgentChatQuickAction[];
  contextSummary?: string;
  providerUsed?: string;
  createdAtIso?: string;
}
