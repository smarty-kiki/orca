import type { ComposerTargetState } from './composer-target-state-contract'
import type { ComposerExternalSyncState } from './composer-external-sync-contract'
import { useHostRuntimeEffects } from './workspace-target/host-runtime-effects'

export function useComposerExternalSync(target: ComposerTargetState): ComposerExternalSyncState {
  const hostRuntimeEffects = useHostRuntimeEffects({
    commitHookCheckIfCurrent: target.providerRuntimeSync.commitHookCheckIfCurrent,
    connectionId: target.workspaceIdentityState.connectionId,
    disabledTuiAgents: target.workspaceIdentityState.disabledTuiAgents,
    ensureDetectedAgents: target.workspaceIdentityState.ensureDetectedAgents,
    ensureRemoteDetectedAgents: target.workspaceIdentityState.ensureRemoteDetectedAgents,
    ensureRuntimeDetectedAgents: target.workspaceIdentityState.ensureRuntimeDetectedAgents,
    fallbackDefaultAgent: target.workspaceIdentityState.fallbackDefaultAgent,
    folderTargetConnectionId: target.runtimeTargetSelection.folderTargetConnectionId,
    isRemote: target.workspaceIdentityState.isRemote,
    loadHookCheckForRepo: target.providerRuntimeSync.loadHookCheckForRepo,
    newWorkspaceDraft: target.composerTargetStore.newWorkspaceDraft,
    repoId: target.initialTargetState.repoId,
    repoIdRef: target.runtimeTargetSelection.repoIdRef,
    runtimeEnvironmentId: target.workspaceIdentityState.runtimeEnvironmentId,
    selectedRepoConnectionIdRef: target.asyncComposerState.selectedRepoConnectionIdRef,
    selectedRepoExecutionHostId: target.runtimeTargetSelection.selectedRepoExecutionHostId,
    selectedRepoHookContextKey: target.runtimeTargetSelection.selectedRepoHookContextKey,
    selectedRepoSshStatus: target.runtimeTargetSelection.selectedRepoSshStatus,
    setTuiAgent: target.workspaceIdentityState.setTuiAgent,
    settings: target.composerTargetStore.settings,
    tuiAgent: target.workspaceIdentityState.tuiAgent
  })
  return {
    hostRuntimeEffects
  }
}
