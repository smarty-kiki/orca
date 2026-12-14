import { composerSetupCardProps } from './composer-setup-card-props'
import { resolveComposerAttachmentTarget } from '../attachments/composer-attachment-target'
import { getAttachmentLabel } from '@/lib/workspace/creation/new-workspace'
import { getQuickComposerCreateDisabled } from '@/lib/workspace/creation/new-workspace-create-gates'
import type { ComposerModel } from '../composer-model'
import { resolveComposerAgentRows } from './composer-agent-rows-target'
import type { ComposerCardActionProps, ComposerCardSourceProps } from './composer-card-contract'
import { composerPickerRepos } from '../workspace-target/composer-picker-repos'

export function buildComposerCardProps(state: ComposerModel) {
  const attachmentTarget = resolveComposerAttachmentTarget(state)
  const {
    advancedOpen,
    setupChoiceRevealRequest,
    clearSetupChoiceReveal,
    agentPrompt,
    attachmentPaths,
    baseBranch,
    branchNameOverride,
    parentWorktreeId,
    createError,
    createMultiple,
    creating,
    detectedAgentIds,
    eligibleRepos,
    ephemeralVmRecipeError,
    ephemeralVmRecipes,
    ephemeralVmsEnabled,
    folderDetectedAgentIds,
    folderSourceRepos,
    folderCreateDisabled,
    folderTargetConnectInProgress,
    folderTargetConnectionId,
    folderTargetIsRemote,
    folderTargetRequiresConnection,
    folderTargetSshStatus,
    handleAddAttachment,
    handleBaseBranchChange,
    handleBranchNameOverrideChange,
    handleFolderSourceRepoChange,
    handleNameValueChange,
    handleOpenAgentSettings,
    handleProjectChange,
    handleProjectHostSetupChange,
    handleRepoChange,
    handleSparseSelectPreset,
    isProjectGroupTarget,
    name,
    note,
    onConnectSelectedProjectGroup,
    onConnectSelectedRepo,
    pathStatusProjectError,
    projectError,
    projectHostSetupOptions,
    projectOptions,
    repoId,
    selectedEphemeralVmRecipeId,
    selectedProjectHostSetupId,
    selectedProjectId,
    selectedRepo,
    selectedRepoConnectInProgress,
    selectedRepoConnectionId,
    selectedRepoIsGit,
    selectedRepoProjectId,
    selectedRepoRequiresConnection,
    sparseError,
    selectedTargetNeedsVisibleHost,
    selectedRepoSshStatus,
    setAdvancedOpen,
    setAgentPrompt,
    setAttachmentPaths,
    setCreateMultiple,
    setNote,
    setParentWorktreeId,
    setSelectedEphemeralVmRecipeId,
    setTuiAgent,
    workspaceSeedName,
    sparsePresets,
    sparseSelectedPresetId,
    startFromResetHint,
    tuiAgent
  } = state

  const repoCreateDisabled = getQuickComposerCreateDisabled({
    repoId,
    workspaceSeedName,
    creating,
    selectedRepoRequiresConnection,
    selectedTargetNeedsVisibleHost,
    sparseError
  })
  const createDisabled = isProjectGroupTarget ? folderCreateDisabled : repoCreateDisabled
  const cardProps: ComposerCardSourceProps & ComposerCardActionProps = {
    eligibleRepos: isProjectGroupTarget
      ? folderSourceRepos
      : composerPickerRepos(eligibleRepos, repoId),
    selectedRepo: isProjectGroupTarget
      ? (folderSourceRepos.find((repo) => repo.id === repoId) ?? null)
      : (selectedRepo ?? null),
    repoId,
    projectOptions,
    selectedProjectId,
    selectedRepoIsGit: isProjectGroupTarget ? true : selectedRepoIsGit,
    onRepoChange: isProjectGroupTarget ? handleFolderSourceRepoChange : handleRepoChange,
    onProjectChange: handleProjectChange,
    projectHostSetupOptions: isProjectGroupTarget ? [] : projectHostSetupOptions,
    selectedProjectHostSetupId: isProjectGroupTarget ? null : selectedProjectHostSetupId,
    onProjectHostSetupChange: handleProjectHostSetupChange,
    ephemeralVmRecipes: isProjectGroupTarget || !ephemeralVmsEnabled ? [] : ephemeralVmRecipes,
    selectedEphemeralVmRecipeId:
      isProjectGroupTarget || !ephemeralVmsEnabled ? null : selectedEphemeralVmRecipeId,
    onEphemeralVmRecipeChange: setSelectedEphemeralVmRecipeId,
    ephemeralVmRecipeError:
      isProjectGroupTarget || !ephemeralVmsEnabled ? null : ephemeralVmRecipeError,
    name,
    onNameValueChange: handleNameValueChange,
    branchNameOverride: isProjectGroupTarget ? undefined : branchNameOverride,
    onBranchNameOverrideChange: isProjectGroupTarget ? () => {} : handleBranchNameOverrideChange,
    parentWorktreeId: isProjectGroupTarget ? null : parentWorktreeId,
    onParentWorktreeIdChange: isProjectGroupTarget ? () => {} : setParentWorktreeId,
    selectedRepoExecutionHostId: attachmentTarget.hostId,
    selectedRepoProjectId: isProjectGroupTarget ? null : selectedRepoProjectId,
    // Create multiple applies to Git worktrees; folder creation still closes afterward.
    showCreateMultiple: !isProjectGroupTarget,
    createMultiple,
    onCreateMultipleChange: setCreateMultiple,
    agentPrompt,
    onAgentPromptChange: setAgentPrompt,
    attachmentPaths,
    getAttachmentLabel,
    // Quick create has no attachment display or launch-prompt destination.
    onNativeFileDrop: undefined,
    onAddAttachment: () => void handleAddAttachment(),
    onRemoveAttachment: (pathValue) =>
      setAttachmentPaths((current) => current.filter((currentPath) => currentPath !== pathValue)),
    tuiAgent,
    onTuiAgentChange: setTuiAgent,
    detectedAgentIds: isProjectGroupTarget ? folderDetectedAgentIds : detectedAgentIds,
    agentRows: resolveComposerAgentRows(state),
    onOpenAgentSettings: handleOpenAgentSettings,
    advancedOpen,
    setupChoiceRevealRequest,
    onSetupChoiceRevealed: clearSetupChoiceReveal,
    onToggleAdvanced: () => setAdvancedOpen((current) => !current),
    createDisabled,
    projectError: isProjectGroupTarget ? pathStatusProjectError : projectError,
    creating,
    baseBranch: isProjectGroupTarget ? undefined : baseBranch,
    onBaseBranchChange: isProjectGroupTarget ? () => {} : handleBaseBranchChange,
    selectedRepoPath: attachmentTarget.path,
    selectedRepoIsRemote: isProjectGroupTarget
      ? folderTargetIsRemote
      : Boolean(selectedRepo?.connectionId),
    selectedRepoConnectionId: isProjectGroupTarget
      ? folderTargetConnectionId
      : selectedRepoConnectionId,
    selectedRepoSshStatus: isProjectGroupTarget ? folderTargetSshStatus : selectedRepoSshStatus,
    selectedRepoRequiresConnection: isProjectGroupTarget
      ? folderTargetRequiresConnection
      : selectedRepoRequiresConnection,
    selectedRepoConnectInProgress: isProjectGroupTarget
      ? folderTargetConnectInProgress
      : selectedRepoConnectInProgress,
    onConnectSelectedRepo: isProjectGroupTarget
      ? onConnectSelectedProjectGroup
      : onConnectSelectedRepo,
    startFromResetHint: isProjectGroupTarget ? null : startFromResetHint,
    note,
    onNoteChange: setNote,
    ...composerSetupCardProps(state),
    createError,
    canUseSparseCheckout: isProjectGroupTarget
      ? false
      : selectedRepoIsGit && !selectedRepo?.connectionId,
    sparsePresets: isProjectGroupTarget ? [] : sparsePresets,
    sparseSelectedPresetId: isProjectGroupTarget ? null : sparseSelectedPresetId,
    onSparseSelectPreset: isProjectGroupTarget ? () => {} : handleSparseSelectPreset,
    branchesEnabled: !isProjectGroupTarget,
    setupControlsEnabled: !isProjectGroupTarget || state.groupSetup.support === 'supported',
    sparseControlsEnabled: !isProjectGroupTarget
  }

  return { cardProps, createDisabled }
}
