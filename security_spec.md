# Security Specification (Firestore Rules TDD)

## 1. Data Invariants
1. **Owner & Verified Identity**: Every document in `chapters`, `questions`, `cms_settings`, and `agent_logs` must belong to a verified authenticated user (`request.auth.uid == resource.data.ownerUid` and `request.auth.token.email_verified == true`), or be accessed by the verified bootstrap admin (`simonmurdani@gmail.com` / `admins/{uid}`).
2. **Immutable Ownership & Creation Time**: `ownerUid`, `id`, and `createdAt` cannot be modified after document creation.
3. **Server Timestamp Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
4. **No Raw Secret Persistence**: `cms_settings` stores only connection preferences and masked slot statuses (`keyPoolMetadata`), never raw API keys, and rejects unknown ghost fields via `keys().hasOnly(...)`.
5. **Bounded Payloads & Safe IDs**: All document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars), and all strings/lists have strict `.size()` bounds.

## 2. Dirty Dozen Security Test Payloads
1. Unauthenticated `get`/`list` on `/chapters/{id}` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) even matching admin email attempting write on `/chapters/{id}` -> `PERMISSION_DENIED`.
3. Spoofed `ownerUid` (`ownerUid != request.auth.uid`) on `create` in `/chapters/{id}` -> `PERMISSION_DENIED`.
4. Shadow/ghost field injection (`isAdmin: true`) in `/cms_settings/{id}` -> `PERMISSION_DENIED`.
5. Oversized ID poisoning (`1500` chars or containing `/`) on `/chapters/{badId}` -> `PERMISSION_DENIED`.
6. Client-spoofed `createdAt` timestamp (`createdAt != request.time`) on `/questions/{id}` -> `PERMISSION_DENIED`.
7. Owner takeover (`ownerUid` changed on `update`) in `/chapters/{id}` -> `PERMISSION_DENIED`.
8. Non-owner reading `/cms_settings/{otherId}` -> `PERMISSION_DENIED`.
9. Non-owner listing `/agent_logs` without `ownerUid == request.auth.uid` filter -> `PERMISSION_DENIED`.
10. Invalid status enum (`status: 'hacked'`) in `/chapters/{id}` -> `PERMISSION_DENIED`.
11. Unbounded array (`sub_bab.size() > 25`) in `/chapters/{id}` -> `PERMISSION_DENIED`.
12. Deleting another user's `/questions/{id}` -> `PERMISSION_DENIED`.
