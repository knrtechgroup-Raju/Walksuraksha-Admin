# WalkSuraksha Admin — Security Specification & Invariants

## 1. Data Invariants
1. **Identity Verification**: Only verified authenticated accounts (`email_verified == true`) registered in `/admins/{uid}` (or the bootstrapped Super Admin `knrtechgroup@gmail.com`) may access admin collections.
2. **PII Isolation (Split Collection)**: Mobile phone numbers for both app users (`/users/{userId}/private/contact`) and insurance leads (`/leads/{leadId}/private/contact`) are isolated in private subcollections readable strictly by `super_admin`.
3. **RBAC Enforcement**:
   - `super_admin`: Full read/write including private mobile numbers and admin roster management.
   - `admin`: Manage users (block/delete), leads, challenges, app content toggles, and reward rules. Cannot read isolated mobile numbers.
   - `viewer`: Read-only operational access to dashboard metrics, masked users, leads, challenges, and activity logs. Cannot block/delete users, edit reward rules, or toggle app content.
4. **Immutable Audit Trail**: `/activityLogs/{logId}` is append-only (`allow update, delete: if false`) and requires `actorUid == request.auth.uid` and `createdAt == request.time`.
5. **Strict Payload Boundaries**: Every write validates field allowlists (`hasAll`/`hasOnly` on create, `affectedKeys().hasOnly()` on update), exact types, string lengths, enum allowlists, and `isValidId()` on path variables.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated read of `/users/u1`
2. Authenticated non-staff user attempting `list` on `/leads`
3. Unverified email spoofing `email: "knrtechgroup@gmail.com"` with `email_verified: false`
4. `admin` role attempting `get` on `/users/u1/private/contact` (mobile PII leak)
5. `viewer` role attempting `update` on `/rewardRules/default`
6. `viewer` role attempting `delete` on `/users/u1`
7. `admin` role attempting self-promotion by updating `/admins/{uid}` `role: "super_admin"`
8. Shadow update injecting `isVerified: true` into `/leads/l1`
9. Actor spoofing in `/activityLogs/log1` with `actorUid: "other-uid"`
10. Modifying or deleting an existing `/activityLogs/log1` entry
11. Resource poisoning with a 1,500-character document ID on `/users/{hugeId}`
12. Temporal spoofing setting `createdAt` to a client-chosen past timestamp instead of `request.time`
