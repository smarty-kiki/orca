import { useCallback } from 'react'
import type { WorktreeCardSecondaryDetailsInputs } from './worktree-card-secondary-details-inputs'
import { openLinkedUrlInWorkspaceBrowser } from './worktree-card-linked-url-open'
import { usePromptCacheCountdownStartedAt } from '../activity/CacheTimer'
import { useIsWorktreePickingSendTarget } from '../activity/use-worktree-agent-send-targets'
import { useWorktreeAgentExpansionState } from '../activity/worktree-card-agents-expansion-state'
import { useWorktreeAgentRows } from '../activity/useWorktreeAgentRows'
import { useWorktreeBot } from '@/components/bots/use-worktree-bot'
import { selectBotsEnabled } from '@/lib/bots-enabled'
import { useAppStore } from '@/store'

export function useWorktreeCardSecondaryDetails({
  worktree,
  showStatus,
  showLinearIssue,
  showAutomation,
  showCli,
  showBot = true,
  showComment,
  showPorts,
  linearIssueDisplay,
  newCardStyle,
  newCardStyleV2,
  compactCards,
  cardDetails,
  agentActivityDisplayMode,
  workspacePorts,
  settings
}: WorktreeCardSecondaryDetailsInputs) {
  // Why: unread lives in the left status lane, so the Status toggle owns both the dot and unread emphasis.
  const showUnreadEmphasis = showStatus && worktree.isUnread
  const hoverLinearIssue = linearIssueDisplay
  const hoverReview = null
  const statusLaneReview = null
  const hoverComment = worktree.comment
  const metaLinearIssue = showLinearIssue ? hoverLinearIssue : null
  const metaReview = null
  const metaAutomationProvenance = showAutomation ? worktree.automationProvenance : null
  const metaCliProvenance = showCli ? worktree.cliProvenance : null
  const botsEnabled = useAppStore(selectBotsEnabled)
  const metaBot = useWorktreeBot(
    worktree,
    showBot && botsEnabled && settings?.botsEnabled !== false
  )
  const metaComment = showComment ? hoverComment : null
  const showInlineAgentList = cardDetails.inlineAgents
  const inlineAgentRows = useWorktreeAgentRows(
    worktree.id,
    newCardStyle || showInlineAgentList,
    worktree.hostId
  )
  const canFoldInV2 =
    newCardStyleV2 &&
    showInlineAgentList &&
    agentActivityDisplayMode === 'compact' &&
    inlineAgentRows.length > 0
  const { compactRootListExpanded } = useWorktreeAgentExpansionState(
    worktree.id,
    worktree.hostId,
    canFoldInV2
  )
  const pickingSendTarget = useIsWorktreePickingSendTarget(worktree.id, canFoldInV2)
  // Why: must match WorktreeCardAgentsGate's fold, which unfolds while picking a send target.
  const foldedInNewStyle = canFoldInV2 && !pickingSendTarget && !compactRootListExpanded
  const inlineAgentRowsVisible =
    showInlineAgentList &&
    agentActivityDisplayMode === 'compact' &&
    inlineAgentRows.length > 0 &&
    !foldedInNewStyle
  const showAggregateCacheTimer = !compactCards && !inlineAgentRowsVisible
  const openLinkedUrlInBrowser = useCallback(
    (url: string): void => void openLinkedUrlInWorkspaceBrowser(worktree.id, url),
    [worktree.id]
  )
  // Retired review links stay plain stored references: opening them is all the card offers now.
  const handleUnlinkReview = useCallback(async (): Promise<void> => {}, [])
  const hasPorts = showPorts && workspacePorts.length > 0
  const cacheStartedAt = usePromptCacheCountdownStartedAt(worktree.id, showAggregateCacheTimer)
  // Reuse subscribed card settings to avoid another per-card listener on every store write.
  const cacheTtlMs = showAggregateCacheTimer ? (settings?.promptCacheTtlMs ?? 0) : 0

  return {
    showUnreadEmphasis,
    hoverLinearIssue,
    hoverReview,
    statusLaneReview,
    hoverComment,
    metaLinearIssue,
    metaReview,
    metaAutomationProvenance,
    metaCliProvenance,
    metaBot,
    metaComment,
    showInlineAgentList,
    inlineAgentRows,
    handleOpenIssueInBrowser: openLinkedUrlInBrowser,
    handleUnlinkReview,
    hasDetails: false,
    hasPorts,
    cacheStartedAt,
    cacheTtlMs
  }
}
