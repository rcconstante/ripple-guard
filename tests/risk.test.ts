import assert from 'node:assert/strict';
import { test } from 'node:test';
import { todayUTC } from '../src/domain/dates';
import { parseIssueUpdatedEvent } from '../src/domain/events';
import { evaluateRisk, riskInputSignature, type RiskInput } from '../src/domain/riskEngine';
import jira = require('../src/services/jira');
import store = require('../src/services/store');
import { handleIssueUpdated } from '../src/triggers/issueUpdated';
import { commitment, issue } from './fixtures';

const input: RiskInput = {
  ...commitment, today: '2026-11-05', facts: new Map([['41', issue()]]),
};

test('one rollout delay puts only the earlier customer promise at risk', () => {
  const globex = { ...input, promisedDate: '2026-12-10' };
  const facts = new Map([['41', issue({ dueDate: '2026-12-05' })]]);
  assert.equal(evaluateRisk(input)?.status, 'on_track');
  assert.equal(evaluateRisk(globex)?.status, 'on_track');
  const acme = evaluateRisk({ ...input, facts });
  assert.equal(acme?.status, 'at_risk');
  assert.equal(acme.reasons[0]?.code, 'ISSUE_DUE_AFTER_PROMISE');
  assert.equal(acme.reasons[0]?.evidence[0]?.issueKey, 'TEST-41');
  assert.equal(acme.reasons[0]?.evidence[0]?.dueDate, '2026-12-05');
  assert.equal(evaluateRisk({ ...globex, facts })?.status, 'on_track');
});

test('a promise and an issue due today remain on track until UTC midnight', () => {
  const due = { ...input, facts: new Map([['41', issue({ dueDate: input.promisedDate })]]) };
  const before = todayUTC(new Date('2026-11-27T07:59:59+08:00'));
  const after = todayUTC(new Date('2026-11-27T08:00:00+08:00'));
  assert.equal(evaluateRisk({ ...due, today: before })?.status, 'on_track');
  assert.equal(evaluateRisk({ ...due, today: after })?.status, 'overdue');
});

test('overdue takes precedence, otherwise report all winning reasons including exact Blocked', () => {
  const facts = new Map([['41', issue({ dueDate: '2026-12-05', statusName: 'bLocKeD' })]]);
  const result = evaluateRisk({ ...input, facts });
  assert.equal(result?.status, 'at_risk');
  assert.deepEqual(result.reasons.map(r => r.code), ['ISSUE_DUE_AFTER_PROMISE', 'EXPLICIT_BLOCKED_STATUS']);
  assert.deepEqual(evaluateRisk({ ...input, facts, today: '2026-11-27' })?.reasons.map(r => r.code), ['PROMISE_DATE_PASSED']);
  facts.set('41', issue({ statusName: 'Previously blocked' }));
  assert.equal(evaluateRisk({ ...input, facts })?.status, 'on_track');
});

test('missing dates, missing issues and unconfirmed Done each need review', () => {
  for (const [code, facts] of [
    ['MISSING_ISSUE_DUE_DATE', new Map([['41', issue({ dueDate: null })]])],
    ['ISSUE_NOT_READABLE', new Map<string, ReturnType<typeof issue>>()],
    ['WORK_DONE_AWAITING_CONFIRMATION', new Map([['41', issue({ statusCategory: 'done' })]])],
  ] as const) {
    const result = evaluateRisk({ ...input, facts });
    assert.equal(result?.status, 'needs_review');
    assert.equal(result.reasons[0]?.code, code);
  }
});

test('fulfilled and archived promises are excluded, even after their deadline', () => {
  for (const lifecycle of ['fulfilled', 'archived'] as const) {
    assert.equal(evaluateRisk({ ...input, lifecycle, today: '2026-12-31' }), null);
  }
});

test('only relevant changes affect the snapshot signature', () => {
  const signature = riskInputSignature(input);
  assert.equal(riskInputSignature({ ...input, today: '2026-11-06' }), signature);
  assert.notEqual(riskInputSignature({ ...input, today: '2026-11-27' }), signature);
  assert.notEqual(riskInputSignature({ ...input, facts: new Map([['41', issue({ dueDate: null })]]) }), signature);
});

test('skip unrelated and self-generated events, refresh when the changelog is absent', () => {
  const event = { issue: { id: 41 } };
  assert.equal(parseIssueUpdatedEvent({ ...event, selfGenerated: true }), null);
  assert.equal(parseIssueUpdatedEvent(event)?.relevant, true);
  for (const fieldId of ['status', 'duedate', 'summary']) {
    assert.equal(parseIssueUpdatedEvent({ ...event, changelog: { items: [{ fieldId }] } })?.relevant, fieldId !== 'summary');
  }
});

test('late and repeated Jira events read current work and persist the same snapshot only once', async t => {
  const record = { ...commitment, promisedDate: '2099-01-20' };
  t.mock.method(store, 'commitmentIdsForIssue', async () => [record.id]);
  t.mock.method(store, 'getCommitment', async () => record);
  const read = t.mock.method(jira, 'fetchIssueFacts', async () => ({
    ok: true, facts: new Map([['41', issue({ dueDate: '2099-01-30' })]]),
  }));
  let snapshot: Awaited<ReturnType<typeof store.getRiskSnapshot>> = null;
  t.mock.method(store, 'getRiskSnapshot', async () => snapshot);
  const write = t.mock.method(store, 'putRiskSnapshot', async (value: Parameters<typeof store.putRiskSnapshot>[0]) => {
    snapshot = value;
  });
  const event = { issue: { id: '41', fields: { duedate: '2099-01-10' } }, changelog: { items: [{ fieldId: 'duedate' }] } };
  const context = { installContext: record.installationId };
  await handleIssueUpdated(event, context);
  await handleIssueUpdated(event, context);
  assert.equal(read.mock.callCount(), 2);
  assert.deepEqual(read.mock.calls[0]?.arguments, [['41'], 'app']);
  assert.equal(write.mock.callCount(), 1);
  assert.equal(write.mock.calls[0]?.arguments[0].status, 'at_risk');
});
