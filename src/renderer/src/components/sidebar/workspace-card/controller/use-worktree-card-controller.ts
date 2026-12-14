import { useCallback, useState } from 'react'
import { getReadonlyWorkspaceAttachments } from '../../../../../../shared/workspace-attachments/workspace-attachments'
import { summarizeWorkspaceReviewChecks } from '../../../../../../shared/workspace-attachments/workspace-review-checks'
import { canShowWorkspaceDeleteQuickAction } from '../../workspace-actions/deletion/workspace-delete-quick-action'
import { useWorktreeCardDetailsHoverControl } from '../details/worktree-card-details-hover-state'
import type { ResolvedWorktreeCardProps } from './worktree-card-model'
import { useWorktreeCardActivationActions } from './use-worktree-card-activation-actions'
import { useWorktreeCardFoundation } from './use-worktree-card-foundation'
import { useWorktreeCardLinkedDetails } from '../details/use-worktree-card-linked-details'
import { useWorktreeCardReviewDetails } from '../details/use-worktree-card-review-details'
import { useWorktreeCardSecondaryDetails } from '../details/use-worktree-card-secondary-details'
import { useWorktreeCardWorkspaceActions } from './use-worktree-card-workspace-actions'
import { useAutoNameFailure } from '../identity/use-auto-name-failure'

export function useWorktreeCardController(props: ResolvedWorktreeCardProps) {
  const { worktree, repo, compactLine, renameRowKey } = props
  const foundation = useWorktreeCardFoundation({ worktree, repo, compactLine, renameRowKey })
  const review = useWorktreeCardReviewDetails({
    worktree,
    repo,
    settings: foundation.settings,
    hasProjectGroups: foundation.hasProjectGroups,
    cardProps: foundation.cardProps,
    newCardStyle: foundation.newCardStyle
  })
  const linked = useWorktreeCardLinkedDetails({
    worktree,
    newCardStyle: foundation.newCardStyle,
    deleteState: foundation.deleteState,
    branch: review.branch,
    linearIssueEntry: review.linearIssueEntry,
    linearIssueFallbackEntry: review.linearIssueFallbackEntry
  })

  // A bot's worker line on a disconnected server can't know its live state, so it shows none.
  const showStatus =
    foundation.cardProps.includes('status') && !(compactLine && foundation.isRuntimeDisconnected)
  const {
    linearIssue: showLinearIssue,
    pr: showPR,
    automation: showAutomation,
    cli: showCli,
    comment: showComment,
    ports: showPorts
  } = foundation.cardDetails
  // Why: PR focused (v1) draws the PR in its status lane, so the Status toggle owns its refresh.
  const detailsHoverControl = useWorktreeCardDetailsHoverControl()
  // Counted: a card's PR and Linear icon hovers each read reference details while open.
  const [, setOpenReferenceHovers] = useState(0)
  const reportReferenceHoverOpen = useCallback(
    (open: boolean) => setOpenReferenceHovers((count) => Math.max(0, count + (open ? 1 : -1))),
    []
  )
  const { closeHover } = detailsHoverControl
  const { setTitleRenaming: setFoundationTitleRenaming } = foundation
  // The details hover stays mounted (held shut) while renaming; close it so it can't reopen when the rename ends.
  const setTitleRenaming = useCallback(
    (renaming: boolean) => {
      if (renaming) {
        closeHover()
      }
      setFoundationTitleRenaming(renaming)
    },
    [closeHover, setFoundationTitleRenaming]
  )
  const autoNameFailure = useAutoNameFailure({
    worktreeId: worktree.id,
    executionHostId: worktree.hostId,
    error: worktree.firstAgentMessageRenameError || undefined
  })
  // Review details lookup was retired with the PR review surface; stored links still summarize.
  const referenceDetails: Readonly<Record<string, undefined>> = {}
  const reviewChecks = summarizeWorkspaceReviewChecks(
    getReadonlyWorkspaceAttachments(worktree),
    referenceDetails
  )

  const activation = useWorktreeCardActivationActions({
    worktree,
    repo,
    affiliateListMode: props.affiliateListMode,
    onSelectionGesture: props.onSelectionGesture,
    isActive: props.isActive,
    activationRowKey: props.activationRowKey,
    onActivate: props.onActivate,
    onWorktreeCardClick: props.onWorktreeCardClick,
    onImmediateActivate: props.onImmediateActivate,
    isDeleting: linked.isDeleting,
    isSshDisconnected: foundation.isSshDisconnected,
    updateWorktreeMeta: foundation.updateWorktreeMeta,
    setWorkspaceUnreadByUser: foundation.setWorkspaceUnreadByUser,
    openModal: foundation.openModal
  })

  // Why: delete is destructive, so it only appears while holding Option/Alt, not in the ordinary hover chrome.
  const showDeleteQuickAction =
    !props.affiliateListMode &&
    canShowWorkspaceDeleteQuickAction({
      deleteModifierPressed: linked.deleteModifierPressed,
      isDeleting: linked.isDeleting,
      isMainWorktree: worktree.isMainWorktree,
      isRuntimeUnreachable: foundation.isRuntimeDisconnected || foundation.isRuntimeKnownUnreachable
    })
  const workspaceActions = useWorktreeCardWorkspaceActions({
    worktree,
    lineageChildCount: props.lineageChildCount,
    lineageCollapsed: props.lineageCollapsed,
    onLineageToggle: props.onLineageToggle,
    isMultiSelected: props.isMultiSelected,
    selectedWorktrees: props.selectedWorktrees,
    onCardDragStart: props.onCardDragStart,
    onCardDragEnd: props.onCardDragEnd,
    onContextMenuSelect: props.onContextMenuSelect,
    folderWorkspaceId: review.folderWorkspaceId,
    isDeleting: linked.isDeleting,
    showDeleteQuickAction
  })

  const secondary = useWorktreeCardSecondaryDetails({
    worktree,
    repo,
    showStatus,
    showLinearIssue,
    showAutomation,
    // A line under its bot: the bot's avatar and its worker's CLI mark only repeat the section.
    showCli: showCli && !compactLine,
    showBot: !compactLine,
    showComment,
    showPorts,
    linearIssue: linked.linearIssue,
    linearIssueDisplay: linked.linearIssueDisplay,
    newCardStyle: foundation.newCardStyle,
    newCardStyleV2: foundation.newCardStyleV2,
    compactCards: foundation.compactCards,
    cardDetails: foundation.cardDetails,
    agentActivityDisplayMode: foundation.agentActivityDisplayMode,
    workspacePorts: foundation.workspacePorts,
    updateWorktreeMeta: foundation.updateWorktreeMeta,
    settings: foundation.settings
  })

  return {
    ...props,
    ...foundation,
    ...review,
    ...linked,
    setTitleRenaming,
    detailsHoverControl,
    reportReferenceHoverOpen,
    autoNameFailure,
    referenceDetails,
    reviewChecks,
    showStatus,
    showLinearIssue,
    showPR,
    showAutomation,
    showCli,
    showComment,
    showPorts,
    ...activation,
    showDeleteQuickAction,
    ...workspaceActions,
    ...secondary
  }
}

export type WorktreeCardController = ReturnType<typeof useWorktreeCardController>
