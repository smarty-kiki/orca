import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { AppState } from '@/store/types'
import type { WorktreeCardPrDisplay } from './worktree-card-pr-display'

type FolderWorkspaceCardPrDisplayArgs = {
  /** The folder workspace's host identity (getFolderWorkspaceHostIdentity). */
  folderIdentity: string
  /** selectSidebarChildrenByParentIdentity */
  childrenByParentIdentity: ReadonlyMap<string, readonly Worktree[]>
  repoMap: ReadonlyMap<string, Repo>
  hostedReviewCache: AppState['hostedReviewCache'] | null
  prCache: AppState['prCache'] | null
  settings?: AppState['settings']
}

/** A folder row draws no review mark: Orca no longer reviews pull/merge requests. */
export function getFolderWorkspaceCardPrDisplay(
  _args: FolderWorkspaceCardPrDisplayArgs
): WorktreeCardPrDisplay | null {
  return null
}
