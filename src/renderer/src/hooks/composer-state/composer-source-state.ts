import { useCallback } from 'react'
import type { ComposerTargetState } from './composer-target-state-contract'
import type { ComposerExternalSyncState } from './composer-external-sync-contract'
import type { ComposerSourceState } from './composer-source-state-contract'
import { useComposerAttachmentDropState } from './attachments/composer-attachment-drop-state'
import { useTargetChangeActions } from './workspace-target/target-change-actions'
import { useProjectTargetActions } from './workspace-target/project-target-actions'
import { useBranchStartPointActions } from './workspace-start-point/branch-start-point-actions'
import { useComposerNavigationActions } from './card-projection/composer-navigation-actions'

export function useComposerSourceState(
  target: ComposerTargetState,
  _external: ComposerExternalSyncState
): ComposerSourceState {
  const { setName } = target.sourceContextState
  const { setBranchNameOverride } = target.workspaceIdentityState

  const handleNameValueChange = useCallback(
    (nextName: string): void => {
      setName(nextName)
    },
    [setName]
  )

  const handleBranchNameOverrideChange = useCallback(
    (value: string | undefined): void => {
      setBranchNameOverride(value?.trim() || undefined)
    },
    [setBranchNameOverride]
  )

  const sourceIdentityActions = { handleNameValueChange, handleBranchNameOverrideChange }
  const attachmentDropState = useComposerAttachmentDropState(target)
  const targetChangeActions = useTargetChangeActions({
    baseBranch: target.workspaceIdentityState.baseBranch,
    branchAutoNameRef: target.asyncComposerState.branchAutoNameRef,
    folderSourceRepos: target.runtimeTargetSelection.folderSourceRepos,
    hostOptions: target.composerTargetStore.hostOptions,
    projectHostSetupOptions: target.runtimeTargetSelection.projectHostSetupOptions,
    repoId: target.initialTargetState.repoId,
    selectedRepoProjectId: target.runtimeTargetSelection.selectedRepoProjectId,
    setBaseBranch: target.workspaceIdentityState.setBaseBranch,
    setBranchNameOverride: target.workspaceIdentityState.setBranchNameOverride,
    setBranchNameOverridePreservesNameEdits:
      target.workspaceIdentityState.setBranchNameOverridePreservesNameEdits,
    setProjectError: target.initialTargetState.setProjectError,
    setRepoId: target.sourceContextState.setRepoId,
    setReuseEligibleBranch: target.workspaceIdentityState.setReuseEligibleBranch,
    setReuseSelectedBranch: target.workspaceIdentityState.setReuseSelectedBranch,
    setSelectedProjectHostSetupOverrideId:
      target.initialTargetState.setSelectedProjectHostSetupOverrideId,
    setSelectedProjectHostSetupOverrideHostId:
      target.initialTargetState.setSelectedProjectHostSetupOverrideHostId,
    setSparseDirectories: target.asyncComposerState.setSparseDirectories,
    setSparseEnabled: target.asyncComposerState.setSparseEnabled,
    setSparseSelectedPresetId: target.asyncComposerState.setSparseSelectedPresetId,
    setStartFromResetHint: target.workspaceIdentityState.setStartFromResetHint,
    userSelectedHostRef: target.initialTargetState.userSelectedHostRef
  })
  const projectTargetActions = useProjectTargetActions({
    actionableHostIds: target.composerTargetStore.actionableHostIds,
    defaultWorktreeHostId: target.composerTargetStore.defaultWorktreeHostId,
    eligibleRepos: target.composerTargetStore.eligibleRepos,
    handleRepoChange: targetChangeActions.handleRepoChange,
    initialProjectGroupAppliedRef: target.initialTargetState.initialProjectGroupAppliedRef,
    isProjectGroupTarget: target.runtimeTargetSelection.isProjectGroupTarget,
    projectGroups: target.composerTargetStore.projectGroups,
    projectHostSetups: target.composerTargetStore.projectHostSetups,
    projectOptions: target.runtimeTargetSelection.projectOptions,
    projects: target.composerTargetStore.projects,
    repos: target.composerTargetStore.repos,
    setBaseBranch: target.workspaceIdentityState.setBaseBranch,
    setBranchNameOverride: target.workspaceIdentityState.setBranchNameOverride,
    setBranchNameOverridePreservesNameEdits:
      target.workspaceIdentityState.setBranchNameOverridePreservesNameEdits,
    setProjectError: target.initialTargetState.setProjectError,
    setRepoId: target.sourceContextState.setRepoId,
    setReuseEligibleBranch: target.workspaceIdentityState.setReuseEligibleBranch,
    setReuseSelectedBranch: target.workspaceIdentityState.setReuseSelectedBranch,
    setSelectedProjectGroupId: target.initialTargetState.setSelectedProjectGroupId,
    setSelectedProjectHostSetupOverrideHostId:
      target.initialTargetState.setSelectedProjectHostSetupOverrideHostId,
    setSelectedProjectHostSetupOverrideId:
      target.initialTargetState.setSelectedProjectHostSetupOverrideId,
    setSparseDirectories: target.asyncComposerState.setSparseDirectories,
    setSparseEnabled: target.asyncComposerState.setSparseEnabled,
    setSparseSelectedPresetId: target.asyncComposerState.setSparseSelectedPresetId,
    setStartFromResetHint: target.workspaceIdentityState.setStartFromResetHint,
    selectedWorkspaceTarget: target.runtimeTargetSelection.selectedWorkspaceTarget,
    userSelectedHostRef: target.initialTargetState.userSelectedHostRef,
    workspaceHostScope: target.composerTargetStore.workspaceHostScope
  })
  const branchStartPointActions = useBranchStartPointActions({
    baseBranch: target.workspaceIdentityState.baseBranch,
    baseBranchNamesWorkspace: target.workspaceIdentityState.baseBranchNamesWorkspace,
    branchAutoNameRef: target.asyncComposerState.branchAutoNameRef,
    handleRepoChange: targetChangeActions.handleRepoChange,
    initialProjectGroupAppliedRef: target.initialTargetState.initialProjectGroupAppliedRef,
    setBaseBranch: target.workspaceIdentityState.setBaseBranch,
    setBaseBranchNamesWorkspace: target.workspaceIdentityState.setBaseBranchNamesWorkspace,
    setBranchNameOverride: target.workspaceIdentityState.setBranchNameOverride,
    setBranchNameOverridePreservesNameEdits:
      target.workspaceIdentityState.setBranchNameOverridePreservesNameEdits,
    setProjectError: target.initialTargetState.setProjectError,
    setSelectedProjectGroupId: target.initialTargetState.setSelectedProjectGroupId,
    setReuseEligibleBranch: target.workspaceIdentityState.setReuseEligibleBranch,
    setReuseSelectedBranch: target.workspaceIdentityState.setReuseSelectedBranch,
    setSparseDirectories: target.asyncComposerState.setSparseDirectories,
    setSparseEnabled: target.asyncComposerState.setSparseEnabled,
    setSparseSelectedPresetId: target.asyncComposerState.setSparseSelectedPresetId,
    setStartFromResetHint: target.workspaceIdentityState.setStartFromResetHint
  })
  const composerNavigationActions = useComposerNavigationActions({
    closeModal: target.composerTargetStore.closeModal,
    creating: target.asyncComposerState.creating,
    folderPathStatusBlocksCreate: target.runtimeTargetSelection.folderPathStatusBlocksCreate,
    folderTargetRequiresConnection: target.runtimeTargetSelection.folderTargetRequiresConnection,
    openSettingsPage: target.composerTargetStore.openSettingsPage,
    openSettingsTarget: target.composerTargetStore.openSettingsTarget,
    selectedProjectGroup: target.initialTargetState.selectedProjectGroup
  })
  return {
    sourceIdentityActions,
    attachmentDropState,
    targetChangeActions,
    projectTargetActions,
    branchStartPointActions,
    composerNavigationActions
  }
}
