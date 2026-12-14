import type { AcceptedAgentStatuses } from '@/store/slices/agent-status/status-ownership/accepted-agent-statuses'
import type { MigrationUnsupportedPtyEntry } from '../../../../../../shared/agent-status/contracts/agent-status-ipc-payload'
import type { ExecutionHostId } from '../../../../../../shared/execution-host/execution-host'
import type { Repo } from '../../../../../../shared/repository/repo-types'
import type { TerminalTab } from '../../../../../../shared/workspace-layout/terminal-tab-types'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { GlobalSettings } from '../../../../../../shared/settings/global-settings-types'
import type { WorkspaceSpaceWorktree } from '../../../../../../shared/workspace-disk-space/workspace-space-types'
import '../../../sidebar/workspace-card/activity/worktree-card-empty-inputs'
import { countWorkspaceSpaceActiveAgents } from '../manager/workspace-space-presentation'
import { getWorkspaceSpaceWorktreeIdentity } from '../manager/workspace-space-delete-selection'
import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'

export type WorkspaceDecisionDetails = {
  isActive: boolean
  canOpenWorkspace: boolean
  terminalTabCount: number
  liveTerminalCount: number
  activeAgentCount: number
  openEditorFileCount: number
  dirtyEditorBufferCount: number
  browserTabCount: number
  changedFileCount: number | null
  branchStatus: string | null
  reviewLabel: string | null
  linearIssueLabel: string | null
}

export type WorkspaceDecisionInputs = {
  repoMap: ReadonlyMap<string, Repo>
  worktreeMap: ReadonlyMap<string, Worktree>
  worktreeRecord?: Worktree
  repos?: readonly Repo[]
  tabsByWorktree: Record<string, readonly TerminalTab[]>
  ptyIdsByTabId: Record<string, string[]>
  agentStatusByPaneKey: AcceptedAgentStatuses
  migrationUnsupportedByPtyId: Record<string, MigrationUnsupportedPtyEntry>
  runtimePaneTitlesByTabId: Record<string, Record<number, string>>
  openFiles: readonly { id: string; worktreeId: string; isDirty: boolean }[]
  editorDrafts: Record<string, string>
  browserTabsByWorktree: Record<string, unknown[]>
  gitStatusByWorktree: Record<string, readonly unknown[]>
  gitStatusByWorktreeIdentity?: ReadonlyMap<string, readonly { path: string }[]>
  remoteStatusesByWorktree: Record<string, { hasUpstream: boolean; ahead: number; behind: number }>
  settings: Pick<GlobalSettings, 'activeRuntimeEnvironmentId'> | null | undefined
  activeWorktreeId: string | null
  activeWorkspaceExecutionHostId: ExecutionHostId | null
  now: number
}

function countLiveTerminals(
  tabs: readonly TerminalTab[],
  ptyIdsByTabId: Record<string, string[]>
): number {
  return tabs.filter((tab) => (ptyIdsByTabId[tab.id]?.length ?? 0) > 0).length
}

function getBranchStatus(
  status: { hasUpstream: boolean; ahead: number; behind: number } | undefined,
  t: Translate = translate
): string | null {
  if (!status?.hasUpstream) {
    return null
  }
  if (status.ahead === 0 && status.behind === 0) {
    return t(
      'auto.components.status.bar.workspaceSpaceDecision.syncedWithUpstream',
      'Synced with upstream'
    )
  }
  if (status.ahead > 0 && status.behind > 0) {
    return t(
      'auto.components.status.bar.workspaceSpaceDecision.aheadAndBehind',
      '{{ahead}} ahead, {{behind}} behind',
      {
        ahead: status.ahead,
        behind: status.behind
      }
    )
  }
  return status.ahead > 0
    ? t('auto.components.status.bar.workspaceSpaceDecision.ahead', '{{ahead}} ahead', {
        ahead: status.ahead
      })
    : t('auto.components.status.bar.workspaceSpaceDecision.behind', '{{behind}} behind', {
        behind: status.behind
      })
}

export function getWorkspaceDecisionDetails(
  worktree: WorkspaceSpaceWorktree,
  inputs: WorkspaceDecisionInputs,
  t?: Translate
): WorkspaceDecisionDetails {
  const candidateWorkspaceRecord =
    inputs.worktreeRecord ?? inputs.worktreeMap.get(worktree.worktreeId)
  const workspaceRecord =
    candidateWorkspaceRecord &&
    (!worktree.executionHostId || candidateWorkspaceRecord.hostId === worktree.executionHostId)
      ? candidateWorkspaceRecord
      : undefined
  const tabs = inputs.tabsByWorktree[worktree.worktreeId] ?? []
  const openFiles = inputs.openFiles.filter((file) => file.worktreeId === worktree.worktreeId)
  const dirtyEditorBufferCount = openFiles.filter(
    (file) => file.isDirty || inputs.editorDrafts[file.id] !== undefined
  ).length
  const gitEntries = inputs.gitStatusByWorktreeIdentity
    ? inputs.gitStatusByWorktreeIdentity.get(getWorkspaceSpaceWorktreeIdentity(worktree))
    : inputs.gitStatusByWorktree[worktree.worktreeId]
  // Live review and Linear caches are retired: stored links label the row, nothing is fetched.
  const linkedPR = workspaceRecord?.linkedPR ?? null
  const reviewLabel = linkedPR ? `PR #${linkedPR}` : null
  const linearIssueLabel = workspaceRecord?.linkedLinearIssue ?? null

  return {
    isActive:
      inputs.activeWorktreeId === worktree.worktreeId &&
      (inputs.activeWorkspaceExecutionHostId === null ||
        inputs.activeWorkspaceExecutionHostId === worktree.executionHostId),
    canOpenWorkspace: workspaceRecord !== undefined,
    terminalTabCount: tabs.length,
    liveTerminalCount: countLiveTerminals(tabs, inputs.ptyIdsByTabId),
    activeAgentCount: countWorkspaceSpaceActiveAgents({
      worktreeId: worktree.worktreeId,
      tabs,
      agentStatusByPaneKey: inputs.agentStatusByPaneKey,
      migrationUnsupportedByPtyId: inputs.migrationUnsupportedByPtyId,
      runtimePaneTitlesByTabId: inputs.runtimePaneTitlesByTabId,
      ptyIdsByTabId: inputs.ptyIdsByTabId,
      now: inputs.now
    }),
    openEditorFileCount: openFiles.length,
    dirtyEditorBufferCount,
    browserTabCount: inputs.browserTabsByWorktree[worktree.worktreeId]?.length ?? 0,
    changedFileCount: gitEntries ? gitEntries.length : null,
    branchStatus: getBranchStatus(inputs.remoteStatusesByWorktree[worktree.worktreeId], t),
    reviewLabel,
    linearIssueLabel
  }
}
