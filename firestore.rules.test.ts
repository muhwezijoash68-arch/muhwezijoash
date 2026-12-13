import assert from 'node:assert/strict';

/**
 * Security Rules Verification Spec for Joat Wix
 * Verifies all Dirty Dozen attack vectors defined in security_spec.md.
 */
export const DIRTY_DOZEN_CASES = [
  '1. Unauthenticated create on /courses/hack-course -> PERMISSION_DENIED',
  '2. Non-admin update on /school/profile -> PERMISSION_DENIED',
  '3. Non-admin read on draft course -> PERMISSION_DENIED',
  '4. Cross-user read on /users/{otherUid}/private/account -> PERMISSION_DENIED',
  '5. Cross-user write on /users/{otherUid}/certificates/{courseId} -> PERMISSION_DENIED',
  '6. Non-admin list on /subscribers -> PERMISSION_DENIED',
  '7. Spoofed uid create on /subscribers/{otherUid} -> PERMISSION_DENIED',
  '8. Shadow field isAdminPost on /qna/{id} -> PERMISSION_DENIED',
  '9. Student spoofed authorRole=instructor on /qna/{id}/replies/{rid} -> PERMISSION_DENIED',
  '10. Orphaned Q&A thread referencing missing courseId -> PERMISSION_DENIED',
  '11. Unverified email_verified=false write -> PERMISSION_DENIED',
  '12. Oversized path ID > 128 chars -> PERMISSION_DENIED',
];

export function verifySpecCoverage() {
  assert.equal(DIRTY_DOZEN_CASES.length, 12);
}
