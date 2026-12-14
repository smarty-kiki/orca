import type { WorktreeJumpPaletteLocalState } from '../state/use-worktree-jump-palette-local-state'
import type { WorktreeJumpPaletteStoreState } from '../state/use-worktree-jump-palette-store-state'
import type { WorktreeJumpPaletteQuickActions } from './use-worktree-jump-palette-quick-actions'

export type WorktreeJumpPaletteCreateWorktreeInput = Pick<
  WorktreeJumpPaletteStoreState,
  'closeModal' | 'openModal' | 'recordFeatureInteraction'
> &
  Pick<
    WorktreeJumpPaletteLocalState,
    'createWorktreeName' | 'liveQueryRef' | 'selectionMovedByUserRef' | 'skipRestoreFocusRef'
  > &
  Pick<WorktreeJumpPaletteQuickActions, 'prefetchCreateWorkspaceBaseForComposer'>
