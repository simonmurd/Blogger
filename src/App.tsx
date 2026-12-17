import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BlogPreview } from './components/BlogPreview';
import { CodeViewer } from './components/CodeViewer';
import { SeoAuditPanel } from './components/SeoAuditPanel';
import { BloggerGuideModal } from './components/BloggerGuideModal';
import { BLOGGER_FULL_XML } from './data/bloggerTemplate';
import { FuturisticLogoS } from './components/FuturisticEmblems';
import { TkjCoverGallery } from './components/TkjCoverGallery';
import { AiSvgGenerator } from './components/AiSvgGenerator';
import { TKJ_COVER_COMBINATIONS } from './data/tkjCoverCombinations';
import { CmsDatabaseTab } from './components/cms/CmsDatabaseTab';
import { CmsStructuredEditorTab } from './components/cms/CmsStructuredEditorTab';
import { CmsVisualStudioTab } from './components/cms/CmsVisualStudioTab';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CmsQaAuditorTab } from './components/cms/CmsQaAuditorTab';
import { CmsBankAndSettingsTab } from './components/cms/CmsBankAndSettingsTab';
import { CmsOrchestratorTab } from './components/cms/CmsOrchestratorTab';
import { LegacyRemasterDiffModal } from './components/cms/LegacyRemasterDiffModal';
import { OwnerAuthGate } from './components/auth/OwnerAuthGate';
import {
  authorizedFetch,
  FIREBASE_APP_CONFIG,
  firebaseAuth,
  getOwnerFirebaseIdToken,
  isAuthorizedOwnerUser,
  resolveGoogleRedirectResult,
  signInWithGoogleFirebase,
  signOutFirebase,
  testFirestoreConnection,
} from './firebase/firebaseClient';
import {
  appendAgentConversationToFirestore,
  appendAgentLogToFirestore,
  appendEditorialHandoffToFirestore,
  clearAgentConversationsFromFirestore,
  clearEditorialHandoffsFromFirestore,
  createDefaultDivisionProgressStates,
  deleteAgentQueueJobFromFirestore,
  deleteChapterFromFirestore,
  ensureFirestoreInitialized,
  saveAgentQueueControlToFirestore,
  saveAgentQueueJobToFirestore,
  saveChapterToFirestore,
  saveCmsSettingsToFirestore,
  saveDivisionProgressToFirestore,
  subscribeAgentConversations,
  subscribeAgentLogs,
  subscribeAgentQueueControl,
  subscribeAgentQueueJobs,
  subscribeChapters,
  subscribeCmsSettings,
  subscribeDivisionProgress,
  subscribeEditorialHandoffs,
  subscribeQuestions,
} from './firebase/firestoreCmsStore';
import type {
  AgentChatQuickAction,
  AgentConversationMessage,
  AgentDelegationLog,
  AgentQueueControlState,
  AgentQueueJob,
  ApiKeySlotMetadata,
  Below100ScanSummary,
  BloggerArchiveFeedSummary,
  CmsConnectionSettings,
  DivisionProgressState,
  EditorialDiagnosticBlock,
  EditorialDivisionId,
  EditorialHandoffReport,
  EditorialReplyBubble,
  ErlanggaAuditNote,
  ErlanggaCmsPost,
  ErlanggaUlanganAkhir,
  ErlanggaVisualAsset,
  FirebaseSyncStatus,
  FirestoreQuestionBankDoc,
  OrchestratorRetryItem,
  ProBloggerAuditReport,
  ScannedBloggerPostItem,
  VisualStudioHandoffPayload,
  WorkforceRosterSnapshot,
} from './types/erlanggaCms';
import {
  deletePostInAppsScript,
  fetchPostsFromAppsScript,
  isValidAppsScriptUrl,
  loadCmsConnectionSettings,
  loadLocalCmsPosts,
  normalizeLoadedCmsPost,
  saveCmsConnectionSettings,
  saveLocalCmsPosts,
  savePostToAppsScript,
} from './utils/appsScriptSync';
import {
  fetchBloggerPostsBatch,
  fetchBloggerXmlFeed,
  fetchUserBloggerBlogs,
  publishOrUpdateBloggerPost,
  requestBloggerOAuthToken,
  revokeBloggerOAuthToken,
  type BloggerSelfBlogSummary,
} from './utils/bloggerApi';
import {
  auditRawBloggerPostHtml,
  buildProBloggerAuditReport,
  evaluateFiveGateQc,
} from './utils/cmsQaAudit';
import { sanitizeTheorySvg } from './utils/svgSanitizer';
import {
  applyBankSoalToPost,
  type GenerateBankSoalPayload,
} from './utils/bankSoalGenerator';
import type { DatabaseBulkProgressState } from './utils/databaseFilterHelper';
import {
  buildCatalogBlueprintSvg,
  buildStarterPostFromCatalogItem,
  type FaseFCatalogChapter,
} from './data/tjktFaseFCatalog';
import {
  Smartphone,
  Tablet,
  Monitor,
  Sun,
  Moon,
  Download,
  Code2,
  Gauge,
  Eye,
  HelpCircle,
  Sparkles,
  Check,
  Copy,
  LayoutGrid,
  Wand2,
  Database,
  FileEdit,
  Image as ImageIcon,
  ShieldCheck,
  Settings2,
  X,
  AlertTriangle,
  CheckCircle2,
  Bot,
  LogOut,
} from 'lucide-react';

type StudioSuite = 'cms' | 'theme';
type CmsTabId = 'database' | 'editor' | 'visuals' | 'qa' | 'agent' | 'settings';
type ThemeTabId = 'preview' | 'covers' | 'svg-ai' | 'code' | 'audit';

export default function App() {
  // Workspace suite switcher: Simonmurd AI CMS vs Theme XML & Blog Preview
  const [studioSuite, setStudioSuite] = useState<StudioSuite>('cms');
  const [cmsTab, setCmsTab] = useState<CmsTabId>('database');
  const [themeTab, setThemeTab] = useState<ThemeTabId>('preview');

  // Legacy Theme XML & Blog Preview state
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [darkModePreview, setDarkModePreview] = useState<boolean>(true);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [copiedQuick, setCopiedQuick] = useState<boolean>(false);

  // Simonmurd AI CMS state
  const [settings, setSettings] = useState<CmsConnectionSettings>(() => loadCmsConnectionSettings());
  const [posts, setPosts] = useState<ErlanggaCmsPost[]>(() => loadLocalCmsPosts());
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [isSyncingSheets, setIsSyncingSheets] = useState<boolean>(false);
  const [sheetsSyncMessage, setSheetsSyncMessage] = useState<string | null>(null);
  const [isPublishingBlogger, setIsPublishingBlogger] = useState<boolean>(false);

  // Firebase Firestore Real-Time State
  const [firebaseStatus, setFirebaseStatus] = useState<FirebaseSyncStatus>({
    configured: true,
    connectionChecked: false,
    connectionHealthy: false,
    userUid: null,
    userEmail: null,
    emailVerified: false,
    authLoading: true,
    migrating: false,
    migratedCount: 0,
    activeSource: 'local_fallback',
    firestoreProjectId: FIREBASE_APP_CONFIG.projectId,
    firestoreDatabaseId: FIREBASE_APP_CONFIG.firestoreDatabaseId,
  });
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthActionBusy, setIsAuthActionBusy] = useState<boolean>(false);
  const [authGateError, setAuthGateError] = useState<string | null>(null);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState<boolean>(false);
  const [firestoreQuestions, setFirestoreQuestions] = useState<FirestoreQuestionBankDoc[]>([]);

  // 12-Slot Multi-Provider API Key Pool + Master Orchestrator State
  const [keyPoolSlots, setKeyPoolSlots] = useState<ApiKeySlotMetadata[]>([]);
  const [isTestingKeys, setIsTestingKeys] = useState<boolean>(false);
  const [agentHistoryLogs, setAgentHistoryLogs] = useState<AgentDelegationLog[]>([]);
  const [agentLiveLogs, setAgentLiveLogs] = useState<AgentDelegationLog[]>([]);
  const [isOrchestrating, setIsOrchestrating] = useState<boolean>(false);
  const [orchestratorSummary, setOrchestratorSummary] = useState<string | null>(null);
  const [orchestratorUpdatedIds, setOrchestratorUpdatedIds] = useState<string[]>([]);
  const [sessionRepairedIds, setSessionRepairedIds] = useState<string[]>([]);
  const [sessionAuditedIds, setSessionAuditedIds] = useState<string[]>([]);
  const [orchestratorRetryQueue, setOrchestratorRetryQueue] = useState<OrchestratorRetryItem[]>([]);
  const [workforceRoster, setWorkforceRoster] = useState<WorkforceRosterSnapshot | null>(null);
  const [below100Scan, setBelow100Scan] = useState<Below100ScanSummary | null>(null);
  const [updatedScoreHistory, setUpdatedScoreHistory] = useState<
    Record<string, { before: number; after: number }>
  >({});
  const [autoPilotMode, setAutoPilotMode] = useState<boolean>(false);
  const orchestratorAbortRef = useRef<AbortController | null>(null);

  // Conversational Kepala Agen & Persistent Background Queue (Firestore + Server Engine)
  const [agentMessages, setAgentMessages] = useState<AgentConversationMessage[]>([]);
  const [isAgentChatting, setIsAgentChatting] = useState<boolean>(false);
  const [agentQueueJobs, setAgentQueueJobs] = useState<AgentQueueJob[]>([]);
  const [agentQueueControl, setAgentQueueControl] = useState<AgentQueueControlState>({
    id: 'queue-control-default',
    isPaused: false,
    staleThresholdMinutes: 4,
    batchSize: 1,
    totalCompletedCount: 0,
  });
  const [cronSecretConfigured, setCronSecretConfigured] = useState<boolean>(false);
  const [isProcessingQueueBatch, setIsProcessingQueueBatch] = useState<boolean>(false);
  const [isSyncingQueue, setIsSyncingQueue] = useState<boolean>(false);
  const [editorialHandoffs, setEditorialHandoffs] = useState<EditorialHandoffReport[]>(() => {
    try {
      const raw = localStorage.getItem('simonmurd_editorial_handoffs_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.slice(0, 60);
      }
    } catch {
      // ignore local cache read failure
    }
    return [];
  });
  const [divisionProgress, setDivisionProgress] = useState<DivisionProgressState[]>(() => {
    try {
      const raw = localStorage.getItem('simonmurd_division_progress_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 5) return parsed;
      }
    } catch {
      // ignore local cache read failure
    }
    return createDefaultDivisionProgressStates();
  });
  const agentSessionIdRef = useRef<string>(`sess-${Date.now().toString(36)}`);
  const initialQueueReconciledUidRef = useRef<string | null>(null);

  // Google Identity Services OAuth token kept strictly in React memory (never persisted)
  const [bloggerAccessToken, setBloggerAccessToken] = useState<string | null>(null);
  const [oauthBlogs, setOauthBlogs] = useState<BloggerSelfBlogSummary[]>([]);
  const [isAuthenticatingOAuth, setIsAuthenticatingOAuth] = useState<boolean>(false);
  const [oauthError, setOauthError] = useState<string | null>(null);

  // Safe Read-Only Batch Blogger Audit Scanner + Quick Handoffs + 5-Gate & Legacy Remastering
  const [scannedBloggerPosts, setScannedBloggerPosts] = useState<ScannedBloggerPostItem[]>([]);
  const [bloggerArchiveSummary, setBloggerArchiveSummary] =
    useState<BloggerArchiveFeedSummary | null>(null);
  const [bloggerBatchNextToken, setBloggerBatchNextToken] = useState<string | undefined>(undefined);
  const [isScanningBloggerBatch, setIsScanningBloggerBatch] = useState<boolean>(false);
  const [isFetchingXmlFeed, setIsFetchingXmlFeed] = useState<boolean>(false);
  const [xmlFeedNextIndex, setXmlFeedNextIndex] = useState<number>(1);
  const [bloggerScanError, setBloggerScanError] = useState<string | null>(null);
  const [inspectedBloggerPost, setInspectedBloggerPost] = useState<ScannedBloggerPostItem | null>(null);
  const [visualHandoff, setVisualHandoff] = useState<VisualStudioHandoffPayload | null>(null);
  const [editorSuggestedPrompt, setEditorSuggestedPrompt] = useState<string | null>(null);
  const [isRunningFiveGate, setIsRunningFiveGate] = useState<boolean>(false);
  const [isProducingFiveGate, setIsProducingFiveGate] = useState<boolean>(false);
  const [remasteringLegacyId, setRemasteringLegacyId] = useState<string | null>(null);
  const [diffModalPostId, setDiffModalPostId] = useState<string | null>(null);

  // Transient notification banner (replaces alert/popup)
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const showToast = useCallback((kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
  }, []);

  const markChapterAudited = useCallback((postId: string) => {
    setSessionAuditedIds((prev) => (prev.includes(postId) ? prev : [...prev, postId]));
  }, []);

  const markChapterRepaired = useCallback((postId: string) => {
    setSessionRepairedIds((prev) => (prev.includes(postId) ? prev : [...prev, postId]));
    setSessionAuditedIds((prev) => (prev.includes(postId) ? prev : [...prev, postId]));
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshKeyPoolStatus = useCallback(
    async (disabledList: string[] = settings.disabledKeySlots || []) => {
      if (!isAuthorizedOwnerUser(firebaseAuth.currentUser)) return null;
      try {
        const qs = disabledList.length > 0 ? `?disabled=${encodeURIComponent(disabledList.join(','))}` : '';
        const resp = await authorizedFetch(`/api/ai/keys/status${qs}`);
        const data = (await resp.json().catch(() => ({}))) as {
          slots?: ApiKeySlotMetadata[];
          workforce?: WorkforceRosterSnapshot;
        };
        if (resp.ok && Array.isArray(data.slots)) {
          setKeyPoolSlots(data.slots);
          if (data.workforce) {
            setWorkforceRoster(data.workforce);
          }
          setGeminiConfigured(
            data.slots.some((s) => s.provider === 'gemini' && s.configuredOnServer)
          );
          return data.slots;
        }
      } catch {
        // Keep existing slots state
      }
      return null;
    },
    [settings.disabledKeySlots]
  );

  const refreshWorkforceRoster = useCallback(async () => {
    if (!isAuthorizedOwnerUser(firebaseAuth.currentUser)) return;
    try {
      const disabledList = settings.disabledKeySlots || [];
      const qs =
        disabledList.length > 0 ? `?disabled=${encodeURIComponent(disabledList.join(','))}` : '';
      const resp = await authorizedFetch(`/api/ai/keys/workforce${qs}`);
      const data = (await resp.json().catch(() => ({}))) as {
        workforce?: WorkforceRosterSnapshot;
      };
      if (resp.ok && data.workforce) {
        setWorkforceRoster(data.workforce);
      }
    } catch {
      // ignore transient workforce poll failure
    }
  }, [settings.disabledKeySlots]);

  // Check server-side health & Firestore connection on mount
  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: { geminiConfigured?: boolean }) => {
        if (active) setGeminiConfigured(Boolean(data?.geminiConfigured));
      })
      .catch(() => {
        if (active) setGeminiConfigured(false);
      });

    void testFirestoreConnection().then((probe) => {
      if (!active) return;
      setFirebaseStatus((prev) => ({
        ...prev,
        connectionChecked: true,
        connectionHealthy: probe.ok,
        connectionError: probe.error,
      }));
    });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load owner-authenticated AI key pool status once owner signs in
  useEffect(() => {
    if (!authUser || !isAuthorizedOwnerUser(authUser)) return;
    void refreshKeyPoolStatus();
  }, [authUser, refreshKeyPoolStatus]);

  // Firebase Auth & Real-Time Firestore Listeners + Non-Destructive Auto-Migration
  useEffect(() => {
    let unsubChapters: (() => void) | null = null;
    let unsubQuestions: (() => void) | null = null;
    let unsubSettings: (() => void) | null = null;
    let unsubLogs: (() => void) | null = null;
    let unsubQueueJobs: (() => void) | null = null;
    let unsubQueueControl: (() => void) | null = null;
    let unsubConversations: (() => void) | null = null;
    let unsubHandoffs: (() => void) | null = null;
    let unsubDivisionProgress: (() => void) | null = null;

    const cleanupSubscriptions = () => {
      unsubChapters?.();
      unsubQuestions?.();
      unsubSettings?.();
      unsubLogs?.();
      unsubQueueJobs?.();
      unsubQueueControl?.();
      unsubConversations?.();
      unsubHandoffs?.();
      unsubDivisionProgress?.();
      unsubChapters = null;
      unsubQuestions = null;
      unsubSettings = null;
      unsubLogs = null;
      unsubQueueJobs = null;
      unsubQueueControl = null;
      unsubConversations = null;
      unsubHandoffs = null;
      unsubDivisionProgress = null;
    };

    void resolveGoogleRedirectResult().catch((err: unknown) => {
      setAuthGateError(
        err instanceof Error ? err.message : 'Gagal menyelesaikan login redirect Google.'
      );
    });

    const unsubAuth = onAuthStateChanged(firebaseAuth, async (user) => {
      cleanupSubscriptions();
      setAuthUser(user);
      setAvatarLoadFailed(false);

      if (!user || !isAuthorizedOwnerUser(user)) {
        setFirebaseStatus((prev) => ({
          ...prev,
          userUid: user?.uid || null,
          userEmail: user?.email || null,
          emailVerified: Boolean(user?.emailVerified),
          authLoading: false,
          migrating: false,
          activeSource: 'local_fallback',
        }));
        return;
      }

      setAuthGateError(null);
      setFirebaseStatus((prev) => ({
        ...prev,
        userUid: user.uid,
        userEmail: user.email || null,
        emailVerified: true,
        authLoading: false,
        migrating: true,
        connectionChecked: true,
        connectionHealthy: true,
        connectionError: undefined,
      }));

      try {
        const localSnapshotPosts = loadLocalCmsPosts();
        const localSnapshotSettings = loadCmsConnectionSettings();
        const initRes = await ensureFirestoreInitialized({
          uid: user.uid,
          email: user.email || null,
          localPosts: localSnapshotPosts,
          localSettings: localSnapshotSettings,
        });

        setFirebaseStatus((prev) => ({
          ...prev,
          migrating: false,
          migratedCount: initRes.migratedChapters || prev.migratedCount,
          activeSource: 'firestore',
          lastSyncAt: new Date().toISOString(),
        }));

        if (initRes.migratedChapters > 0) {
          showToast(
            'success',
            `Migrasi otomatis selesai: ${initRes.migratedChapters} bab & bank soal tersimpan real-time di Firebase Firestore.`
          );
        }

        unsubChapters = subscribeChapters(user.uid, (remotePosts) => {
          if (remotePosts.length > 0) {
            setPosts(remotePosts);
            saveLocalCmsPosts(remotePosts);
          }
          setFirebaseStatus((prev) => ({
            ...prev,
            activeSource: 'firestore',
            lastSyncAt: new Date().toISOString(),
          }));
        });

        unsubQuestions = subscribeQuestions(user.uid, (questions) => {
          setFirestoreQuestions(questions);
        });

        unsubSettings = subscribeCmsSettings(user.uid, (remote) => {
          if (!remote) return;
          if (remote.settings) {
            setSettings((prev) => {
              const merged: CmsConnectionSettings = {
                ...prev,
                ...remote.settings,
              };
              saveCmsConnectionSettings(merged);
              return merged;
            });
          }
          if (typeof remote.migratedChapterCount === 'number' && remote.migratedChapterCount > 0) {
            setFirebaseStatus((prev) => ({
              ...prev,
              migratedCount: remote.migratedChapterCount || prev.migratedCount,
            }));
          }
        });

        unsubLogs = subscribeAgentLogs(user.uid, (logs) => {
          setAgentHistoryLogs(logs);
        });

        unsubQueueJobs = subscribeAgentQueueJobs(user.uid, (jobs) => {
          setAgentQueueJobs(jobs);
        });

        unsubQueueControl = subscribeAgentQueueControl(user.uid, (ctrl) => {
          if (ctrl) {
            setAgentQueueControl(ctrl);
          }
        });

        unsubConversations = subscribeAgentConversations(user.uid, (msgs) => {
          setAgentMessages(msgs);
        });

        unsubHandoffs = subscribeEditorialHandoffs(user.uid, (items) => {
          setEditorialHandoffs(items);
          try {
            localStorage.setItem('simonmurd_editorial_handoffs_v1', JSON.stringify(items.slice(0, 60)));
          } catch {
            // ignore quota error
          }
        });

        unsubDivisionProgress = subscribeDivisionProgress(user.uid, (states) => {
          if (!states || states.length === 0) return;
          setDivisionProgress(states);
          try {
            localStorage.setItem('simonmurd_division_progress_v1', JSON.stringify(states));
          } catch {
            // ignore quota error
          }
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal menghubungkan ke Firebase Firestore.';
        setFirebaseStatus((prev) => ({
          ...prev,
          migrating: false,
          connectionHealthy: false,
          connectionError: msg,
          activeSource: 'local_fallback',
        }));
      }
    });

    return () => {
      cleanupSubscriptions();
      unsubAuth();
    };
  }, [showToast]);

  // Active post resolved safely
  const activePost = useMemo(() => {
    return posts.find((p) => p.id === settings.activePostId) || posts[0];
  }, [posts, settings.activePostId]);

  const handleUpdateSettings = useCallback(
    (next: CmsConnectionSettings) => {
      setSettings(next);
      saveCmsConnectionSettings(next);
      const user = firebaseAuth.currentUser;
      if (user && isAuthorizedOwnerUser(user)) {
        void saveCmsSettingsToFirestore({
          uid: user.uid,
          settings: next,
          keyPoolMetadata: keyPoolSlots,
        }).catch(() => undefined);
      }
    },
    [keyPoolSlots]
  );

  const handleSelectPost = useCallback(
    (postId: string) => {
      handleUpdateSettings({ ...settings, activePostId: postId });
    },
    [handleUpdateSettings, settings]
  );

  // Sync from Google Sheets if Web App URL is configured
  const handleSyncFromSheets = useCallback(async () => {
    if (!isValidAppsScriptUrl(settings.appsScriptUrl)) {
      setCmsTab('settings');
      setSheetsSyncMessage(
        'URL Google Apps Script belum diisi. Mode penyimpanan lokal aktif sementara.'
      );
      return;
    }

    setIsSyncingSheets(true);
    setSheetsSyncMessage(null);
    try {
      const remotePosts = await fetchPostsFromAppsScript(settings.appsScriptUrl);
      if (remotePosts.length > 0) {
        setPosts(remotePosts);
        saveLocalCmsPosts(remotePosts);
        if (!remotePosts.some((p) => p.id === settings.activePostId)) {
          handleUpdateSettings({ ...settings, activePostId: remotePosts[0].id });
        }
        setSheetsSyncMessage(
          `Sinkronisasi berhasil: ${remotePosts.length} bab dimuat dari Google Sheets.`
        );
      } else {
        setSheetsSyncMessage(
          'Sheet SimonmurdPosts masih kosong. Bab lokal studio siap disimpan ke Sheets.'
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal menyinkronkan Google Sheets.';
      setSheetsSyncMessage(msg);
      showToast('error', msg);
    } finally {
      setIsSyncingSheets(false);
    }
  }, [handleUpdateSettings, settings, showToast]);

  // Initial background load from Google Sheets if URL already saved
  useEffect(() => {
    if (isValidAppsScriptUrl(settings.appsScriptUrl)) {
      void handleSyncFromSheets();
    }
    // Run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChangeActivePost = useCallback((updated: ErlanggaCmsPost) => {
    setPosts((prev) => {
      const next = prev.map((p) => (p.id === updated.id ? updated : p));
      saveLocalCmsPosts(next);
      return next;
    });
  }, []);

  const handleSavePost = useCallback(
    async (postToSave: ErlanggaCmsPost) => {
      const stamped: ErlanggaCmsPost = {
        ...postToSave,
        updated_at: new Date().toISOString(),
      };
      setPosts((prev) => {
        const exists = prev.some((p) => p.id === stamped.id);
        const next = exists
          ? prev.map((p) => (p.id === stamped.id ? stamped : p))
          : [stamped, ...prev];
        saveLocalCmsPosts(next);
        return next;
      });
      if (
        typeof stamped.last_audit_score === 'number' ||
        Boolean(stamped.last_audit_report?.auditedAt) ||
        Boolean(stamped.last_audit_report?.fiveGateQc)
      ) {
        markChapterAudited(stamped.id);
      }

      const user = firebaseAuth.currentUser;
      let savedToFirestore = false;
      if (user && isAuthorizedOwnerUser(user)) {
        try {
          await saveChapterToFirestore({
            uid: user.uid,
            email: user.email || null,
            post: stamped,
          });
          savedToFirestore = true;
        } catch (fsErr: unknown) {
          const msg = fsErr instanceof Error ? fsErr.message : 'Gagal menyimpan ke Firestore.';
          showToast('error', `Tersimpan lokal, namun Firestore gagal: ${msg}`);
        }
      }

      if (isValidAppsScriptUrl(settings.appsScriptUrl)) {
        try {
          await savePostToAppsScript(settings.appsScriptUrl, stamped);
          setSheetsSyncMessage(
            `Bab "${stamped.meta.judul_bab}" tersimpan ke ${savedToFirestore ? 'Firestore, ' : ''}Google Sheets & lokal.`
          );
          showToast(
            'success',
            savedToFirestore
              ? 'Bab berhasil disimpan ke Firebase Firestore, Google Sheets & cache lokal.'
              : 'Bab berhasil disimpan ke Google Sheets & penyimpanan lokal.'
          );
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Gagal menyimpan ke Google Sheets.';
          showToast('error', `Tersimpan lokal, namun Sheets gagal: ${msg}`);
        }
      } else if (savedToFirestore) {
        showToast('success', 'Bab & bank soal tersimpan real-time ke Firebase Firestore.');
      } else {
        showToast('success', 'Perubahan bab tersimpan di cache lokal studio.');
      }
    },
    [settings.appsScriptUrl, showToast]
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      if (posts.length <= 1) return;
      const remaining = posts.filter((p) => p.id !== postId);
      setPosts(remaining);
      saveLocalCmsPosts(remaining);
      if (settings.activePostId === postId && remaining[0]) {
        handleUpdateSettings({ ...settings, activePostId: remaining[0].id });
      }

      const user = firebaseAuth.currentUser;
      if (user && isAuthorizedOwnerUser(user)) {
        await deleteChapterFromFirestore(postId).catch(() => undefined);
      }

      if (isValidAppsScriptUrl(settings.appsScriptUrl)) {
        try {
          await deletePostInAppsScript(settings.appsScriptUrl, postId);
          showToast('success', 'Bab dihapus dari studio, Firestore, dan Google Sheets.');
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : 'Gagal menghapus dari Sheets.';
          showToast('error', `Dihapus lokal, namun Sheets gagal: ${msg}`);
        }
      } else {
        showToast('success', 'Bab dihapus dari studio & cache lokal.');
      }
    },
    [handleUpdateSettings, posts, settings, showToast]
  );

  const handleCreateBlankPost = useCallback(() => {
    const nextNum = posts.length + 1;
    const newPost: ErlanggaCmsPost = {
      id: `bab-${nextNum}-${Date.now()}`,
      blogger_post_id: '',
      blogger_url: '',
      status: 'draft',
      updated_at: new Date().toISOString(),
      meta: {
        nomor_bab: `Bab ${nextNum}`,
        judul_bab: 'Materi Baru TJKT Kurikulum Merdeka',
        mapel: 'Teknik Jaringan Komputer dan Telekomunikasi',
        kd_pengetahuan: '3.x Memahami konsep dasar sistem jaringan dan keamanan perangkat.',
        kd_keterampilan: '4.x Menerapkan instalasi serta pengujian perangkat jaringan.',
        labels: ['TJKT', 'Kurikulum Merdeka', 'Materi SMK'],
        seo_description: 'Ringkasan modul pembelajaran SMK TJKT terstruktur standar Simonmurd.',
      },
      pendahuluan: {
        teks_pengantar:
          'Tuliskan pengantar kontekstual yang menghubungkan konsep bab ini dengan praktik nyata di bengkel TJKT maupun lingkungan industri.',
        pertanyaan_pemantik:
          'Mengapa prosedur standar industri harus diterapkan sebelum mengoperasikan perangkat jaringan?',
      },
      sub_bab: [
        {
          kode_sub: 'A',
          judul_sub: 'Konsep Dasar & Ruang Lingkup',
          uraian_html:
            '<p>Uraikan prinsip dasar materi pada sub-bab ini dengan bahasa teknis yang jelas bagi siswa SMK kelas X–XII.</p>',
          info_tik: 'Tambahkan catatan standar industri atau praktik terbaik lapangan pada bagian ini.',
          arti_kata: [{ istilah: 'Topologi', definisi: 'Pola keterhubungan fisik atau logis antarperangkat jaringan.' }],
          contoh_soal: {
            soal: 'Sebutkan dua langkah verifikasi sebelum memulai konfigurasi perangkat jaringan.',
            penyelesaian: 'Lakukan pemeriksaan konektivitas fisik dan cadangkan konfigurasi awal terlebih dahulu.',
          },
          zona_aktivitas: {
            uji_pengetahuan: ['Jelaskan kembali tujuan utama materi pada sub-bab ini.'],
            praktikum: ['Lakukan observasi perangkat keras atau simulasi Packet Tracer sesuai panduan guru.'],
            eksperimen: [],
          },
        },
      ],
      rangkuman: [
        'Tuliskan poin rangkuman konsep inti Sub-Bab A.',
        'Tuliskan poin praktik terbaik keselamatan atau konfigurasi.',
      ],
      ulangan_akhir: {
        pilihan_ganda: [
          {
            nomor: 1,
            pertanyaan: 'Langkah pertama sebelum mengubah konfigurasi perangkat produksi adalah...',
            opsi: [
              'Mencadangkan (backup) konfigurasi berjalan',
              'Mematikan seluruh sumber daya gedung',
              'Menghapus seluruh tabel routing',
              'Mengganti kabel power tanpa izin',
              'Membiarkan log sistem penuh',
            ],
            kunci: 'a',
            pembahasan: 'Backup memastikan konfigurasi dapat dipulihkan cepat jika terjadi kesalahan.',
          },
        ],
        esai: [
          {
            nomor: 1,
            pertanyaan: 'Mengapa dokumentasi teknis penting dalam pengelolaan jaringan SMK?',
            kunci_jawaban: 'Mempercepat troubleshooting, memudahkan audit, dan menjaga konsistensi tim.',
          },
        ],
        praktik: 'Susun laporan praktikum singkat beserta diagram atau tangkapan hasil pengujian.',
      },
      visual_assets: [],
      catatan_audit_ai: [],
    };

    const nextPosts = [newPost, ...posts];
    setPosts(nextPosts);
    saveLocalCmsPosts(nextPosts);
    handleUpdateSettings({ ...settings, activePostId: newPost.id });
    const fbUser = firebaseAuth.currentUser;
    if (fbUser && isAuthorizedOwnerUser(fbUser)) {
      void saveChapterToFirestore({
        uid: fbUser.uid,
        email: fbUser.email || null,
        post: newPost,
      }).catch(() => undefined);
    }
    setCmsTab('editor');
    showToast('success', 'Bab kosong baru dibuat. Silakan isi atau gunakan AI Targeted Edit.');
  }, [handleUpdateSettings, posts, settings, showToast]);

  const handleCreateFaseFDraft = useCallback(
    async (item: FaseFCatalogChapter, openInEditor = true) => {
      const existing = posts.find((p) => p.id === item.id);
      if (existing) {
        handleUpdateSettings({ ...settings, activePostId: existing.id });
        if (openInEditor) setCmsTab('editor');
        return;
      }
      const starter = buildStarterPostFromCatalogItem(item);
      await handleSavePost(starter);
      handleUpdateSettings({ ...settings, activePostId: starter.id });
      if (openInEditor) setCmsTab('editor');
    },
    [handleSavePost, handleUpdateSettings, posts, settings]
  );

  const handleGenerateFaseFChapterAi = useCallback(
    async (
      item: FaseFCatalogChapter,
      options?: { openInEditor?: boolean }
    ): Promise<ErlanggaCmsPost> => {
      const resp = await authorizedFetch('/api/cms/generate-chapter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id,
          bookNumber: item.bookNumber,
          bookTitle: item.bookTitle,
          nomorBab: item.nomorBab,
          title: item.title,
          focus: item.focus,
          mapel: item.mapel,
          diagramHint: item.diagramHint,
          subBabOutline: item.subBabOutline,
          labels: item.labels,
          includeHeroSvg: true,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        post?: ErlanggaCmsPost;
        error?: string;
      };
      if (!resp.ok || !data.post) {
        throw new Error(data.error || `Gagal menyusun artikel bab AI (HTTP ${resp.status}).`);
      }

      const normalized = normalizeLoadedCmsPost(data.post) || data.post;
      if (!normalized.visual_assets || normalized.visual_assets.length === 0) {
        normalized.visual_assets = [
          {
            id: `vis-${item.id}-hero`,
            placement: 'hero',
            target_sub_kode: 'hero',
            type: 'SVG',
            judul: `Peta Konsep ${item.title}`,
            caption: `Alur kompetensi ${item.nomorBab} (${item.bookTitle}).`,
            svg_code: buildCatalogBlueprintSvg(item),
            token_cost: 0,
            consistency_note: `Blueprint SVG fallback untuk ${item.bookTitle} ${item.nomorBab}.`,
          },
        ];
      }

      await handleSavePost(normalized);
      markChapterRepaired(normalized.id);
      handleUpdateSettings({ ...settings, activePostId: normalized.id });
      if (options?.openInEditor) {
        setCmsTab('editor');
      }
      showToast('success', `${item.nomorBab} (${item.title}) berhasil disusun lengkap oleh AI.`);
      return normalized;
    },
    [handleSavePost, handleUpdateSettings, markChapterRepaired, settings, showToast]
  );

  const handleImportFromBloggerUrl = useCallback(
    async (url: string) => {
      const fetchResp = await authorizedFetch('/api/svg-theory/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      const fetched = (await fetchResp.json().catch(() => ({}))) as {
        title?: string;
        suggestedCategory?: string;
        postBodyHtml?: string;
        plainText?: string;
        error?: string;
      };
      if (!fetchResp.ok) {
        throw new Error(fetched.error || `Gagal mengambil URL artikel (HTTP ${fetchResp.status}).`);
      }

      const structResp = await authorizedFetch('/api/cms/structure-from-raw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: fetched.title || 'Artikel Impor Blogger',
          category: fetched.suggestedCategory || 'TJKT SMK',
          rawContent: fetched.plainText || fetched.postBodyHtml || '',
        }),
      });
      const structData = (await structResp.json().catch(() => ({}))) as {
        structured?: Record<string, unknown>;
        error?: string;
      };
      if (!structResp.ok || !structData.structured) {
        throw new Error(structData.error || `Gagal menyusun rubrik JSON (HTTP ${structResp.status}).`);
      }

      const candidate = normalizeLoadedCmsPost({
        id: `import-${Date.now()}`,
        blogger_post_id: '',
        blogger_url: url,
        status: 'draft',
        updated_at: new Date().toISOString(),
        ...structData.structured,
        visual_assets: [],
        catatan_audit_ai: [],
      });

      if (!candidate) {
        throw new Error('Hasil konversi JSON artikel tidak valid.');
      }

      await handleSavePost(candidate);
      handleUpdateSettings({ ...settings, activePostId: candidate.id });
      setCmsTab('editor');
    },
    [handleSavePost, handleUpdateSettings, settings]
  );

  // Google Identity Services OAuth sign-in
  const handleGoogleSignIn = useCallback(async () => {
    setOauthError(null);
    setIsAuthenticatingOAuth(true);
    try {
      const { accessToken } = await requestBloggerOAuthToken(settings.oauthClientId);
      setBloggerAccessToken(accessToken);
      const blogs = await fetchUserBloggerBlogs(accessToken);
      setOauthBlogs(blogs);
      if (!settings.bloggerBlogId && blogs[0]?.id) {
        handleUpdateSettings({ ...settings, bloggerBlogId: blogs[0].id });
      }
      showToast('success', `OAuth Blogger aktif (${blogs.length} blog ditemukan).`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Otorisasi Google Blogger gagal.';
      setOauthError(msg);
      showToast('error', msg);
    } finally {
      setIsAuthenticatingOAuth(false);
    }
  }, [handleUpdateSettings, settings, showToast]);

  const handleGoogleSignOut = useCallback(() => {
    if (bloggerAccessToken) {
      revokeBloggerOAuthToken(bloggerAccessToken);
    }
    setBloggerAccessToken(null);
    setOauthBlogs([]);
    showToast('success', 'Sesi OAuth Google Blogger telah diputuskan dari memori browser.');
  }, [bloggerAccessToken, showToast]);

  // Publish or In-Place Update to Blogger API v3
  const handlePublishToBlogger = useCallback(
    async (postToPublish: ErlanggaCmsPost) => {
      if (!settings.bloggerBlogId.trim()) {
        setCmsTab('settings');
        showToast('error', 'Isi Blogger Blog ID terlebih dahulu pada tab Bank Soal & Koneksi.');
        return;
      }
      if (!bloggerAccessToken) {
        setCmsTab('settings');
        showToast(
          'error',
          'Silakan klik "Masuk Google Blogger" pada tab Bank Soal & Koneksi sebelum menerbitkan.'
        );
        return;
      }

      setIsPublishingBlogger(true);
      try {
        const res = await publishOrUpdateBloggerPost({
          blogId: settings.bloggerBlogId,
          accessToken: bloggerAccessToken,
          postData: postToPublish,
        });
        const syncedPost: ErlanggaCmsPost = {
          ...postToPublish,
          blogger_post_id: res.id,
          blogger_url: res.url || postToPublish.blogger_url,
          status: 'published',
          updated_at: res.updated,
        };
        await handleSavePost(syncedPost);
        showToast(
          'success',
          res.mode === 'updated'
            ? `Postingan Blogger ID ${res.id} diperbarui di URL yang sama.`
            : `Postingan baru diterbitkan ke Blogger (ID ${res.id}).`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal sinkronisasi ke Blogger API v3.';
        showToast('error', msg);
      } finally {
        setIsPublishingBlogger(false);
      }
    },
    [bloggerAccessToken, handleSavePost, settings.bloggerBlogId, showToast]
  );

  // Bulk Publish / In-Place Update selected group of chapters to Blogger API v3 + Firestore sync
  const handleBulkPublishToBlogger = useCallback(
    async (
      targetPosts: ErlanggaCmsPost[],
      onProgress?: (state: DatabaseBulkProgressState) => void
    ): Promise<DatabaseBulkProgressState> => {
      if (targetPosts.length === 0) {
        return {
          kind: 'publish',
          running: false,
          total: 0,
          completed: 0,
          succeeded: 0,
          failed: 0,
          publishedNewCount: 0,
          updatedInPlaceCount: 0,
          syncedToFirestore: false,
          errors: [],
          finishedAtIso: new Date().toISOString(),
        };
      }

      if (!settings.bloggerBlogId.trim()) {
        setCmsTab('settings');
        showToast('error', 'Isi Blogger Blog ID terlebih dahulu pada tab Bank Soal & Koneksi.');
        const aborted: DatabaseBulkProgressState = {
          kind: 'publish',
          running: false,
          total: targetPosts.length,
          completed: 0,
          succeeded: 0,
          failed: targetPosts.length,
          publishedNewCount: 0,
          updatedInPlaceCount: 0,
          syncedToFirestore: false,
          errors: [
            {
              chapterId: 'config',
              title: 'Konfigurasi Blogger',
              message: 'Blogger Blog ID belum diisi pada tab Bank Soal & Koneksi.',
            },
          ],
          finishedAtIso: new Date().toISOString(),
        };
        onProgress?.(aborted);
        return aborted;
      }

      if (!bloggerAccessToken) {
        setCmsTab('settings');
        showToast(
          'error',
          'Silakan klik "Masuk Google Blogger" pada tab Bank Soal & Koneksi sebelum menerbitkan kelompok.'
        );
        const aborted: DatabaseBulkProgressState = {
          kind: 'publish',
          running: false,
          total: targetPosts.length,
          completed: 0,
          succeeded: 0,
          failed: targetPosts.length,
          publishedNewCount: 0,
          updatedInPlaceCount: 0,
          syncedToFirestore: false,
          errors: [
            {
              chapterId: 'oauth',
              title: 'Sesi Google Blogger',
              message: 'Token OAuth Google Blogger belum aktif. Silakan hubungkan di tab Pengaturan.',
            },
          ],
          finishedAtIso: new Date().toISOString(),
        };
        onProgress?.(aborted);
        return aborted;
      }

      setIsPublishingBlogger(true);
      const isFirestoreSynced = firebaseStatus.activeSource === 'firestore';
      let completed = 0;
      let succeeded = 0;
      let failed = 0;
      let publishedNewCount = 0;
      let updatedInPlaceCount = 0;
      const errors: Array<{ chapterId: string; title: string; message: string }> = [];

      try {
        for (let i = 0; i < targetPosts.length; i += 1) {
          const item = targetPosts[i];
          const labelTitle = `${item.meta.nomor_bab} — ${item.meta.judul_bab}`;
          onProgress?.({
            kind: 'publish',
            running: true,
            total: targetPosts.length,
            completed,
            succeeded,
            failed,
            publishedNewCount,
            updatedInPlaceCount,
            currentTitle: labelTitle,
            syncedToFirestore: isFirestoreSynced,
            errors: [...errors],
          });

          try {
            const res = await publishOrUpdateBloggerPost({
              blogId: settings.bloggerBlogId,
              accessToken: bloggerAccessToken,
              postData: item,
            });
            const syncedPost: ErlanggaCmsPost = {
              ...item,
              blogger_post_id: res.id,
              blogger_url: res.url || item.blogger_url,
              status: 'published',
              updated_at: res.updated,
            };
            await handleSavePost(syncedPost);
            succeeded += 1;
            if (res.mode === 'updated') {
              updatedInPlaceCount += 1;
            } else {
              publishedNewCount += 1;
            }
          } catch (err: unknown) {
            failed += 1;
            const msg = err instanceof Error ? err.message : 'Gagal sinkronisasi ke Blogger API v3.';
            errors.push({ chapterId: item.id, title: labelTitle, message: msg });
          }

          completed += 1;
          onProgress?.({
            kind: 'publish',
            running: i < targetPosts.length - 1,
            total: targetPosts.length,
            completed,
            succeeded,
            failed,
            publishedNewCount,
            updatedInPlaceCount,
            currentTitle: labelTitle,
            syncedToFirestore: isFirestoreSynced,
            errors: [...errors],
          });

          if (i < targetPosts.length - 1) {
            await new Promise((resolve) => window.setTimeout(resolve, 450));
          }
        }

        const finalState: DatabaseBulkProgressState = {
          kind: 'publish',
          running: false,
          total: targetPosts.length,
          completed,
          succeeded,
          failed,
          publishedNewCount,
          updatedInPlaceCount,
          syncedToFirestore: isFirestoreSynced,
          errors,
          finishedAtIso: new Date().toISOString(),
        };
        onProgress?.(finalState);

        if (failed === 0) {
          showToast(
            'success',
            `Upload kelompok tuntas: ${publishedNewCount} Publish Baru & ${updatedInPlaceCount} Update In-Place ke Blogger${isFirestoreSynced ? ' + tersinkron ke Firestore' : ''}.`
          );
        } else {
          showToast(
            'error',
            `Upload kelompok selesai sebagian: ${succeeded}/${targetPosts.length} berhasil, ${failed} gagal.`
          );
        }
        return finalState;
      } finally {
        setIsPublishingBlogger(false);
      }
    },
    [bloggerAccessToken, firebaseStatus.activeSource, handleSavePost, settings.bloggerBlogId, showToast]
  );

  // Read-only paginated Blogger batch scanner (5 articles/page)
  const handleScanBloggerBatch = useCallback(
    async (loadNextPage: boolean) => {
      if (!bloggerAccessToken) {
        setCmsTab('settings');
        showToast('error', 'Silakan login Google Blogger terlebih dahulu untuk memindai postingan.');
        return;
      }
      setBloggerScanError(null);
      setIsScanningBloggerBatch(true);
      try {
        const batch = await fetchBloggerPostsBatch({
          blogId: settings.bloggerBlogId,
          accessToken: bloggerAccessToken,
          pageToken: loadNextPage ? bloggerBatchNextToken : undefined,
          maxResults: 5,
        });
        const auditedItems: ScannedBloggerPostItem[] = batch.items.map((item) => ({
          bloggerPostId: item.id,
          title: item.title,
          url: item.url,
          published: item.published,
          updated: item.updated,
          labels: item.labels,
          contentHtml: item.content,
          report: auditRawBloggerPostHtml({
            id: item.id,
            title: item.title,
            url: item.url,
            labels: item.labels,
            contentHtml: item.content,
          }),
          aiAudited: false,
        }));

        setScannedBloggerPosts((prev) =>
          loadNextPage
            ? [
                ...prev,
                ...auditedItems.filter(
                  (a) => !prev.some((existing) => existing.bloggerPostId === a.bloggerPostId)
                ),
              ]
            : auditedItems
        );
        setBloggerBatchNextToken(batch.nextPageToken);
        showToast(
          'success',
          `${auditedItems.length} postingan Blogger berhasil dipindai dalam mode aman baca-saja.`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal memindai batch postingan Blogger.';
        setBloggerScanError(msg);
        showToast('error', msg);
      } finally {
        setIsScanningBloggerBatch(false);
      }
    },
    [bloggerAccessToken, bloggerBatchNextToken, settings.bloggerBlogId, showToast]
  );

  const handleFetchBloggerXmlFeed = useCallback(
    async (blogUrl = 'https://www.simonmurd.com', loadNextPage = false) => {
      setBloggerScanError(null);
      setIsFetchingXmlFeed(true);
      try {
        const startIdx = loadNextPage ? xmlFeedNextIndex : 1;
        const result = await fetchBloggerXmlFeed({
          blogUrl,
          startIndex: startIdx,
          maxResults: 500,
          fetchAll: !loadNextPage,
        });
        setScannedBloggerPosts((prev) =>
          loadNextPage
            ? [
                ...prev,
                ...result.items.filter(
                  (a) => !prev.some((existing) => existing.bloggerPostId === a.bloggerPostId)
                ),
              ]
            : result.items
        );
        setBloggerArchiveSummary(result.summary);
        setXmlFeedNextIndex(
          result.summary.nextStartIndex || startIdx + Math.max(1, result.items.length)
        );
        showToast(
          'success',
          `Arsip ${result.blogTitle || blogUrl}: ${result.summary.fetchedCount} dari ${result.summary.totalResults} postingan berhasil ditarik (${result.summary.legacyBelow100Count} berskor < 100 · ${result.summary.pagesFetched} halaman feed).`
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal menarik XML feed Blogger.';
        setBloggerScanError(msg);
        showToast('error', msg);
      } finally {
        setIsFetchingXmlFeed(false);
      }
    },
    [showToast, xmlFeedNextIndex]
  );

  const handleRunFiveGateQc = useCallback(
    async (targetPost: ErlanggaCmsPost) => {
      setIsRunningFiveGate(true);
      try {
        const resp = await authorizedFetch('/api/cms/five-gate-produce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            existingPost: targetPost,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          post?: ErlanggaCmsPost;
          fiveGateQc?: { totalScore?: number; editorialStatus?: string };
          workforce?: WorkforceRosterSnapshot;
          error?: string;
        };
        if (!resp.ok || !data.post) {
          throw new Error(data.error || `Gagal menjalankan Sidang Redaksi 5 Gerbang (HTTP ${resp.status}).`);
        }
        const normalized = normalizeLoadedCmsPost(data.post) || data.post;
        await handleSavePost(normalized);
        markChapterRepaired(normalized.id);
        if (data.workforce) setWorkforceRoster(data.workforce);
        const finalScore = data.fiveGateQc?.totalScore ?? normalized.last_audit_score ?? 0;
        const passed = finalScore >= 95;
        showToast(
          passed ? 'success' : 'error',
          passed
            ? `QC 5 Gerbang tuntas: skor ${finalScore}/100 (Lolos Terbit Standar Erlangga) dan tersimpan.`
            : `QC 5 Gerbang selesai: skor ${finalScore}/100 (Revisi Redaksi < 95). Cek Kartu Rapor QC.`
        );
      } catch (err: unknown) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Gagal menjalankan QC 5 Gerbang.'
        );
      } finally {
        setIsRunningFiveGate(false);
      }
    },
    [
      handleSavePost,
      markChapterRepaired,
      settings.allowCrossProviderFailover,
      settings.disabledKeySlots,
      showToast,
    ]
  );

  const handleProduceFiveGateFromRaw = useCallback(
    async (params: { title: string; mapel: string; rawMaterial: string }) => {
      setIsProducingFiveGate(true);
      try {
        const resp = await authorizedFetch('/api/cms/five-gate-produce', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: params.title,
            mapel: params.mapel,
            rawMaterial: params.rawMaterial,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          post?: ErlanggaCmsPost;
          fiveGateQc?: { totalScore?: number };
          workforce?: WorkforceRosterSnapshot;
          error?: string;
        };
        if (!resp.ok || !data.post) {
          throw new Error(data.error || `Gagal memproduksi artikel 5 Gerbang (HTTP ${resp.status}).`);
        }
        const normalized = normalizeLoadedCmsPost(data.post) || data.post;
        await handleSavePost(normalized);
        markChapterRepaired(normalized.id);
        handleUpdateSettings({ ...settings, activePostId: normalized.id });
        if (data.workforce) setWorkforceRoster(data.workforce);
        setCmsTab('editor');
        showToast(
          'success',
          `Artikel baru "${normalized.meta.judul_bab}" selesai melewati 5 Gerbang (Skor ${data.fiveGateQc?.totalScore ?? normalized.last_audit_score ?? 0}/100).`
        );
      } finally {
        setIsProducingFiveGate(false);
      }
    },
    [handleSavePost, handleUpdateSettings, markChapterRepaired, settings, showToast]
  );

  const handleRemasterLegacyPost = useCallback(
    async (
      item: ScannedBloggerPostItem,
      outputMode: 'new_post_from_archive' | 'update_legacy_post' = 'new_post_from_archive'
    ) => {
      setRemasteringLegacyId(item.bloggerPostId);
      try {
        const resp = await authorizedFetch('/api/cms/remaster-legacy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            legacyPost: {
              id: item.bloggerPostId,
              title: item.title,
              url: item.url,
              published: item.published,
              labels: item.labels,
              contentHtml: item.contentHtml,
              originalScore: item.report.publicationScore,
            },
            outputMode,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          post?: ErlanggaCmsPost;
          fiveGateQc?: { totalScore?: number };
          workforce?: WorkforceRosterSnapshot;
          error?: string;
        };
        if (!resp.ok || !data.post) {
          throw new Error(data.error || `Gagal memproduksi artikel dari arsip Blogger (HTTP ${resp.status}).`);
        }
        const normalized = normalizeLoadedCmsPost(data.post) || data.post;
        await handleSavePost(normalized);
        markChapterRepaired(normalized.id);
        handleUpdateSettings({ ...settings, activePostId: normalized.id });
        setScannedBloggerPosts((prev) =>
          prev.map((s) =>
            s.bloggerPostId === item.bloggerPostId ? { ...s, remasteredPostId: normalized.id } : s
          )
        );
        if (inspectedBloggerPost?.bloggerPostId === item.bloggerPostId) {
          setInspectedBloggerPost(null);
        }
        if (data.workforce) setWorkforceRoster(data.workforce);
        setDiffModalPostId(normalized.id);
        const finalScore = data.fiveGateQc?.totalScore ?? normalized.last_audit_score ?? 0;
        showToast(
          'success',
          outputMode === 'new_post_from_archive'
            ? `Draft postingan baru selesai diproduksi (skor ${finalScore}/100). Artikel lama di Blogger tetap utuh & tidak diubah.`
            : `Modernisasi selesai: skor naik ke ${finalScore}/100 dengan permalink & tanggal asli tetap terjaga.`
        );
      } catch (err: unknown) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Gagal memproses arsip postingan Blogger.'
        );
      } finally {
        setRemasteringLegacyId(null);
      }
    },
    [
      handleSavePost,
      handleUpdateSettings,
      inspectedBloggerPost?.bloggerPostId,
      markChapterRepaired,
      settings,
      showToast,
    ]
  );

  const handleCreateNewPostFromLegacy = useCallback(
    async (item: ScannedBloggerPostItem) => {
      await handleRemasterLegacyPost(item, 'new_post_from_archive');
    },
    [handleRemasterLegacyPost]
  );

  const handleRemasterLegacyInPlace = useCallback(
    async (item: ScannedBloggerPostItem) => {
      await handleRemasterLegacyPost(item, 'update_legacy_post');
    },
    [handleRemasterLegacyPost]
  );

  // Server QA Audit (Structured CMS Post)
  const handleRunAuditQa = useCallback(
    async (
      postData: ErlanggaCmsPost
    ): Promise<{
      overallSummary: string;
      completedRubrics: number;
      totalRubrics: number;
      report?: ProBloggerAuditReport;
      auditNotes: ErlanggaAuditNote[];
    }> => {
      const resp = await authorizedFetch('/api/cms/audit-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postData }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        overallSummary?: string;
        completedRubrics?: number;
        totalRubrics?: number;
        report?: ProBloggerAuditReport;
        auditNotes?: ErlanggaAuditNote[];
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || `Gagal menjalankan Audit QA AI (HTTP ${resp.status}).`);
      }
      return {
        overallSummary: data.overallSummary || 'Audit selesai.',
        completedRubrics: Number(data.completedRubrics || 0),
        totalRubrics: Number(data.totalRubrics || 0),
        report: data.report,
        auditNotes: Array.isArray(data.auditNotes) ? data.auditNotes : [],
      };
    },
    []
  );

  // Bulk QA Audit for selected group of chapters (saves score & report to Firestore)
  const handleBulkAuditQa = useCallback(
    async (
      targetPosts: ErlanggaCmsPost[],
      onProgress?: (state: DatabaseBulkProgressState) => void
    ): Promise<DatabaseBulkProgressState> => {
      if (targetPosts.length === 0) {
        return {
          kind: 'audit',
          running: false,
          total: 0,
          completed: 0,
          succeeded: 0,
          failed: 0,
          syncedToFirestore: false,
          errors: [],
          finishedAtIso: new Date().toISOString(),
        };
      }

      const isFirestoreSynced = firebaseStatus.activeSource === 'firestore';
      let completed = 0;
      let succeeded = 0;
      let failed = 0;
      const errors: Array<{ chapterId: string; title: string; message: string }> = [];

      for (let i = 0; i < targetPosts.length; i += 1) {
        const item = targetPosts[i];
        const labelTitle = `${item.meta.nomor_bab} — ${item.meta.judul_bab}`;
        onProgress?.({
          kind: 'audit',
          running: true,
          total: targetPosts.length,
          completed,
          succeeded,
          failed,
          currentTitle: labelTitle,
          syncedToFirestore: isFirestoreSynced,
          errors: [...errors],
        });

        try {
          const auditRes = await handleRunAuditQa(item);
          const resolvedReport = auditRes.report || buildProBloggerAuditReport(item);
          const auditedPost: ErlanggaCmsPost = {
            ...item,
            catatan_audit_ai: auditRes.auditNotes.length > 0 ? auditRes.auditNotes : item.catatan_audit_ai,
            last_audit_score: resolvedReport.publicationScore,
            last_audit_report: resolvedReport,
            updated_at: new Date().toISOString(),
          };
          await handleSavePost(auditedPost);
          setSessionAuditedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
          succeeded += 1;
        } catch (err: unknown) {
          failed += 1;
          const msg = err instanceof Error ? err.message : 'Gagal menjalankan Audit QA AI.';
          errors.push({ chapterId: item.id, title: labelTitle, message: msg });
        }

        completed += 1;
        onProgress?.({
          kind: 'audit',
          running: i < targetPosts.length - 1,
          total: targetPosts.length,
          completed,
          succeeded,
          failed,
          currentTitle: labelTitle,
          syncedToFirestore: isFirestoreSynced,
          errors: [...errors],
        });
      }

      const finalState: DatabaseBulkProgressState = {
        kind: 'audit',
        running: false,
        total: targetPosts.length,
        completed,
        succeeded,
        failed,
        syncedToFirestore: isFirestoreSynced,
        errors,
        finishedAtIso: new Date().toISOString(),
      };
      onProgress?.(finalState);

      if (failed === 0) {
        showToast(
          'success',
          `Audit QA kelompok tuntas untuk ${succeeded} bab${isFirestoreSynced ? ' dan disimpan ke Firebase Firestore' : ''}.`
        );
      } else {
        showToast(
          'error',
          `Audit QA kelompok selesai sebagian: ${succeeded}/${targetPosts.length} berhasil, ${failed} gagal.`
        );
      }
      return finalState;
    },
    [firebaseStatus.activeSource, handleRunAuditQa, handleSavePost, showToast]
  );

  // Server QA Audit (Read-Only Raw Blogger Post)
  const handleRunRawBloggerAuditAi = useCallback(
    async (
      item: ScannedBloggerPostItem
    ): Promise<{ overallSummary: string; report: ProBloggerAuditReport }> => {
      const resp = await authorizedFetch('/api/cms/audit-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawBloggerPost: {
            id: item.bloggerPostId,
            title: item.title,
            url: item.url,
            labels: item.labels,
            contentHtml: item.contentHtml,
          },
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        overallSummary?: string;
        report?: ProBloggerAuditReport;
        error?: string;
      };
      if (!resp.ok || !data.report) {
        throw new Error(data.error || `Gagal menjalankan Audit AI artikel Blogger (HTTP ${resp.status}).`);
      }

      const updatedItem: ScannedBloggerPostItem = {
        ...item,
        report: {
          ...data.report,
          overallSummary: data.overallSummary || data.report.overallSummary,
        },
        aiSummary: data.overallSummary,
        aiAudited: true,
      };
      setScannedBloggerPosts((prev) =>
        prev.map((p) => (p.bloggerPostId === item.bloggerPostId ? updatedItem : p))
      );
      setInspectedBloggerPost(updatedItem);

      return {
        overallSummary: data.overallSummary || 'Audit selesai.',
        report: updatedItem.report,
      };
    },
    []
  );

  // Convert a scanned Blogger post into a local draft JSON without touching Blogger live
  const handleImportScannedPostToStudio = useCallback(
    async (item: ScannedBloggerPostItem, target: 'editor' | 'visuals' = 'editor') => {
      const structResp = await authorizedFetch('/api/cms/structure-from-raw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: item.title,
          category: item.labels[0] || 'TJKT SMK',
          rawContent: item.contentHtml,
        }),
      });
      const structData = (await structResp.json().catch(() => ({}))) as {
        structured?: Record<string, unknown>;
        error?: string;
      };
      if (!structResp.ok || !structData.structured) {
        throw new Error(structData.error || `Gagal menyusun rubrik JSON (HTTP ${structResp.status}).`);
      }

      const candidate = normalizeLoadedCmsPost({
        id: `blogger-${item.bloggerPostId}`,
        blogger_post_id: item.bloggerPostId,
        blogger_url: item.url,
        status: 'needs_sync',
        updated_at: new Date().toISOString(),
        ...structData.structured,
        visual_assets: [],
        catatan_audit_ai: [
          ...item.report.groupedIssues.visualsAndMedia,
          ...item.report.groupedIssues.contentAndSeo,
          ...item.report.groupedIssues.curriculumAndQuiz,
        ],
      });

      if (!candidate) {
        throw new Error('Hasil konversi draf artikel Blogger tidak valid.');
      }

      await handleSavePost(candidate);
      handleUpdateSettings({ ...settings, activePostId: candidate.id });
      setInspectedBloggerPost(null);
      setCmsTab(target);
      showToast(
        'success',
        'Artikel disalin ke draf JSON lokal studio. Artikel asli di Blogger tetap aman hingga Anda menekan Update Blogger.'
      );
    },
    [handleSavePost, handleUpdateSettings, settings, showToast]
  );

  // Server AI Targeted Edit
  const handleTargetedEditAi = useCallback(
    async (
      postData: ErlanggaCmsPost,
      instruction: string
    ): Promise<{ updatedPost: ErlanggaCmsPost; changeSummary: string }> => {
      const resp = await authorizedFetch('/api/cms/targeted-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postData, instruction }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        updatedPost?: ErlanggaCmsPost;
        changeSummary?: string;
        error?: string;
      };
      if (!resp.ok || !data.updatedPost) {
        throw new Error(data.error || `Gagal menerapkan AI Targeted Edit (HTTP ${resp.status}).`);
      }
      const normalized = normalizeLoadedCmsPost(data.updatedPost) || data.updatedPost;
      const liveReport = buildProBloggerAuditReport(normalized);
      const fiveGateQc = evaluateFiveGateQc(normalized, { baseReport: liveReport });
      const officialScore = Math.min(liveReport.publicationScore, fiveGateQc.totalScore);
      const syncedPost: ErlanggaCmsPost = {
        ...normalized,
        last_audit_score: officialScore,
        last_audit_report: {
          ...liveReport,
          auditedAt: new Date().toISOString(),
          fiveGateQc,
          overallSummary: normalized.last_audit_report?.overallSummary,
        },
      };
      handleChangeActivePost(syncedPost);
      markChapterRepaired(syncedPost.id);
      const fbUser = firebaseAuth.currentUser;
      if (fbUser && isAuthorizedOwnerUser(fbUser)) {
        void saveChapterToFirestore({
          uid: fbUser.uid,
          email: fbUser.email || null,
          post: syncedPost,
        }).catch(() => undefined);
      }
      return {
        updatedPost: syncedPost,
        changeSummary: data.changeSummary || 'Revisi terarah diterapkan.',
      };
    },
    [handleChangeActivePost, markChapterRepaired]
  );

  // Server AI Optimize-to-100 (Text, SEO, Examples, Rubrics & Quizzes)
  const handleOptimizeTo100Ai = useCallback(
    async (
      postData: ErlanggaCmsPost
    ): Promise<{
      updatedPost: ErlanggaCmsPost;
      changeSummary: string;
      remainingReport?: ProBloggerAuditReport;
    }> => {
      const resp = await authorizedFetch('/api/cms/optimize-to-100', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postData }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        updatedPost?: ErlanggaCmsPost;
        changeSummary?: string;
        remainingReport?: ProBloggerAuditReport;
        error?: string;
      };
      if (!resp.ok || !data.updatedPost) {
        throw new Error(data.error || `Gagal mengoptimalkan artikel via AI (HTTP ${resp.status}).`);
      }
      const normalized = normalizeLoadedCmsPost(data.updatedPost) || data.updatedPost;
      const liveReport = buildProBloggerAuditReport(normalized);
      const fiveGateQc = evaluateFiveGateQc(normalized, { baseReport: liveReport });
      const officialScore = Math.min(liveReport.publicationScore, fiveGateQc.totalScore);
      const syncedPost: ErlanggaCmsPost = {
        ...normalized,
        last_audit_score: officialScore,
        last_audit_report: {
          ...liveReport,
          auditedAt: new Date().toISOString(),
          fiveGateQc,
          overallSummary: normalized.last_audit_report?.overallSummary,
        },
        status: normalized.blogger_post_id ? 'needs_sync' : normalized.status,
        updated_at: new Date().toISOString(),
      };
      handleChangeActivePost(syncedPost);
      markChapterRepaired(syncedPost.id);
      const fbUser = firebaseAuth.currentUser;
      if (fbUser && isAuthorizedOwnerUser(fbUser)) {
        void saveChapterToFirestore({
          uid: fbUser.uid,
          email: fbUser.email || null,
          post: syncedPost,
        }).catch(() => undefined);
      }
      return {
        updatedPost: syncedPost,
        changeSummary: data.changeSummary || 'Optimasi skor 100 selesai diterapkan.',
        remainingReport: liveReport,
      };
    },
    [handleChangeActivePost, markChapterRepaired]
  );

  // Auto-generate Hero/Inline SVG diagram via AI Arsitek SVG for QA Score 100
  const handleAutoGenerateSvgAsset = useCallback(
    async (
      postData: ErlanggaCmsPost,
      params: {
        placement: 'hero' | 'inline';
        targetSubKode: string;
        title: string;
        content: string;
      }
    ): Promise<ErlanggaCmsPost> => {
      const resp = await authorizedFetch('/api/svg-theory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: params.title,
          category: postData.meta.mapel,
          diagramStyle: 'auto',
          content: params.content.slice(0, 3000),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        svg?: string;
        caption?: string;
        conceptSummary?: string;
        error?: string;
      };
      if (!resp.ok || !data.svg) {
        throw new Error(data.error || `Gagal membuat diagram SVG otomatis (HTTP ${resp.status}).`);
      }

      const cleanSvg = sanitizeTheorySvg(data.svg).svg;
      const newAsset: ErlanggaVisualAsset = {
        id: `vis-svg-auto-${params.targetSubKode}-${Date.now()}`,
        placement: params.placement,
        target_sub_kode: params.placement === 'hero' ? 'hero' : params.targetSubKode,
        type: 'SVG',
        judul: params.title,
        caption: data.caption || data.conceptSummary || `Diagram visual untuk ${params.title}.`,
        svg_code: cleanSvg,
        token_cost: 0,
        consistency_note:
          params.placement === 'hero'
            ? 'Diagram SVG Hero otomatis dari Audit QA Skor 100 (0 token gambar).'
            : `Diagram SVG Sub-Bab ${params.targetSubKode} otomatis dari Audit QA Skor 100 (0 token gambar).`,
      };

      const nextAssets =
        params.placement === 'hero'
          ? [newAsset, ...postData.visual_assets.filter((v) => v.placement !== 'hero')]
          : [
              ...postData.visual_assets.filter(
                (v) =>
                  !(
                    v.placement === 'inline' &&
                    String(v.target_sub_kode || '').toUpperCase() ===
                      params.targetSubKode.toUpperCase() &&
                    v.type === 'SVG'
                  )
              ),
              newAsset,
            ];

      const draftPost: ErlanggaCmsPost = {
        ...postData,
        visual_assets: nextAssets,
        status: postData.blogger_post_id ? 'needs_sync' : postData.status,
        updated_at: new Date().toISOString(),
      };
      const liveReport = buildProBloggerAuditReport(draftPost);
      const fiveGateQc = evaluateFiveGateQc(draftPost, { baseReport: liveReport });
      const officialScore = Math.min(liveReport.publicationScore, fiveGateQc.totalScore);
      const nextPost: ErlanggaCmsPost = {
        ...draftPost,
        last_audit_score: officialScore,
        last_audit_report: {
          ...liveReport,
          auditedAt: new Date().toISOString(),
          fiveGateQc,
          overallSummary: postData.last_audit_report?.overallSummary,
        },
      };
      handleChangeActivePost(nextPost);
      markChapterRepaired(nextPost.id);
      const fbUser = firebaseAuth.currentUser;
      if (fbUser && isAuthorizedOwnerUser(fbUser)) {
        void saveChapterToFirestore({
          uid: fbUser.uid,
          email: fbUser.email || null,
          post: nextPost,
        }).catch(() => undefined);
      }
      return nextPost;
    },
    [handleChangeActivePost, markChapterRepaired]
  );

  // Dynamic AI Bank Soal Generator + Safe Chapter Sync
  const handleGenerateBankSoal = useCallback(
    async (
      payload: GenerateBankSoalPayload
    ): Promise<{ ulanganAkhir: ErlanggaUlanganAkhir; ringkasanCakupan: string; modelUsed: string }> => {
      const resp = await authorizedFetch('/api/cms/generate-bank-soal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ulanganAkhir?: ErlanggaUlanganAkhir;
        ringkasanCakupan?: string;
        modelUsed?: string;
        error?: string;
      };
      if (!resp.ok || !data.ulanganAkhir) {
        throw new Error(data.error || `Gagal menyusun bank soal otomatis (HTTP ${resp.status}).`);
      }
      showToast('success', 'Bank soal dinamis (10 PG, 5 Esai, 2 Proyek) berhasil disusun.');
      return {
        ulanganAkhir: data.ulanganAkhir,
        ringkasanCakupan: data.ringkasanCakupan || '',
        modelUsed: data.modelUsed || 'gemini-4-hydrogen',
      };
    },
    [showToast]
  );

  const handleApplyUlanganAkhir = useCallback(
    async (nextUlanganAkhir: ErlanggaUlanganAkhir, options?: { saveToDatabase?: boolean }) => {
      if (!activePost) return;
      const patchedPost = applyBankSoalToPost(activePost, nextUlanganAkhir);
      const liveReport = buildProBloggerAuditReport(patchedPost);
      const fiveGateQc = evaluateFiveGateQc(patchedPost, { baseReport: liveReport });
      const officialScore = Math.min(liveReport.publicationScore, fiveGateQc.totalScore);
      const updatedPost: ErlanggaCmsPost = {
        ...patchedPost,
        last_audit_score: officialScore,
        last_audit_report: {
          ...liveReport,
          auditedAt: new Date().toISOString(),
          fiveGateQc,
          overallSummary: patchedPost.last_audit_report?.overallSummary,
        },
      };
      markChapterRepaired(updatedPost.id);
      if (options?.saveToDatabase) {
        await handleSavePost(updatedPost);
      } else {
        handleChangeActivePost(updatedPost);
        showToast(
          'success',
          `Ulangan Akhir pada ${updatedPost.meta.nomor_bab} diperbarui tanpa mengubah identitas bab, pendahuluan, atau sub-bab.`
        );
      }
    },
    [activePost, handleChangeActivePost, handleSavePost, markChapterRepaired, showToast]
  );

  // Firebase Auth Sign-In / Switch Account / Sign-Out
  const handleFirebaseSignIn = useCallback(
    async (options?: { preferRedirect?: boolean }) => {
      setAuthGateError(null);
      setIsAuthActionBusy(true);
      try {
        const user = await signInWithGoogleFirebase(options);
        if (user) {
          if (isAuthorizedOwnerUser(user)) {
            showToast(
              'success',
              `Masuk sebagai pemilik ${user.email}. Sinkronisasi Firebase Firestore aktif.`
            );
          } else {
            showToast(
              'error',
              `Akun ${user.email || 'ini'} tidak diizinkan. Gunakan simonmurdani@gmail.com.`
            );
          }
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal masuk ke akun Google Firebase.';
        setAuthGateError(msg);
        showToast('error', msg);
      } finally {
        setIsAuthActionBusy(false);
      }
    },
    [showToast]
  );

  const handleSwitchGoogleAccount = useCallback(async () => {
    setAuthGateError(null);
    setIsAuthActionBusy(true);
    try {
      await signOutFirebase();
      const user = await signInWithGoogleFirebase({ preferRedirect: false });
      if (user && isAuthorizedOwnerUser(user)) {
        showToast('success', `Berhasil beralih ke akun pemilik ${user.email}.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengganti akun Google.';
      setAuthGateError(msg);
      showToast('error', msg);
    } finally {
      setIsAuthActionBusy(false);
    }
  }, [showToast]);

  const handleFirebaseSignOut = useCallback(async () => {
    setIsAuthActionBusy(true);
    try {
      await signOutFirebase();
      setAgentHistoryLogs([]);
      setFirestoreQuestions([]);
      setAuthGateError(null);
      showToast('success', 'Anda telah keluar dari Simonmurd AI CMS.');
    } finally {
      setIsAuthActionBusy(false);
    }
  }, [showToast]);

  // 12-Slot API Key Pool Management
  const handleTestAllKeys = useCallback(async () => {
    setIsTestingKeys(true);
    try {
      const resp = await authorizedFetch('/api/ai/keys/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disabledKeySlots: settings.disabledKeySlots || [] }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        slots?: ApiKeySlotMetadata[];
        workforce?: WorkforceRosterSnapshot;
      };
      if (!resp.ok || !Array.isArray(data.slots)) {
        throw new Error('Gagal menguji slot API key.');
      }
      setKeyPoolSlots(data.slots);
      if (data.workforce) {
        setWorkforceRoster(data.workforce);
      }
      const user = firebaseAuth.currentUser;
      if (user && isAuthorizedOwnerUser(user)) {
        await saveCmsSettingsToFirestore({
          uid: user.uid,
          settings,
          keyPoolMetadata: data.slots,
        }).catch(() => undefined);
      }
      const activeCount = data.slots.filter((s) => s.status === 'active').length;
      const configuredCount = data.slots.filter((s) => s.configuredOnServer).length;
      showToast('success', `Uji ${data.slots.length} slot kunci selesai: ${activeCount} dari ${configuredCount} kunci aktif merespons.`);
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menguji semua kunci API.');
    } finally {
      setIsTestingKeys(false);
    }
  }, [settings, showToast]);

  const handleToggleKeySlotEnabled = useCallback(
    (slotId: string) => {
      const currentDisabled = new Set(settings.disabledKeySlots || []);
      if (currentDisabled.has(slotId)) {
        currentDisabled.delete(slotId);
      } else {
        currentDisabled.add(slotId);
      }
      const nextDisabled = Array.from(currentDisabled);
      const nextSettings: CmsConnectionSettings = {
        ...settings,
        disabledKeySlots: nextDisabled,
      };
      handleUpdateSettings(nextSettings);
      void refreshKeyPoolStatus(nextDisabled);
    },
    [handleUpdateSettings, refreshKeyPoolStatus, settings]
  );

  const handleStopOrchestratorCommand = useCallback(() => {
    orchestratorAbortRef.current?.abort();
  }, []);

  // Kepala Agen AI CMS (Master Orchestrator) Execution + Live NDJSON Stream + Firestore Persistence
  const handleRunOrchestratorCommand = useCallback(
    async (
      command: string,
      options?: {
        autoPilot?: boolean;
        includeLegacyBatch?: boolean;
        legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
        customLegacyItems?: ScannedBloggerPostItem[];
        targetChapterIds?: string[];
        scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
      }
    ) => {
      orchestratorAbortRef.current?.abort();
      const abortController = new AbortController();
      orchestratorAbortRef.current = abortController;

      const effectiveAutoPilot = options?.autoPilot ?? autoPilotMode;
      const shouldIncludeLegacy =
        Boolean(options?.includeLegacyBatch) ||
        Boolean(options?.customLegacyItems?.length) ||
        /postingan lama|legacy|simonmurd\.com|modernisasi|postingan baru|edisi baru|arsip lama/i.test(
          command
        );
      const sourceLegacyList =
        options?.customLegacyItems && options.customLegacyItems.length > 0
          ? options.customLegacyItems
          : scannedBloggerPosts;
      const resolvedLegacyOutputMode: 'new_post_from_archive' | 'update_legacy_post' =
        options?.legacyOutputMode ||
        (/update\s*in-?place|timpa\s+postingan\s+lama|tanpa\s+mengubah\s+url\s+asli/i.test(command)
          ? 'update_legacy_post'
          : 'new_post_from_archive');
      const legacyPayload =
        shouldIncludeLegacy && sourceLegacyList.length > 0
          ? sourceLegacyList.slice(0, 12).map((item) => ({
              id: item.bloggerPostId,
              title: item.title,
              url: item.url,
              published: item.published,
              labels: item.labels,
              contentHtml: item.contentHtml,
              originalScore: item.report.publicationScore,
            }))
          : undefined;

      const baselineScoreMap = new Map<string, number>();
      for (const p of posts) {
        const pro = buildProBloggerAuditReport(p).publicationScore;
        const fiveGate = evaluateFiveGateQc(p).totalScore;
        const score =
          typeof p.last_audit_score === 'number'
            ? Math.min(p.last_audit_score, pro, fiveGate)
            : Math.min(pro, fiveGate);
        baselineScoreMap.set(p.id, score);
      }

      setIsOrchestrating(true);
      setOrchestratorSummary(null);
      setOrchestratorUpdatedIds([]);
      setUpdatedScoreHistory({});
      setOrchestratorRetryQueue([]);
      setAgentLiveLogs([]);

      try {
        const resp = await authorizedFetch('/api/agent/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortController.signal,
          body: JSON.stringify({
            command,
            posts,
            activePostId: activePost?.id,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
            autoPilot: effectiveAutoPilot,
            legacyPosts: legacyPayload,
            legacyOutputMode: resolvedLegacyOutputMode,
            targetChapterIds: options?.targetChapterIds,
            scanMode: options?.scanMode,
          }),
        });

        if (!resp.ok || !resp.body) {
          const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
          throw new Error(errPayload.error || `Gagal menjalankan Kepala Agen (HTTP ${resp.status}).`);
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        const currentUser = firebaseAuth.currentUser;

        const processLine = async (line: string) => {
          const clean = line.trim();
          if (!clean) return;
          const evt = JSON.parse(clean) as {
            type: string;
            summary?: string;
            log?: AgentDelegationLog;
            post?: ErlanggaCmsPost;
            sourceModel?: string;
            retryQueue?: OrchestratorRetryItem[];
            workforce?: WorkforceRosterSnapshot;
            scan?: Below100ScanSummary;
            message?: string;
          };

          if (evt.type === 'log' && evt.log) {
            const logItem = evt.log;
            setAgentLiveLogs((prev) => [logItem, ...prev.slice(0, 149)]);
            if (currentUser && isAuthorizedOwnerUser(currentUser) && logItem.status !== 'running') {
              void appendAgentLogToFirestore(currentUser.uid, logItem).catch(() => undefined);
            }
          } else if (evt.type === 'workforce' && evt.workforce) {
            setWorkforceRoster(evt.workforce);
          } else if (evt.type === 'below100_scan' && evt.scan) {
            setBelow100Scan(evt.scan);
          } else if (evt.type === 'handoff' && (evt as any).handoff) {
            const handoffItem = (evt as any).handoff as EditorialHandoffReport;
            setEditorialHandoffs((prev) => {
              const next = [
                handoffItem,
                ...prev.filter((h) => h.id !== handoffItem.id),
              ].slice(0, 60);
              try {
                localStorage.setItem('simonmurd_editorial_handoffs_v1', JSON.stringify(next));
              } catch {
                // ignore quota error
              }
              return next;
            });
            if (currentUser && isAuthorizedOwnerUser(currentUser)) {
              void appendEditorialHandoffToFirestore(currentUser.uid, handoffItem).catch(
                () => undefined
              );
            }
          } else if (evt.type === 'division_progress' && Array.isArray((evt as any).divisions)) {
            const nextDivisions = (evt as any).divisions as DivisionProgressState[];
            setDivisionProgress(nextDivisions);
            try {
              localStorage.setItem('simonmurd_division_progress_v1', JSON.stringify(nextDivisions));
            } catch {
              // ignore quota error
            }
            if (currentUser && isAuthorizedOwnerUser(currentUser)) {
              void saveDivisionProgressToFirestore(currentUser.uid, nextDivisions).catch(
                () => undefined
              );
            }
          } else if (evt.type === 'retry_queue' && Array.isArray(evt.retryQueue)) {
            setOrchestratorRetryQueue(evt.retryQueue);
          } else if (evt.type === 'post_updated' && evt.post) {
            const normalized = normalizeLoadedCmsPost(evt.post) || evt.post;
            const nextScore =
              typeof normalized.last_audit_score === 'number'
                ? normalized.last_audit_score
                : buildProBloggerAuditReport(normalized).publicationScore;
            setPosts((prev) => {
              const exists = prev.some((p) => p.id === normalized.id);
              const next = exists
                ? prev.map((p) => (p.id === normalized.id ? normalized : p))
                : [normalized, ...prev];
              saveLocalCmsPosts(next);
              return next;
            });
            setOrchestratorUpdatedIds((prev) =>
              prev.includes(normalized.id) ? prev : [...prev, normalized.id]
            );
            if (evt.sourceModel === 'below100-auditor') {
              markChapterAudited(normalized.id);
            } else {
              markChapterRepaired(normalized.id);
            }
            setUpdatedScoreHistory((prev) => ({
              ...prev,
              [normalized.id]: {
                before: prev[normalized.id]?.before ?? baselineScoreMap.get(normalized.id) ?? 0,
                after: nextScore,
              },
            }));
            const linkedSourceId =
              normalized.blogger_post_id || normalized.meta.legacy_source_blogger_id;
            if (linkedSourceId) {
              setScannedBloggerPosts((prev) =>
                prev.map((s) =>
                  s.bloggerPostId === linkedSourceId
                    ? { ...s, remasteredPostId: normalized.id }
                    : s
                )
              );
            }
            if (currentUser && isAuthorizedOwnerUser(currentUser)) {
              await saveChapterToFirestore({
                uid: currentUser.uid,
                email: currentUser.email || null,
                post: normalized,
                sourceModel: evt.sourceModel,
              }).catch(() => undefined);
            }
          } else if (evt.type === 'done') {
            if (Array.isArray(evt.retryQueue)) {
              setOrchestratorRetryQueue(evt.retryQueue);
            }
            setOrchestratorSummary(evt.summary || 'Eksekusi Kepala Agen selesai.');
          } else if (evt.type === 'error' && evt.message) {
            throw new Error(evt.message);
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            await processLine(line);
          }
        }
        if (buffer.trim()) {
          await processLine(buffer);
        }

        void refreshKeyPoolStatus();
        showToast('success', 'Kepala Agen AI CMS selesai mengeksekusi delegasi multi-agen.');
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setOrchestratorSummary(
            'Eksekusi dihentikan pengguna. Seluruh bab yang sudah selesai tetap tersimpan aman di studio & Firestore.'
          );
          showToast('success', 'Eksekusi Kepala Agen dihentikan dengan aman.');
          return;
        }
        const msg = err instanceof Error ? err.message : 'Kepala Agen AI CMS gagal mengeksekusi perintah.';
        showToast('error', msg);
        throw err;
      } finally {
        orchestratorAbortRef.current = null;
        setIsOrchestrating(false);
      }
    },
    [
      activePost?.id,
      autoPilotMode,
      markChapterAudited,
      markChapterRepaired,
      posts,
      refreshKeyPoolStatus,
      scannedBloggerPosts,
      settings,
      showToast,
    ]
  );

  const handleSendLegacyArchiveToNewsroom = useCallback(
    async (items: ScannedBloggerPostItem[]) => {
      if (items.length === 0) return;
      const titlesPreview = items
        .slice(0, 3)
        .map((i) => `"${i.title}"`)
        .join(', ');
      const suffix = items.length > 3 ? ` dan ${items.length - 3} arsip lainnya` : '';
      setCmsTab('agent');
      await handleRunOrchestratorCommand(
        `Produksi ${items.length} arsip postingan lama Blogger (${titlesPreview}${suffix}) menjadi POSTINGAN BARU standar Buku Pro 5 Gerbang (3–5 sub-bab, SVG kontekstual, 15 soal HOTS) tanpa mengubah atau menghapus artikel lama di Blogger.`,
        {
          includeLegacyBatch: true,
          legacyOutputMode: 'new_post_from_archive',
          customLegacyItems: items,
        }
      );
    },
    [handleRunOrchestratorCommand]
  );

  // Authenticated fetch helper for protected owner-only backend routes (/api/agent/chat & /api/agent/queue/*)
  const fetchAuthorizedAgentApi = useCallback(async (url: string, init?: RequestInit) => {
    const idToken = await getOwnerFirebaseIdToken();
    if (!idToken) {
      throw new Error('Sesi Google pemilik belum siap. Silakan muat ulang atau masuk kembali.');
    }
    const headers = new Headers(init?.headers || {});
    headers.set('Authorization', `Bearer ${idToken}`);
    if (init?.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    const resp = await fetch(url, { ...init, headers });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error((data as { error?: string }).error || `Permintaan gagal (HTTP ${resp.status}).`);
    }
    return data as Record<string, unknown>;
  }, []);

  // Reconcile server background queue results (including batches run while browser/HP tab was closed) into Firestore
  const reconcileServerQueuePayloadToFirestore = useCallback(
    async (payload: {
      pendingChapters?: ErlanggaCmsPost[];
      updatedPosts?: ErlanggaCmsPost[];
      jobs?: AgentQueueJob[];
      allJobs?: AgentQueueJob[];
      control?: AgentQueueControlState;
      recentBackgroundLogs?: Array<Omit<AgentDelegationLog, 'ownerUid'>>;
      newLogs?: Array<Omit<AgentDelegationLog, 'ownerUid'>>;
      recentHandoffs?: EditorialHandoffReport[];
      newHandoffs?: EditorialHandoffReport[];
      divisionProgress?: DivisionProgressState[];
      cronSecretConfigured?: boolean;
      recoveredStaleCount?: number;
    }) => {
      if (typeof payload.cronSecretConfigured === 'boolean') {
        setCronSecretConfigured(payload.cronSecretConfigured);
      }
      const user = firebaseAuth.currentUser;
      const chaptersToCommit = [
        ...(Array.isArray(payload.pendingChapters) ? payload.pendingChapters : []),
        ...(Array.isArray(payload.updatedPosts) ? payload.updatedPosts : []),
      ];
      const uniqueChapterMap = new Map<string, ErlanggaCmsPost>();
      for (const ch of chaptersToCommit) {
        const normalized = normalizeLoadedCmsPost(ch) || ch;
        if (normalized?.id) uniqueChapterMap.set(normalized.id, normalized);
      }
      const uniqueChapters = Array.from(uniqueChapterMap.values());

      if (uniqueChapters.length > 0) {
        setPosts((prev) => {
          let next = [...prev];
          for (const ch of uniqueChapters) {
            const exists = next.some((p) => p.id === ch.id);
            next = exists ? next.map((p) => (p.id === ch.id ? ch : p)) : [ch, ...next];
          }
          saveLocalCmsPosts(next);
          return next;
        });
        for (const ch of uniqueChapters) {
          markChapterRepaired(ch.id);
          setOrchestratorUpdatedIds((prev) => (prev.includes(ch.id) ? prev : [...prev, ch.id]));
        }
      }

      const nextJobs = Array.isArray(payload.allJobs)
        ? payload.allJobs
        : Array.isArray(payload.jobs)
        ? payload.jobs
        : null;
      if (nextJobs) {
        setAgentQueueJobs(nextJobs);
      }
      if (payload.control) {
        setAgentQueueControl(payload.control);
      }

      const incomingHandoffs = [
        ...(Array.isArray(payload.newHandoffs) ? payload.newHandoffs : []),
        ...(Array.isArray(payload.recentHandoffs) ? payload.recentHandoffs : []),
      ];
      if (incomingHandoffs.length > 0) {
        setEditorialHandoffs((prev) => {
          const map = new Map<string, EditorialHandoffReport>();
          for (const h of [...incomingHandoffs, ...prev]) {
            if (h?.id && !map.has(h.id)) map.set(h.id, h);
          }
          const merged = Array.from(map.values()).slice(0, 60);
          try {
            localStorage.setItem('simonmurd_editorial_handoffs_v1', JSON.stringify(merged));
          } catch {
            // ignore quota error
          }
          return merged;
        });
      }

      if (Array.isArray(payload.divisionProgress) && payload.divisionProgress.length === 5) {
        setDivisionProgress(payload.divisionProgress);
        try {
          localStorage.setItem(
            'simonmurd_division_progress_v1',
            JSON.stringify(payload.divisionProgress)
          );
        } catch {
          // ignore quota error
        }
      }

      if (user && isAuthorizedOwnerUser(user)) {
        const syncedChapterIds: string[] = [];
        for (const ch of uniqueChapters) {
          try {
            await saveChapterToFirestore({
              uid: user.uid,
              email: user.email || null,
              post: ch,
              sourceModel: 'background-queue-worker',
            });
            syncedChapterIds.push(ch.id);
          } catch {
            // Keep pending on server for retry on next load
          }
        }
        if (nextJobs) {
          for (const job of nextJobs.slice(0, 60)) {
            await saveAgentQueueJobToFirestore(user.uid, job).catch(() => undefined);
          }
        }
        if (payload.control) {
          await saveAgentQueueControlToFirestore(user.uid, payload.control).catch(() => undefined);
        }
        const logsToPersist = Array.isArray(payload.newLogs) ? payload.newLogs : [];
        for (const lg of logsToPersist.slice(0, 15)) {
          await appendAgentLogToFirestore(user.uid, lg).catch(() => undefined);
        }
        const handoffsToPersist = Array.isArray(payload.newHandoffs) ? payload.newHandoffs : [];
        for (const ho of handoffsToPersist.slice(0, 15)) {
          await appendEditorialHandoffToFirestore(user.uid, ho).catch(() => undefined);
        }
        if (Array.isArray(payload.divisionProgress) && payload.divisionProgress.length === 5) {
          await saveDivisionProgressToFirestore(user.uid, payload.divisionProgress).catch(
            () => undefined
          );
        }
        if (syncedChapterIds.length > 0) {
          await fetchAuthorizedAgentApi('/api/agent/queue/control', {
            method: 'POST',
            body: JSON.stringify({ action: 'ack_sync', chapterIds: syncedChapterIds }),
          }).catch(() => undefined);
          showToast(
            'success',
            `${syncedChapterIds.length} hasil bab dari antrean latar belakang disinkronkan ke Firebase Firestore.`
          );
        }
      }
    },
    [fetchAuthorizedAgentApi, markChapterRepaired, showToast]
  );

  const handleSyncAndRecoverQueue = useCallback(async () => {
    const user = firebaseAuth.currentUser;
    if (!user || !isAuthorizedOwnerUser(user)) return;
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/sync', {
        method: 'POST',
        body: JSON.stringify({
          posts,
          jobs: agentQueueJobs,
          control: agentQueueControl,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore(data as any);
      const recovered = Number(data.recoveredStaleCount || 0);
      if (recovered > 0) {
        showToast(
          'success',
          `${recovered} item antrean macet (running > ${agentQueueControl.staleThresholdMinutes || 4} menit tanpa heartbeat) dipulihkan kembali ke queued.`
        );
      }
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menyinkronkan antrean latar belakang.');
    } finally {
      setIsSyncingQueue(false);
    }
  }, [
    agentQueueControl,
    agentQueueJobs,
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  // Automatically sync & recover background queue once when authorized owner opens the app
  useEffect(() => {
    if (!authUser || !isAuthorizedOwnerUser(authUser) || posts.length === 0) return;
    if (initialQueueReconciledUidRef.current === authUser.uid) return;
    initialQueueReconciledUidRef.current = authUser.uid;
    void handleSyncAndRecoverQueue();
  }, [authUser, handleSyncAndRecoverQueue, posts.length]);

  const handleEnqueueBelow100 = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/enqueue', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'below_100',
          posts,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.allJobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      const addedCount = Array.isArray(data.addedOrUpdated) ? data.addedOrUpdated.length : 0;
      showToast(
        'success',
        `${addedCount} bab berskor < 100/100 dimasukkan ke antrean persisten Firestore & server.`
      );
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal memasukkan bab ke antrean.');
    } finally {
      setIsSyncingQueue(false);
    }
  }, [
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  const handleEnqueueKkaFaseF = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/enqueue', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'kka_fase_f',
          posts,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.allJobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      const addedCount = Array.isArray(data.addedOrUpdated) ? data.addedOrUpdated.length : 0;
      showToast(
        'success',
        `${addedCount} bab Buku KKA Fase F - TKJ dimasukkan ke antrean persisten latar belakang.`
      );
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Gagal memasukkan Buku KKA Fase F ke antrean.'
      );
    } finally {
      setIsSyncingQueue(false);
    }
  }, [
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  const handleEnqueueDasarTjktFaseE = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/enqueue', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'dasar_tjkt_fase_e',
          posts,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.allJobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      const addedCount = Array.isArray(data.addedOrUpdated) ? data.addedOrUpdated.length : 0;
      showToast(
        'success',
        `${addedCount} bab Buku Dasar-Dasar TJKT Fase E (Kelas X) dimasukkan ke antrean persisten latar belakang.`
      );
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal memasukkan Buku Dasar-Dasar TJKT Fase E ke antrean.'
      );
    } finally {
      setIsSyncingQueue(false);
    }
  }, [
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  const handleEnqueueKkaUmumFaseF = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/enqueue', {
        method: 'POST',
        body: JSON.stringify({
          mode: 'kka_umum_fase_f',
          posts,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.allJobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      const addedCount = Array.isArray(data.addedOrUpdated) ? data.addedOrUpdated.length : 0;
      showToast(
        'success',
        `${addedCount} bab Buku KKA Fase F (Versi Umum) dimasukkan ke antrean persisten latar belakang.`
      );
    } catch (err: unknown) {
      showToast(
        'error',
        err instanceof Error
          ? err.message
          : 'Gagal memasukkan Buku KKA Fase F (Versi Umum) ke antrean.'
      );
    } finally {
      setIsSyncingQueue(false);
    }
  }, [
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  const handleEnqueueSingleChapter = useCallback(
    async (chapterId: string, instruction: string) => {
      const target = posts.find((p) => p.id === chapterId);
      if (!target) return;
      const score = Math.min(
        buildProBloggerAuditReport(target).publicationScore,
        evaluateFiveGateQc(target).totalScore
      );
      setIsSyncingQueue(true);
      try {
        const data = await fetchAuthorizedAgentApi('/api/agent/queue/enqueue', {
          method: 'POST',
          body: JSON.stringify({
            mode: 'custom',
            posts,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
            jobs: [
              {
                id: `qjob-${target.id}`,
                chapterId: target.id,
                title: `${target.meta.nomor_bab} · ${target.meta.judul_bab}`,
                nomorBab: target.meta.nomor_bab,
                mapel: target.meta.mapel,
                taskType: 'upgrade_100',
                instruction,
                priority: Math.max(1, score * 10),
                maxAttempts: 4,
                scoreBefore: score,
              },
            ],
          }),
        });
        await reconcileServerQueuePayloadToFirestore({
          allJobs: data.allJobs as AgentQueueJob[],
          control: data.control as AgentQueueControlState,
        });
        showToast('success', `"${target.meta.nomor_bab}" masuk antrean latar belakang Firestore.`);
      } catch (err: unknown) {
        showToast('error', err instanceof Error ? err.message : 'Gagal mengantrekan bab.');
      } finally {
        setIsSyncingQueue(false);
      }
    },
    [
      fetchAuthorizedAgentApi,
      posts,
      reconcileServerQueuePayloadToFirestore,
      settings.allowCrossProviderFailover,
      settings.disabledKeySlots,
      showToast,
    ]
  );

  const handlePauseBackgroundQueue = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/control', {
        method: 'POST',
        body: JSON.stringify({ action: 'pause' }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.jobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      showToast('success', 'Antrean latar belakang dijeda (paused) di Firestore & server.');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal menjeda antrean.');
    } finally {
      setIsSyncingQueue(false);
    }
  }, [fetchAuthorizedAgentApi, reconcileServerQueuePayloadToFirestore, showToast]);

  const handleResumeBackgroundQueue = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/control', {
        method: 'POST',
        body: JSON.stringify({ action: 'resume' }),
      });
      await reconcileServerQueuePayloadToFirestore({
        allJobs: data.jobs as AgentQueueJob[],
        control: data.control as AgentQueueControlState,
      });
      showToast('success', 'Antrean latar belakang dilanjutkan (aktif) di Firestore & server.');
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal melanjutkan antrean.');
    } finally {
      setIsSyncingQueue(false);
    }
  }, [fetchAuthorizedAgentApi, reconcileServerQueuePayloadToFirestore, showToast]);

  const handleProcessOneBackgroundBatch = useCallback(async () => {
    setIsProcessingQueueBatch(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/process-batch', {
        method: 'POST',
        body: JSON.stringify({
          batchSize: 1,
          forceRun: true,
          triggerSource: 'manual_ui_button',
          posts,
          disabledKeySlots: settings.disabledKeySlots || [],
          allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
        }),
      });
      await reconcileServerQueuePayloadToFirestore(data as any);
      void refreshKeyPoolStatus();
      const summary = String(data.summary || 'Batch selesai diproses.');
      showToast(data.executed ? 'success' : 'error', summary);
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal memproses 1 batch antrean.');
    } finally {
      setIsProcessingQueueBatch(false);
    }
  }, [
    fetchAuthorizedAgentApi,
    posts,
    reconcileServerQueuePayloadToFirestore,
    refreshKeyPoolStatus,
    settings.allowCrossProviderFailover,
    settings.disabledKeySlots,
    showToast,
  ]);

  const handleRemoveBackgroundQueueJob = useCallback(
    async (jobId: string) => {
      setIsSyncingQueue(true);
      try {
        const data = await fetchAuthorizedAgentApi('/api/agent/queue/control', {
          method: 'POST',
          body: JSON.stringify({ action: 'remove', jobId }),
        });
        setAgentQueueJobs((data.jobs as AgentQueueJob[]) || []);
        const user = firebaseAuth.currentUser;
        if (user && isAuthorizedOwnerUser(user)) {
          await deleteAgentQueueJobFromFirestore(jobId).catch(() => undefined);
        }
      } catch (err: unknown) {
        showToast('error', err instanceof Error ? err.message : 'Gagal menghapus item antrean.');
      } finally {
        setIsSyncingQueue(false);
      }
    },
    [fetchAuthorizedAgentApi, showToast]
  );

  const handleClearDoneQueueJobs = useCallback(async () => {
    setIsSyncingQueue(true);
    try {
      const data = await fetchAuthorizedAgentApi('/api/agent/queue/control', {
        method: 'POST',
        body: JSON.stringify({ action: 'clear_done' }),
      });
      setAgentQueueJobs((data.jobs as AgentQueueJob[]) || []);
      const removedIds = Array.isArray(data.removedIds) ? (data.removedIds as string[]) : [];
      const user = firebaseAuth.currentUser;
      if (user && isAuthorizedOwnerUser(user)) {
        for (const id of removedIds) {
          await deleteAgentQueueJobFromFirestore(id).catch(() => undefined);
        }
      }
      showToast('success', `${removedIds.length} tugas selesai/gagal dibersihkan dari antrean.`);
    } catch (err: unknown) {
      showToast('error', err instanceof Error ? err.message : 'Gagal membersihkan antrean.');
    } finally {
      setIsSyncingQueue(false);
    }
  }, [fetchAuthorizedAgentApi, showToast]);

  const persistConversationMessage = useCallback(
    async (msg: Omit<AgentConversationMessage, 'ownerUid'>) => {
      setAgentMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev.slice(-79), msg];
      });
      const user = firebaseAuth.currentUser;
      if (user && isAuthorizedOwnerUser(user)) {
        await appendAgentConversationToFirestore(user.uid, msg).catch(() => undefined);
      }
    },
    []
  );

  const handleSendAgentChat = useCallback(
    async (text: string, targetRole: EditorialDivisionId = 'all_redaksi') => {
      const trimmed = text.trim();
      if (trimmed.length < 2) return;
      const nowIso = new Date().toISOString();
      const userMsg: Omit<AgentConversationMessage, 'ownerUid'> = {
        id: `msg-u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        sessionId: agentSessionIdRef.current,
        role: 'user',
        intent: 'chat_analysis',
        targetRole,
        content: trimmed,
        createdAtIso: nowIso,
      };
      await persistConversationMessage(userMsg);

      setIsAgentChatting(true);
      try {
        const res = await fetchAuthorizedAgentApi('/api/agent/chat', {
          method: 'POST',
          body: JSON.stringify({
            message: trimmed,
            targetRole,
            history: [...agentMessages.slice(-10), userMsg].map((m) => ({
              role: m.role,
              content: m.content,
              intent: m.intent,
              speakerRole: m.speakerRole,
            })),
            posts,
            recentHandoffs: editorialHandoffs.slice(0, 15),
            divisionProgress,
            disabledKeySlots: settings.disabledKeySlots || [],
            allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
            sessionRepairedIds,
            sessionAuditedIds,
          }),
        });

        const replyMsg: Omit<AgentConversationMessage, 'ownerUid'> = {
          id: `msg-a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          sessionId: agentSessionIdRef.current,
          role: 'assistant',
          intent: (res.intent as AgentConversationMessage['intent']) || 'chat_analysis',
          targetRole,
          speakerRole: (res.speakerRole as EditorialDivisionId) || targetRole,
          content: String(res.reply || 'Permintaan diterima.'),
          editorialReplies: Array.isArray(res.editorialReplies)
            ? (res.editorialReplies as EditorialReplyBubble[])
            : undefined,
          diagnostic:
            res.diagnostic && typeof res.diagnostic === 'object'
              ? (res.diagnostic as EditorialDiagnosticBlock)
              : undefined,
          quickActions: Array.isArray(res.quickActions)
            ? (res.quickActions as AgentChatQuickAction[])
            : undefined,
          contextSummary: typeof res.contextSummary === 'string' ? res.contextSummary : undefined,
          providerUsed: typeof res.providerUsed === 'string' ? res.providerUsed : undefined,
          createdAtIso: new Date().toISOString(),
        };
        await persistConversationMessage(replyMsg);

        // Automatically execute when intent is an actionable command or queue directive
        const plan = res.executionPlan as
          | {
              kind?: 'run_orchestrator' | 'queue_directive';
              command?: string;
              scanMode?: 'auto_loop_100' | 'audit_below_100' | 'apply_suggestion';
              targetChapterIds?: string[];
              autoPilot?: boolean;
              includeLegacyBatch?: boolean;
              legacyOutputMode?: 'new_post_from_archive' | 'update_legacy_post';
              queueDirective?: 'pause' | 'resume' | 'process_batch' | 'enqueue_below_100' | 'enqueue_chapters';
            }
          | undefined;

        setIsAgentChatting(false);

        if (plan?.kind === 'queue_directive' && plan.queueDirective) {
          if (plan.queueDirective === 'pause') {
            await handlePauseBackgroundQueue();
          } else if (plan.queueDirective === 'resume') {
            await handleResumeBackgroundQueue();
          } else if (plan.queueDirective === 'process_batch') {
            await handleProcessOneBackgroundBatch();
          } else if (plan.queueDirective === 'enqueue_below_100') {
            await handleEnqueueBelow100();
          } else if (
            plan.queueDirective === 'enqueue_chapters' &&
            Array.isArray(plan.targetChapterIds) &&
            plan.targetChapterIds.length > 0
          ) {
            for (const cid of plan.targetChapterIds) {
              await handleEnqueueSingleChapter(cid, plan.command || trimmed);
            }
          }
        } else if (plan?.kind === 'run_orchestrator' && plan.command) {
          await handleRunOrchestratorCommand(plan.command, {
            autoPilot: plan.autoPilot,
            includeLegacyBatch: plan.includeLegacyBatch,
            legacyOutputMode: plan.legacyOutputMode,
            targetChapterIds: plan.targetChapterIds,
            scanMode: plan.scanMode,
          });
          await persistConversationMessage({
            id: `msg-s-${Date.now().toString(36)}`,
            sessionId: agentSessionIdRef.current,
            role: 'assistant',
            intent: 'system_summary',
            speakerRole: targetRole === 'all_redaksi' ? 'orchestrator' : targetRole,
            content:
              'Eksekusi delegasi multi-agen telah selesai dijalankan, laporan estafet antar-divisi tercatat, dan hasilnya otomatis tersimpan ke Firebase Firestore.',
            providerUsed: 'ORCHESTRATOR_DONE',
            createdAtIso: new Date().toISOString(),
          });
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Gagal memproses percakapan Ruang Redaksi.';
        showToast('error', msg);
        throw err;
      } finally {
        setIsAgentChatting(false);
      }
    },
    [
      agentMessages,
      divisionProgress,
      editorialHandoffs,
      fetchAuthorizedAgentApi,
      handleEnqueueBelow100,
      handleEnqueueSingleChapter,
      handlePauseBackgroundQueue,
      handleProcessOneBackgroundBatch,
      handleResumeBackgroundQueue,
      handleRunOrchestratorCommand,
      persistConversationMessage,
      posts,
      sessionAuditedIds,
      sessionRepairedIds,
      settings.allowCrossProviderFailover,
      settings.disabledKeySlots,
      showToast,
    ]
  );

  const handleOpenChapterQa = useCallback(
    (postId: string) => {
      handleSelectPost(postId);
      setCmsTab('qa');

      const targetPost = posts.find((p) => p.id === postId);
      if (!targetPost) return;

      const freshPro = buildProBloggerAuditReport(targetPost);
      const freshFiveGate = evaluateFiveGateQc(targetPost, { baseReport: freshPro });
      const officialScore = Math.min(freshPro.publicationScore, freshFiveGate.totalScore);
      markChapterAudited(postId);

      const needsStamp =
        targetPost.last_audit_score !== officialScore ||
        !targetPost.last_audit_report?.fiveGateQc ||
        !targetPost.last_audit_report?.auditedAt;

      if (needsStamp) {
        const auditedPost: ErlanggaCmsPost = {
          ...targetPost,
          last_audit_score: officialScore,
          last_audit_report: {
            ...freshPro,
            auditedAt: new Date().toISOString(),
            fiveGateQc: freshFiveGate,
            overallSummary: targetPost.last_audit_report?.overallSummary,
          },
        };
        setPosts((prev) => {
          const next = prev.map((p) => (p.id === postId ? auditedPost : p));
          saveLocalCmsPosts(next);
          return next;
        });
        const fbUser = firebaseAuth.currentUser;
        if (fbUser && isAuthorizedOwnerUser(fbUser)) {
          void saveChapterToFirestore({
            uid: fbUser.uid,
            email: fbUser.email || null,
            post: auditedPost,
            sourceModel: 'qa-tab-inspect',
          }).catch(() => undefined);
        }
      }
    },
    [handleSelectPost, markChapterAudited, posts]
  );

  const handleAgentQuickAction = useCallback(
    async (action: AgentChatQuickAction) => {
      if (action.actionType === 'pause_queue') {
        await handlePauseBackgroundQueue();
        return;
      }
      if (action.actionType === 'resume_queue') {
        await handleResumeBackgroundQueue();
        return;
      }
      if (action.actionType === 'process_batch') {
        await handleProcessOneBackgroundBatch();
        return;
      }
      if (action.actionType === 'enqueue_below_100') {
        await handleEnqueueBelow100();
        return;
      }
      if (action.actionType === 'enqueue_chapter' && action.chapterId) {
        await handleEnqueueSingleChapter(
          action.chapterId,
          action.command || 'Tingkatkan bab ini menuju skor 100/100.'
        );
        return;
      }
      if (action.actionType === 'open_qa' && action.chapterId) {
        handleOpenChapterQa(action.chapterId);
        return;
      }
      if (action.actionType === 'run_orchestrator' && action.command) {
        await handleRunOrchestratorCommand(action.command, {
          scanMode: action.scanMode,
          targetChapterIds: action.targetChapterIds,
        });
      }
    },
    [
      handleEnqueueBelow100,
      handleEnqueueSingleChapter,
      handleOpenChapterQa,
      handlePauseBackgroundQueue,
      handleProcessOneBackgroundBatch,
      handleResumeBackgroundQueue,
      handleRunOrchestratorCommand,
    ]
  );

  const handleClearAgentConversation = useCallback(async () => {
    const idsToDelete = agentMessages.map((m) => m.id);
    setAgentMessages([]);
    const user = firebaseAuth.currentUser;
    if (user && isAuthorizedOwnerUser(user) && idsToDelete.length > 0) {
      await clearAgentConversationsFromFirestore(user.uid, idsToDelete).catch(() => undefined);
    }
    showToast('success', 'Riwayat percakapan Ruang Redaksi dibersihkan.');
  }, [agentMessages, showToast]);

  const handleClearEditorialHandoffs = useCallback(async () => {
    const idsToDelete = editorialHandoffs.map((h) => h.id);
    setEditorialHandoffs([]);
    try {
      localStorage.removeItem('simonmurd_editorial_handoffs_v1');
    } catch {
      // ignore storage cleanup failure
    }
    const user = firebaseAuth.currentUser;
    if (user && isAuthorizedOwnerUser(user) && idsToDelete.length > 0) {
      await clearEditorialHandoffsFromFirestore(user.uid, idsToDelete).catch(() => undefined);
    }
    showToast('success', 'Log estafet antar-divisi berhasil dibersihkan.');
  }, [editorialHandoffs, showToast]);

  // Legacy Theme XML Handlers
  const handleDownloadXml = () => {
    const blob = new Blob([BLOGGER_FULL_XML], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'simonmurd-blogger-theme-seo-v3.xml';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleQuickCopy = () => {
    navigator.clipboard.writeText(BLOGGER_FULL_XML);
    setCopiedQuick(true);
    setTimeout(() => setCopiedQuick(false), 2000);
  };

  // Mandatory Owner-Only Authentication Gate (simonmurdani@gmail.com)
  if (firebaseStatus.authLoading) {
    return (
      <OwnerAuthGate
        mode="loading"
        isBusy={isAuthActionBusy}
        authError={authGateError}
        onSignIn={handleFirebaseSignIn}
        onSwitchAccount={handleSwitchGoogleAccount}
        onSignOut={handleFirebaseSignOut}
      />
    );
  }

  if (!authUser) {
    return (
      <OwnerAuthGate
        mode="unauthenticated"
        isBusy={isAuthActionBusy}
        authError={authGateError}
        onSignIn={handleFirebaseSignIn}
        onSwitchAccount={handleSwitchGoogleAccount}
        onSignOut={handleFirebaseSignOut}
      />
    );
  }

  if (!isAuthorizedOwnerUser(authUser)) {
    return (
      <OwnerAuthGate
        mode="unauthorized"
        currentEmail={authUser.email}
        currentDisplayName={authUser.displayName}
        emailVerified={authUser.emailVerified}
        isBusy={isAuthActionBusy}
        authError={authGateError}
        onSignIn={handleFirebaseSignIn}
        onSwitchAccount={handleSwitchGoogleAccount}
        onSignOut={handleFirebaseSignOut}
      />
    );
  }

  const ownerInitial = (authUser.displayName || authUser.email || 'S').trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* ========================================================
          TOP STUDIO CONTROL HEADER (Responsive Desktop + Mobile)
          ======================================================== */}
      <header className="border-b border-slate-800 bg-slate-900/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5 min-w-0">
            <FuturisticLogoS className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-display font-extrabold text-sm sm:text-base tracking-tight text-white truncate">
                  Simonmurd AI CMS
                </h1>
                <span className="hidden lg:inline text-[11px] font-medium text-cyan-400 whitespace-nowrap shrink-0">
                  Blogger Sync Studio
                </span>
              </div>
              <p className="hidden xl:block text-[11px] text-slate-400 truncate">
                JSON Modul Simonmurd · Firebase Firestore · Blogger API v3 · Tema XML Simonmurd
              </p>
            </div>
          </div>

          {/* Primary Suite Switcher (Desktop) */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setStudioSuite('cms')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                studioSuite === 'cms'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              CMS &amp; Blogger Sync
            </button>
            <button
              type="button"
              onClick={() => setStudioSuite('theme')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                studioSuite === 'theme'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tema XML &amp; SVG Lab
            </button>
          </div>

          {/* Quick Actions + Owner Account & Logout */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              aria-label="Cara Pasang Tema XML"
              onClick={() => setIsGuideOpen(true)}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 whitespace-nowrap shrink-0 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              <span className="hidden xl:inline">Cara Pasang</span>
            </button>

            <button
              type="button"
              aria-label="Salin Kode XML"
              onClick={handleQuickCopy}
              className="hidden lg:inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 whitespace-nowrap shrink-0 transition-colors"
            >
              {copiedQuick ? (
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden xl:inline">{copiedQuick ? 'Tersalin' : 'Salin XML'}</span>
            </button>

            <button
              type="button"
              aria-label="Unduh Tema .XML"
              onClick={handleDownloadXml}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">Unduh .XML</span>
            </button>

            <div className="flex items-center gap-2 pl-1.5 sm:pl-2 sm:border-l sm:border-slate-800 min-w-0">
              {authUser.photoURL && !avatarLoadFailed ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || authUser.email || 'Pemilik Simonmurd AI CMS'}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarLoadFailed(true)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-slate-700 object-cover shrink-0"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-cyan-950 border border-cyan-700/80 text-cyan-200 text-xs font-bold flex items-center justify-center shrink-0"
                >
                  {ownerInitial}
                </div>
              )}

              <div className="hidden md:flex flex-col min-w-0 max-w-[165px]">
                <span className="text-[11px] font-semibold text-white truncate leading-tight">
                  {authUser.displayName || 'Pemilik Studio'}
                </span>
                <span className="text-[10px] font-mono text-slate-400 truncate leading-tight">
                  {authUser.email}
                </span>
              </div>

              <button
                type="button"
                disabled={isAuthActionBusy}
                onClick={() => void handleFirebaseSignOut()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-rose-800/70 bg-rose-950/40 hover:bg-rose-900/50 disabled:opacity-50 text-xs font-semibold text-rose-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Sub-bar (Single-line swipeable strip on mobile, full nav on desktop) */}
        <div className="border-t border-slate-800/80 bg-slate-950/85 px-3 sm:px-4 py-1.5">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-1.5">
            {/* Mobile Suite Switcher + Active Account Email */}
            <div className="flex md:hidden items-center justify-between gap-2 pb-1 border-b border-slate-800/70">
              <span className="text-[11px] font-mono text-slate-400 truncate min-w-0">
                {authUser.email}
              </span>
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setStudioSuite('cms')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    studioSuite === 'cms'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  CMS Studio
                </button>
                <button
                  type="button"
                  onClick={() => setStudioSuite('theme')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    studioSuite === 'theme'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Tema XML
                </button>
              </div>
            </div>

            {studioSuite === 'cms' ? (
              <nav
                aria-label="Navigasi CMS Simonmurd"
                className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-nowrap md:flex-wrap -mx-1 px-1"
              >
                <button
                  type="button"
                  onClick={() => setCmsTab('database')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'database'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 shrink-0" />
                  Database Postingan
                </button>
                <button
                  type="button"
                  onClick={() => setCmsTab('editor')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'editor'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <FileEdit className="w-3.5 h-3.5 shrink-0" />
                  Editor &amp; Preview Blogger
                </button>
                <button
                  type="button"
                  onClick={() => setCmsTab('visuals')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'visuals'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                  Studio Visual
                </button>
                <button
                  type="button"
                  onClick={() => setCmsTab('qa')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'qa'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  AI QA Auditor
                </button>
                <button
                  type="button"
                  onClick={() => setCmsTab('agent')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'agent'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  Kepala Agen AI CMS
                </button>
                <button
                  type="button"
                  onClick={() => setCmsTab('settings')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    cmsTab === 'settings'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Settings2 className="w-3.5 h-3.5 shrink-0" />
                  Bank Soal &amp; Koneksi
                </button>
              </nav>
            ) : (
              <nav
                aria-label="Navigasi Tema XML dan SVG"
                className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-nowrap md:flex-wrap -mx-1 px-1"
              >
                <button
                  type="button"
                  onClick={() => setThemeTab('preview')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    themeTab === 'preview'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  Live Preview
                </button>
                <button
                  type="button"
                  onClick={() => setThemeTab('covers')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    themeTab === 'covers'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  {TKJ_COVER_COMBINATIONS.length} Cover TKJ
                </button>
                <button
                  type="button"
                  onClick={() => setThemeTab('svg-ai')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    themeTab === 'svg-ai'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                  SVG AI Teori
                </button>
                <button
                  type="button"
                  onClick={() => setThemeTab('code')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    themeTab === 'code'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 shrink-0" />
                  Kode XML &amp; Widget
                </button>
                <button
                  type="button"
                  onClick={() => setThemeTab('audit')}
                  className={`flex items-center gap-1.5 min-h-[40px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    themeTab === 'audit'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  <Gauge className="w-3.5 h-3.5 shrink-0" />
                  Audit SEO
                </button>
              </nav>
            )}

            {studioSuite === 'cms' && activePost && (
              <div className="hidden xl:flex items-center gap-2 text-[11px] text-slate-400 truncate max-w-xs">
                <span>Aktif:</span>
                <strong className="text-slate-200 truncate">
                  {activePost.meta.nomor_bab} · {activePost.meta.judul_bab}
                </strong>
              </div>
            )}
          </div>
        </div>

        {/* Sub-bar for Theme Live Preview Device/Mode controls */}
        {studioSuite === 'theme' && themeTab === 'preview' && (
          <div className="border-t border-slate-800/70 bg-slate-950/90 px-4 py-2">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-semibold mr-1">Simulasi Perangkat:</span>
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => setDeviceMode('mobile')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'mobile'
                        ? 'bg-blue-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    Ponsel (390px)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceMode('tablet')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'tablet'
                        ? 'bg-blue-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    Tablet (768px)
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeviceMode('desktop')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors ${
                      deviceMode === 'desktop'
                        ? 'bg-blue-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    Desktop (1240px)
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-400">Tampilan Tema Blog:</span>
                <button
                  type="button"
                  onClick={() => setDarkModePreview(!darkModePreview)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white transition-colors"
                >
                  {darkModePreview ? (
                    <>
                      <Moon className="w-3.5 h-3.5 text-sky-400" />
                      <span>Network Ops Gelap</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-400" />
                      <span>Mode Terang</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ========================================================
          WORKSPACE CONTENT AREA
          ======================================================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-4">
        {toast && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
              toast.kind === 'error'
                ? 'border-rose-800/70 bg-rose-950/60 text-rose-200'
                : 'border-emerald-800/70 bg-emerald-950/50 text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.kind === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span>{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="p-1 rounded hover:bg-slate-900/50"
              aria-label="Tutup notifikasi"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* SUITE 1: SIMONMURD AI CMS (5 MODULE TABS) */}
        {studioSuite === 'cms' && activePost && (
          <>
            {cmsTab === 'database' && (
              <CmsDatabaseTab
                posts={posts}
                activePostId={activePost.id}
                settings={settings}
                isSyncingSheets={isSyncingSheets}
                sheetsSyncMessage={sheetsSyncMessage}
                bloggerConnected={Boolean(bloggerAccessToken)}
                scannedBloggerPosts={scannedBloggerPosts}
                bloggerBatchNextToken={bloggerBatchNextToken}
                isScanningBloggerBatch={isScanningBloggerBatch}
                bloggerScanError={bloggerScanError}
                onSelectPost={handleSelectPost}
                onOpenEditor={(postId) => {
                  handleSelectPost(postId);
                  setInspectedBloggerPost(null);
                  setCmsTab('editor');
                }}
                onOpenQaAuditor={(postId) => {
                  handleSelectPost(postId);
                  setInspectedBloggerPost(null);
                  setCmsTab('qa');
                }}
                onCreateBlankPost={handleCreateBlankPost}
                onImportFromBloggerUrl={handleImportFromBloggerUrl}
                onDeletePost={handleDeletePost}
                onSyncFromSheets={handleSyncFromSheets}
                onPushPostToSheets={handleSavePost}
                onPublishToBlogger={handlePublishToBlogger}
                onBulkPublishToBlogger={handleBulkPublishToBlogger}
                onBulkAuditQa={handleBulkAuditQa}
                onOpenSettings={() => setCmsTab('settings')}
                onScanBloggerBatch={handleScanBloggerBatch}
                onInspectScannedBloggerPost={(item) => {
                  setInspectedBloggerPost(item);
                  setCmsTab('qa');
                }}
                onImportScannedPostToStudio={handleImportScannedPostToStudio}
                onGenerateFaseFChapterAi={handleGenerateFaseFChapterAi}
                onCreateFaseFDraft={handleCreateFaseFDraft}
                onEnqueueBookToBackground={(bookNum) =>
                  bookNum === 8
                    ? handleEnqueueKkaUmumFaseF()
                    : bookNum === 7
                    ? handleEnqueueDasarTjktFaseE()
                    : handleEnqueueKkaFaseF()
                }
                firebaseStatus={firebaseStatus}
                questionBankCount={firestoreQuestions.length}
                onFirebaseSignIn={handleFirebaseSignIn}
                isFetchingXmlFeed={isFetchingXmlFeed}
                bloggerArchiveSummary={bloggerArchiveSummary}
                onFetchBloggerXmlFeed={handleFetchBloggerXmlFeed}
                remasteringPostId={remasteringLegacyId}
                onCreateNewPostFromLegacy={handleCreateNewPostFromLegacy}
                onSendLegacyBatchToNewsroom={handleSendLegacyArchiveToNewsroom}
                onRemasterLegacyPost={handleRemasterLegacyInPlace}
                onOpenLegacyDiff={(targetPost) => setDiffModalPostId(targetPost.id)}
                isProducingFiveGate={isProducingFiveGate}
                onProduceFiveGateFromRaw={handleProduceFiveGateFromRaw}
              />
            )}

            {cmsTab === 'editor' && (
              <CmsStructuredEditorTab
                post={activePost}
                isPublishing={isPublishingBlogger}
                isRunningFiveGate={isRunningFiveGate}
                suggestedAiPrompt={editorSuggestedPrompt}
                onConsumeSuggestedPrompt={() => setEditorSuggestedPrompt(null)}
                onChangePost={handleChangeActivePost}
                onSavePost={handleSavePost}
                onPublishToBlogger={handlePublishToBlogger}
                onTargetedEditAi={handleTargetedEditAi}
                onGenerateBankSoal={handleGenerateBankSoal}
                onOpenBankSoal={() => setCmsTab('settings')}
                onRunFiveGateQc={handleRunFiveGateQc}
                onOpenLegacyDiff={(targetPost) => setDiffModalPostId(targetPost.id)}
              />
            )}

            {cmsTab === 'visuals' && (
              <CmsVisualStudioTab
                post={activePost}
                settings={settings}
                initialHandoff={visualHandoff}
                onConsumeHandoff={() => setVisualHandoff(null)}
                onChangePost={handleChangeActivePost}
                onSavePost={handleSavePost}
                onOpenSettings={() => setCmsTab('settings')}
              />
            )}

            {cmsTab === 'qa' && (
              <CmsQaAuditorTab
                post={activePost}
                inspectedBloggerPost={inspectedBloggerPost}
                isPublishing={isPublishingBlogger}
                isRunningFiveGate={isRunningFiveGate}
                isRemasteringLegacy={Boolean(remasteringLegacyId)}
                onClearInspectedBloggerPost={() => setInspectedBloggerPost(null)}
                onChangePost={handleChangeActivePost}
                onSavePost={handleSavePost}
                onPublishToBlogger={handlePublishToBlogger}
                onRunFiveGateQc={handleRunFiveGateQc}
                onCreateNewPostFromLegacy={handleCreateNewPostFromLegacy}
                onRemasterScannedBloggerPost={handleRemasterLegacyInPlace}
                onOpenLegacyDiff={(targetPost) => setDiffModalPostId(targetPost.id)}
                onRunAuditQa={handleRunAuditQa}
                onRunRawBloggerAuditAi={handleRunRawBloggerAuditAi}
                onTargetedEditAi={handleTargetedEditAi}
                onOptimizeTo100Ai={handleOptimizeTo100Ai}
                onAutoGenerateSvgAsset={handleAutoGenerateSvgAsset}
                onSendToVisualStudio={(handoff) => {
                  setVisualHandoff(handoff);
                  setCmsTab('visuals');
                }}
                onSendToStructuredEditor={(prompt) => {
                  if (prompt) setEditorSuggestedPrompt(prompt);
                  setCmsTab('editor');
                }}
                onImportScannedPostToDraft={(item) => handleImportScannedPostToStudio(item, 'editor')}
              />
            )}

            {cmsTab === 'agent' && (
              <CmsOrchestratorTab
                posts={posts}
                activePost={activePost}
                settings={settings}
                firebaseStatus={firebaseStatus}
                keyPoolSlots={keyPoolSlots}
                workforceRoster={workforceRoster}
                below100Scan={below100Scan}
                updatedScoreHistory={updatedScoreHistory}
                autoPilot={autoPilotMode}
                scannedLegacyCount={scannedBloggerPosts.length}
                liveLogs={agentLiveLogs}
                historyLogs={agentHistoryLogs}
                isRunning={isOrchestrating}
                runSummary={orchestratorSummary}
                updatedChapterIds={orchestratorUpdatedIds}
                sessionRepairedIds={sessionRepairedIds}
                sessionAuditedIds={sessionAuditedIds}
                retryQueue={orchestratorRetryQueue}
                conversationMessages={agentMessages}
                editorialHandoffs={editorialHandoffs}
                divisionProgress={divisionProgress}
                isChatting={isAgentChatting}
                queueJobs={agentQueueJobs}
                queueControl={agentQueueControl}
                cronSecretConfigured={cronSecretConfigured}
                isProcessingBatch={isProcessingQueueBatch}
                isSyncingQueue={isSyncingQueue}
                onSendChat={handleSendAgentChat}
                onQuickAction={handleAgentQuickAction}
                onClearConversation={handleClearAgentConversation}
                onClearHandoffs={handleClearEditorialHandoffs}
                onPauseQueue={handlePauseBackgroundQueue}
                onResumeQueue={handleResumeBackgroundQueue}
                onProcessOneBatch={handleProcessOneBackgroundBatch}
                onEnqueueBelow100={handleEnqueueBelow100}
                onEnqueueKkaFaseF={handleEnqueueKkaFaseF}
                onEnqueueDasarTjktFaseE={handleEnqueueDasarTjktFaseE}
                onEnqueueKkaUmumFaseF={handleEnqueueKkaUmumFaseF}
                onEnqueueChapter={handleEnqueueSingleChapter}
                onRefreshAndRecoverQueue={handleSyncAndRecoverQueue}
                onRemoveQueueJob={handleRemoveBackgroundQueueJob}
                onClearDoneQueueJobs={handleClearDoneQueueJobs}
                onRunCommand={handleRunOrchestratorCommand}
                onStopCommand={handleStopOrchestratorCommand}
                onToggleCrossProviderFailover={() =>
                  handleUpdateSettings({
                    ...settings,
                    allowCrossProviderFailover: settings.allowCrossProviderFailover === false,
                  })
                }
                onToggleAutoPilot={() => setAutoPilotMode((prev) => !prev)}
                onRefreshWorkforce={() => void refreshWorkforceRoster()}
                onOpenChapterEditor={(postId) => {
                  handleSelectPost(postId);
                  setCmsTab('editor');
                }}
                onOpenChapterQa={handleOpenChapterQa}
                onOpenKeySettings={() => setCmsTab('settings')}
              />
            )}

            {cmsTab === 'settings' && (
              <CmsBankAndSettingsTab
                post={activePost}
                settings={settings}
                geminiConfigured={geminiConfigured}
                oauthToken={bloggerAccessToken}
                oauthBlogs={oauthBlogs}
                isAuthenticatingOAuth={isAuthenticatingOAuth}
                oauthError={oauthError}
                isSyncingSheets={isSyncingSheets}
                onUpdateSettings={handleUpdateSettings}
                onGoogleSignIn={handleGoogleSignIn}
                onGoogleSignOut={handleGoogleSignOut}
                onSyncSheets={handleSyncFromSheets}
                onGenerateBankSoal={handleGenerateBankSoal}
                onApplyUlanganAkhir={handleApplyUlanganAkhir}
                firebaseStatus={firebaseStatus}
                onFirebaseSignIn={handleFirebaseSignIn}
                onFirebaseSignOut={handleFirebaseSignOut}
                keyPoolSlots={keyPoolSlots}
                isTestingKeys={isTestingKeys}
                onTestAllKeys={handleTestAllKeys}
                onRefreshKeyPoolStatus={async () => {
                  await refreshKeyPoolStatus();
                }}
                onToggleKeySlotEnabled={handleToggleKeySlotEnabled}
              />
            )}
          </>
        )}

        {/* SUITE 2: EXISTING THEME XML, COVER TKJ, SEO AUDIT & SVG AI LAB */}
        {studioSuite === 'theme' && (
          <>
            {themeTab === 'preview' && (
              <div className="flex justify-center w-full">
                {deviceMode === 'mobile' ? (
                  <div className="w-[390px] max-w-full my-4 rounded-[42px] border-[10px] border-slate-800 shadow-2xl bg-black overflow-hidden ring-1 ring-slate-700/50">
                    <div className="h-6 bg-slate-950 flex items-center justify-center relative">
                      <div className="w-20 h-4 bg-slate-900 rounded-full flex items-center justify-center">
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-950" />
                      </div>
                    </div>
                    <div className="relative h-[740px] [transform:translateZ(0)] overflow-hidden">
                      <div className="h-full overflow-y-auto">
                        <BlogPreview deviceMode="mobile" darkMode={darkModePreview} />
                      </div>
                    </div>
                    <div className="h-4 bg-slate-950 flex items-center justify-center">
                      <div className="w-28 h-1 bg-slate-700 rounded-full" />
                    </div>
                  </div>
                ) : deviceMode === 'tablet' ? (
                  <div className="w-[768px] max-w-full my-4 rounded-[28px] border-[12px] border-slate-800 shadow-2xl bg-black overflow-hidden ring-1 ring-slate-700/50">
                    <div className="relative h-[780px] [transform:translateZ(0)] overflow-hidden">
                      <div className="h-full overflow-y-auto">
                        <BlogPreview deviceMode="tablet" darkMode={darkModePreview} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full rounded-2xl border border-slate-800 shadow-2xl overflow-hidden bg-slate-900">
                    <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                        <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                        <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                      </div>
                      <div className="flex items-center gap-1.5 px-4 py-1 rounded-md bg-slate-900 text-slate-300 font-mono text-[11px] border border-slate-800">
                        <span className="text-emerald-400">https://</span>www.simonmurd.com
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">Blogger Engine v3.0</div>
                    </div>
                    <BlogPreview deviceMode="desktop" darkMode={darkModePreview} />
                  </div>
                )}
              </div>
            )}

            {themeTab === 'covers' && <TkjCoverGallery />}

            {themeTab === 'svg-ai' && <AiSvgGenerator />}

            {themeTab === 'code' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-900/40 text-xs text-blue-300 flex items-start gap-3">
                  <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <strong>Siap Langsung Dipakai (Standar 8 Postingan Beranda):</strong> Kode di bawah ini adalah file XML Blogger utuh Simonmurd yang mendukung tata letak grid responsif <strong>8 kartu artikel di beranda (2×4)</strong>, Schema.org JSON-LD, dan OpenGraph. Pastikan di dasbor Blogger (<strong>Setelan &rarr; Postingan</strong>), opsi <strong>&ldquo;Maksimal postingan yang ditampilkan di halaman utama / Number of posts on main page&rdquo;</strong> diset ke <strong>8</strong>.
                  </div>
                </div>
                <CodeViewer />
              </div>
            )}

            {themeTab === 'audit' && <SeoAuditPanel />}
          </>
        )}
      </main>

      {/* Guide Modal & Legacy Remaster Split Diff Modal */}
      <BloggerGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
      <LegacyRemasterDiffModal
        post={posts.find((p) => p.id === diffModalPostId) || null}
        isPublishing={isPublishingBlogger}
        onClose={() => setDiffModalPostId(null)}
        onOpenEditor={(postId) => {
          handleSelectPost(postId);
          setCmsTab('editor');
        }}
        onPublishToBlogger={handlePublishToBlogger}
      />
    </div>
  );
}
