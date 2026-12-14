import React from 'react'
import { Unlink } from 'lucide-react'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'
import type { Worktree } from '../../../../../../shared/worktree/types'

/** Unlinking moves the workspace back to its project. */
export function WorktreeRemoveParentMenuItem({
  worktree: _worktree,
  onSelect,
  disabled
}: {
  worktree: Pick<Worktree, 'id' | 'hostId'>
  onSelect: () => void
  disabled: boolean
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <DropdownMenuItem onSelect={onSelect} disabled={disabled}>
      <Unlink className="size-3.5" />
      {t('auto.components.sidebar.WorktreeContextMenu.579b1a8e61', 'Remove from Parent')}
    </DropdownMenuItem>
  )
}
