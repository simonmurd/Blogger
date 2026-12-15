import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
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
    // Permission-denied when signed out is expected because /test/connection requires signed-in user
    if (/permission|insufficient|missing or insufficient permissions/i.test(msg)) {
      return { ok: true };
    }
    return { ok: false, error: msg };
  }
}

export async function signInWithGoogleFirebase(): Promise<User> {
  const credential = await signInWithPopup(firebaseAuth, googleFirebaseProvider);
  return credential.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(firebaseAuth);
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

    function isSignedIn() {
      return request.auth != null;
    }

    function isVerifiedUser() {
      return isSignedIn() && request.auth.token.email_verified == true;
    }

    function isAdmin() {
      return isVerifiedUser() && (
        request.auth.token.email == 'simonmurdani@gmail.com' ||
        exists(/databases/$(database)/documents/admins/$(request.auth.uid))
      );
    }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function isVerifiedOwner(ownerUid) {
      return isVerifiedUser() && ownerUid is string && (request.auth.uid == ownerUid || isAdmin());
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

    // Boot-time Firestore connectivity probe
    match /test/connection {
      allow get: if isSignedIn();
      allow list, write: if false;
    }

    match /admins/{uid} {
      allow get: if isVerifiedOwner(uid);
      allow list, write: if false;
    }

    match /chapters/{chapterId} {
      allow get: if isValidId(chapterId) && isVerifiedUser() && (resource == null || isVerifiedOwner(existing().ownerUid));
      allow list: if isVerifiedUser() && (existing().ownerUid == request.auth.uid || isAdmin());
      allow create: if isValidId(chapterId)
        && isVerifiedUser()
        && isValidChapter(incoming())
        && incoming().id == chapterId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(chapterId)
        && isVerifiedOwner(existing().ownerUid)
        && isValidChapter(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          incoming().diff(existing()).affectedKeys().hasOnly(['blogger_post_id', 'blogger_url', 'status', 'updated_at', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly(['catatan_audit_ai', 'last_audit_score', 'last_audit_report', 'updated_at', 'updatedAt']) ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'ownerEmail', 'blogger_post_id', 'blogger_url', 'status', 'updated_at',
            'meta', 'pendahuluan', 'sub_bab', 'rangkuman', 'ulangan_akhir',
            'visual_assets', 'catatan_audit_ai', 'last_audit_score', 'last_audit_report', 'updatedAt'
          ])
        );
      allow delete: if isValidId(chapterId) && isVerifiedOwner(existing().ownerUid);
    }

    match /questions/{questionId} {
      allow get: if isValidId(questionId) && isVerifiedUser() && (resource == null || isVerifiedOwner(existing().ownerUid));
      allow list: if isVerifiedUser() && (existing().ownerUid == request.auth.uid || isAdmin());
      allow create: if isValidId(questionId)
        && isVerifiedUser()
        && isValidQuestionBank(incoming())
        && incoming().id == questionId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(questionId)
        && isVerifiedOwner(existing().ownerUid)
        && isValidQuestionBank(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'chapterId', 'mapel', 'judulBab', 'pilihan_ganda', 'esai',
            'praktik', 'praktik_detail', 'sourceModel', 'updated_at', 'updatedAt'
          ])
        );
      allow delete: if isValidId(questionId) && isVerifiedOwner(existing().ownerUid);
    }

    match /cms_settings/{settingId} {
      allow get: if isValidId(settingId) && isVerifiedUser() && (
        resource == null
          ? (settingId == ('workspace-' + request.auth.uid) || isAdmin())
          : isVerifiedOwner(existing().ownerUid)
      );
      allow list: if isVerifiedUser() && (existing().ownerUid == request.auth.uid || isAdmin());
      allow create: if isValidId(settingId)
        && isVerifiedUser()
        && isValidCmsSetting(incoming())
        && incoming().id == settingId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(settingId)
        && isVerifiedOwner(existing().ownerUid)
        && isValidCmsSetting(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          incoming().diff(existing()).affectedKeys().hasOnly([
            'appsScriptUrl', 'oauthClientId', 'bloggerBlogId', 'activePostId',
            'migratedAt', 'migratedChapterCount', 'allowCrossProviderFailover',
            'keyPoolMetadata', 'updatedAt'
          ])
        );
      allow delete: if isValidId(settingId) && isVerifiedOwner(existing().ownerUid);
    }

    match /agent_logs/{logId} {
      allow get: if isValidId(logId) && isVerifiedUser() && (resource == null || isVerifiedOwner(existing().ownerUid));
      allow list: if isVerifiedUser() && (existing().ownerUid == request.auth.uid || isAdmin());
      allow create: if isValidId(logId)
        && isVerifiedUser()
        && isValidAgentLog(incoming())
        && incoming().id == logId
        && incoming().ownerUid == request.auth.uid
        && incoming().createdAt == request.time
        && incoming().updatedAt == request.time;
      allow update: if isValidId(logId)
        && isVerifiedOwner(existing().ownerUid)
        && isValidAgentLog(incoming())
        && incoming().id == existing().id
        && incoming().ownerUid == existing().ownerUid
        && incoming().createdAt == existing().createdAt
        && incoming().updatedAt == request.time
        && (
          isAdmin() ||
          incoming().diff(existing()).affectedKeys().hasOnly(['status', 'detail', 'updatedAt'])
        );
      allow delete: if isValidId(logId) && isVerifiedOwner(existing().ownerUid);
    }
  }
}`;
