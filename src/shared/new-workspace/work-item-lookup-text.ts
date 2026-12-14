import { parseGitHubIssueOrPRLink, parseGitHubIssueOrPRNumber } from '../github/repositories/links'
import { parseGitLabIssueOrMRLink } from './gitlab-links'

const LINEAR_ISSUE_URL_RE = /^https?:\/\/(?:www\.)?linear\.app\/[^/\s]+\/issue\/[^/\s]+(?:\/\S*)?$/i
const GITHUB_ITEM_URL_IN_TEXT_RE =
  /https?:\/\/[^\s/]+\/[^\s/]+\/[^\s/]+\/(?:issues|pull)\/\d+[^\s]*/i
const TRAILING_URL_PUNCTUATION_RE = /[),.;:!?]+$/

function hasGitHubLookup(value: string): boolean {
  if (parseGitHubIssueOrPRNumber(value) !== null) {
    return true
  }
  const link = parseGitHubIssueOrPRLink(value)
  if (link) {
    return link.type === 'pr'
  }
  const embedded = GITHUB_ITEM_URL_IN_TEXT_RE.exec(value)?.[0]
  const embeddedLink = embedded
    ? parseGitHubIssueOrPRLink(embedded.replace(TRAILING_URL_PUNCTUATION_RE, ''))
    : null
  return embeddedLink?.type === 'pr'
}

/** Lookup references may be replaced by an auto-name; deliberate names may not. */
export function isWorkItemLookupText(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return false
  }
  return (
    hasGitHubLookup(trimmed) ||
    parseGitLabIssueOrMRLink(trimmed) !== null ||
    LINEAR_ISSUE_URL_RE.test(trimmed)
  )
}
