import React, { useEffect, useMemo, useState } from 'react';
import type {
  ApiKeySlotMetadata,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  ErlanggaEsai,
  ErlanggaPilihanGanda,
  ErlanggaTugasPraktik,
  ErlanggaUlanganAkhir,
  FirebaseSyncStatus,
} from '../../types/erlanggaCms';
import type { BloggerSelfBlogSummary } from '../../utils/bloggerApi';
import { FIRESTORE_SECURITY_RULES_TEXT } from '../../firebase/firebaseClient';
import {
  GOOGLE_APPS_SCRIPT_CODE_TEMPLATE,
  isValidAppsScriptUrl,
} from '../../utils/appsScriptSync';
import {
  buildTeacherAnswerKeyText,
  formatPraktikDetailToString,
  parsePraktikStringToTasks,
  type BankSoalDifficultyFocus,
  type BankSoalSourceMode,
  type GenerateBankSoalPayload,
} from '../../utils/bankSoalGenerator';
import {
  KeyRound,
  Copy,
  Check,
  Database,
  LogIn,
  LogOut,
  RefreshCw,
  BookOpen,
  Code2,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  Save,
  Pencil,
  RotateCcw,
  AlertTriangle,
  ClipboardList,
  Plus,
  Trash2,
} from 'lucide-react';

interface CmsBankAndSettingsTabProps {
  post: ErlanggaCmsPost;
  settings: CmsConnectionSettings;
  geminiConfigured: boolean | null;
  oauthToken: string | null;
  oauthBlogs: BloggerSelfBlogSummary[];
  isAuthenticatingOAuth: boolean;
  oauthError: string | null;
  isSyncingSheets: boolean;
  onUpdateSettings: (next: CmsConnectionSettings) => void;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => void;
  onSyncSheets: () => Promise<void>;
  onGenerateBankSoal: (
    payload: GenerateBankSoalPayload
  ) => Promise<{ ulanganAkhir: ErlanggaUlanganAkhir; ringkasanCakupan: string; modelUsed: string }>;
  onApplyUlanganAkhir: (
    nextUlanganAkhir: ErlanggaUlanganAkhir,
    options?: { saveToDatabase?: boolean }
  ) => Promise<void>;
  firebaseStatus: FirebaseSyncStatus;
  onFirebaseSignIn: () => Promise<void>;
  onFirebaseSignOut: () => Promise<void>;
  keyPoolSlots: ApiKeySlotMetadata[];
  isTestingKeys: boolean;
  onTestAllKeys: () => Promise<void>;
  onRefreshKeyPoolStatus: () => Promise<void>;
  onToggleKeySlotEnabled: (slotId: string) => void;
}

const SUBJECT_PRESETS: Array<{ label: string; mapel: string; sampleTopic: string }> = [
  { label: 'KJD (Kelas X)', mapel: 'Komputer dan Jaringan Dasar (KJD)', sampleTopic: 'Perakitan PC, BIOS/UEFI, & Pengujian POST' },
  { label: 'TJKN (Kelas XI)', mapel: 'Teknologi Jaringan Kabel dan Nirkabel (TJKN)', sampleTopic: 'Konfigurasi VLAN IEEE 802.1Q, Trunking, & Wi-Fi Enterprise' },
  { label: 'ASJ (Kelas XI/XII)', mapel: 'Administrasi Sistem Jaringan (ASJ)', sampleTopic: 'Instalasi & Hardening Debian Server, DNS, DHCP, dan Web Server Nginx' },
  { label: 'Keamanan Jaringan', mapel: 'Keamanan Jaringan TJKT', sampleTopic: 'Firewall Mikrotik/iptables, Mitigasi Serangan DoS, & Enkripsi TLS/VPN' },
  { label: 'Pemrograman Web', mapel: 'Pemrograman Web & Perangkat Bergerak', sampleTopic: 'HTML5 Semantik, CSS Responsive Grid, dan REST API Fetch JSON' },
  { label: 'Koding & KA (KKA)', mapel: 'Koding dan Kecerdasan Artifisial (KKA)', sampleTopic: 'Algoritma Python, Struktur Data, dan Etika Prompting AI' },
  { label: 'DDPK TJKT', mapel: 'Dasar-Dasar Program Keahlian TJKT', sampleTopic: 'Proses Bisnis TJKT, Alat Ukur Jaringan, & K3LH Laboratorium' },
];

function cloneUlanganAkhir(source: ErlanggaUlanganAkhir): ErlanggaUlanganAkhir {
  const details = parsePraktikStringToTasks(source.praktik, source.praktik_detail);
  return {
    pilihan_ganda: source.pilihan_ganda.map((q, idx) => ({
      nomor: idx + 1,
      pertanyaan: q.pertanyaan,
      opsi: [...q.opsi],
      kunci: q.kunci,
      pembahasan: q.pembahasan,
    })),
    esai: source.esai.map((e, idx) => ({
      nomor: idx + 1,
      pertanyaan: e.pertanyaan,
      kunci_jawaban: e.kunci_jawaban,
      rubrik_penilaian: e.rubrik_penilaian || '',
    })),
    praktik: source.praktik || formatPraktikDetailToString(details),
    praktik_detail: details,
  };
}

export const CmsBankAndSettingsTab: React.FC<CmsBankAndSettingsTabProps> = ({
  post,
  settings,
  geminiConfigured,
  oauthToken,
  oauthBlogs,
  isAuthenticatingOAuth,
  oauthError,
  isSyncingSheets,
  onUpdateSettings,
  onGoogleSignIn,
  onGoogleSignOut,
  onSyncSheets,
  onGenerateBankSoal,
  onApplyUlanganAkhir,
  firebaseStatus,
  onFirebaseSignIn,
  onFirebaseSignOut,
  keyPoolSlots,
  isTestingKeys,
  onTestAllKeys,
  onRefreshKeyPoolStatus,
  onToggleKeySlotEnabled,
}) => {
  const [copiedAnswerKey, setCopiedAnswerKey] = useState(false);
  const [copiedAppsScript, setCopiedAppsScript] = useState(false);
  const [copiedOrigin, setCopiedOrigin] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);
  const [showAppsScriptCode, setShowAppsScriptCode] = useState(false);
  const [showRulesPreview, setShowRulesPreview] = useState(false);

  // Dynamic Question Bank Generator state
  const [sourceMode, setSourceMode] = useState<BankSoalSourceMode>('active_post');
  const [customMapel, setCustomMapel] = useState(post.meta.mapel || 'Dasar-Dasar TJKT (Kelas X)');
  const [customJudulBab, setCustomJudulBab] = useState('');
  const [customContext, setCustomContext] = useState('');
  const [difficultyFocus, setDifficultyFocus] = useState<BankSoalDifficultyFocus>('standar_smk');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [generatedMetaLabel, setGeneratedMetaLabel] = useState<string | null>(null);
  const [generatedSummary, setGeneratedSummary] = useState<string | null>(null);

  // Working workspace bank soal (either synced active post or AI generated/edited draft)
  const [workspaceUlangan, setWorkspaceUlangan] = useState<ErlanggaUlanganAkhir>(() =>
    cloneUlanganAkhir(post.ulangan_akhir)
  );
  const [hasPendingChanges, setHasPendingChanges] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  // Keep workspace synced with active post when switching chapters (unless actively generated new draft)
  useEffect(() => {
    setWorkspaceUlangan(cloneUlanganAkhir(post.ulangan_akhir));
    setHasPendingChanges(false);
    setGeneratedMetaLabel(null);
    setGeneratedSummary(null);
    setGenerateError(null);
  }, [post.id, post.updated_at]);

  const praktikTasks = useMemo(
    () => parsePraktikStringToTasks(workspaceUlangan.praktik, workspaceUlangan.praktik_detail),
    [workspaceUlangan.praktik, workspaceUlangan.praktik_detail]
  );

  const handleSelectSubjectPreset = (preset: { mapel: string; sampleTopic: string }) => {
    setSourceMode('custom_topic');
    setCustomMapel(preset.mapel);
    if (!customJudulBab.trim()) {
      setCustomJudulBab(preset.sampleTopic);
    }
  };

  const handleGenerate = async () => {
    setGenerateError(null);
    setIsGenerating(true);
    try {
      const payload: GenerateBankSoalPayload =
        sourceMode === 'active_post'
          ? {
              mode: 'active_post',
              mapel: post.meta.mapel,
              judulBab: post.meta.judul_bab,
              customContext: customContext.trim(),
              difficultyFocus,
              postData: post,
            }
          : {
              mode: 'custom_topic',
              mapel: customMapel.trim() || 'TJKT / Kejuruan SMK',
              judulBab: customJudulBab.trim() || 'Evaluasi Materi Topik Kustom',
              customContext: customContext.trim(),
              difficultyFocus,
            };

      const res = await onGenerateBankSoal(payload);
      setWorkspaceUlangan(cloneUlanganAkhir(res.ulanganAkhir));
      setHasPendingChanges(true);
      setGeneratedMetaLabel(
        sourceMode === 'active_post'
          ? `Hasil Generate AI untuk ${post.meta.nomor_bab}: ${post.meta.judul_bab} (${res.modelUsed})`
          : `Hasil Generate AI Topik "${payload.judulBab}" — ${payload.mapel} (${res.modelUsed})`
      );
      setGeneratedSummary(res.ringkasanCakupan);
    } catch (err: unknown) {
      setGenerateError(err instanceof Error ? err.message : 'Gagal menyusun bank soal otomatis.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetToActivePost = () => {
    setWorkspaceUlangan(cloneUlanganAkhir(post.ulangan_akhir));
    setHasPendingChanges(false);
    setGeneratedMetaLabel(null);
    setGeneratedSummary(null);
    setGenerateError(null);
  };

  const handleApplyToPost = async (saveToDatabase: boolean) => {
    setIsApplying(true);
    try {
      await onApplyUlanganAkhir(workspaceUlangan, { saveToDatabase });
      setHasPendingChanges(false);
      setGeneratedMetaLabel(null);
    } finally {
      setIsApplying(false);
    }
  };

  const updateMcqItem = (index: number, patch: Partial<ErlanggaPilihanGanda>) => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      pilihan_ganda: prev.pilihan_ganda.map((item, i) =>
        i === index ? { ...item, ...patch, nomor: i + 1 } : item
      ),
    }));
    setHasPendingChanges(true);
  };

  const addMcqItem = () => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      pilihan_ganda: [
        ...prev.pilihan_ganda,
        {
          nomor: prev.pilihan_ganda.length + 1,
          pertanyaan: '',
          opsi: ['', '', '', '', ''],
          kunci: 'a',
          pembahasan: '',
        },
      ],
    }));
    setHasPendingChanges(true);
  };

  const removeMcqItem = (index: number) => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      pilihan_ganda: prev.pilihan_ganda
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, nomor: i + 1 })),
    }));
    setHasPendingChanges(true);
  };

  const updateEsaiItem = (index: number, patch: Partial<ErlanggaEsai>) => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      esai: prev.esai.map((item, i) => (i === index ? { ...item, ...patch, nomor: i + 1 } : item)),
    }));
    setHasPendingChanges(true);
  };

  const addEsaiItem = () => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      esai: [
        ...prev.esai,
        {
          nomor: prev.esai.length + 1,
          pertanyaan: '',
          kunci_jawaban: '',
          rubrik_penilaian: '',
        },
      ],
    }));
    setHasPendingChanges(true);
  };

  const removeEsaiItem = (index: number) => {
    setWorkspaceUlangan((prev) => ({
      ...prev,
      esai: prev.esai
        .filter((_, i) => i !== index)
        .map((item, i) => ({ ...item, nomor: i + 1 })),
    }));
    setHasPendingChanges(true);
  };

  const updatePraktikItem = (index: number, patch: Partial<ErlanggaTugasPraktik>) => {
    const nextDetails = praktikTasks.map((item, i) =>
      i === index ? { ...item, ...patch, nomor: i + 1 } : item
    );
    setWorkspaceUlangan((prev) => ({
      ...prev,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    }));
    setHasPendingChanges(true);
  };

  const addPraktikItem = () => {
    const nextDetails: ErlanggaTugasPraktik[] = [
      ...praktikTasks,
      {
        nomor: praktikTasks.length + 1,
        judul: `Tugas Praktik ${praktikTasks.length + 1}`,
        instruksi: '',
        panduan_kerja: '',
        rubrik_penilaian: '',
      },
    ];
    setWorkspaceUlangan((prev) => ({
      ...prev,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    }));
    setHasPendingChanges(true);
  };

  const removePraktikItem = (index: number) => {
    const nextDetails = praktikTasks
      .filter((_, i) => i !== index)
      .map((item, i) => ({ ...item, nomor: i + 1 }));
    setWorkspaceUlangan((prev) => ({
      ...prev,
      praktik_detail: nextDetails,
      praktik: formatPraktikDetailToString(nextDetails),
    }));
    setHasPendingChanges(true);
  };

  const handleCopyTeacherKeySheet = async () => {
    const activeMeta =
      sourceMode === 'custom_topic' && generatedMetaLabel
        ? {
            nomor_bab: 'Paket Kustom',
            judul_bab: customJudulBab.trim() || post.meta.judul_bab,
            mapel: customMapel.trim() || post.meta.mapel,
          }
        : post.meta;

    const text = buildTeacherAnswerKeyText(activeMeta, workspaceUlangan);
    await navigator.clipboard.writeText(text);
    setCopiedAnswerKey(true);
    setTimeout(() => setCopiedAnswerKey(false), 2000);
  };

  const handleCopyAppsScriptTemplate = async () => {
    await navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE_TEMPLATE);
    setCopiedAppsScript(true);
    setTimeout(() => setCopiedAppsScript(false), 2200);
  };

  const appsScriptValid = isValidAppsScriptUrl(settings.appsScriptUrl);

  const handleCopyFirestoreRules = async () => {
    await navigator.clipboard.writeText(FIRESTORE_SECURITY_RULES_TEXT);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 2200);
  };

  const configuredKeyCount = keyPoolSlots.filter((s) => s.configuredOnServer).length;
  const activeKeyCount = keyPoolSlots.filter(
    (s) => s.configuredOnServer && s.enabled && s.status !== 'quota_limited' && s.status !== 'invalid'
  ).length;

  const totalSlotsCount = keyPoolSlots.length || 28;

  const providerGroups: Array<{
    provider: 'gemini' | 'openai' | 'claude';
    title: string;
    subtitle: string;
    accentCls: string;
  }> = [
    {
      provider: 'gemini',
      title: 'Gemini API (12 Slot)',
      subtitle: 'Otak Pusat & Engine Utama · GEMINI_KEY_1 s.d. GEMINI_KEY_12',
      accentCls: 'text-cyan-300',
    },
    {
      provider: 'openai',
      title: 'OpenAI / ChatGPT API (8 Slot)',
      subtitle: 'Proxy Server CORS-Free · OPENAI_KEY_1 s.d. OPENAI_KEY_8',
      accentCls: 'text-emerald-300',
    },
    {
      provider: 'claude',
      title: 'Anthropic / Claude API (8 Slot)',
      subtitle: 'Proxy Server CORS-Free · CLAUDE_KEY_1 s.d. CLAUDE_KEY_8',
      accentCls: 'text-amber-300',
    },
  ];

  const keyStatusLabelMap: Record<
    ApiKeySlotMetadata['status'],
    { text: string; cls: string }
  > = {
    active: { text: 'Aktif & Teruji', cls: 'text-emerald-400' },
    configured: { text: 'Siap di Server', cls: 'text-cyan-300' },
    quota_limited: { text: 'Limit Kuota (429)', cls: 'text-amber-400' },
    invalid: { text: 'Key Ditolak (401)', cls: 'text-rose-400' },
    disabled: { text: 'Dinonaktifkan', cls: 'text-slate-500' },
    unconfigured: { text: 'Belum Diatur', cls: 'text-slate-500' },
  };

  return (
    <div className="space-y-6">
      {/* SECTION 0: FIREBASE FIRESTORE REAL-TIME & POOL 12 API KEY */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-emerald-400" />
              Database Firebase Firestore (Real-Time) &amp; Security Rules
            </h2>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
              <span>
                Proyek: <code className="text-cyan-300">{firebaseStatus.firestoreProjectId}</code>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Database ID: <code className="text-slate-300">{firebaseStatus.firestoreDatabaseId}</code>
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  firebaseStatus.activeSource === 'firestore'
                    ? 'text-emerald-400 font-semibold'
                    : 'text-amber-400 font-semibold'
                }
              >
                {firebaseStatus.activeSource === 'firestore'
                  ? `Tersinkron Real-Time (${firebaseStatus.userEmail || 'Terverifikasi'})`
                  : 'Mode Cache Lokal (Masuk Google untuk sinkronisasi Firestore)'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyFirestoreRules()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {copiedRules ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
              )}
              {copiedRules ? 'Rules Tersalin' : 'Salin Firestore Security Rules'}
            </button>

            <button
              type="button"
              onClick={() => setShowRulesPreview((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-800 bg-slate-950 hover:bg-slate-800 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              {showRulesPreview ? 'Tutup Rules' : 'Lihat Rules'}
            </button>

            {firebaseStatus.userUid ? (
              <button
                type="button"
                onClick={() => void onFirebaseSignOut()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-800/60 bg-rose-950/40 hover:bg-rose-900/50 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar Firebase
              </button>
            ) : (
              <button
                type="button"
                disabled={firebaseStatus.authLoading || firebaseStatus.migrating}
                onClick={() => void onFirebaseSignIn()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                {firebaseStatus.migrating
                  ? 'Migrasi Bab ke Firestore...'
                  : firebaseStatus.authLoading
                  ? 'Memeriksa Sesi...'
                  : 'Masuk Google Firebase'}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-1">
            <div className="text-slate-400 font-medium">Koleksi Aktif</div>
            <div className="font-mono text-slate-200">
              chapters · questions · cms_settings · agent_logs
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-1">
            <div className="text-slate-400 font-medium">Status Koneksi Firestore</div>
            <div
              className={`font-semibold ${
                firebaseStatus.connectionHealthy ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {!firebaseStatus.connectionChecked
                ? 'Memeriksa koneksi...'
                : firebaseStatus.connectionHealthy
                ? 'Terhubung ke Cloud Firestore'
                : firebaseStatus.connectionError || 'Perlu otorisasi atau jaringan offline'}
            </div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3 space-y-1">
            <div className="text-slate-400 font-medium">Migrasi Otomatis Bab Lokal</div>
            <div className="font-semibold text-slate-200 tabular-nums">
              {firebaseStatus.migrating
                ? 'Sedang memigrasikan bab tanpa menghapus cache lokal...'
                : firebaseStatus.migratedCount > 0
                ? `${firebaseStatus.migratedCount} bab dimigrasikan aman`
                : firebaseStatus.activeSource === 'firestore'
                ? 'Koleksi chapters & questions siap'
                : 'Otomatis saat masuk Google Firebase'}
            </div>
          </div>
        </div>

        {showRulesPreview && (
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-2">
            <p className="text-[11px] text-slate-400">
              Aturan keamanan berikut sudah terpasang di proyek Firebase Anda, dan dapat disalin ulang kapan saja ke Firebase Console &gt; Firestore Database &gt; Rules.
            </p>
            <pre className="max-h-64 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] font-mono text-emerald-200 leading-relaxed">
              {FIRESTORE_SECURITY_RULES_TEXT}
            </pre>
          </div>
        )}
      </section>

      {/* SECTION 0B: MANAJEMEN POOL 28 API KEY (GEMINI, OPENAI, CLAUDE) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-cyan-400" />
              Pool 28 API Key Multi-Provider (Gemini · OpenAI/ChatGPT · Claude AI)
            </h2>
            <p className="text-xs text-slate-400">
              Seluruh kunci disimpan terenkripsi sebagai Environment Secrets server (mode tersembunyi <code className="text-slate-200">••••</code>) dan dipanggil melalui proxy backend anti-CORS dengan rotasi <em>round-robin</em> serta <em>auto-failover</em> saat kuota 429 habis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tabular-nums text-slate-300">
              {activeKeyCount}/{configuredKeyCount} aktif · {totalSlotsCount} total slot
            </span>

            <button
              type="button"
              onClick={() => void onRefreshKeyPoolStatus()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Segarkan Status
            </button>

            <button
              type="button"
              disabled={isTestingKeys}
              onClick={() => void onTestAllKeys()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isTestingKeys ? 'animate-pulse' : ''}`} />
              {isTestingKeys ? `Menguji ${totalSlotsCount} Slot Kunci...` : 'Uji Semua Kunci'}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-semibold text-slate-200">
              Auto-Failover Lintas Provider (Gemini ↔ ChatGPT ↔ Claude)
            </div>
            <p className="text-[11px] text-slate-400">
              Jika seluruh slot kunci pada provider target terkena limit 429, Kepala Agen otomatis mengalihkan tugas ke provider lain yang masih memiliki kuota aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                allowCrossProviderFailover: settings.allowCrossProviderFailover === false,
              })
            }
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              settings.allowCrossProviderFailover !== false
                ? 'border-emerald-700 bg-emerald-950/50 text-emerald-300'
                : 'border-slate-700 bg-slate-900 text-slate-400'
            }`}
          >
            {settings.allowCrossProviderFailover !== false ? 'Aktif (Direkomendasikan)' : 'Nonaktif'}
          </button>
        </div>

        <div className="space-y-4">
          {providerGroups.map((group) => {
            const groupSlots = keyPoolSlots.filter((s) => s.provider === group.provider);
            const groupConfigured = groupSlots.filter((s) => s.configuredOnServer).length;
            return (
              <div
                key={group.provider}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                  <div>
                    <h3 className={`text-sm font-bold ${group.accentCls}`}>{group.title}</h3>
                    <p className="text-[11px] text-slate-400">{group.subtitle}</p>
                  </div>
                  <span className="text-[11px] font-semibold tabular-nums text-slate-400">
                    {groupConfigured}/{groupSlots.length} terisi di Secrets
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {groupSlots.map((slot) => {
                    const stMeta = keyStatusLabelMap[slot.status];
                    const engineBadge = slot.detectedEngine
                      ? slot.detectedEngine.toUpperCase()
                      : null;
                    return (
                      <div
                        key={slot.slotId}
                        className="rounded-lg border border-slate-800/90 bg-slate-900/75 p-2.5 space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono font-bold text-slate-100 text-[11px] truncate">
                              {slot.slotId}
                            </span>
                            {engineBadge && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 shrink-0">
                                {engineBadge}
                              </span>
                            )}
                          </div>
                          <span className={`font-semibold text-[10px] shrink-0 ${stMeta.cls}`}>
                            {stMeta.text}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                          <span className="font-mono text-slate-300 truncate">
                            {slot.configuredOnServer ? slot.maskedPreview : '•••• (Kosong)'}
                          </span>
                          <div className="flex items-center gap-1.5 tabular-nums shrink-0">
                            {typeof slot.lastLatencyMs === 'number' && (
                              <span>{slot.lastLatencyMs}ms</span>
                            )}
                            <span>{slot.usageCount}x</span>
                            {slot.configuredOnServer && (
                              <button
                                type="button"
                                onClick={() => onToggleKeySlotEnabled(slot.slotId)}
                                className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold ${
                                  slot.enabled
                                    ? 'border-emerald-800 bg-emerald-950/50 text-emerald-300'
                                    : 'border-slate-700 bg-slate-800 text-slate-400'
                                }`}
                              >
                                {slot.enabled ? 'Aktif' : 'Off'}
                              </button>
                            )}
                          </div>
                        </div>

                        {slot.lastError && (
                          <p className="text-[10px] text-rose-300/90 line-clamp-2">
                            {slot.lastError}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-400 leading-relaxed">
          Untuk menambah atau mengganti API key secara aman tanpa mengekspos kunci di browser atau database publik, tambahkan variabel di <strong>Settings &gt; Secrets</strong> AI Studio:{' '}
          <code className="text-cyan-300">GEMINI_KEY_1..12</code>,{' '}
          <code className="text-emerald-300">OPENAI_KEY_1..8</code>, dan{' '}
          <code className="text-amber-300">CLAUDE_KEY_1..8</code>. Sistem otomatis mendeteksi &amp; menyinkronkan provider asli setiap kunci (Gemini, Groq, OpenRouter, OpenAI, Claude, xAI, Mistral, Cerebras, Cloudflare, dll.) dan menonaktifkan sementara kunci yang saldo/kuotanya habis.
        </p>
      </section>

      {/* SECTION 1: PENGATURAN KONEKSI (PRESERVED INTACT) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-cyan-400" />
              Pengaturan Koneksi Studio &amp; Blogger API v3
            </h2>
            <p className="text-xs text-slate-400">
              Konfigurasi Blogger &amp; Apps Script tersimpan ke Firestore (saat login) dan cache lokal; token akses Google Blogger hanya disimpan sementara di memori sesi.
            </p>
          </div>
        </div>

        {/* Server-Side Gemini Engine Status */}
        <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Engine AI Gemini Server-Side (<code className="text-cyan-300">gemini-4-hydrogen</code>)
            </div>
            <p className="text-xs text-slate-400">
              {geminiConfigured === true
                ? 'Pool GEMINI_KEY / GEMINI_API_KEY aktif aman di lingkungan server (dikelola melalui Settings > Secrets pada AI Studio).'
                : geminiConfigured === false
                ? 'GEMINI_KEY_1 / GEMINI_API_KEY belum terpasang di server. Tambahkan variabel di panel Settings > Secrets AI Studio.'
                : 'Memeriksa ketersediaan konfigurasi Gemini server...'}
            </p>
          </div>
          <span
            className={`text-xs font-semibold tabular-nums ${
              geminiConfigured ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {geminiConfigured ? 'Siap Digunakan' : 'Menunggu Secret Server'}
          </span>
        </div>

        {/* Form Inputs: Apps Script URL, OAuth Client ID, Blogger Blog ID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Google Apps Script Web App URL */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-cyan-400" />
                Google Apps Script Web App URL (Sheets + Drive)
              </label>
              <span className={`text-[11px] font-medium ${appsScriptValid ? 'text-emerald-400' : 'text-slate-500'}`}>
                {appsScriptValid ? 'Format Valid' : 'Opsional (Fallback Lokal)'}
              </span>
            </div>

            <input
              type="url"
              value={settings.appsScriptUrl}
              onChange={(e) => onUpdateSettings({ ...settings, appsScriptUrl: e.target.value })}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white font-mono"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!appsScriptValid || isSyncingSheets}
                onClick={() => void onSyncSheets()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-45 text-xs font-semibold text-white"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncingSheets ? 'animate-spin' : ''}`} />
                Uji &amp; Sinkronkan Sheets
              </button>

              <button
                type="button"
                onClick={() => setShowAppsScriptCode((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-300"
              >
                <Code2 className="w-3.5 h-3.5" />
                Lihat Kode Apps Script
                {showAppsScriptCode ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Google Identity Services OAuth 2.0 + Blogger Blog ID */}
          <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-200">
                Google OAuth 2.0 Client ID &amp; Blogger Blog ID
              </label>
              <span className={`text-[11px] font-medium ${oauthToken ? 'text-emerald-400' : 'text-slate-500'}`}>
                {oauthToken ? 'Terhubung Blogger v3' : 'Belum Login Google'}
              </span>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                value={settings.oauthClientId}
                onChange={(e) => onUpdateSettings({ ...settings, oauthClientId: e.target.value })}
                placeholder="OAuth Client ID: 123456789-xxxx.apps.googleusercontent.com"
                className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-white font-mono"
              />

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={settings.bloggerBlogId}
                  onChange={(e) => onUpdateSettings({ ...settings, bloggerBlogId: e.target.value })}
                  placeholder="Blogger Blog ID (mis. 7849201938471)"
                  className="flex-1 rounded-lg bg-slate-900 border border-slate-800 focus:border-blue-500 focus:outline-none px-3 py-2 text-xs text-white font-mono"
                />

                {oauthToken ? (
                  <button
                    type="button"
                    onClick={onGoogleSignOut}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-800/60 bg-rose-950/40 hover:bg-rose-900/50 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Putuskan OAuth
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isAuthenticatingOAuth || !settings.oauthClientId.trim()}
                    onClick={() => void onGoogleSignIn()}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-45 text-xs font-semibold text-white whitespace-nowrap shrink-0"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    {isAuthenticatingOAuth ? 'Membuka Google...' : 'Masuk Google Blogger'}
                  </button>
                )}
              </div>

              {typeof window !== 'undefined' && (
                <div className="rounded-md border border-slate-800/80 bg-slate-900/80 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="truncate">
                    Authorized JS Origin aktif:{' '}
                    <code className="text-cyan-300">{window.location.origin}</code>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(window.location.origin);
                      setCopiedOrigin(true);
                      setTimeout(() => setCopiedOrigin(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-cyan-400 hover:underline font-medium shrink-0"
                  >
                    {copiedOrigin ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedOrigin ? 'Origin Tersalin' : 'Salin Origin'}
                  </button>
                </div>
              )}
            </div>

            {oauthBlogs.length > 0 && (
              <div className="pt-1 space-y-1">
                <span className="block text-[11px] text-slate-400">Pilih cepat Blog milik akun Anda:</span>
                <div className="flex flex-wrap gap-1.5">
                  {oauthBlogs.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => onUpdateSettings({ ...settings, bloggerBlogId: b.id })}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium ${
                        settings.bloggerBlogId === b.id
                          ? 'border-blue-500 bg-blue-950/50 text-blue-200'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {b.name} ({b.id})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {oauthError && <p className="text-xs text-rose-300">{oauthError}</p>}
          </div>
        </div>

        {/* Collapsible Google Apps Script Template */}
        {showAppsScriptCode && (
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-300">
                Salin skrip <code className="text-cyan-300">Code.gs</code> berikut ke Google Sheets (Extensions &gt; Apps Script), lalu <strong>Deploy &gt; New deployment &gt; Web app</strong> (Access: <em>Anyone</em>).
              </div>
              <button
                type="button"
                onClick={() => void handleCopyAppsScriptTemplate()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white"
              >
                {copiedAppsScript ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAppsScript ? 'Tersalin' : 'Salin Code.gs'}
              </button>
            </div>
            <pre className="max-h-72 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] font-mono text-cyan-200 leading-relaxed">
              {GOOGLE_APPS_SCRIPT_CODE_TEMPLATE}
            </pre>
          </div>
        )}
      </section>

      {/* SECTION 2: GENERATOR & PENGELOLA BANK SOAL DINAMIS (SEMUA MAPEL & BAB) */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              Generator &amp; Pengelola Bank Soal Dinamis (Semua Mapel &amp; Bab)
            </h2>
            <p className="text-xs text-slate-400">
              Susun otomatis 10 Pilihan Ganda (a–e), 5 Soal Esai berubrik, dan 2 Tugas Proyek/Praktik sesuai bab aktif atau topik/CP/TP bebas untuk KJD, TJKN, ASJ, Keamanan Jaringan, Pemrograman Web, KKA, dan DDPK.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                isEditMode
                  ? 'border-amber-600/70 bg-amber-950/50 text-amber-200'
                  : 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" />
              {isEditMode ? 'Selesai Edit Soal' : 'Edit Soal Manual'}
            </button>

            <button
              type="button"
              onClick={() => void handleCopyTeacherKeySheet()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              {copiedAnswerKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedAnswerKey ? 'Kunci & Rubrik Tersalin' : 'Salin Kunci, Pembahasan & Rubrik'}
            </button>
          </div>
        </div>

        {/* AI Generator Panel */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Source Mode Switch */}
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-900 border border-slate-800">
              <button
                type="button"
                onClick={() => setSourceMode('active_post')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  sourceMode === 'active_post'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Dari Bab / Artikel Aktif
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('custom_topic')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  sourceMode === 'custom_topic'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Dari Topik Bebas / CP / TP / LKPD
              </button>
            </div>

            {/* Difficulty / Level */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-medium">Fokus Level:</span>
              <select
                value={difficultyFocus}
                onChange={(e) => setDifficultyFocus(e.target.value as BankSoalDifficultyFocus)}
                className="rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                <option value="standar_smk">Standar SMK (Konsep + Aplikasi)</option>
                <option value="hots_analisis">HOTS &amp; Analisis Studi Kasus</option>
                <option value="praktik_industri">Praktik Lab / Troubleshooting Industri</option>
              </select>
            </div>
          </div>

          {sourceMode === 'active_post' ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-xs space-y-1">
                <div className="font-semibold text-cyan-300">
                  Konteks Aktif: {post.meta.nomor_bab} · {post.meta.judul_bab}
                </div>
                <div className="text-slate-400">
                  Mapel: <span className="text-slate-200">{post.meta.mapel}</span> · Sub-bab terbaca:{' '}
                  <span className="text-slate-200">
                    {post.sub_bab.map((s) => `${s.kode_sub}. ${s.judul_sub}`).join(' | ') || 'Belum ada sub-bab'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Arahan / Fokus Tambahan Guru (Opsional)
                </label>
                <input
                  type="text"
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  placeholder="Misal: Fokus pada troubleshooting port trunk, perhitungan subnet, atau keselamatan perangkat..."
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-[11px] text-slate-400 font-medium">
                  Preset Cepat Mata Pelajaran SMK (simonmurd.com):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SUBJECT_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleSelectSubjectPreset(preset)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors ${
                        customMapel === preset.mapel
                          ? 'border-cyan-500 bg-cyan-950/40 text-cyan-200'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Mata Pelajaran / Bidang Kejuruan
                  </label>
                  <input
                    type="text"
                    value={customMapel}
                    onChange={(e) => setCustomMapel(e.target.value)}
                    placeholder="Contoh: Administrasi Sistem Jaringan (Kelas XI TJKT)"
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                    Judul Bab / Topik Utama
                  </label>
                  <input
                    type="text"
                    value={customJudulBab}
                    onChange={(e) => setCustomJudulBab(e.target.value)}
                    placeholder="Contoh: Konfigurasi DNS Server BIND9 & Troubleshooting"
                    className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Ringkasan Materi / CP / TP / Rujukan LKPD
                </label>
                <textarea
                  rows={3}
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  placeholder="Tempelkan poin materi, Capaian Pembelajaran (CP), Tujuan Pembelajaran (TP), atau catatan praktik dari blog/silabus Anda..."
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 focus:border-cyan-500 focus:outline-none px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-slate-400">
              Output otomatis: 10 Pilihan Ganda (a–e + pembahasan) · 5 Esai (+ kunci &amp; rubrik) · 2 Proyek/Praktik (+ panduan &amp; rubrik).
            </span>

            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void handleGenerate()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating
                ? 'Menyusun 10 PG + 5 Esai + 2 Proyek...'
                : 'Generate Bank Soal Otomatis (AI)'}
            </button>
          </div>

          {generateError && (
            <div className="rounded-lg border border-rose-800/70 bg-rose-950/50 px-3 py-2 text-xs text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{generateError}</span>
            </div>
          )}
        </div>

        {/* Pending Sync / Apply Action Bar */}
        {(hasPendingChanges || generatedMetaLabel) && (
          <div className="rounded-xl border border-cyan-700/70 bg-cyan-950/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-cyan-200 flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-cyan-400" />
                {generatedMetaLabel || `Perubahan Bank Soal Belum Diterapkan ke ${post.meta.nomor_bab}`}
              </div>
              {generatedSummary && <p className="text-[11px] text-cyan-100/80">{generatedSummary}</p>}
              <p className="text-[11px] text-slate-300">
                Menerapkan bank soal hanya memperbarui bagian <strong>Ulangan Akhir</strong> pada bab aktif (<em>{post.meta.nomor_bab} · {post.meta.judul_bab}</em>) tanpa mengubah identitas bab, pendahuluan, atau sub-bab.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isApplying}
                onClick={handleResetToActivePost}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset ke Soal Bab Aktif
              </button>

              <button
                type="button"
                disabled={isApplying}
                onClick={() => void handleApplyToPost(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Terapkan ke Bab Aktif
              </button>

              <button
                type="button"
                disabled={isApplying}
                onClick={() => void handleApplyToPost(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-bold text-white"
              >
                <Save className="w-3.5 h-3.5" />
                Terapkan &amp; Simpan ke Database
              </button>
            </div>
          </div>
        )}

        {/* SECTION A: PILIHAN GANDA */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 tabular-nums">
              A. Pilihan Ganda ({workspaceUlangan.pilihan_ganda.length} Soal)
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Opsi a–e · Kunci Jawaban · Pembahasan</span>
              {isEditMode && (
                <button
                  type="button"
                  onClick={addMcqItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Soal PG
                </button>
              )}
            </div>
          </div>

          {workspaceUlangan.pilihan_ganda.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada soal pilihan ganda pada bab ini.</p>
          ) : (
            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/70">
              {workspaceUlangan.pilihan_ganda.map((q, qIdx) => (
                <div key={`pg-${q.nomor}-${qIdx}`} className="p-3.5 space-y-2 text-xs">
                  {isEditMode ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-cyan-300 tabular-nums">Soal PG #{q.nomor}</span>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
                            Kunci:
                            <select
                              value={q.kunci.toLowerCase()}
                              onChange={(e) => updateMcqItem(qIdx, { kunci: e.target.value })}
                              className="rounded bg-slate-900 border border-slate-700 px-2 py-0.5 text-emerald-300 font-bold"
                            >
                              {['a', 'b', 'c', 'd', 'e'].map((letter) => (
                                <option key={letter} value={letter}>
                                  {letter.toUpperCase()}
                                </option>
                              ))}
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() => removeMcqItem(qIdx)}
                            className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                            title="Hapus soal PG"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={q.pertanyaan}
                        onChange={(e) => updateMcqItem(qIdx, { pertanyaan: e.target.value })}
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                        {['a', 'b', 'c', 'd', 'e'].map((letter, optIdx) => (
                          <div key={letter} className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-slate-400 w-4">{letter}.</span>
                            <input
                              type="text"
                              value={q.opsi[optIdx] || ''}
                              onChange={(e) => {
                                const nextOpts = [...q.opsi];
                                while (nextOpts.length < 5) nextOpts.push('');
                                nextOpts[optIdx] = e.target.value;
                                updateMcqItem(qIdx, { opsi: nextOpts });
                              }}
                              className="flex-1 rounded bg-slate-900 border border-slate-800 px-2 py-1 text-xs text-slate-200"
                            />
                          </div>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={q.pembahasan}
                        onChange={(e) => updateMcqItem(qIdx, { pembahasan: e.target.value })}
                        placeholder="Pembahasan kunci jawaban..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-300"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold text-slate-100">
                          {q.nomor}. {q.pertanyaan}
                        </p>
                        <span className="font-mono font-bold text-emerald-400 shrink-0">
                          Kunci: {q.kunci.toUpperCase()}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pl-3 text-[11px]">
                        {q.opsi.map((opt, optIdx) => {
                          const letter = String.fromCharCode(97 + optIdx);
                          const isKey = q.kunci.toLowerCase() === letter;
                          return (
                            <div
                              key={letter}
                              className={isKey ? 'text-emerald-300 font-semibold' : 'text-slate-400'}
                            >
                              <span className="font-mono">{letter}.</span> {opt}
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-slate-400">
                        <strong className="text-slate-300">Pembahasan:</strong> {q.pembahasan || '-'}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION B: SOAL ESAI & RUBRIK JAWABAN */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 tabular-nums">
              B. Soal Esai &amp; Rubrik Jawaban ({workspaceUlangan.esai.length} Soal)
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Pemahaman · Analisis · Kunci &amp; Rubrik Skor</span>
              {isEditMode && (
                <button
                  type="button"
                  onClick={addEsaiItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Soal Esai
                </button>
              )}
            </div>
          </div>

          {workspaceUlangan.esai.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada soal esai pada bab ini.</p>
          ) : (
            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/70">
              {workspaceUlangan.esai.map((e, eIdx) => (
                <div key={`esai-${e.nomor}-${eIdx}`} className="p-3.5 space-y-2 text-xs">
                  {isEditMode ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-cyan-300 tabular-nums">Esai #{e.nomor}</span>
                        <button
                          type="button"
                          onClick={() => removeEsaiItem(eIdx)}
                          className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                          title="Hapus soal esai"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={e.pertanyaan}
                        onChange={(ev) => updateEsaiItem(eIdx, { pertanyaan: ev.target.value })}
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={e.kunci_jawaban}
                        onChange={(ev) => updateEsaiItem(eIdx, { kunci_jawaban: ev.target.value })}
                        placeholder="Kunci / poin jawaban..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-emerald-200"
                      />
                      <input
                        type="text"
                        value={e.rubrik_penilaian || ''}
                        onChange={(ev) => updateEsaiItem(eIdx, { rubrik_penilaian: ev.target.value })}
                        placeholder="Rubrik penilaian (kriteria skor 1-4 / bobot poin)..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="font-semibold text-slate-100">
                        {e.nomor}. {e.pertanyaan}
                      </p>
                      <p className="text-emerald-300/90">
                        <strong className="text-emerald-400">Kunci Jawaban:</strong> {e.kunci_jawaban || '-'}
                      </p>
                      {e.rubrik_penilaian && (
                        <p className="text-amber-200/90">
                          <strong className="text-amber-300">Rubrik Penilaian:</strong> {e.rubrik_penilaian}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION C: TUGAS PROYEK & PRAKTIK */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 tabular-nums">
              C. Tugas Proyek &amp; Praktik ({praktikTasks.length} Tugas)
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Instruksi Siswa · Panduan Kerja · Rubrik Penilaian</span>
              {isEditMode && (
                <button
                  type="button"
                  onClick={addPraktikItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  Tambah Tugas Praktik
                </button>
              )}
            </div>
          </div>

          {praktikTasks.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada tugas proyek/praktik pada bab ini.</p>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {praktikTasks.map((task, tIdx) => (
                <div
                  key={`prak-${task.nomor}-${tIdx}`}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-2 text-xs"
                >
                  {isEditMode ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-violet-300 tabular-nums">Tugas Proyek #{task.nomor}</span>
                        <button
                          type="button"
                          onClick={() => removePraktikItem(tIdx)}
                          className="p-1 rounded border border-slate-800 text-slate-400 hover:text-rose-400"
                          title="Hapus tugas praktik"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={task.judul}
                        onChange={(ev) => updatePraktikItem(tIdx, { judul: ev.target.value })}
                        placeholder="Judul tugas..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-white font-semibold"
                      />
                      <textarea
                        rows={2}
                        value={task.instruksi}
                        onChange={(ev) => updatePraktikItem(tIdx, { instruksi: ev.target.value })}
                        placeholder="Instruksi siswa..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-slate-200"
                      />
                      <textarea
                        rows={2}
                        value={task.panduan_kerja}
                        onChange={(ev) => updatePraktikItem(tIdx, { panduan_kerja: ev.target.value })}
                        placeholder="Panduan kerja bertahap..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-cyan-200"
                      />
                      <textarea
                        rows={2}
                        value={task.rubrik_penilaian}
                        onChange={(ev) => updatePraktikItem(tIdx, { rubrik_penilaian: ev.target.value })}
                        placeholder="Rubrik & indikator penilaian..."
                        className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-xs text-amber-200"
                      />
                    </div>
                  ) : (
                    <>
                      <div className="font-bold text-violet-300">
                        {task.nomor}. {task.judul}
                      </div>
                      <p className="text-slate-200 leading-relaxed">{task.instruksi}</p>
                      {task.panduan_kerja && (
                        <p className="text-cyan-200/90 leading-relaxed">
                          <strong className="text-cyan-300">Panduan Kerja:</strong> {task.panduan_kerja}
                        </p>
                      )}
                      {task.rubrik_penilaian && (
                        <p className="text-amber-200/90 leading-relaxed">
                          <strong className="text-amber-300">Rubrik Penilaian:</strong> {task.rubrik_penilaian}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
