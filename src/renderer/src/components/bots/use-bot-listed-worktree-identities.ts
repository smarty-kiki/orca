import type { Worktree } from '../../../../shared/worktree/types'

const NONE: ReadonlySet<string> = new Set()

/** Bots retired: no bot-owned worktrees are hidden from their project list. */
export function useBotListedWorktreeIdentities(): ReadonlySet<string> {
  return NONE
}

export type { Worktree }
