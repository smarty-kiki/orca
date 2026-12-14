import type { AppState } from '@/store/types'

export type WorktreeListReviewCacheState = Pick<
  AppState,
  'folderWorkspaces' | 'settings' | 'worktreeCardsIntroChoice'
>

export type WorktreeListReviewCacheInputs = {
  prCache: null
  hostedReviewCache: null
}

/** PR and hosted-review caches are retired; the list keeps the shape with empty values. */
export const EMPTY_WORKTREE_LIST_REVIEW_CACHE_INPUTS: WorktreeListReviewCacheInputs = Object.freeze(
  {
    prCache: null,
    hostedReviewCache: null
  }
)

export function selectWorktreeListReviewCacheInputs(
  _state: WorktreeListReviewCacheState
): WorktreeListReviewCacheInputs {
  return EMPTY_WORKTREE_LIST_REVIEW_CACHE_INPUTS
}
