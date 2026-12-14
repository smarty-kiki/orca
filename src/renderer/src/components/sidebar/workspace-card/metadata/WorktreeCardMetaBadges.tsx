import React from 'react'
import { CalendarClock, Link2, SquareTerminal, StickyNote } from 'lucide-react'
import { cn } from '@/lib/class-names'
import { LinearIcon } from '@/components/icons/LinearIcon'
import { MetaIconBadge } from './WorktreeCardMetadataControls'
import type {
  WorktreeCardMetaBadgesProps,
  WorktreeCardMetaBadgesRootProps
} from './worktree-card-meta-types'
import { useTranslate } from '@/i18n/use-translate'
import { BotAvatar } from '@/components/bots/BotAvatar'

export function hasComment(comment: string | null): boolean {
  return (comment ?? '').trim().length > 0
}

export function hasWorktreeCardDetails({
  linkedItemCount = 0,
  linearIssue,
  review,
  comment,
  automationProvenance,
  cliProvenance,
  bot
}: WorktreeCardMetaBadgesProps): boolean {
  return Boolean(
    linkedItemCount > 0 ||
    linearIssue ||
    review ||
    hasComment(comment) ||
    automationProvenance ||
    cliProvenance ||
    bot
  )
}

export const WorktreeCardMetaBadges = React.forwardRef<
  HTMLDivElement,
  WorktreeCardMetaBadgesRootProps
>(function WorktreeCardMetaBadges(
  {
    linkedItemCount = 0,
    referenceItems,
    linearIssue,
    review,
    comment,
    automationProvenance,
    cliProvenance,
    bot,
    wrapLinear,
    className,
    ...props
  },
  ref
): React.JSX.Element | null {
  const t = useTranslate()
  if (
    !hasWorktreeCardDetails({
      linkedItemCount,
      linearIssue,
      review,
      comment,
      automationProvenance,
      cliProvenance,
      bot
    })
  ) {
    return null
  }

  const linearItems = referenceItems?.filter((item) => item.provider === 'linear') ?? []

  // Why: the lone Linear icon opens its details hover, so keyboard focus must reach it too.
  const linearTrigger = (identifier: string | undefined, badge: React.ReactNode) => (
    <span
      role="img"
      tabIndex={0}
      aria-label={t(
        'auto.components.sidebar.WorktreeCardMeta.b105fd3057',
        'Linked Linear {{value0}}',
        { value0: identifier }
      )}
      className="inline-flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {badge}
    </span>
  )
  const loneLinearItem = linearItems[0]
  const linearBadge = linearIssue ? (
    <MetaIconBadge
      label={t('auto.components.sidebar.WorktreeCardMeta.b105fd3057', 'Linked Linear {{value0}}', {
        value0: linearIssue.identifier
      })}
    >
      <LinearIcon className="text-muted-foreground" />
    </MetaIconBadge>
  ) : null
  const attachmentLinearIdentifier = loneLinearItem?.identifier ?? loneLinearItem?.linearIdentifier
  // Stored Linear links and the workspace's linked issue share the one retired Linear icon.
  const effectiveLinearBadge =
    linearBadge ??
    (attachmentLinearIdentifier ? (
      <MetaIconBadge
        label={t(
          'auto.components.sidebar.WorktreeCardMeta.b105fd3057',
          'Linked Linear {{value0}}',
          { value0: attachmentLinearIdentifier }
        )}
      >
        <LinearIcon className="text-muted-foreground" />
      </MetaIconBadge>
    ) : null)

  return (
    // Radix asChild needs trigger props/ref forwarded to the DOM node for attachment-only hover.
    <div
      ref={ref}
      {...props}
      className={cn('ml-auto flex shrink-0 items-center gap-1 pr-1.5', className)}
      aria-label={t('auto.components.sidebar.WorktreeCardMeta.3e65e11cc6', 'Workspace metadata')}
    >
      {linkedItemCount > 0 && !referenceItems?.length && !linearIssue && !review ? (
        <MetaIconBadge
          label={t('workspace.links.showLinked', 'Show {{count}} linked reviews and tasks', {
            count: linkedItemCount,
            defaultValue_one: 'Show {{count}} linked review or task'
          })}
        >
          <Link2 />
        </MetaIconBadge>
      ) : null}
      {hasComment(comment) && (
        <MetaIconBadge
          label={t('auto.components.sidebar.WorktreeCardMeta.fe075cb851', 'Workspace notes')}
        >
          <StickyNote className="text-muted-foreground" />
        </MetaIconBadge>
      )}
      {automationProvenance && (
        <MetaIconBadge
          label={t(
            'auto.components.sidebar.WorktreeCardMeta.automationCreated',
            'Created by automation'
          )}
        >
          <CalendarClock className="text-muted-foreground" />
        </MetaIconBadge>
      )}
      {bot && (
        <MetaIconBadge label={t('bots.workspaces.madeBy', 'Made by {{name}}', { name: bot.name })}>
          <BotAvatar bot={bot} className="size-3.5 rounded-sm border-0 text-[9px]" />
        </MetaIconBadge>
      )}
      {/* A bot's worker makes its workspaces through the CLI, so the bot is the origin worth showing. */}
      {cliProvenance && !bot && (
        <MetaIconBadge
          label={t('auto.components.sidebar.WorktreeCardMeta.cliCreated', 'Created by Orca CLI')}
        >
          <SquareTerminal className="text-muted-foreground" />
        </MetaIconBadge>
      )}
      {effectiveLinearBadge
        ? wrapLinear
          ? wrapLinear(
              linearTrigger(
                loneLinearItem?.identifier ??
                  loneLinearItem?.linearIdentifier ??
                  linearIssue?.identifier,
                effectiveLinearBadge
              ),
              loneLinearItem ?? null
            )
          : effectiveLinearBadge
        : null}
    </div>
  )
})
