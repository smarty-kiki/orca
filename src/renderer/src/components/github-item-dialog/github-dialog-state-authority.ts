import type { GitHubWorkItem } from '../../../../shared/github/work-items/work-item-types'
import type { GitHubRepositoryIdentity } from '../../../../shared/github/repositories/repository-identity'
import type { TaskSourceContext } from '../../../../shared/work-items/task-source-context'

/** GitHub dialogs live outside Tasks now, so there is no list snapshot a state hold could fence off. */
export function assertGitHubDialogStateAuthority(_args: {
  repoId: string
  itemId: string
  state: GitHubWorkItem['state']
  sourceContext?: TaskSourceContext | null
  ownerRepo?: GitHubRepositoryIdentity | null
}): { revert: () => boolean } {
  return { revert: () => true }
}
