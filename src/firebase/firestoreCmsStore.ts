import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { firestoreDb, handleFirestoreError, OperationType } from './firebaseClient';
import type {
  AgentChatQuickAction,
  AgentConversationMessage,
  AgentDelegationLog,
  AgentQueueControlState,
  AgentQueueJob,
  ApiKeySlotMetadata,
  CmsConnectionSettings,
  ErlanggaCmsPost,
  FirestoreQuestionBankDoc,
} from '../types/erlanggaCms';
import { normalizeLoadedCmsPost } from '../utils/appsScriptSync';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (isPlainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

export function sanitizeFirestoreId(rawId: string, fallbackPrefix = 'doc'): string {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 118);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function getWorkspaceSettingsDocId(uid: string): string {
  return sanitizeFirestoreId(`workspace-${uid}`, 'workspace');
}

function buildChapterPayloadFields(post: ErlanggaCmsPost, docId: string, ownerEmail?: string | null) {
  return stripUndefinedDeep({
    id: docId,
    ownerEmail: ownerEmail ? String(ownerEmail).slice(0, 200) : undefined,
    blogger_post_id: String(post.blogger_post_id || '').slice(0, 128),
    blogger_url: String(post.blogger_url || '').slice(0, 512),
    status: post.status || 'draft',
    updated_at: String(post.updated_at || new Date().toISOString()).slice(0, 64),
    meta: {
      nomor_bab: String(post.meta?.nomor_bab || 'Bab 1').slice(0, 64),
      judul_bab: String(post.meta?.judul_bab || 'Materi Tanpa Judul').slice(0, 300),
      mapel: String(post.meta?.mapel || 'TJKT SMK').slice(0, 200),
      kd_pengetahuan: post.meta?.kd_pengetahuan || '',
      kd_keterampilan: post.meta?.kd_keterampilan || '',
      labels: Array.isArray(post.meta?.labels) ? post.meta.labels.map(String).slice(0, 20) : [],
      seo_description: post.meta?.seo_description || '',
    },
    pendahuluan: post.pendahuluan || { teks_pengantar: '', pertanyaan_pemantik: '' },
    sub_bab: Array.isArray(post.sub_bab) ? post.sub_bab.slice(0, 25) : [],
    rangkuman: Array.isArray(post.rangkuman) ? post.rangkuman.map(String).slice(0, 30) : [],
    ulangan_akhir: post.ulangan_akhir || { pilihan_ganda: [], esai: [], praktik: '' },
    visual_assets: Array.isArray(post.visual_assets) ? post.visual_assets.slice(0, 25) : [],
    catatan_audit_ai: Array.isArray(post.catatan_audit_ai) ? post.catatan_audit_ai.slice(0, 60) : [],
    ...(typeof post.last_audit_score === 'number' ? { last_audit_score: post.last_audit_score } : {}),
    ...(post.last_audit_report ? { last_audit_report: post.last_audit_report } : {}),
  });
}

function buildQuestionBankPayloadFields(
  post: ErlanggaCmsPost,
  questionId: string,
  chapterId: string,
  sourceModel?: string
) {
  return stripUndefinedDeep({
    id: questionId,
    chapterId,
    mapel: String(post.meta?.mapel || 'TJKT SMK').slice(0, 200),
    judulBab: String(post.meta?.judul_bab || 'Materi Tanpa Judul').slice(0, 300),
    pilihan_ganda: Array.isArray(post.ulangan_akhir?.pilihan_ganda)
      ? post.ulangan_akhir.pilihan_ganda.slice(0, 40)
      : [],
    esai: Array.isArray(post.ulangan_akhir?.esai) ? post.ulangan_akhir.esai.slice(0, 20) : [],
    praktik: String(post.ulangan_akhir?.praktik || '').slice(0, 12000),
    ...(Array.isArray(post.ulangan_akhir?.praktik_detail)
      ? { praktik_detail: post.ulangan_akhir.praktik_detail.slice(0, 10) }
      : {}),
    ...(sourceModel ? { sourceModel: sourceModel.slice(0, 120) } : {}),
    updated_at: post.updated_at || new Date().toISOString(),
  });
}

function sanitizeKeyPoolMetadataForFirestore(slots: ApiKeySlotMetadata[] | undefined) {
  if (!Array.isArray(slots)) return undefined;
  return slots.slice(0, 28).map((s) =>
    stripUndefinedDeep({
      slotId: s.slotId,
      provider: s.provider,
      ...(s.detectedEngine ? { detectedEngine: String(s.detectedEngine).slice(0, 40) } : {}),
      ...(s.detectedModel ? { detectedModel: String(s.detectedModel).slice(0, 80) } : {}),
      label: s.label,
      envVarName: s.envVarName,
      configuredOnServer: Boolean(s.configuredOnServer),
      maskedPreview: String(s.maskedPreview || '••••').slice(0, 40),
      enabled: Boolean(s.enabled),
      status: s.status,
      ...(s.lastCheckedAt ? { lastCheckedAt: s.lastCheckedAt } : {}),
      ...(typeof s.lastLatencyMs === 'number' ? { lastLatencyMs: s.lastLatencyMs } : {}),
      ...(s.lastError ? { lastError: String(s.lastError).slice(0, 220) } : {}),
      usageCount: Number(s.usageCount || 0),
    })
  );
}

export async function ensureFirestoreInitialized(params: {
  uid: string;
  email: string | null;
  localPosts: ErlanggaCmsPost[];
  localSettings: CmsConnectionSettings;
}): Promise<{ migratedChapters: number; alreadyInitialized: boolean }> {
  const { uid, email, localPosts, localSettings } = params;
  const settingsDocId = getWorkspaceSettingsDocId(uid);

  try {
    const existingChaptersSnap = await getDocs(
      query(collection(firestoreDb, 'chapters'), where('ownerUid', '==', uid), limit(100))
    );
    const existingSettingsSnap = await getDoc(doc(firestoreDb, 'cms_settings', settingsDocId));

    const needsChapterMigration = existingChaptersSnap.empty && localPosts.length > 0;
    const needsSettingsInit = !existingSettingsSnap.exists();

    if (!needsChapterMigration && !needsSettingsInit) {
      return { migratedChapters: 0, alreadyInitialized: true };
    }

    const batch = writeBatch(firestoreDb);
    let migratedChapters = 0;

    if (needsChapterMigration) {
      for (const post of localPosts) {
        const chapterId = sanitizeFirestoreId(post.id, 'bab');
        const questionId = sanitizeFirestoreId(`qb-${chapterId}`, 'qb');
        const chapterFields = buildChapterPayloadFields(post, chapterId, email);
        const questionFields = buildQuestionBankPayloadFields(post, questionId, chapterId, 'local_migration');

        batch.set(doc(firestoreDb, 'chapters', chapterId), {
          ...chapterFields,
          ownerUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(firestoreDb, 'questions', questionId), {
          ...questionFields,
          ownerUid: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        migratedChapters += 1;
      }

      const migrationLogId = sanitizeFirestoreId(`log-init-${uid.slice(0, 12)}-${Date.now()}`, 'log');
      batch.set(doc(firestoreDb, 'agent_logs', migrationLogId), {
        id: migrationLogId,
        ownerUid: uid,
        runId: `init-${Date.now()}`,
        command: 'Inisialisasi otomatis & migrasi database lokal ke Firebase Firestore',
        agentRole: 'system',
        provider: 'system',
        keySlotId: 'FIRESTORE_INIT',
        status: 'success',
        detail: `${migratedChapters} bab kurikulum & bank soal berhasil dimigrasikan ke koleksi chapters dan questions (cache lokal tetap dipertahankan).`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (needsSettingsInit) {
      batch.set(
        doc(firestoreDb, 'cms_settings', settingsDocId),
        stripUndefinedDeep({
          id: settingsDocId,
          ownerUid: uid,
          appsScriptUrl: String(localSettings.appsScriptUrl || '').slice(0, 512),
          oauthClientId: String(localSettings.oauthClientId || '').slice(0, 256),
          bloggerBlogId: String(localSettings.bloggerBlogId || '').slice(0, 128),
          activePostId: sanitizeFirestoreId(localSettings.activePostId || localPosts[0]?.id || '', 'bab'),
          migratedAt: new Date().toISOString(),
          migratedChapterCount: migratedChapters,
          allowCrossProviderFailover: localSettings.allowCrossProviderFailover !== false,
          keyPoolMetadata: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }

    await batch.commit();
    return { migratedChapters, alreadyInitialized: !needsChapterMigration };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chapters / cms_settings/${settingsDocId}`);
  }
}

export function subscribeChapters(
  uid: string,
  onData: (posts: ErlanggaCmsPost[]) => void
): Unsubscribe {
  const q = query(collection(firestoreDb, 'chapters'), where('ownerUid', '==', uid), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const loaded: ErlanggaCmsPost[] = [];
      snapshot.forEach((docSnap) => {
        const normalized = normalizeLoadedCmsPost({ ...docSnap.data(), id: docSnap.id });
        if (normalized) {
          loaded.push(normalized);
        }
      });
      loaded.sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')));
      onData(loaded);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'chapters')
  );
}

export function subscribeQuestions(
  uid: string,
  onData: (questions: FirestoreQuestionBankDoc[]) => void
): Unsubscribe {
  const q = query(collection(firestoreDb, 'questions'), where('ownerUid', '==', uid), limit(150));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: FirestoreQuestionBankDoc[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Record<string, unknown>;
        items.push({
          id: docSnap.id,
          ownerUid: String(data.ownerUid || uid),
          chapterId: String(data.chapterId || ''),
          mapel: String(data.mapel || ''),
          judulBab: String(data.judulBab || ''),
          pilihan_ganda: Array.isArray(data.pilihan_ganda) ? data.pilihan_ganda : [],
          esai: Array.isArray(data.esai) ? data.esai : [],
          praktik: String(data.praktik || ''),
          ...(Array.isArray(data.praktik_detail) ? { praktik_detail: data.praktik_detail } : {}),
          ...(typeof data.sourceModel === 'string' ? { sourceModel: data.sourceModel } : {}),
          updated_at: String(data.updated_at || ''),
        });
      });
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'questions')
  );
}

export function subscribeCmsSettings(
  uid: string,
  onData: (data: {
    settings?: Partial<CmsConnectionSettings>;
    keyPoolMetadata?: ApiKeySlotMetadata[];
    migratedAt?: string;
    migratedChapterCount?: number;
  } | null) => void
): Unsubscribe {
  const docId = getWorkspaceSettingsDocId(uid);
  return onSnapshot(
    doc(firestoreDb, 'cms_settings', docId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const d = snapshot.data() as Record<string, unknown>;
      const keyPoolMetadata = Array.isArray(d.keyPoolMetadata)
        ? (d.keyPoolMetadata as ApiKeySlotMetadata[])
        : undefined;
      const disabledKeySlots = keyPoolMetadata
        ? keyPoolMetadata.filter((s) => s.enabled === false).map((s) => s.slotId)
        : undefined;

      onData({
        settings: {
          ...(typeof d.appsScriptUrl === 'string' ? { appsScriptUrl: d.appsScriptUrl } : {}),
          ...(typeof d.oauthClientId === 'string' && d.oauthClientId ? { oauthClientId: d.oauthClientId } : {}),
          ...(typeof d.bloggerBlogId === 'string' && d.bloggerBlogId ? { bloggerBlogId: d.bloggerBlogId } : {}),
          ...(typeof d.activePostId === 'string' && d.activePostId ? { activePostId: d.activePostId } : {}),
          ...(typeof d.allowCrossProviderFailover === 'boolean'
            ? { allowCrossProviderFailover: d.allowCrossProviderFailover }
            : {}),
          ...(disabledKeySlots ? { disabledKeySlots } : {}),
        },
        keyPoolMetadata,
        migratedAt: typeof d.migratedAt === 'string' ? d.migratedAt : undefined,
        migratedChapterCount: typeof d.migratedChapterCount === 'number' ? d.migratedChapterCount : undefined,
      });
    },
    (err) => handleFirestoreError(err, OperationType.GET, `cms_settings/${docId}`)
  );
}

export function subscribeAgentLogs(
  uid: string,
  onData: (logs: AgentDelegationLog[]) => void
): Unsubscribe {
  const q = query(collection(firestoreDb, 'agent_logs'), where('ownerUid', '==', uid), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<AgentDelegationLog & { _sortMs: number }> = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
        const sortMs =
          typeof createdTs?.toMillis === 'function'
            ? createdTs.toMillis()
            : Date.now();
        items.push({
          id: docSnap.id,
          ownerUid: String(d.ownerUid || uid),
          runId: String(d.runId || ''),
          command: String(d.command || ''),
          agentRole: String(d.agentRole || 'orchestrator'),
          provider: (d.provider as AgentDelegationLog['provider']) || 'system',
          keySlotId: String(d.keySlotId || 'SYSTEM'),
          chapterId: typeof d.chapterId === 'string' ? d.chapterId : undefined,
          chapterTitle: typeof d.chapterTitle === 'string' ? d.chapterTitle : undefined,
          status: (d.status as AgentDelegationLog['status']) || 'success',
          detail: String(d.detail || ''),
          timestampIso:
            typeof createdTs?.toMillis === 'function'
              ? new Date(createdTs.toMillis()).toISOString()
              : undefined,
          _sortMs: sortMs,
        });
      });
      items.sort((a, b) => b._sortMs - a._sortMs);
      onData(items.map(({ _sortMs: _ignored, ...rest }) => rest));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'agent_logs')
  );
}

export async function saveChapterToFirestore(params: {
  uid: string;
  email?: string | null;
  post: ErlanggaCmsPost;
  sourceModel?: string;
}): Promise<string> {
  const { uid, email, post, sourceModel } = params;
  const chapterId = sanitizeFirestoreId(post.id, 'bab');
  const questionId = sanitizeFirestoreId(`qb-${chapterId}`, 'qb');
  const chapterRef = doc(firestoreDb, 'chapters', chapterId);
  const questionRef = doc(firestoreDb, 'questions', questionId);

  try {
    const [existingChapter, existingQuestion] = await Promise.all([
      getDoc(chapterRef),
      getDoc(questionRef),
    ]);

    const chapterFields = buildChapterPayloadFields(post, chapterId, email);
    const questionFields = buildQuestionBankPayloadFields(post, questionId, chapterId, sourceModel);

    if (existingChapter.exists()) {
      const { id: _id, ...updateFields } = chapterFields;
      await updateDoc(chapterRef, {
        ...updateFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(chapterRef, {
        ...chapterFields,
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (existingQuestion.exists()) {
      const { id: _qId, ...qUpdateFields } = questionFields;
      await updateDoc(questionRef, {
        ...qUpdateFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(questionRef, {
        ...questionFields,
        ownerUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    return chapterId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `chapters/${chapterId}`);
  }
}

export async function deleteChapterFromFirestore(postId: string): Promise<void> {
  const chapterId = sanitizeFirestoreId(postId, 'bab');
  const questionId = sanitizeFirestoreId(`qb-${chapterId}`, 'qb');
  try {
    await deleteDoc(doc(firestoreDb, 'chapters', chapterId));
    await deleteDoc(doc(firestoreDb, 'questions', questionId)).catch(() => undefined);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `chapters/${chapterId}`);
  }
}

export async function saveCmsSettingsToFirestore(params: {
  uid: string;
  settings: CmsConnectionSettings;
  keyPoolMetadata?: ApiKeySlotMetadata[];
}): Promise<void> {
  const { uid, settings, keyPoolMetadata } = params;
  const docId = getWorkspaceSettingsDocId(uid);
  const settingsRef = doc(firestoreDb, 'cms_settings', docId);
  const sanitizedPool = sanitizeKeyPoolMetadataForFirestore(keyPoolMetadata);

  try {
    const existing = await getDoc(settingsRef);
    const updatePayload = stripUndefinedDeep({
      appsScriptUrl: String(settings.appsScriptUrl || '').slice(0, 512),
      oauthClientId: String(settings.oauthClientId || '').slice(0, 256),
      bloggerBlogId: String(settings.bloggerBlogId || '').slice(0, 128),
      activePostId: String(settings.activePostId || '').slice(0, 128),
      allowCrossProviderFailover: settings.allowCrossProviderFailover !== false,
      ...(sanitizedPool ? { keyPoolMetadata: sanitizedPool } : {}),
    });

    if (existing.exists()) {
      await updateDoc(settingsRef, {
        ...updatePayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(settingsRef, {
        id: docId,
        ownerUid: uid,
        ...updatePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `cms_settings/${docId}`);
  }
}

export async function appendAgentLogToFirestore(
  uid: string,
  entry: Omit<AgentDelegationLog, 'ownerUid'>
): Promise<void> {
  const logId = sanitizeFirestoreId(entry.id || `log-${Date.now()}`, 'log');
  try {
    await setDoc(
      doc(firestoreDb, 'agent_logs', logId),
      stripUndefinedDeep({
        id: logId,
        ownerUid: uid,
        runId: String(entry.runId || `run-${Date.now()}`).slice(0, 128),
        command: String(entry.command || '').slice(0, 1500),
        agentRole: String(entry.agentRole || 'orchestrator').slice(0, 120),
        provider: entry.provider || 'system',
        keySlotId: String(entry.keySlotId || 'SYSTEM').slice(0, 64),
        ...(entry.chapterId ? { chapterId: sanitizeFirestoreId(entry.chapterId, 'bab') } : {}),
        ...(entry.chapterTitle ? { chapterTitle: String(entry.chapterTitle).slice(0, 300) } : {}),
        status: entry.status || 'success',
        detail: String(entry.detail || '').slice(0, 2000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `agent_logs/${logId}`);
  }
}

export function getQueueControlDocId(uid: string): string {
  return sanitizeFirestoreId(`queue-control-${uid}`, 'queue-control');
}

export function subscribeAgentQueueJobs(
  uid: string,
  onData: (jobs: AgentQueueJob[]) => void
): Unsubscribe {
  const q = query(collection(firestoreDb, 'agent_queues'), where('ownerUid', '==', uid), limit(120));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: AgentQueueJob[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
        const updatedTs = d.updatedAt as { toMillis?: () => number } | undefined;
        items.push({
          id: docSnap.id,
          ownerUid: String(d.ownerUid || uid),
          chapterId: String(d.chapterId || ''),
          catalogId: typeof d.catalogId === 'string' ? d.catalogId : undefined,
          title: String(d.title || 'Tugas Bab'),
          nomorBab: typeof d.nomorBab === 'string' ? d.nomorBab : undefined,
          mapel: typeof d.mapel === 'string' ? d.mapel : undefined,
          taskType: (d.taskType as AgentQueueJob['taskType']) || 'upgrade_100',
          instruction: String(d.instruction || ''),
          priority: Number(d.priority ?? 100),
          attempts: Number(d.attempts ?? 0),
          maxAttempts: Number(d.maxAttempts ?? 4),
          status: (d.status as AgentQueueJob['status']) || 'queued',
          scoreBefore: typeof d.scoreBefore === 'number' ? d.scoreBefore : undefined,
          scoreAfter: typeof d.scoreAfter === 'number' ? d.scoreAfter : undefined,
          heartbeatAt: typeof d.heartbeatAt === 'string' ? d.heartbeatAt : undefined,
          startedAt: typeof d.startedAt === 'string' ? d.startedAt : undefined,
          completedAt: typeof d.completedAt === 'string' ? d.completedAt : undefined,
          lastError: typeof d.lastError === 'string' ? d.lastError : undefined,
          lastResultSummary: typeof d.lastResultSummary === 'string' ? d.lastResultSummary : undefined,
          providerUsed: typeof d.providerUsed === 'string' ? d.providerUsed : undefined,
          createdAtIso:
            typeof createdTs?.toMillis === 'function'
              ? new Date(createdTs.toMillis()).toISOString()
              : undefined,
          updatedAtIso:
            typeof updatedTs?.toMillis === 'function'
              ? new Date(updatedTs.toMillis()).toISOString()
              : undefined,
        });
      });
      items.sort((a, b) => {
        const rank = (s: AgentQueueJob['status']) =>
          s === 'running' ? 0 : s === 'queued' ? 1 : s === 'paused' ? 2 : s === 'failed' ? 3 : 4;
        const diff = rank(a.status) - rank(b.status);
        if (diff !== 0) return diff;
        if (a.priority !== b.priority) return a.priority - b.priority;
        return String(a.createdAtIso || '').localeCompare(String(b.createdAtIso || ''));
      });
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'agent_queues')
  );
}

export function subscribeAgentQueueControl(
  uid: string,
  onData: (control: AgentQueueControlState | null) => void
): Unsubscribe {
  const docId = getQueueControlDocId(uid);
  return onSnapshot(
    doc(firestoreDb, 'agent_queue_controls', docId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const d = snapshot.data() as Record<string, unknown>;
      const updatedTs = d.updatedAt as { toMillis?: () => number } | undefined;
      onData({
        id: snapshot.id,
        ownerUid: String(d.ownerUid || uid),
        isPaused: Boolean(d.isPaused),
        staleThresholdMinutes: Number(d.staleThresholdMinutes ?? 4),
        batchSize: Number(d.batchSize ?? 1),
        lastBatchAt: typeof d.lastBatchAt === 'string' ? d.lastBatchAt : undefined,
        lastBatchSummary: typeof d.lastBatchSummary === 'string' ? d.lastBatchSummary : undefined,
        lastTriggerSource: typeof d.lastTriggerSource === 'string' ? d.lastTriggerSource : undefined,
        totalCompletedCount: Number(d.totalCompletedCount ?? 0),
        updatedAtIso:
          typeof updatedTs?.toMillis === 'function'
            ? new Date(updatedTs.toMillis()).toISOString()
            : undefined,
      });
    },
    (err) => handleFirestoreError(err, OperationType.GET, `agent_queue_controls/${docId}`)
  );
}

export function subscribeAgentConversations(
  uid: string,
  onData: (messages: AgentConversationMessage[]) => void
): Unsubscribe {
  const q = query(
    collection(firestoreDb, 'agent_conversations'),
    where('ownerUid', '==', uid),
    limit(80)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<AgentConversationMessage & { _sortMs: number }> = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const createdTs = d.createdAt as { toMillis?: () => number } | undefined;
        const sortMs =
          typeof createdTs?.toMillis === 'function' ? createdTs.toMillis() : Date.now();
        items.push({
          id: docSnap.id,
          ownerUid: String(d.ownerUid || uid),
          sessionId: String(d.sessionId || 'default'),
          role: d.role === 'user' ? 'user' : 'assistant',
          intent: (d.intent as AgentConversationMessage['intent']) || 'chat_analysis',
          content: String(d.content || ''),
          quickActions: Array.isArray(d.quickActions)
            ? (d.quickActions as AgentChatQuickAction[]).slice(0, 6)
            : undefined,
          contextSummary: typeof d.contextSummary === 'string' ? d.contextSummary : undefined,
          providerUsed: typeof d.providerUsed === 'string' ? d.providerUsed : undefined,
          createdAtIso:
            typeof createdTs?.toMillis === 'function'
              ? new Date(createdTs.toMillis()).toISOString()
              : undefined,
          _sortMs: sortMs,
        });
      });
      items.sort((a, b) => a._sortMs - b._sortMs);
      onData(items.map(({ _sortMs: _ignored, ...rest }) => rest));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'agent_conversations')
  );
}

export async function saveAgentQueueJobToFirestore(
  uid: string,
  job: AgentQueueJob
): Promise<string> {
  const jobId = sanitizeFirestoreId(job.id, 'qjob');
  const ref = doc(firestoreDb, 'agent_queues', jobId);
  try {
    const existing = await getDoc(ref);
    const mutableFields = stripUndefinedDeep({
      title: String(job.title || 'Tugas Bab').slice(0, 300),
      ...(job.nomorBab ? { nomorBab: String(job.nomorBab).slice(0, 64) } : {}),
      ...(job.mapel ? { mapel: String(job.mapel).slice(0, 200) } : {}),
      taskType: job.taskType || 'upgrade_100',
      instruction: String(job.instruction || 'Perbaiki bab hingga skor 100/100').slice(0, 1500),
      priority: Math.max(0, Math.min(10000, Number(job.priority ?? 100))),
      attempts: Math.max(0, Math.min(20, Math.trunc(Number(job.attempts ?? 0)))),
      maxAttempts: Math.max(1, Math.min(10, Math.trunc(Number(job.maxAttempts ?? 4)))),
      status: job.status || 'queued',
      ...(typeof job.scoreBefore === 'number' ? { scoreBefore: job.scoreBefore } : {}),
      ...(typeof job.scoreAfter === 'number' ? { scoreAfter: job.scoreAfter } : {}),
      ...(job.heartbeatAt ? { heartbeatAt: String(job.heartbeatAt).slice(0, 64) } : {}),
      ...(job.startedAt ? { startedAt: String(job.startedAt).slice(0, 64) } : {}),
      ...(job.completedAt ? { completedAt: String(job.completedAt).slice(0, 64) } : {}),
      ...(job.lastError ? { lastError: String(job.lastError).slice(0, 500) } : {}),
      ...(job.lastResultSummary
        ? { lastResultSummary: String(job.lastResultSummary).slice(0, 1000) }
        : {}),
      ...(job.providerUsed ? { providerUsed: String(job.providerUsed).slice(0, 120) } : {}),
    });

    if (existing.exists()) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        stripUndefinedDeep({
          id: jobId,
          ownerUid: uid,
          chapterId: String(job.chapterId || 'unknown').slice(0, 128),
          ...(job.catalogId ? { catalogId: String(job.catalogId).slice(0, 128) } : {}),
          ...mutableFields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
    return jobId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `agent_queues/${jobId}`);
  }
}

export async function deleteAgentQueueJobFromFirestore(jobId: string): Promise<void> {
  const safeId = sanitizeFirestoreId(jobId, 'qjob');
  try {
    await deleteDoc(doc(firestoreDb, 'agent_queues', safeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `agent_queues/${safeId}`);
  }
}

export async function saveAgentQueueControlToFirestore(
  uid: string,
  control: Partial<AgentQueueControlState>
): Promise<void> {
  const docId = getQueueControlDocId(uid);
  const ref = doc(firestoreDb, 'agent_queue_controls', docId);
  try {
    const existing = await getDoc(ref);
    const mutableFields = stripUndefinedDeep({
      isPaused: Boolean(control.isPaused),
      staleThresholdMinutes: Math.max(
        1,
        Math.min(120, Math.trunc(Number(control.staleThresholdMinutes ?? 4)))
      ),
      batchSize: Math.max(1, Math.min(10, Math.trunc(Number(control.batchSize ?? 1)))),
      ...(control.lastBatchAt ? { lastBatchAt: String(control.lastBatchAt).slice(0, 64) } : {}),
      ...(control.lastBatchSummary
        ? { lastBatchSummary: String(control.lastBatchSummary).slice(0, 1000) }
        : {}),
      ...(control.lastTriggerSource
        ? { lastTriggerSource: String(control.lastTriggerSource).slice(0, 120) }
        : {}),
      totalCompletedCount: Math.max(
        0,
        Math.min(100000, Math.trunc(Number(control.totalCompletedCount ?? 0)))
      ),
    });

    if (existing.exists()) {
      await updateDoc(ref, {
        ...mutableFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: docId,
        ownerUid: uid,
        ...mutableFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `agent_queue_controls/${docId}`);
  }
}

export async function appendAgentConversationToFirestore(
  uid: string,
  message: Omit<AgentConversationMessage, 'ownerUid'>
): Promise<string> {
  const msgId = sanitizeFirestoreId(message.id || `msg-${Date.now()}`, 'msg');
  try {
    await setDoc(
      doc(firestoreDb, 'agent_conversations', msgId),
      stripUndefinedDeep({
        id: msgId,
        ownerUid: uid,
        sessionId: String(message.sessionId || 'default').slice(0, 128),
        role: message.role === 'user' ? 'user' : 'assistant',
        intent: message.intent || 'chat_analysis',
        content: String(message.content || '').slice(0, 8000),
        ...(Array.isArray(message.quickActions) && message.quickActions.length > 0
          ? { quickActions: message.quickActions.slice(0, 6) }
          : {}),
        ...(message.contextSummary
          ? { contextSummary: String(message.contextSummary).slice(0, 1000) }
          : {}),
        ...(message.providerUsed
          ? { providerUsed: String(message.providerUsed).slice(0, 120) }
          : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return msgId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `agent_conversations/${msgId}`);
  }
}

export async function clearAgentConversationsFromFirestore(
  uid: string,
  messageIds: string[]
): Promise<void> {
  if (messageIds.length === 0) return;
  try {
    const batch = writeBatch(firestoreDb);
    for (const rawId of messageIds.slice(0, 80)) {
      const safeId = sanitizeFirestoreId(rawId, 'msg');
      batch.delete(doc(firestoreDb, 'agent_conversations', safeId));
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `agent_conversations (uid:${uid})`);
  }
}

