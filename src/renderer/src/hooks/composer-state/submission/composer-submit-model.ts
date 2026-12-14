import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import type { QuickSubmitOptions } from './quick-creation-request'
import type { SetupDecision } from '../../../../../shared/worktree/create-types'
import type { WorktreeCreationRequest } from '@/lib/workspace/creation/pending-worktree-creation'
import type { ComposerCreateHandoff } from '@/lib/workspace/creation/composer-create-handoff'

export type QuickSubmitSource = {
  agent: TuiAgent | null
  nameIsAutoManaged: boolean
  workspaceName: string
  nameWasGenerated: boolean
  submitBranchNameOverride: string | undefined
}

export type PreparedQuickSubmit = QuickSubmitSource & {
  branchIntent?: WorktreeCreationRequest['branchIntent']
  effectiveSetupDecision: SetupDecision
  hookPreparation: WorktreeCreationRequest['hookPreparation']
  effectiveBranchNameOverride: string | undefined
  submitBaseBranch: string | undefined
  createDisplayName: string | undefined
  pendingFirstAgentMessageRename: boolean
  trimmedNote: string
}

export type ComposerSubmitModel = {
  executeQuickCreation: (
    requestedAgent: TuiAgent | null,
    workspaceNameSeed: string,
    workspaceRunContext: WorktreeCreationRequest['workspaceRunContext'],
    repoId: string,
    options?: QuickSubmitOptions,
    handoff?: ComposerCreateHandoff,
    memberBaseBranches?: Record<string, string>
  ) => Promise<void>
  prepareQuickSubmit: (
    requestedAgent: TuiAgent | null,
    workspaceNameSeed: string
  ) => Promise<PreparedQuickSubmit | null>
  prepareQuickSubmitSource: (
    requestedAgent: TuiAgent | null,
    workspaceNameSeed: string
  ) => QuickSubmitSource | null
  resetForNextCreate: () => void
  submitQuick: (agent: TuiAgent | null, options?: QuickSubmitOptions) => Promise<void>
  submitFolderTarget: (
    requestedAgent: TuiAgent | null,
    options?: QuickSubmitOptions
  ) => Promise<void>
}
