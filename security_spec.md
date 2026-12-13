# Joat Wix Firestore Security Specification

## 1. Data Invariants
1. **Instructor-Only Curriculum Mutations**: Only verified admin/instructor accounts (`muhwezijoash68@gmail.com` with `email_verified == true` or `/admins/{uid}`) may create, edit, or delete `/school/profile`, `/courses/{courseId}`, or `/courses/{courseId}/lessons/{lessonId}`.
2. **Draft Isolation**: Unauthenticated visitors and standard students can `get` and `list` only courses where `resource.data.status == 'published'` and lessons whose parent course has `status == 'published'`.
3. **Learner Progress & PII Isolation**: A learner's `/users/{userId}`, `/users/{userId}/private/account`, `/users/{userId}/quizAttempts/{lessonId}`, and `/users/{userId}/certificates/{courseId}` are readable and writable strictly by `request.auth.uid == userId` (with admin read support).
4. **Subscriber PII Protection**: `/subscribers/{subscriberId}` records contain emails and are keyed by `subscriberId == request.auth.uid`. Only the owner (`uid == subscriberId`) can `get`, `create`, or `update` their own subscription; only the instructor/admin can `list` or `delete` subscribers.
5. **Q&A Integrity & Role Enforcement**:
   - Creating a thread in `/qna/{threadId}` requires `email_verified == true`, `authorUid == request.auth.uid`, `resolved == false`, `upvotes == 1`, `createdAt == request.time`, and an existing parent `/courses/{courseId}`.
   - Creating a reply in `/qna/{threadId}/replies/{replyId}` with `authorRole == 'instructor'` is rejected unless `isAdmin()` is true.
   - Regular users updating `/qna/{threadId}` may only toggle `upvotes` by +/-1 or (if thread owner) toggle `resolved`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated user attempts `create` on `/courses/hack-course`.
2. Non-admin verified student attempts `update` on `/school/profile` to hijack `instructorName`.
3. Non-admin student attempts `list` on `/courses` without filtering `status == 'published'` (or attempts `get` on a `draft` course).
4. Student A reads Student B's `/users/{studentB}/private/account` email record.
5. Student A updates Student B's `/users/{studentB}/certificates/{courseId}` to forge a certificate.
6. Non-admin student attempts `list` on `/subscribers` to scrape student emails.
7. Verified student attempts `create` on `/subscribers/otherUid` with `uid: otherUid` (identity spoofing).
8. Verified student attempts `create` on `/qna/t1` with a ghost field `isAdminPost: true`.
9. Verified student posts a reply in `/qna/t1/replies/r1` with `authorRole: 'instructor'`.
10. Verified student posts a question in `/qna/t1` referencing a non-existent `courseId`.
11. Unverified-email user attempts `create` on `/qna/t1` matching admin email with `email_verified: false`.
12. Attacker injects an oversized 1MB string into document ID or `title` field on `/qna/{oversizedId}`.
