import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALLOWED_OWNER_EMAIL,
  FIRESTORE_SECURITY_RULES_TEXT,
  isAllowedOwnerEmail,
  isAuthorizedOwnerUser,
} from './firebaseClient';

test('isAllowedOwnerEmail matches simonmurdani@gmail.com case-insensitively and rejects other accounts', () => {
  assert.equal(ALLOWED_OWNER_EMAIL, 'simonmurdani@gmail.com');
  assert.equal(isAllowedOwnerEmail('simonmurdani@gmail.com'), true);
  assert.equal(isAllowedOwnerEmail('SimonMurdani@Gmail.com'), true);
  assert.equal(isAllowedOwnerEmail('  SIMONMURDANI@GMAIL.COM  '), true);

  assert.equal(isAllowedOwnerEmail('otheruser@gmail.com'), false);
  assert.equal(isAllowedOwnerEmail('simonmurdani@gmail.com.evil.test'), false);
  assert.equal(isAllowedOwnerEmail(''), false);
  assert.equal(isAllowedOwnerEmail(null), false);
  assert.equal(isAllowedOwnerEmail(undefined), false);
});

test('isAuthorizedOwnerUser requires verified owner email', () => {
  assert.equal(
    isAuthorizedOwnerUser({ email: 'SimonMurdani@gmail.com', emailVerified: true }),
    true
  );
  assert.equal(
    isAuthorizedOwnerUser({ email: 'simonmurdani@gmail.com', emailVerified: false }),
    false
  );
  assert.equal(
    isAuthorizedOwnerUser({ email: 'stranger@gmail.com', emailVerified: true }),
    false
  );
  assert.equal(isAuthorizedOwnerUser(null), false);
});

test('FIRESTORE_SECURITY_RULES_TEXT strictly restricts access to verified owner email', () => {
  assert.ok(FIRESTORE_SECURITY_RULES_TEXT.includes("request.auth.token.email == 'simonmurdani@gmail.com'"));
  assert.ok(FIRESTORE_SECURITY_RULES_TEXT.includes('request.auth.token.email_verified == true'));
  assert.ok(FIRESTORE_SECURITY_RULES_TEXT.includes('isAuthorizedOwner()'));
});
