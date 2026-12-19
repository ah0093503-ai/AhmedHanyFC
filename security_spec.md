# Security Specification — AhmedHanyFC Cloud Club Sync

## 1. Data Invariants
- A `ClubProfile` document at `/clubs/{clubId}` may only exist when `clubId == request.auth.uid` and `ownerId == request.auth.uid`.
- `ownedCardIds` is bounded (`size >= 1 && size <= 80`), `starterIds` has exact length `5`, and `subIds` has exact length `3`.
- `gems`, `careerWins`, `careerMatches`, `onlineWins` are bounded non-negative integers/numbers (`0 <= gems <= 10000000`).
- `createdAt` and `ownerId` are immutable after document creation, and timestamps must equal `request.time`.
- List queries over `/clubs` are forbidden (`allow list: if false`) so users cannot enumerate other clubs or display names.

## 2. Adversarial "Dirty Dozen" Payloads Blocked by Rules
1. Unauthenticated read/write to `/clubs/userA` -> `PERMISSION_DENIED`.
2. Unverified email account writing `/clubs/userA` -> `PERMISSION_DENIED`.
3. Identity spoofing (`clubId != request.auth.uid` or `ownerId != request.auth.uid`) -> `PERMISSION_DENIED`.
4. Shadow field injection (`{ ..., isAdmin: true }`) -> blocked by `hasOnly(...)`.
5. Oversized `clubId` or invalid characters (`../etc`) -> blocked by `isValidId(clubId)`.
6. Oversized `displayName` (`> 40` chars) -> blocked by `size() <= 40`.
7. Negative `gems` (`-500`) or overflow (`999999999`) -> blocked by numeric bounds.
8. Invalid `starterIds` length (`4` or `12`) -> blocked by `starterIds.size() == 5`.
9. Invalid `subIds` length (`1` or `10`) -> blocked by `subIds.size() == 3`.
10. Unbounded `ownedCardIds` array (`> 80`) -> blocked by `ownedCardIds.size() <= 80`.
11. Spoofed `createdAt` / `updatedAt` client timestamp (`!= request.time`) -> blocked.
12. Cross-user `list` query scraping `/clubs` -> blocked by `allow list: if false`.
