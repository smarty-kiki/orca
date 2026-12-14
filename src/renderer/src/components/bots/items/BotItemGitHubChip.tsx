import { useTranslate } from '@/i18n/use-translate'
import { getTaskPageGitHubWorkItemStateLabel } from '@/components/github/work-item-status'
import type { BotItemGitHubRow } from '../../../../../shared/bots/bot-item-link-rows'
import { BotItemChipButton } from './BotItemChipButton'
import { gitHubIcon, useOpenWeb } from './BotItemLinks'
import { checksLabel } from './bot-item-github-peek-content'

/** A PR chip: its state icon and title, opening the PR where the workspace card's link does; hover
 *  shows its state, checks and repo. */
export function BotItemGitHubChip({ row }: { row: BotItemGitHubRow }): React.JSX.Element {
  const t = useTranslate()
  const openWeb = useOpenWeb()
  const tip = [
    row.state
      ? getTaskPageGitHubWorkItemStateLabel({ type: 'pr', state: row.state }, t)
      : t('bots.items.link.notRead', 'Not read yet'),
    checksLabel(t, row.checks),
    row.repo
  ]
    .filter(Boolean)
    .join(' · ')
  const label = row.title ?? t('bots.items.link.pr', 'PR #{{number}}', { number: row.number })
  return (
    <BotItemChipButton
      icon={gitHubIcon(row)}
      label={label}
      suffix={row.title ? `#${row.number}` : null}
      tip={tip}
      onClick={(event) => openWeb(row.url, event)}
    />
  )
}
