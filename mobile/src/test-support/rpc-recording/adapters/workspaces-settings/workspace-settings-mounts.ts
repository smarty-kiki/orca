import type * as UseNewWorkspaceCreateSubmitModule from '../../../../new-workspace/creation/runtime/use-new-workspace-create-submit'
import type { MountAdapter } from '../../scenarios/recording-scenario'
import { hookMount, performHookAction } from '../../react-mounting/hook-mount'
import { observableModel, projectObservable } from '../../react-mounting/observable-model'
import type { operationModuleLoader } from '../../module-mounting/operation-module-loader'

export function workspaceSettingsMounts(
  modules: ReturnType<typeof operationModuleLoader>
): Record<string, MountAdapter> {
  return {
    'settings.workspace-submit': (context) => {
      const useSubmit = modules.load<typeof UseNewWorkspaceCreateSubmitModule>(
        'mobile/src/new-workspace/creation/runtime/use-new-workspace-create-submit.ts'
      ).useNewWorkspaceCreateSubmit
      const model = observableModel(context, {
        client: context.client,
        repos: [],
        selectedRepo: { id: 'repo-1', displayName: 'Repo' },
        selectedAgent: { id: 'claude', label: 'Claude' },
        runtimeSettings: { disabledTuiAgents: ['claude'] },
        detectedAgentIds: new Set(['codex']),
        sshGate: { requiresConnection: false },
        composer: { name: 'recorded', createSelection: null, isNameAutoManaged: false },
        note: '',
        retiredWorktreeNames: {},
        setupCommand: null,
        setupTrust: null,
        setupRunPolicy: 'never',
        setupDecisionChoice: null,
        runSetup: false,
        trustedOrcaHooks: {},
        getWorktreeCreateCutoverSupport: async () => false,
        getBranchIntentSupport: async () => false,
        // Pin an older host so create remains worktree.create rather than agent.launch.
        getAgentLaunchSupport: async () => false,
        transitionDrawer: (view: unknown) => context.effect('drawer', view),
        onCreated: (id: unknown, name: unknown) => context.effect('created', { id, name }),
        onClose: () => context.effect('close', null),
        // Not opened from a folder.
        folderLaunch: undefined
      })
      let state: ReturnType<typeof useSubmit>
      const hook = hookMount(() => {
        // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: the model is partial by construction, so the assertion is what lets it mount. It also silences the compiler: when the hook gained a required getAgentLaunchSupport, nothing failed here and the scenario threw mid-submit instead. Add the member to the model above when this hook grows one.
        state = useSubmit(model as unknown as Parameters<typeof useSubmit>[0])
      })
      return {
        action(name) {
          if (name === 'mount') {
            return hook.mount()
          }
          if (name === 'submit') {
            return performHookAction(() => state.create())
          }
          throw new Error(`Unknown submit action: ${name}`)
        },
        state: () =>
          projectObservable({
            creating: state?.creating,
            settings: model.runtimeSettings,
            error: model.error
          }),
        dispose: hook.unmount
      }
    }
  }
}
