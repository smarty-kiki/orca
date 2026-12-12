import type { StateCreator } from 'zustand'
import type { AppState } from '../../types'
import type { GitHubSlice } from '../github-slice-contract'

function sameIds(a: readonly string[] | undefined, b: readonly string[]): boolean {
  return a?.length === b.length && b.every((id, index) => a[index] === id)
}

export const createRefreshRoutingActions = (
  set: Parameters<StateCreator<AppState>>[0],
  _get: Parameters<StateCreator<AppState>>[1]
): Pick<
  GitHubSlice,
  | 'enqueueGitHubPRRefresh'
  | 'reportVisibleGitHubPRRefreshCandidates'
  | 'bumpGitHubPRVisibleRefreshGeneration'
  | 'setVisibleReviewCardWorktreeIds'
  | 'setVisibleItemPageReviewWorktreeIds'
> => ({
  setVisibleReviewCardWorktreeIds: (ids) => {
    set((s) =>
      sameIds(s.visibleReviewCardWorktreeIds, ids) ? s : { visibleReviewCardWorktreeIds: ids }
    )
  },
  setVisibleItemPageReviewWorktreeIds: (ids) => {
    set((s) =>
      sameIds(s.visibleItemPageReviewWorktreeIds, ids)
        ? s
        : { visibleItemPageReviewWorktreeIds: ids }
    )
  },
  /**
   * Pull request review is retired: nothing on screen draws a PR, so no queue may read one.
   * The action keeps its signature for its callers and enqueues nothing.
   */
  enqueueGitHubPRRefresh: (_worktreeId, _reason, _priority = 0, _executionHostId) => {},

  reportVisibleGitHubPRRefreshCandidates: async (worktreeIds, _generation) => {
    // Tracking the visible rows is harmless state; reporting them would start main's PR reads.
    set((s) =>
      sameIds(s.visibleReviewWorktreeIds, worktreeIds)
        ? s
        : { visibleReviewWorktreeIds: worktreeIds }
    )
  },

  bumpGitHubPRVisibleRefreshGeneration: () => {
    set((s) => ({ prVisibleRefreshGeneration: s.prVisibleRefreshGeneration + 1 }))
  }
})
