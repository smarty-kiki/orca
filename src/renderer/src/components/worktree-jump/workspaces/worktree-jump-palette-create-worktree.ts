import { isWorktreePaletteCreateActivationAllowed } from '@/lib/workspace/search/worktrees/worktree-palette-create-action'
import type { WorktreeJumpPaletteCreateWorktreeInput } from './worktree-jump-palette-create-worktree-input'

export function createWorktreeJumpPaletteWorktreeHandler({
  closeModal,
  createWorktreeName,
  liveQueryRef,
  openModal,
  prefetchCreateWorkspaceBaseForComposer,
  recordFeatureInteraction,
  selectionMovedByUserRef,
  skipRestoreFocusRef
}: WorktreeJumpPaletteCreateWorktreeInput): () => void {
  return () => {
    const trimmed = createWorktreeName.trim()
    if (liveQueryRef.current.trim() !== trimmed) {
      return
    }
    if (
      !isWorktreePaletteCreateActivationAllowed({
        hasTaskUrlIntent: false,
        hasCreateName: trimmed.length > 0,
        selectionMovedByUser: selectionMovedByUserRef.current
      })
    ) {
      return
    }
    skipRestoreFocusRef.current = true
    prefetchCreateWorkspaceBaseForComposer(undefined)
    closeModal()
    recordFeatureInteraction('cmd-j-create-workspace')
    queueMicrotask(() =>
      openModal('new-workspace-composer', {
        ...(trimmed ? { prefilledName: trimmed } : {}),
        telemetrySource: 'command_palette'
      })
    )
  }
}
