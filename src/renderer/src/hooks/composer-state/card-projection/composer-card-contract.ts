import type { ComposerModel } from '../composer-model'
import type { ComposerAgentRows } from './composer-agent-rows-target'

export type ComposerCardSourceProps = Pick<
  ComposerModel,
  | 'eligibleRepos'
  | 'repoId'
  | 'projectOptions'
  | 'selectedProjectId'
  | 'selectedRepoIsGit'
  | 'projectHostSetupOptions'
  | 'selectedProjectHostSetupId'
  | 'ephemeralVmRecipes'
  | 'selectedEphemeralVmRecipeId'
  | 'ephemeralVmRecipeError'
  | 'name'
  | 'branchNameOverride'
  | 'parentWorktreeId'
  | 'selectedRepoExecutionHostId'
  | 'selectedRepoProjectId'
  | 'createMultiple'
  | 'agentPrompt'
  | 'attachmentPaths'
  | 'tuiAgent'
  | 'detectedAgentIds'
  | 'advancedOpen'
  | 'setupChoiceRevealRequest'
  | 'projectError'
  | 'creating'
  | 'note'
  | 'baseBranch'
  | 'selectedRepoIsRemote'
  | 'selectedRepoConnectionId'
  | 'selectedRepoSshStatus'
  | 'selectedRepoRequiresConnection'
  | 'selectedRepoConnectInProgress'
  | 'onConnectSelectedRepo'
  | 'startFromResetHint'
  | 'setupConfig'
  | 'requiresExplicitSetupChoice'
  | 'setupDecision'
  | 'setupAgentStartupPolicy'
  | 'shouldWaitForSetupCheck'
  | 'resolvedSetupDecision'
  | 'createError'
  | 'sparsePresets'
  | 'sparseSelectedPresetId'
>

export type ComposerCardActionProps = {
  agentRows?: ComposerAgentRows | null
  selectedRepo?: ComposerModel['selectedRepo'] | null
  onRepoChange: ComposerModel['handleRepoChange']
  onProjectChange: ComposerModel['handleProjectChange']
  onProjectHostSetupChange: ComposerModel['handleProjectHostSetupChange']
  onEphemeralVmRecipeChange: ComposerModel['setSelectedEphemeralVmRecipeId']
  onNameValueChange: ComposerModel['handleNameValueChange']
  onBranchNameOverrideChange: ComposerModel['handleBranchNameOverrideChange']
  onParentWorktreeIdChange: ComposerModel['setParentWorktreeId']
  onTuiAgentChange: ComposerModel['setTuiAgent']
  onOpenAgentSettings: ComposerModel['handleOpenAgentSettings']
  onToggleAdvanced: () => void
  onSetupChoiceRevealed: () => void
  createDisabled: boolean
  onNoteChange: ComposerModel['setNote']
  onBaseBranchChange: ComposerModel['handleBaseBranchChange']
  branchesEnabled?: boolean
  setupControlsEnabled?: boolean
  defaultSetupDecision?: 'run' | 'skip' | null
  onSetupDecisionChange: ComposerModel['setSetupDecision']
  onSetupAgentStartupPolicyChange: ComposerModel['handleSetupAgentStartupPolicyChange']
  canUseSparseCheckout: boolean
  selectedRepoPath: string | null
  onSparseSelectPreset: ComposerModel['handleSparseSelectPreset']
  sparseControlsEnabled?: boolean
  showCreateMultiple: boolean
  onCreateMultipleChange: ComposerModel['setCreateMultiple']
  onAgentPromptChange: ComposerModel['setAgentPrompt']
  getAttachmentLabel: (pathValue: string) => string
  onNativeFileDrop?: ComposerModel['applyNativeDrop']
  onAddAttachment: () => void
  onRemoveAttachment: (pathValue: string) => void
}
