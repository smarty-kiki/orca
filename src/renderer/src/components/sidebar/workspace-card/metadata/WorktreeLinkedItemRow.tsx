import React from 'react'
import { ExternalLink, GitPullRequest, Ticket, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import type { WorkspaceAttachment, Worktree } from '../../../../../../shared/worktree/types'
import {
  workspaceAttachmentLabel,
  workspaceAttachmentProviderLabel
} from './worktree-attachment-editing'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'

type Props = {
  item: WorkspaceAttachment
  workspace?: Worktree
  disabled: boolean
  onRemove: () => void
}

export function WorktreeLinkedItemRow({
  item,
  workspace,
  disabled,
  onRemove
}: Props): React.JSX.Element {
  const t = useTranslate()
  const label = workspaceAttachmentLabel(item)
  const provider = workspaceAttachmentProviderLabel(item)
  return (
    <div data-workspace-linked-item="" className="flex min-h-8 min-w-0 items-center gap-1 py-1">
      {item.type === 'issue' ? (
        <Ticket className="size-3.5 shrink-0 text-muted-foreground" />
      ) : (
        <GitPullRequest className="size-3.5 shrink-0 text-muted-foreground" />
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex min-w-0 flex-1 items-baseline gap-2 text-xs">
            <span className="shrink-0 font-medium">{label}</span>
            {item.title ? (
              <span className="truncate text-muted-foreground">{item.title}</span>
            ) : null}
            <span className="sr-only">{provider}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm">
          <p>{item.title || label}</p>
          <p>
            {label} · {provider}
          </p>
        </TooltipContent>
      </Tooltip>
      {item.url ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={t('workspace.links.openItem', 'Open {{label}}', { label })}
          onClick={(event) => openAppHttpLink(item.url ?? '', { worktreeId: workspace?.id, event })}
        >
          <ExternalLink className="size-3" />
        </Button>
      ) : null}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            disabled={disabled}
            aria-label={t('workspace.links.unlinkItem', 'Unlink {{label}}', { label })}
            onClick={onRemove}
          >
            <X className="size-3" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{t('workspace.links.unlink', 'Unlink from workspace')}</TooltipContent>
      </Tooltip>
    </div>
  )
}
