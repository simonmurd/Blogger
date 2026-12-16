import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const ALLOWED_OWNER_EMAIL = 'simonmurdani@gmail.com';

export function isAllowedOwnerEmail(email: string | null | undefined): boolean {
  return typeof email === 'string' && email.trim().toLowerCase() === ALLOWED_OWNER_EMAIL;
}

export function isAuthorizedOwnerUser(
  user: Pick<User, 'email' | 'emailVerified'> | null | undefined
): boolean {
  return Boolean(user && user.emailVerified && isAllowedOwnerEmail(user.email));
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

export const FIREBASE_APP_CONFIG = firebaseConfig;

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

function ensureInitialized() {
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  if (!dbInstance) {
    dbInstance = getFirestore(appInstance, firebaseConfig.firestoreDatabaseId);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  return { app: appInstance, db: dbInstance, auth: authInstance };
}

export const { app: firebaseApp, db: firestoreDb, auth: firebaseAuth } = ensureInitialized();

export const googleFirebaseProvider = new GoogleAuthProvider();
googleFirebaseProvider.setCustomParameters({ prompt: 'select_account' });

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = firebaseAuth.currentUser;
  const errMsg = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMsg,
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    await getDocFromServer(doc(firestoreDb, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: Firestore client is offline.');
      return { ok: false, error: 'Koneksi Firestore offline. Periksa jaringan atau konfigurasi Firebase.' };
    }
    // Permission-denied when signed out is expected because /test/connection requires owner sign-in
    if (/permission|insufficient|missing or insufficient permissions/i.test(msg)) {
      return { ok: true };
    }
    return { ok: false, error: msg };
  }
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Jendela login Google ditutup sebelum selesai. Silakan coba masuk lagi.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Permintaan login sebelumnya dibatalkan. Silakan tekan tombol Masuk sekali lagi.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Browser memblokir jendela popup Google. Gunakan tombol Mode Redirect (Browser HP) di bawah.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain aplikasi belum diizinkan pada Firebase Auth Authorized Domains.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Koneksi internet bermasalah saat menghubungi Google. Periksa jaringan Anda lalu coba lagi.';
  }
  return error instanceof Error ? error.message : 'Gagal masuk dengan Akun Google.';
}

export async function signInWithGoogleFirebase(options?: {
  preferRedirect?: boolean;
}): Promise<User | null> {
  if (options?.preferRedirect) {
    await signInWithRedirect(firebaseAuth, googleFirebaseProvider);
    return null;
  }

  try {
    const credential = await signInWithPopup(firebaseAuth, googleFirebaseProvider);
    return credential.user;
  } catch (error: unknown) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(firebaseAuth, googleFirebaseProvider);
      return null;
    }
    throw new Error(formatFirebaseAuthError(error));
  }
}

export async function resolveGoogleRedirectResult(): Promise<User | null> {
  try {
    const result = await getRedirectResult(firebaseAuth);
    return result?.user || null;
  } catch (error: unknown) {
    throw new Error(formatFirebaseAuthError(error));
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(firebaseAuth);
}

export async function getOwnerFirebaseIdToken(): Promise<string | null> {
  const user = firebaseAuth.currentUser;
  if (!user || !isAuthorizedOwnerUser(user)) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

export const FIRESTORE_SECURITY_RULES_TEXT = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Global default-deny safety net
    match /{document=**} {
      allow read, write: if false;
    }

    function incoming() {
      return request.resource.data;
    }

    function existing() {
      return resource.data;
    }

    function isAuthorizedOwner() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email == 'simonmurdani@gmail.com';
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function isOwnerDoc(ownerUid) {
      return isAuthorizedOwner() && ownerUid is string && request.auth.uid == ownerUid;
    }

    function isOptionalString(data, field, maxLen) {
      return !(field in data) || (data[field] is string && data[field].size() <= maxLen);
    }

    function isOptionalNumber(data, field) {
      return !(field in data) || (data[field] is int || data[field] is float);
    }

    function isValidChapter(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'status', 'updated_at', 'meta', 'pendahuluan',
        'sub_bab', 'rangkuman', 'ulangan_akhir', 'visual_assets', 'catatan_audit_ai',
        'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'ownerEmail', 'blogger_post_id', 'blogger_url',
        'status', 'updated_at', 'meta', 'pendahuluan', 'sub_bab', 'rangkuman',
        'ulangan_akhir', 'visual_assets', 'catatan_audit_ai',
        'last_audit_score', 'last_audit_report', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && isOptionalString(data, 'ownerEmail', 200)
      && isOptionalString(data, 'blogger_post_id', 128)
      && isOptionalString(data, 'blogger_url', 512)
      && data.status in ['draft', 'published', 'needs_sync']
      && data.updated_at is string && data.updated_at.size() >= 1 && data.updated_at.size() <= 64
      && data.meta is map
      && data.meta.keys().hasAll(['nomor_bab', 'judul_bab', 'mapel'])
      && data.meta.nomor_bab is string && data.meta.nomor_bab.size() <= 64
      && data.meta.judul_bab is string && data.meta.judul_bab.size() <= 300
      && data.meta.mapel is string && data.meta.mapel.size() <= 200
      && data.pendahuluan is map
      && data.sub_bab is list && data.sub_bab.size() <= 25
      && (data.sub_bab.size() == 0 || data.sub_bab[0] is map)
      && data.rangkuman is list && data.rangkuman.size() <= 30
      && (data.rangkuman.size() == 0 || data.rangkuman[0] is string)
      && data.ulangan_akhir is map
      && data.visual_assets is list && data.visual_assets.size() <= 25
      && (data.visual_assets.size() == 0 || data.visual_assets[0] is map)
      && data.catatan_audit_ai is list && data.catatan_audit_ai.size() <= 60
      && (data.catatan_audit_ai.size() == 0 || data.catatan_audit_ai[0] is map)
      && isOptionalNumber(data, 'last_audit_score')
      && (!('last_audit_report' in data) || data.last_audit_report is map)
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidQuestionBank(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'chapterId', 'mapel', 'judulBab',
        'pilihan_ganda', 'esai', 'praktik', 'updated_at', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'chapterId', 'mapel', 'judulBab',
        'pilihan_ganda', 'esai', 'praktik', 'praktik_detail', 'sourceModel',
        'updated_at', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && data.chapterId is string && data.chapterId.size() >= 1 && data.chapterId.size() <= 128
      && data.mapel is string && data.mapel.size() <= 200
      && data.judulBab is string && data.judulBab.size() <= 300
      && data.pilihan_ganda is list && data.pilihan_ganda.size() <= 40
      && (data.pilihan_ganda.size() == 0 || data.pilihan_ganda[0] is map)
      && data.esai is list && data.esai.size() <= 20
      && (data.esai.size() == 0 || data.esai[0] is map)
      && data.praktik is string && data.praktik.size() <= 12000
      && (!('praktik_detail' in data) || (data.praktik_detail is list && data.praktik_detail.size() <= 10))
      && isOptionalString(data, 'sourceModel', 120)
      && data.updated_at is string && data.updated_at.size() >= 1 && data.updated_at.size() <= 64
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidCmsSetting(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'oauthClientId', 'bloggerBlogId', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'appsScriptUrl', 'oauthClientId', 'bloggerBlogId',
        'activePostId', 'migratedAt', 'migratedChapterCount',
        'allowCrossProviderFailover', 'keyPoolMetadata', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && isOptionalString(data, 'appsScriptUrl', 512)
      && data.oauthClientId is string && data.oauthClientId.size() <= 256
      && data.bloggerBlogId is string && data.bloggerBlogId.size() <= 128
      && isOptionalString(data, 'activePostId', 128)
      && isOptionalString(data, 'migratedAt', 64)
      && isOptionalNumber(data, 'migratedChapterCount')
      && (!('allowCrossProviderFailover' in data) || data.allowCrossProviderFailover is bool)
      && (!('keyPoolMetadata' in data) || (
        data.keyPoolMetadata is list &&
        data.keyPoolMetadata.size() <= 28 &&
        (data.keyPoolMetadata.size() == 0 || data.keyPoolMetadata[0] is map)
      ))
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidAgentLog(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'runId', 'command', 'agentRole', 'provider',
        'keySlotId', 'status', 'detail', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'runId', 'command', 'agentRole', 'provider',
        'keySlotId', 'chapterId', 'chapterTitle', 'status', 'detail',
        'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && data.runId is string && data.runId.size() >= 1 && data.runId.size() <= 128
      && data.command is string && data.command.size() <= 1500
      && data.agentRole is string && data.agentRole.size() <= 120
      && data.provider in ['gemini', 'openai', 'claude', 'system']
      && data.keySlotId is string && data.keySlotId.size() <= 64
      && isOptionalString(data, 'chapterId', 128)
      && isOptionalString(data, 'chapterTitle', 300)
      && data.status in ['running', 'success', 'failover', 'error', 'skipped']
      && data.detail is string && data.detail.size() <= 2000
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidAgentQueueJob(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'chapterId', 'title', 'taskType', 'instruction',
        'priority', 'attempts', 'maxAttempts', 'status', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'chapterId', 'catalogId', 'title', 'nomorBab', 'mapel',
        'taskType', 'instruction', 'priority', 'attempts', 'maxAttempts', 'status',
        'scoreBefore', 'scoreAfter', 'heartbeatAt', 'startedAt', 'completedAt',
        'lastError', 'lastResultSummary', 'providerUsed', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && data.chapterId is string && data.chapterId.size() >= 1 && data.chapterId.size() <= 128
      && isOptionalString(data, 'catalogId', 128)
      && data.title is string && data.title.size() >= 1 && data.title.size() <= 300
      && isOptionalString(data, 'nomorBab', 64)
      && isOptionalString(data, 'mapel', 200)
      && data.taskType in [
        'upgrade_100', 'audit_below_100', 'fix_svg', 'optimize_materi_seo',
        'bank_soal', 'generate_fase_f', 'custom_command'
      ]
      && data.instruction is string && data.instruction.size() >= 1 && data.instruction.size() <= 1500
      && (data.priority is int || data.priority is float) && data.priority >= 0 && data.priority <= 10000
      && data.attempts is int && data.attempts >= 0 && data.attempts <= 20
      && data.maxAttempts is int && data.maxAttempts >= 1 && data.maxAttempts <= 10
      && data.status in ['queued', 'running', 'completed', 'paused', 'failed']
      && isOptionalNumber(data, 'scoreBefore')
      && isOptionalNumber(data, 'scoreAfter')
      && isOptionalString(data, 'heartbeatAt', 64)
      && isOptionalString(data, 'startedAt', 64)
      && isOptionalString(data, 'completedAt', 64)
      && isOptionalString(data, 'lastError', 500)
      && isOptionalString(data, 'lastResultSummary', 1000)
      && isOptionalString(data, 'providerUsed', 120)
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidAgentQueueControl(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'isPaused', 'staleThresholdMinutes', 'batchSize',
        'totalCompletedCount', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'isPaused', 'staleThresholdMinutes', 'batchSize',
        'lastBatchAt', 'lastBatchSummary', 'lastTriggerSource',
        'totalCompletedCount', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && data.isPaused is bool
      && data.staleThresholdMinutes is int && data.staleThresholdMinutes >= 1 && data.staleThresholdMinutes <= 120
      && data.batchSize is int && data.batchSize >= 1 && data.batchSize <= 10
      && isOptionalString(data, 'lastBatchAt', 64)
      && isOptionalString(data, 'lastBatchSummary', 1000)
      && isOptionalString(data, 'lastTriggerSource', 120)
      && data.totalCompletedCount is int && data.totalCompletedCount >= 0 && data.totalCompletedCount <= 100000
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    function isValidAgentConversationMessage(data) {
      return data.keys().hasAll([
        'id', 'ownerUid', 'sessionId', 'role', 'intent', 'content', 'createdAt', 'updatedAt'
      ])
      && data.keys().hasOnly([
        'id', 'ownerUid', 'sessionId', 'role', 'intent', 'content',
        'quickActions', 'contextSummary', 'providerUsed', 'createdAt', 'updatedAt'
      ])
      && isValidId(data.id)
      && data.ownerUid is string && data.ownerUid.size() >= 1 && data.ownerUid.size() <= 128
      && data.sessionId is string && data.sessionId.size() >= 1 && data.sessionId.size() <= 128
      && data.role in ['user', 'assistant']
      && data.intent in ['chat_analysis', 'execute_command', 'queue_action', 'system_summary']
      && data.content is string && data.content.size() >= 1 && data.content.size() <= 8000
      && (!('quickActions' in data) || (
        data.quickActions is list &&
        data.quickActions.size() <= 6 &&
        (data.quickActions.size() == 0 || data.quickActions[0] is map)
      ))
      && isOptionalString(data, 'contextSummary', 1000)
      && isOptionalString(data, 'providerUsed', 120)
      && data.createdAt is timestamp
      && data.updatedAt is timestamp;
    }

    // Boot-time Firestore connectivity probe (owner-only)
    match /test/connection {
      allow get: if isAuthorizedOwner();
      allow list, write: if false;
    }

    match /admins/{uid} {
      allow get: if isOwnerDoc(uid);
      allow list, write: if false;
    }

    match /chapters/{chapterId} {
      allow get: if isValidId(chapterId) && isAuthorizedOwner() && (resource == null || isOwnerDoc(existing().ownerUid));
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(chapterId)
        && isAuthorizedOwner()
        && isValidChapter(incoming())
        && incoming().id == chapterId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(chapterId)
        && isOwnerDoc(existing().ownerUid)
        && isValidChapter(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          incoming().diff(existing()).affectedKeys().hasOnly(['blogger_post_id', 'blogger_url', 'status', 'updated_at', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly(['catatan_audit_ai', 'last_audit_score', 'last_audit_report', 'updated_at', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'ownerEmail', 'blogger_post_id', 'blogger_url', 'status', 'updated_at',
            'meta', 'pendahuluan', 'sub_bab', 'rangkuman', 'ulangan_akhir',
            'visual_assets', 'catatan_audit_ai', 'last_audit_score', 'last_audit_report', 'updatedAt'
          ])
        );
      allow delete: if isValidId(chapterId) && isOwnerDoc(existing().ownerUid);
    }

    match /questions/{questionId} {
      allow get: if isValidId(questionId) && isAuthorizedOwner() && (resource == null || isOwnerDoc(existing().ownerUid));
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(questionId)
        && isAuthorizedOwner()
        && isValidQuestionBank(incoming())
        && incoming().id == questionId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(questionId)
        && isOwnerDoc(existing().ownerUid)
        && isValidQuestionBank(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'chapterId', 'mapel', 'judulBab', 'pilihan_ganda', 'esai',
          'praktik', 'praktik_detail', 'sourceModel', 'updated_at', 'updatedAt'
        ]);
      allow delete: if isValidId(questionId) && isOwnerDoc(existing().ownerUid);
    }

    match /cms_settings/{settingId} {
      allow get: if isValidId(settingId) && isAuthorizedOwner() && (
        resource == null
          ? settingId == ('workspace-' + request.auth.uid)
          : isOwnerDoc(existing().ownerUid)
      );
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(settingId)
        && isAuthorizedOwner()
        && isValidCmsSetting(incoming())
        && incoming().id == settingId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(settingId)
        && isOwnerDoc(existing().ownerUid)
        && isValidCmsSetting(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'appsScriptUrl', 'oauthClientId', 'bloggerBlogId', 'activePostId',
          'migratedAt', 'migratedChapterCount', 'allowCrossProviderFailover',
          'keyPoolMetadata', 'updatedAt'
        ]);
      allow delete: if isValidId(settingId) && isOwnerDoc(existing().ownerUid);
    }

    match /agent_logs/{logId} {
      allow get: if isValidId(logId) && isAuthorizedOwner() && (resource == null || isOwnerDoc(existing().ownerUid));
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(logId)
        && isAuthorizedOwner()
        && isValidAgentLog(incoming())
        && incoming().id == logId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(logId)
        && isOwnerDoc(existing().ownerUid)
        && isValidAgentLog(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly(['status', 'detail', 'updatedAt']);
      allow delete: if isValidId(logId) && isOwnerDoc(existing().ownerUid);
    }

    match /agent_queues/{queueId} {
      allow get: if isValidId(queueId) && isAuthorizedOwner() && (resource == null || isOwnerDoc(existing().ownerUid));
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(queueId)
        && isAuthorizedOwner()
        && isValidAgentQueueJob(incoming())
        && incoming().id == queueId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(queueId)
        && isOwnerDoc(existing().ownerUid)
        && isValidAgentQueueJob(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          incoming().diff(existing()).affectedKeys().hasOnly(['status', 'heartbeatAt', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'title', 'nomorBab', 'mapel', 'taskType', 'instruction', 'priority',
            'attempts', 'maxAttempts', 'status', 'scoreBefore', 'scoreAfter',
            'heartbeatAt', 'startedAt', 'completedAt', 'lastError',
            'lastResultSummary', 'providerUsed', 'updatedAt'
          ])
        );
      allow delete: if isValidId(queueId) && isOwnerDoc(existing().ownerUid);
    }

    match /agent_queue_controls/{controlId} {
      allow get: if isValidId(controlId) && isAuthorizedOwner() && (
        resource == null
          ? controlId == ('queue-control-' + request.auth.uid)
          : isOwnerDoc(existing().ownerUid)
      );
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(controlId)
        && isAuthorizedOwner()
        && isValidAgentQueueControl(incoming())
        && incoming().id == controlId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(controlId)
        && isOwnerDoc(existing().ownerUid)
        && isValidAgentQueueControl(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          incoming().diff(existing()).affectedKeys().hasOnly(['isPaused', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'isPaused', 'staleThresholdMinutes', 'batchSize',
            'lastBatchAt', 'lastBatchSummary', 'lastTriggerSource',
            'totalCompletedCount', 'updatedAt'
          ])
        );
      allow delete: if isValidId(controlId) && isOwnerDoc(existing().ownerUid);
    }

    match /agent_conversations/{messageId} {
      allow get: if isValidId(messageId) && isAuthorizedOwner() && (resource == null || isOwnerDoc(existing().ownerUid));
      allow list: if isAuthorizedOwner() && existing().ownerUid == request.auth.uid;
      allow create: if isValidId(messageId)
        && isAuthorizedOwner()
        && isValidAgentConversationMessage(incoming())
        && incoming().id == messageId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(messageId)
        && isOwnerDoc(existing().ownerUid)
        && isValidAgentConversationMessage(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'content', 'quickActions', 'contextSummary', 'providerUsed', 'updatedAt'
        ]);
      allow delete: if isValidId(messageId) && isOwnerDoc(existing().ownerUid);
    }
  }
}`;

