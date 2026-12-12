import type { PrSidebarState } from './mobile-pr-sidebar-state'
import type { PrQueryScope } from './mobile-pr-queries'

/** What is on screen: nothing to keep fresh, the PR and its checks, or its comments too. */
export type PrTabLive = false | 'checks' | 'details'

type Input = {
  queries: PrQueryScope | null
  state: PrSidebarState
  live: PrTabLive
  connected: boolean
  hasPendingCommentWrites?: () => boolean
}

/**
 * Pull request review is retired: the app no longer polls a forge for a PR's checks, comments or
 * head. The PR tab renders the summary it already read once; nothing here starts an interval.
 */
export function useMobilePrPolling(_input: Input): { polling: false } {
  return { polling: false }
}
