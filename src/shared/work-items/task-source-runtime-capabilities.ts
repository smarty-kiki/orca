export const TASK_SOURCE_CONTEXT_RUNTIME_CAPABILITY = 'task-source-context.v1' as const
/** Retained for paired clients that still declare these; the host no longer advertises GitHub browsing. */
export const GITHUB_CANONICAL_DETAILS_RUNTIME_CAPABILITY = 'github.canonical-details.v1' as const
export const GITHUB_EXACT_DETAILS_READ_INTENT_RUNTIME_CAPABILITY =
  'github.exact-details-read-intent.v1' as const
export const GITHUB_ACCOUNT_EXPECTATION_RUNTIME_CAPABILITY =
  'github.account-expectation.v1' as const
/** Retained for paired clients that still declare it; the host no longer advertises Linear. */
export const LINEAR_ISSUE_ATTRIBUTE_FILTER_RUNTIME_CAPABILITY =
  'linear.issue-attribute-filter.v1' as const
/** Retained so paired clients still compile; the host no longer advertises Jira, so phones hide it. */
export const JIRA_MOBILE_CONNECT_RUNTIME_CAPABILITY = 'jira.mobile-connect.v1' as const

/**
 * GitHub, Linear and Jira task-source capabilities are no longer advertised, so paired clients fall
 * back to hiding them. Only the shared context contract stays; GitLab needs no capability flag.
 */
export const TASK_SOURCE_RUNTIME_CAPABILITIES = [TASK_SOURCE_CONTEXT_RUNTIME_CAPABILITY] as const
