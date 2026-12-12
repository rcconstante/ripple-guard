import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { MitigationReference } from '../src/domain/model';
import { validateCreateMitigationInput } from '../src/domain/validation';
import jira = require('../src/services/jira');
import store = require('../src/services/store');
import { createMitigation, previewMitigation } from '../src/services/mitigation';
import { commitment, issue, site } from './fixtures';

const owner = { accountId: commitment.ownerAccountId, installationId: commitment.installationId, cloudId: null };
const input = { commitmentId: commitment.id, confirm: true, summary: 'Review SSO date', description: 'Check rollout.' } as const;

function setup(t: TestContext, outcome: jira.CreateIssueOutcome = { kind: 'created', id: '42', key: 'TEST-42' }) {
  const record = { ...commitment, promisedDate: '2099-01-20' };
  t.mock.method(store, 'getCommitment', async () => record);
  t.mock.method(store, 'getRiskSnapshot', async () => null);
  t.mock.method(store, 'putRiskSnapshot', async () => {});
  let latest: MitigationReference | null = null;
  t.mock.method(store, 'getMitigation', async () => latest);
  t.mock.method(store, 'claimMitigationAttempt', async (pending: MitigationReference) => {
    if (latest && latest.attempt >= pending.attempt) return false;
    latest = pending;
    return true;
  });
  t.mock.method(store, 'putMitigation', async (ref: MitigationReference) => { latest = ref; });
  const facts = new Map([['41', issue({ dueDate: '2099-01-30' })]]);
  const read = t.mock.method(jira, 'fetchIssueFacts', async () => ({ ok: true, facts }));
  t.mock.method(jira, 'findTaskIssueType', async () => ({ kind: 'found', issueTypeId: '1' }));
  const create = t.mock.method(jira, 'createIssueAsUser', async () => outcome);
  return { facts, read, create };
}

test('the resolver input requires explicit boolean confirmation', () => {
  for (const confirm of [false, undefined, 'true', 1]) {
    assert.equal(validateCreateMitigationInput({ ...input, confirm }).ok, false);
  }
  assert.ok(validateCreateMitigationInput(input).ok);
});

test('a preview cites the risk and creates nothing, repeated confirmation creates one Task', async t => {
  const { read, create } = setup(t);
  const preview = await previewMitigation(owner, commitment.id, site);
  assert.ok(preview.ok);
  assert.match(preview.data.description, /TEST-41 is due 2099-01-30.*2099-01-20/);
  assert.deepEqual(read.mock.calls[0]?.arguments, [['41'], 'user']);
  assert.equal(create.mock.callCount(), 0);
  const first = await createMitigation(owner, input, site);
  assert.ok(first.ok && first.data.referenceSaved);
  const repeat = await createMitigation(owner, input, site);
  assert.ok(!repeat.ok && repeat.error.code === 'MITIGATION_EXISTS');
  assert.equal(create.mock.callCount(), 1);
});

test('loss of access, non-ownership or a resolved risk prevents creation', async t => {
  const { facts, create } = setup(t);
  const other = await createMitigation({ ...owner, accountId: 'other' }, input, site);
  assert.ok(!other.ok && other.error.code === 'NOT_OWNER');
  facts.clear();
  const hidden = await createMitigation(owner, input, site);
  assert.ok(!hidden.ok && hidden.error.code === 'NOT_FOUND');
  facts.set('41', issue({ dueDate: '2099-01-10' }));
  const resolved = await createMitigation(owner, input, site);
  assert.ok(!resolved.ok && resolved.error.code === 'INVALID_STATE');
  assert.equal(create.mock.callCount(), 0);
});

test('an uncertain creation blocks retries until the owner reviews Jira and enough time passes', async t => {
  const { create } = setup(t, { kind: 'unknown' });
  const now = new Date('2026-11-05T12:00:00Z');
  const later = new Date(now.getTime() + 61_000);
  const reviewed = { ...input, acknowledgePendingReview: true };
  const first = await createMitigation(owner, input, site, now);
  assert.ok(!first.ok && first.error.code === 'MITIGATION_PENDING');
  await createMitigation(owner, reviewed, site, now);
  await createMitigation(owner, input, site, later);
  assert.equal(create.mock.callCount(), 1);
  await createMitigation(owner, reviewed, site, later);
  assert.equal(create.mock.callCount(), 2);
});
