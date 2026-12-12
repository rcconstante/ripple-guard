import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decideReadAccess } from '../src/domain/access';
import { parseIssueReference } from '../src/domain/urls';
import { validateCommitmentInput } from '../src/domain/validation';
import { validateCommitment } from '../static/rippleguard-ui/src/features/commitments/validation';
import { commitment, issue, site } from './fixtures';

const host = new URL(site).host;

test('a same-site Task can be both the source and the linked work', () => {
  assert.deepEqual(validateCommitment(commitment, host, ''), {});
  assert.equal(validateCommitmentInput(commitment, site).ok, true);
  const expected = { ok: true, ref: { kind: 'key', value: 'TEST-41' } };
  assert.deepEqual(parseIssueReference(' test-41 ', site), expected);
  assert.deepEqual(parseIssueReference(commitment.sourceUrl, site), expected);
  assert.equal(parseIssueReference('https://other.atlassian.net/browse/TEST-41', site).ok, false);
});

test('a second issue typed but never added cannot silently disappear on save', () => {
  assert.match(validateCommitment(commitment, host, 'TEST-42').linkedIssueIds ?? '', /Add/);
  assert.deepEqual(validateCommitment(commitment, host, '  '), {});
});

for (const [name, changes] of Object.entries({
  'missing customer': { customerLabel: ' ' },
  'short title': { title: 'SSO' },
  'short excerpt': { evidenceExcerpt: 'tiny' },
  'impossible date': { promisedDate: '2026-02-29' },
  'insecure source': { sourceUrl: 'http://example.atlassian.net' },
  'cross-site source': { sourceUrl: 'https://example.atlassian.net.other.org' },
  'credentials in source': { sourceUrl: 'https://user@example.atlassian.net' },
  'custom port': { sourceUrl: site + ':8080' },
  'no linked issue': { linkedIssueIds: [] },
  'duplicate link': { linkedIssueIds: ['41', '41'] },
  'too many links': { linkedIssueIds: Array.from({ length: 11 }, (_, i) => String(i + 1)) },
})) {
  test('form and server both reject ' + name, () => {
    const input = { ...commitment, ...changes };
    const result = validateCommitmentInput(input, site);
    assert.ok(!result.ok);
    assert.deepEqual(Object.keys(validateCommitment(input, host, '')), Object.keys(changes));
    assert.deepEqual(Object.keys(result.fieldErrors), Object.keys(changes));
  });
}

test('Unicode characters and ten unique links fit the same limits on both sides', () => {
  const input = { ...commitment, title: '📦'.repeat(140), evidenceExcerpt: '📦'.repeat(1000),
    linkedIssueIds: Array.from({ length: 10 }, (_, i) => String(i + 1)) };
  assert.deepEqual(validateCommitment(input, host, ''), {});
  assert.equal(validateCommitmentInput(input, site).ok, true);
});

test('access requires every linked issue and fails closed when Jira is unavailable', () => {
  const record = { ...commitment, linkedIssueIds: ['41', '42'] };
  const facts = new Map([['41', issue()]]);
  assert.equal(decideReadAccess(record, { ok: true, facts }).level, 'denied');
  facts.set('42', issue({ issueId: '42', readable: false }));
  assert.equal(decideReadAccess(record, { ok: true, facts }).level, 'denied');
  facts.set('42', issue({ issueId: '42' }));
  assert.equal(decideReadAccess(record, { ok: true, facts }).level, 'full');
  assert.equal(decideReadAccess(record, { ok: false, reason: 'unavailable' }).level, 'denied');
});
