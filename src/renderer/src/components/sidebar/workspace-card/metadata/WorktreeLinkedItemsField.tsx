import { WorktreeLinkedItemRow } from './WorktreeLinkedItemRow'
import { useTranslate } from '@/i18n/use-translate'
import React from 'react'
import { Link2 } from 'lucide-react'
import { Label } from '@/components/ui/label'
import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { WorkspaceAttachment, Worktree } from '../../../../../../shared/worktree/types'
import { getWorkspaceAttachmentKey } from '../../../../../../shared/workspace-attachments/workspace-attachment-normalization'
import type { AttachmentInputKind } from './worktree-attachment-editing'

type Props = {
  items: readonly WorkspaceAttachment[]
  onItemsChange: (items: WorkspaceAttachment[]) => void
  onSave: () => void
  repo?: Repo
  workspace?: Worktree
  isFolderWorkspace?: boolean
  inputRef: React.RefObject<HTMLInputElement | null>
  initialKind: AttachmentInputKind
  initialInput?: string
  disabled: boolean
}

export function WorktreeLinkedItemsField({
  items,
  onItemsChange,
  workspace,
  disabled
}: Props): React.JSX.Element {
  const t = useTranslate()
  const remove = (key: string): void => {
    onItemsChange(items.filter((item) => getWorkspaceAttachmentKey(item) !== key))
  }
  const groups = [
    {
      label: t('workspace.links.reviews', 'Reviews'),
      items: items.filter((item) => item.type !== 'issue')
    },
    {
      label: t('workspace.links.tasks', 'Issues & tasks'),
      items: items.filter((item) => item.type === 'issue')
    }
  ].filter((group) => group.items.length > 0)

  return (
    <div className="space-y-3" data-workspace-linked-items="">
      <div className="flex items-center justify-between gap-2">
        <Label>{t('workspace.links.title', 'Linked work')}</Label>
        <span className="text-xs text-muted-foreground">
          {t('workspace.links.linkedCount', '{{count}} linked', {
            count: items.length,
            defaultValue_one: '{{count}} linked'
          })}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="flex items-center gap-2 py-2 text-xs text-muted-foreground">
          <Link2 className="size-4 shrink-0" />
          <span>
            {t('workspace.links.empty', 'Keep every review and task for this workspace together.')}
          </span>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {group.label} · {group.items.length}
              </p>
              <div className="divide-y divide-border">
                {group.items.map((item) => {
                  const key = getWorkspaceAttachmentKey(item)
                  return (
                    <WorktreeLinkedItemRow
                      key={key}
                      item={item}
                      workspace={workspace}
                      disabled={disabled}
                      onRemove={() => remove(key)}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
