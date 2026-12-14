import type { TaskFolderMemberCheckout } from '../../../../../../shared/project/task-folder/task-folder-types'
import type { MultiRepoRepositoryStatus } from '../../../../../../shared/project/source-control/multi-repo-source-control-types'

type TaskFolderPrStatusBadgeProps = {
  repositories: readonly MultiRepoRepositoryStatus[]
  members: readonly TaskFolderMemberCheckout[]
  onPushAndPr?: (rootPath: string, displayName: string) => void
}

/** Provider pull-request status is retired; keeping the export lets folder cards omit the badge silently. */
export function TaskFolderPrStatusBadge(_props: TaskFolderPrStatusBadgeProps): null {
  return null
}
