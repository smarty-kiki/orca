import type React from 'react'
import { useCallback, useMemo } from 'react'
import { shouldForcePushWithLeaseForUpstream } from '../../../../../../shared/git/remotes/git-upstream-status'
import type { DropdownActionKind } from '../../../../../../shared/source-control/dropdown/source-control-dropdown-item-types'
import type { GitBranchCompareSummary } from '../../../../../../shared/git/diff/git-diff-compare-types'
import type {
  GitConflictOperation,
  GitUpstreamStatus
} from '../../../../../../shared/git/status/git-status-types'
import { isStageableStatusEntry } from '../../../../../../shared/source-control/listing/source-control-discard-all-sequence'
import { handleSourceControlCommitShortcut } from '../commit/commit-shortcut'
import type { SourceControlCommitAction } from '../commit/use-commit-action'
import type { SourceControlFileListing } from '../listing/use-file-listing'
import { resolveCommitAreaPrimaryAction } from '../primary-action'
import type { RemoteOpKind } from '../primary-action-types'
import type { SourceControlConflictAbort } from '../sync/use-conflict-abort'
import type { SourceControlRebaseContinue } from '../sync/use-rebase-continue'
import type { SourceControlRemoteActionRunner } from '../sync/use-remote-action-runner'
import type { SourceControlEntryGroups } from '../../../../../../shared/source-control/listing/source-control-section-order'
import { resolveDropdownItems } from './source-control-dropdown-items'
import type { SourceControlRebaseModel } from './base-rebase-state'

type CommitActionModelInputs = {
  grouped: SourceControlEntryGroups
  commitMessage: string
  unresolvedConflictCount: number
  isCommitting: boolean
  isRemoteOperationActive: boolean
  isAbortingOperation: boolean
  remoteStatus: GitUpstreamStatus | undefined
  inFlightRemoteOpKind: RemoteOpKind | null
  isRemoteOperationInAnotherWorktree: boolean
  branchSummary: GitBranchCompareSummary | null
  branchName: string
  conflictOperation: GitConflictOperation
  effectiveBaseRef: string | null
  rebaseMenu: Pick<
    SourceControlRebaseModel,
    'rebaseBehindCount' | 'rebaseBlockedByDirtyTree' | 'rebaseContinueState'
  >
  suppressPullAfterRebase: boolean
  handleCommit: SourceControlCommitAction['handleCommit']
  handleAbortMerge: SourceControlConflictAbort['handleAbortMerge']
  handleAbortRebase: SourceControlConflictAbort['handleAbortRebase']
  handleContinueRebase: SourceControlRebaseContinue['handleContinueRebase']
  handleStageAllPrimary: SourceControlFileListing['handleStageAllPrimary']
  runCompoundCommitAction: SourceControlRemoteActionRunner['runCompoundCommitAction']
  runRemoteAction: SourceControlRemoteActionRunner['runRemoteAction']
}

/** Commit/push primary action and dropdown dispatch; hosted-review faces are retired. */
export function useSourceControlCommitActionModel({
  grouped,
  commitMessage,
  unresolvedConflictCount,
  isCommitting,
  isRemoteOperationActive,
  isAbortingOperation,
  remoteStatus,
  inFlightRemoteOpKind,
  isRemoteOperationInAnotherWorktree,
  branchSummary,
  branchName,
  conflictOperation,
  effectiveBaseRef,
  rebaseMenu,
  suppressPullAfterRebase,
  handleCommit,
  handleAbortMerge,
  handleAbortRebase,
  handleContinueRebase,
  handleStageAllPrimary,
  runCompoundCommitAction,
  runRemoteAction
}: CommitActionModelInputs) {
  const hasUnstagedChanges = grouped.unstaged.length > 0 || grouped.untracked.length > 0
  const hasStageableChanges = useMemo(
    () =>
      grouped.unstaged.some(isStageableStatusEntry) ||
      grouped.untracked.some(isStageableStatusEntry),
    [grouped.unstaged, grouped.untracked]
  )
  const hasPartiallyStagedChanges = useMemo(() => {
    if (grouped.staged.length === 0 || grouped.unstaged.length === 0) {
      return false
    }
    const unstagedPaths = new Set(grouped.unstaged.map((entry) => entry.path))
    return grouped.staged.some((entry) => unstagedPaths.has(entry.path))
  }, [grouped.staged, grouped.unstaged])

  const primaryAction = resolveCommitAreaPrimaryAction({
    stagedCount: grouped.staged.length,
    hasUnstagedChanges,
    hasStageableChanges,
    hasPartiallyStagedChanges,
    hasMessage: commitMessage.trim().length > 0,
    hasUnresolvedConflicts: unresolvedConflictCount > 0,
    isCommitting,
    isRemoteOperationActive: isRemoteOperationActive || isAbortingOperation,
    upstreamStatus: remoteStatus,
    inFlightRemoteOpKind,
    isRemoteOperationInAnotherWorktree,
    branchCommitsAhead:
      branchSummary?.status === 'ready' ? (branchSummary.commitsAhead ?? 0) : undefined,
    hasCurrentBranch: Boolean(branchName),
    suppressPullAfterRebase
  })

  const { rebaseBehindCount, rebaseBlockedByDirtyTree, rebaseContinueState } = rebaseMenu
  const dropdownItems = useMemo(
    () =>
      resolveDropdownItems({
        stagedCount: grouped.staged.length,
        hasUnstagedChanges,
        hasStageableChanges,
        hasPartiallyStagedChanges,
        hasMessage: commitMessage.trim().length > 0,
        hasUnresolvedConflicts: unresolvedConflictCount > 0,
        isCommitting,
        isRemoteOperationActive: isRemoteOperationActive || isAbortingOperation,
        conflictOperation,
        upstreamStatus: remoteStatus,
        inFlightRemoteOpKind,
        branchCommitsAhead:
          branchSummary?.status === 'ready' ? (branchSummary.commitsAhead ?? 0) : undefined,
        hasCurrentBranch: Boolean(branchName),
        rebaseBaseRef: effectiveBaseRef,
        rebaseBehindCount,
        rebaseBlockedByDirtyTree,
        rebaseContinueReady: rebaseContinueState === 'ready',
        suppressPullAfterRebase,
        primaryActionKind: primaryAction.disabled ? undefined : primaryAction.kind
      }),
    [
      rebaseBehindCount,
      rebaseContinueState,
      rebaseBlockedByDirtyTree,
      suppressPullAfterRebase,
      primaryAction.disabled,
      primaryAction.kind,
      commitMessage,
      grouped.staged.length,
      hasStageableChanges,
      hasUnstagedChanges,
      hasPartiallyStagedChanges,
      isCommitting,
      conflictOperation,
      isAbortingOperation,
      isRemoteOperationActive,
      inFlightRemoteOpKind,
      branchSummary?.commitsAhead,
      branchSummary?.status,
      branchName,
      effectiveBaseRef,
      remoteStatus,
      unresolvedConflictCount
    ]
  )

  const handleActionInvoke = useCallback(
    (kind: DropdownActionKind): void => {
      switch (kind) {
        case 'commit':
          void handleCommit()
          return
        case 'commit_push':
          void runCompoundCommitAction('push')
          return
        case 'commit_sync':
          void runCompoundCommitAction('sync')
          return
        case 'abort_merge':
          void handleAbortMerge()
          return
        case 'abort_rebase':
          void handleAbortRebase()
          return
        case 'continue_rebase':
          void handleContinueRebase()
          return
        case 'push':
        case 'force_push':
        case 'pull':
        case 'fast_forward':
        case 'sync':
        case 'fetch':
        case 'publish':
        case 'rebase_base':
          void runRemoteAction(kind === 'rebase_base' ? 'rebase' : kind)
          break
        // Hosted-review creation is retired; these rows are no longer emitted.
        case 'create_pr':
        case 'push_create_pr':
      }
    },
    [
      handleCommit,
      handleAbortMerge,
      handleAbortRebase,
      handleContinueRebase,
      runCompoundCommitAction,
      runRemoteAction
    ]
  )

  // Stage is primary-only; the dropdown dispatcher accepts compound commit kinds instead.
  const handlePrimaryClick = useCallback((): void => {
    switch (primaryAction.kind) {
      case 'stage':
        void handleStageAllPrimary()
        return
      case 'push':
        // Force Push retains kind push in the primary model; dispatch the explicit force path.
        handleActionInvoke(
          shouldForcePushWithLeaseForUpstream(remoteStatus) ? 'force_push' : 'push'
        )
        return
      case 'commit':
      case 'pull':
      case 'sync':
      case 'publish':
        handleActionInvoke(primaryAction.kind)
        break
      // Hosted-review creation is retired, so these faces are never resolved.
      case 'create_pr':
      case 'create_pr_intent':
    }
  }, [handleActionInvoke, handleStageAllPrimary, primaryAction.kind, remoteStatus])

  const handleSourceControlKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>): void => {
      handleSourceControlCommitShortcut(event, primaryAction, handlePrimaryClick)
    },
    [handlePrimaryClick, primaryAction]
  )

  return {
    hasPartiallyStagedChanges,
    primaryAction,
    dropdownItems,
    handleActionInvoke,
    handlePrimaryClick,
    handleSourceControlKeyDown
  }
}

export type SourceControlCommitActionModel = ReturnType<typeof useSourceControlCommitActionModel>
