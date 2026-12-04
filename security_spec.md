# CareerOS Firestore Security Specification

## 1. Data Invariants
1. Every document in `users`, `assessments`, `career_recommendations`, `roadmaps`, `skills`, `learning_resources`, `projects`, `resumes`, `chat_history`, `achievements`, and `progress` belongs strictly to one authenticated student (`userId == request.auth.uid`).
2. `users/{userId}` contains student PII (`email`, `fullName`, `institutionName`) and is strictly restricted to `get`, `create`, `update`, and `delete` by `userId == request.auth.uid`; blanket `list` queries on `users` are denied.
3. All collection `list` queries explicitly require `resource.data.userId == request.auth.uid` (no client-delegated security).
4. All `create` operations require `incoming().createdAt == request.time` and `incoming().updatedAt == request.time`, and all `update` operations require `incoming().createdAt == existing().createdAt`, `incoming().userId == existing().userId`, and `incoming().updatedAt == request.time`.
5. Every document ID path variable is validated with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
6. Every string field enforces `.size()` bounds and every list field enforces `.size() <= MAX` plus element type validation on index 0 when non-empty.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read on `/users/student1` -> `PERMISSION_DENIED`
2. Cross-user `get` on `/users/otherStudentUid` by `student1` -> `PERMISSION_DENIED`
3. Blanket `list` query on `/users` by `student1` -> `PERMISSION_DENIED`
4. Unfiltered `list` query on `/projects` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`
5. Identity spoofing `create` on `/skills/s1` with `userId: "otherStudentUid"` -> `PERMISSION_DENIED`
6. Shadow field injection `create` on `/skills/s1` with extra key `isAdmin: true` -> `PERMISSION_DENIED`
7. Client-forged timestamp `create` on `/projects/p1` with `createdAt: Timestamp(2020-01-01)` instead of `request.time` -> `PERMISSION_DENIED`
8. Ownership mutation `update` on `/projects/p1` changing `userId` -> `PERMISSION_DENIED`
9. Immutable timestamp mutation `update` on `/roadmaps/r1` changing `createdAt` -> `PERMISSION_DENIED`
10. Value poisoning `update` on `/skills/s1` setting `proficiency: "Grandmaster"` (invalid enum) -> `PERMISSION_DENIED`
11. Resource poisoning `create` on `/chat_history/m1` with `content` exceeding 12,000 chars or invalid doc ID `bad/id/../` -> `PERMISSION_DENIED`
12. Array type/size poisoning `create` on `/projects/p1` with `technologies: [123]` or > 15 items -> `PERMISSION_DENIED`
