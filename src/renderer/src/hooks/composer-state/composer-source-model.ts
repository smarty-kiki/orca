import type { SparsePreset } from '../../../../shared/worktree/create-types'

export type ComposerSourceModel = {
  addComposerAttachments: (paths: string[]) => void
  applyNativeDrop: (paths: string[], isCurrentOwner: () => boolean) => Promise<void>
  applyLocalComposerDrop: (paths: string[], canApply?: () => boolean) => Promise<void>
  folderCreateDisabled: boolean
  handleAddAttachment: () => Promise<void>
  handleBaseBranchChange: (next: string | undefined) => void
  handleBranchNameOverrideChange: (value: string | undefined) => void
  handleFolderSourceRepoChange: (value: string) => void
  handleNameValueChange: (nextName: string) => void
  handleOpenAgentSettings: () => void
  handleProjectChange: (projectId: string) => void
  handleProjectHostSetupChange: (setupId: string) => void
  handleRepoChange: (
    value: string,
    options?: { preserveStartFrom?: boolean | undefined; forceResetStartFrom?: boolean | undefined }
  ) => void
  handleSparseSelectPreset: (preset: SparsePreset | null) => void
  insertComposerFolderPaths: (folderPaths: string[]) => void
  onConnectSelectedProjectGroup: () => Promise<void>
  onConnectSelectedRepo: () => Promise<void>
  selectAddedProjectGroup: (groupId: string) => boolean
  selectAddedProjectRepo: (nextRepoId: string) => void
  showProjectRequiredError: () => void
  uploadComposerPaths: (
    sourcePaths: string[],
    targetEnvironmentId?: string | null,
    targetConnectionId?: string | null,
    targetRepoPath?: string | null,
    targetWorktreeId?: string | null,
    canReportFailure?: () => boolean
  ) => Promise<{ filePaths: string[]; folderPaths: string[] } | null>
}
