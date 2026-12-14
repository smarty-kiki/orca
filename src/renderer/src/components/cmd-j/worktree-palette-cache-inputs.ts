import type { AppState } from '@/store/types'

export type WorktreePaletteCacheInputs = {
  prCache: null
  hostedReviewCache: null
}

export const EMPTY_WORKTREE_PALETTE_CACHE_INPUTS: WorktreePaletteCacheInputs = Object.freeze({
  prCache: null,
  hostedReviewCache: null
})

// Pull-request/checks review caches are retired; keep the shape so callers can pass nulls through.
export function selectWorktreePaletteCacheInputs(
  _state: Pick<AppState, 'settings'>,
  _active: boolean
): WorktreePaletteCacheInputs {
  return EMPTY_WORKTREE_PALETTE_CACHE_INPUTS
}
