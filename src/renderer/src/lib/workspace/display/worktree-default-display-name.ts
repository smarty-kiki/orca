import { branchName } from '@/lib/source-control/branches/branch-name'
import { basename } from '@/lib/path'
import type { Worktree } from '../../../../../shared/worktree/types'

type WorktreeDisplayNameSource = Pick<Worktree, 'displayName' | 'branch' | 'path'> & {
  isMainWorktree?: boolean
}

/** Folder/partially hydrated rows can lack the required branch field; route render/search reads here because branchName throws on undefined. */
export function resolveWorktreeBranchLabel(worktree: Pick<Worktree, 'branch'>): string {
  return typeof worktree.branch === 'string' ? branchName(worktree.branch) : ''
}

/** Mirror main’s mergeWorktree fallback: nonblank custom name → main folder → branch → folder. Clearing a custom name can leave required displayName undefined (crash a1f81ea1). */
export function resolveWorktreeDisplayName(worktree: WorktreeDisplayNameSource): string {
  const custom = typeof worktree.displayName === 'string' ? worktree.displayName.trim() : ''
  if (custom) {
    return custom
  }

  const folder = typeof worktree.path === 'string' ? basename(worktree.path).trim() : ''
  if (worktree.isMainWorktree && folder) {
    return folder
  }

  const branch = resolveWorktreeBranchLabel(worktree).trim()
  if (branch) {
    return branch
  }

  return folder
}
