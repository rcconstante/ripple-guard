import type { Commitment, IssueFact } from '../src/domain/model';

export const site = 'https://example.atlassian.net';
export const commitment: Commitment = {
  id: '00000000-0000-4000-8000-000000000001',
  installationId: 'test-install',
  ownerAccountId: 'owner',
  title: 'Enterprise SSO for Acme',
  customerLabel: 'Acme',
  promisedDate: '2026-11-26',
  sourceUrl: site + '/browse/TEST-41',
  evidenceExcerpt: 'Acme staff will have single sign-on by November 26.',
  linkedIssueIds: ['41'],
  lifecycle: 'active',
  createdAt: '2026-11-05T00:00:00Z',
  updatedAt: '2026-11-05T00:00:00Z',
  fulfilledAt: null,
};

export function issue(changes: Partial<IssueFact> = {}): IssueFact {
  return {
    issueId: '41', key: 'TEST-41', readable: true, summary: 'Roll out SSO',
    dueDate: '2026-11-21', statusName: 'In Progress', statusCategory: 'indeterminate',
    projectId: '1', projectKey: 'TEST', ...changes,
  };
}
