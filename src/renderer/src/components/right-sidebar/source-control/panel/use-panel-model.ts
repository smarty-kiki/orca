import { useGitHistoryCommitActions } from '../sync/use-git-history-commit-actions'
import { useSourceControlCommitFlows } from '../commit/use-commit-flows'
import { useSourceControlDiscardConfirmation } from '../commit/use-discard-confirmation'
import { useSourceControlEntryMutations } from '../commit/use-entry-mutations'
import { useSourceControlNoteOpening } from '../notes/use-note-opening'
import { useSourceControlUpstreamStatusFetch } from '../sync/use-upstream-status-fetch'
import { useRebaseAutoStashProbe } from '../sync/use-rebase-auto-stash-probe'
import { useOrcaRebaseMarker } from '../sync/use-orca-rebase-marker'
import { resolveSourceControlRebaseModel } from './base-rebase-state'
import { useChangeScopeSync } from './use-change-scope-sync'
import { useSourceControlPanelFoundation } from './use-panel-foundation'
import { useSourceControlCommitActionModel } from './use-source-control-commit-action-model'

export function useSourceControlPanelModel() {
  const foundation = useSourceControlPanelFoundation()
  const commitFlows = useSourceControlCommitFlows(foundation)
  const {
    activeRepoTarget,
    activeWorktree,
    activeWorktreeId,
    branchEntries,
    branchName,
    branchSummary,
    clearSelection,
    commitMessage,
    compareBaseRef,
    conflictOperation,
    effectiveBaseRef,
    entries,
    grouped,
    handleOpenDiff,
    handleStageAllPrimary,
    inFlightRemoteOpKind,
    isRemoteOperationInAnotherWorktree,
    isAbortingOperation,
    isBranchVisible,
    isCommitting,
    isExecutingBulk,
    isFolder,
    isRemoteOperationActive,
    openCommittedDiff,
    refreshActiveGitStatusAfterMutation,
    remoteStatus,
    rebaseStop,
    rebaseStopInspectFailure,
    activeGitStatusHead,
    rebaseAutoStash,
    resolveSplitTargetGroupId,
    setIsExecutingBulk,
    sourceControlRef,
    unresolvedConflicts,
    worktreePath
  } = foundation
  const suppressPullAfterRebase = useOrcaRebaseMarker({
    branchName,
    operationStore: foundation.operationStore,
    orcaRebase: foundation.orcaRebase,
    remoteStatus
  })
  const {
    handleAbortMerge,
    handleAbortRebase,
    handleCommit,
    handleContinueRebase,
    runCompoundCommitAction,
    runRemoteAction
  } = commitFlows

  const rebaseModel = resolveSourceControlRebaseModel({
    summary: branchSummary,
    compareBaseRef,
    effectiveBaseRef,
    conflictOperation,
    unresolvedConflictCount: unresolvedConflicts.length,
    hasTrackedChanges: grouped.staged.length > 0 || grouped.unstaged.length > 0,
    rebaseAutoStash,
    rebaseStop,
    rebaseStopInspectFailure,
    statusHead: activeGitStatusHead,
    isBusy: isCommitting || isRemoteOperationActive || isAbortingOperation
  })
  const commitActionModel = useSourceControlCommitActionModel({
    grouped,
    commitMessage,
    unresolvedConflictCount: unresolvedConflicts.length,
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
    rebaseMenu: rebaseModel,
    suppressPullAfterRebase,
    handleCommit,
    handleAbortMerge,
    handleAbortRebase,
    handleContinueRebase,
    handleStageAllPrimary,
    runCompoundCommitAction,
    runRemoteAction
  })
  useRebaseAutoStashProbe({
    activeRepoTarget,
    activeWorktreeId,
    operationStore: foundation.operationStore,
    shouldProbe: rebaseModel.shouldProbeRebaseAutoStash,
    worktreePath
  })
  useSourceControlUpstreamStatusFetch({
    activeRepoTarget,
    activeWorktree,
    activeWorktreeId,
    fetchUpstreamStatus: foundation.fetchUpstreamStatus,
    isBranchVisible,
    isFolder,
    worktreePath
  })
  const gitHistoryCommitActions = useGitHistoryCommitActions({
    activeWorktreeId,
    worktreePath,
    activeRepoTarget,
    resolveSplitTargetGroupId
  })
  const retryCommitScopeFiles = useChangeScopeSync({
    changeScope: foundation.changeScope,
    setChangeScope: foundation.setChangeScope,
    setCommitScopeFiles: foundation.setCommitScopeFiles,
    gitHistoryState: foundation.gitHistoryState,
    statusHead: foundation.activeGitStatusHead ?? null,
    loadCommitFiles: gitHistoryCommitActions.loadCommitFiles
  })
  const noteOpening = useSourceControlNoteOpening({
    activeWorktreeId,
    worktreePath,
    entries,
    branchEntries,
    branchSummary,
    handleOpenDiff,
    openCommittedDiff,
    sourceControlRef
  })
  const entryMutations = useSourceControlEntryMutations({
    activeRepoTarget,
    activeWorktreeId,
    worktreePath,
    refreshActiveGitStatusAfterMutation
  })
  const discardConfirmation = useSourceControlDiscardConfirmation({
    activeRepoTarget,
    activeWorktreeId,
    worktreePath,
    grouped,
    isExecutingBulk,
    setIsExecutingBulk,
    clearSelection,
    discardMany: entryMutations.discardMany,
    discardSingle: entryMutations.discardSingle,
    refreshActiveGitStatusAfterMutation
  })

  return {
    ...foundation,
    ...commitFlows,
    ...commitActionModel,
    baseRebaseState: rebaseModel.baseRebaseState,
    ...gitHistoryCommitActions,
    ...noteOpening,
    ...entryMutations,
    ...discardConfirmation,
    retryCommitScopeFiles
  }
}

export type SourceControlPanelModel = ReturnType<typeof useSourceControlPanelModel>
