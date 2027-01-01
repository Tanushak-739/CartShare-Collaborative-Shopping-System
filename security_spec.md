# CartShare Security Specification

## 1. Data Invariants
1. **PII Isolation**: Private user emails live strictly inside `/users/{userId}` and are readable/writable only by `request.auth.uid == userId`. Room member records (`/rooms/{roomId}/members/{memberId}`) never store email addresses.
2. **Master Gate**: Access to `/rooms/{roomId}`, `/rooms/{roomId}/cartItems/{itemId}`, and `/rooms/{roomId}/activities/{activityId}` requires the caller's UID to exist in `/rooms/{roomId}/members/{request.auth.uid}`.
3. **Immutable Ownership & IDs**: `createdBy`, `roomCode`, `roomId`, `createdAt`, `addedByUserId`, and `productId` cannot be mutated after creation.
4. **Role Escalation Prevention**: Users joining a room via `/rooms/{roomId}/members/{uid}` can only assign `role: 'member'`. Only the room creator (`room.createdBy == request.auth.uid`) can create their own member doc with `role: 'admin'`.
5. **Append-Only Activities**: Activity records cannot be updated or deleted from client SDKs.
6. **Temporal Integrity**: All `createdAt`, `updatedAt`, `joinedAt`, and `timestamp` fields must equal `request.time`.
7. **Zero Blanket List Queries**: No collection allows blanket `isSignedIn()` listing. `roomCodes` supports only exact-document `get` (no `list`), `rooms` supports only member `get` (no `list`), and `users/{userId}/joinedRooms` is strictly scoped to `request.auth.uid == userId`.
8. **Volumetric Bounds**: Every string field has strict `.size()` bounds, document IDs match `^[a-zA-Z0-9_-]+$` (max 128 chars), prices are `(0, 100000]`, and quantities are integers in `[1, 99]`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Read another user's private profile**: `GET /users/victimUid` as `attackerUid`.
2. **List all rooms**: `LIST /rooms` as any signed-in user.
3. **Scrape all room codes**: `LIST /roomCodes` as any signed-in user.
4. **Unverified email write**: `CREATE /users/{uid}` with `email_verified: false`.
5. **Self-assign admin on join**: `CREATE /rooms/{roomId}/members/{attackerUid}` with `role: "admin"` when `room.createdBy != attackerUid`.
6. **Shadow field injection on room create**: `CREATE /rooms/{roomId}` with extra key `isVerified: true`.
7. **Non-member reads shared cart**: `LIST /rooms/{roomId}/cartItems` as a user absent from `members`.
8. **Spoof cart item author**: `CREATE /rooms/{roomId}/cartItems/{itemId}` with `addedByUserId: "victimUid"`.
9. **Negative or zero price**: `UPDATE /rooms/{roomId}/cartItems/{itemId}` with `price: -50`.
10. **Invalid quantity**: `UPDATE /rooms/{roomId}/cartItems/{itemId}` with `quantity: 500` or `quantity: 0`.
11. **Non-admin modifies delivery threshold**: `UPDATE /rooms/{roomId}` with `deliveryThreshold: 1` as a regular member.
12. **Mutate or delete activity log entry**: `UPDATE` or `DELETE /rooms/{roomId}/activities/{activityId}` as any user including room admin.
