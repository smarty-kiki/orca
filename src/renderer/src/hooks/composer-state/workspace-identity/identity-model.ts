import type * as React from 'react'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import type { CreateWorktreeArgs } from '../../../../../shared/worktree/create-types'

export type ComposerIdentityModel = {
  baseBranch: string | undefined
  setBaseBranch: React.Dispatch<React.SetStateAction<string | undefined>>
  baseBranchNamesWorkspace: boolean
  setBaseBranchNamesWorkspace: React.Dispatch<React.SetStateAction<boolean>>
  branchNameOverride: string | undefined
  branchIntent?: CreateWorktreeArgs['branchIntent']
  setBranchIntent: React.Dispatch<React.SetStateAction<CreateWorktreeArgs['branchIntent']>>
  setBranchNameOverride: React.Dispatch<React.SetStateAction<string | undefined>>
  parentWorktreeId: string | null
  setParentWorktreeId: React.Dispatch<React.SetStateAction<string | null>>
  branchNameOverridePreservesNameEdits: boolean
  setBranchNameOverridePreservesNameEdits: React.Dispatch<React.SetStateAction<boolean>>
  reuseEligibleBranch: string | null
  setReuseEligibleBranch: React.Dispatch<React.SetStateAction<string | null>>
  reuseSelectedBranch: boolean
  setReuseSelectedBranch: React.Dispatch<React.SetStateAction<boolean>>
  startFromResetHint: string | null
  setStartFromResetHint: React.Dispatch<React.SetStateAction<string | null>>
  disabledTuiAgentKey: string
  disabledTuiAgents: TuiAgent[]
  enabledCatalogAgents: TuiAgent[]
  fallbackDefaultAgent: TuiAgent
  tuiAgent: TuiAgent
  setTuiAgent: React.Dispatch<React.SetStateAction<TuiAgent>>
  connectionId: string | null
  isRemote: boolean
  runtimeEnvironmentId: string | null
  detectedAgentList: TuiAgent[] | null
  ensureDetectedAgents: (worktreeId?: string | null) => Promise<TuiAgent[]>
  ensureRemoteDetectedAgents: (
    connectionId: string,
    options?: { force?: boolean }
  ) => Promise<TuiAgent[]>
  ensureRuntimeDetectedAgents: (environmentId: string) => Promise<TuiAgent[]>
  detectedAgentIds: Set<TuiAgent> | null
}
