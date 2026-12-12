import type { CommitmentInput, FieldErrors } from '@shared/contracts'
import { isDateOnly } from '../../lib/dates'

export const LIMITS = {
  title: { min: 5, max: 140 },
  customerLabel: { min: 1, max: 120 },
  evidenceExcerpt: { min: 10, max: 1000 },
  linkedIssues: { min: 1, max: 10 },
} as const

/**
 * Client-side checks mirroring the server rules, for fast feedback only.
 * The server is authoritative and returns its own field errors.
 */
export function validateCommitment(input: CommitmentInput, siteHost: string | null, issueQuery: string): FieldErrors {
  const errors: FieldErrors = {}
  // Match the server's Unicode code point count, including the excerpt counter.
  const titleLength = [...input.title.trim()].length
  if (titleLength < LIMITS.title.min || titleLength > LIMITS.title.max) {
    errors.title = `Give the promise a title of ${LIMITS.title.min}–${LIMITS.title.max} characters.`
  }
  const customerLength = [...input.customerLabel.trim()].length
  if (customerLength < LIMITS.customerLabel.min || customerLength > LIMITS.customerLabel.max) {
    errors.customerLabel = `Enter a customer or partner name of up to ${LIMITS.customerLabel.max} characters.`
  }
  if (!isDateOnly(input.promisedDate)) {
    errors.promisedDate = 'Choose the date promised to the customer.'
  }
  const url = input.sourceUrl.trim()
  if (!url) {
    errors.sourceUrl = 'Enter the link to the source of the promise.'
  } else {
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'https:') {
        errors.sourceUrl = 'Use an https:// link.'
      } else if (parsed.username || parsed.password || parsed.port) {
        errors.sourceUrl = 'Use the page link without credentials or a custom port.'
      } else if (siteHost && parsed.host.toLowerCase() !== siteHost) {
        errors.sourceUrl = `Use a link on this Atlassian site (${siteHost}).`
      }
    } catch {
      errors.sourceUrl = 'Enter a valid URL.'
    }
  }
  const excerptLength = [...input.evidenceExcerpt.trim()].length
  if (excerptLength < LIMITS.evidenceExcerpt.min || excerptLength > LIMITS.evidenceExcerpt.max) {
    errors.evidenceExcerpt = `Paste ${LIMITS.evidenceExcerpt.min}–${LIMITS.evidenceExcerpt.max} characters from the source.`
  }
  const ids = input.linkedIssueIds
  if (issueQuery.trim()) {
    errors.linkedIssueIds = 'Choose Add to link this issue, or clear the search before saving.'
  } else if (ids.length < LIMITS.linkedIssues.min) {
    errors.linkedIssueIds = 'Enter a Jira issue key or URL and choose Add.'
  } else if (ids.length > LIMITS.linkedIssues.max) {
    errors.linkedIssueIds = `Link at most ${LIMITS.linkedIssues.max} Jira issues.`
  } else if (new Set(ids).size !== ids.length) {
    errors.linkedIssueIds = 'Each Jira issue can be linked only once.'
  }
  return errors
}
