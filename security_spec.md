# DREAM DIARY — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Gate**: Any path not explicitly matched is denied for all reads and writes.
2. **Admin Authorization**: Only verified Google accounts matching the initial admin email (`maharobhossain71@gmail.com` with `email_verified == true`) OR possessing a document at `/admins/{request.auth.uid}` can manage `/memories`, `/admins`, or approve/delete `/wishes`.
3. **Memory Garden Privacy & Integrity**: Public users can only `get` or `list` memories where `published == true`. Only verified admins can `create`, `update`, or `delete` memories. `imageUrl` only allows `https://` or local `/assets/` paths (blocking `javascript:`, `data:`, and base64 blobs). `authorUid` and `createdAt` are immutable.
4. **Wish Tree Zero-PII & Moderation Gate**: `/wishes/{wishId}` stores zero email, phone, IP, or UID fields. Every created wish MUST have `status == 'pending'`, no `approvedAt`, and a document ID matching `'w_' + incoming().wishKey` (preventing global duplicates). Public visitors can only read wishes where `status == 'approved'`.
5. **Server-Side Spam & Cooldown Protection**: Creating a wish MUST atomically write `/wishLimits/{request.auth.uid}` in the same batch (`getAfter` / `existsAfter`). Subsequent wishes by the same user require a 30-second server-time cooldown and a distinct `wishKey`.
6. **Temporal Integrity**: All `createdAt`, `updatedAt`, `approvedAt`, `addedAt`, and `lastWishAt` fields MUST equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated create on `/memories/m1` -> DENIED
2. Non-admin verified user create on `/memories/m1` -> DENIED
3. Admin create on `/memories/m1` with `imageUrl: "javascript:alert(1)"` -> DENIED
4. Admin create on `/memories/m1` with extra ghost field `isFeatured: true` -> DENIED
5. Admin update on `/memories/m1` mutating immutable `createdAt` or `authorUid` -> DENIED
6. Unverified email spoofing `maharobhossain71@gmail.com` with `email_verified: false` -> DENIED
7. Public `list` query on `/wishes` without `where('status', '==', 'approved')` -> DENIED
8. Visitor create on `/wishes/w_abcd...` with `status: "approved"` (skipping moderation) -> DENIED
9. Visitor create on `/wishes/w_abcd...` without atomic `/wishLimits/{uid}` batch write -> DENIED
10. Visitor create on `/wishes/custom_id` where doc ID does not match `'w_' + wishKey` -> DENIED
11. Visitor create on `/wishes/w_abcd...` with extra PII field `email: "test@example.com"` -> DENIED
12. Visitor spamming two wishes within 30 seconds (cooldown bypass attempt) -> DENIED
