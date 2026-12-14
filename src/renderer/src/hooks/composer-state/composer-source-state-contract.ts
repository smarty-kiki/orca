import type { ComposerModel } from './composer-model'
export type ComposerSourceState = {
  sourceIdentityActions: Pick<
    ComposerModel,
    'handleNameValueChange' | 'handleBranchNameOverrideChange'
  >
  attachmentDropState: Pick<
    ComposerModel,
    | 'addComposerAttachments'
    | 'insertComposerFolderPaths'
    | 'uploadComposerPaths'
    | 'handleAddAttachment'
    | 'applyLocalComposerDrop'
    | 'applyNativeDrop'
  >
  targetChangeActions: Pick<
    ComposerModel,
    'handleRepoChange' | 'handleFolderSourceRepoChange' | 'handleProjectHostSetupChange'
  >
  projectTargetActions: Pick<ComposerModel, 'handleProjectChange' | 'selectAddedProjectGroup'>
  branchStartPointActions: Pick<
    ComposerModel,
    | 'showProjectRequiredError'
    | 'handleSparseSelectPreset'
    | 'handleBaseBranchChange'
    | 'selectAddedProjectRepo'
  >
  composerNavigationActions: Pick<ComposerModel, 'handleOpenAgentSettings' | 'folderCreateDisabled'>
}
