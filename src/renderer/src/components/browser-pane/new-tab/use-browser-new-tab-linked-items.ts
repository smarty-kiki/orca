import { useMemo } from 'react'
import type { Repo } from '../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../shared/worktree/types'
import {
  getWorkspaceLinkedItemRows,
  type WorkspaceLinkedItemRow
} from '@/lib/workspace/attachments/workspace-linked-item-rows'

export function useBrowserNewTabLinkedItems(
  worktree: Worktree,
  _repo: Repo | undefined
): WorkspaceLinkedItemRow[] {
  return useMemo(() => getWorkspaceLinkedItemRows(worktree), [worktree])
}
