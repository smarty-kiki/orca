import type { AppState } from '@/store/types'
import type { Repo } from '../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../shared/worktree/types'
import type { HostedReviewInfo } from '../../../../shared/source-control/hosted-review/hosted-review-contracts'

type WorktreeChecksReviewIndexArgs = {
  worktrees: readonly Worktree[]
  repoByHostIdentity: ReadonlyMap<string, Repo>
  prCache: unknown
  hostedReviewCache: unknown
  settings: AppState['settings']
}

// Pull-request/checks review lookups are retired, so the palette has no review metadata to index.
export function buildWorktreeChecksReviewIndex(
  _args: WorktreeChecksReviewIndexArgs
): Map<Worktree, HostedReviewInfo | null> {
  return new Map()
}
