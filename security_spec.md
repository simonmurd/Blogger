# Security Specification (Firestore Rules TDD)

## 1. Data Invariants
1. **Strict Single-Owner Verified Identity (`simonmurdani@gmail.com`)**: Every collection (`chapters`, `questions`, `cms_settings`, `agent_logs`, `agent_queues`, `agent_queue_controls`, `agent_conversations`, `editorial_handoffs`, `division_progress`) is strictly restricted to `request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'simonmurdani@gmail.com'` AND `ownerUid == request.auth.uid`.
2. **Global Default Deny**: Any document or collection outside the explicitly matched schema returns `PERMISSION_DENIED` (`match /{document=**} { allow read, write: if false; }`).
3. **Immutable Ownership & Creation Time**: `ownerUid`, `id`, and `createdAt` cannot be modified after document creation.
4. **Server Timestamp Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. **No Raw Secret Persistence**: `cms_settings` stores only connection preferences and masked slot statuses (`keyPoolMetadata`), never raw API keys or `AGENT_QUEUE_SECRET`, and rejects unknown ghost fields via `keys().hasOnly(...)`.
6. **Bounded Payloads, Safe IDs & Adaptive Pacing Safety Clamps**: All document IDs match `^[a-zA-Z0-9_-]+$` (`<= 128` chars); all strings and lists have strict `.size()` bounds; `agent_queue_controls` strictly validates adaptive pacing enums (`normal`, `dipercepat`, `hati_hati`, `jeda_sementara`), `recommendedBatchSize` (`0..3`), and `recommendedDelaySeconds` (`60..3600`).

## 2. Dirty Dozen Security Test Payloads
1. Unauthenticated `get`/`list` on `/chapters/{id}` or `/agent_queues/{id}` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) even matching `simonmurdani@gmail.com` attempting read/write on `/chapters/{id}` -> `PERMISSION_DENIED`.
3. Authenticated Google user with different email (`attacker@gmail.com`, `email_verified: true`) attempting read/write on any collection -> `PERMISSION_DENIED`.
4. Spoofed `ownerUid` (`ownerUid != request.auth.uid`) on `create` in `/chapters/{id}` -> `PERMISSION_DENIED`.
5. Shadow/ghost field injection (`isAdmin: true`) in `/cms_settings/{id}` or `/agent_queue_controls/{id}` -> `PERMISSION_DENIED`.
6. Oversized ID poisoning (`1500` chars or containing `/`) on `/chapters/{badId}` -> `PERMISSION_DENIED`.
7. Client-spoofed `createdAt` timestamp (`createdAt != request.time`) on `/questions/{id}` or `/editorial_handoffs/{id}` -> `PERMISSION_DENIED`.
8. Owner takeover (`ownerUid` changed on `update`) in `/chapters/{id}` or `/agent_queues/{id}` -> `PERMISSION_DENIED`.
9. Out-of-bounds adaptive pacing injection (`pacingMode: 'unlimited'`, `recommendedBatchSize: 50`, or `recommendedDelaySeconds: 1`) on `/agent_queue_controls/{id}` -> `PERMISSION_DENIED`.
10. Unbounded array (`sub_bab.size() > 25` or `divisions.size() > 8`) in `/chapters/{id}` or `/division_progress/{id}` -> `PERMISSION_DENIED`.
11. Access to unlisted collection `/secrets/keys` -> `PERMISSION_DENIED` by global catch-all deny.
12. Deleting or listing another UID's document without `ownerUid == request.auth.uid` -> `PERMISSION_DENIED`.
