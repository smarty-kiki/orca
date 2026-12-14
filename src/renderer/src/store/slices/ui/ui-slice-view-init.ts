import type { UISlice, UISliceSet } from './ui-slice-contract'

/** Initial active view plus the plain view setter; each page keeps its own open/close actions. */
export function createUiViewInit(set: UISliceSet): Partial<UISlice> {
  return {
    activeView: 'terminal',
    previousViewBeforeSettings: 'terminal',
    previousViewBeforeActivity: 'terminal',
    previousViewBeforeAutomations: 'terminal',
    previousViewBeforeSpace: 'terminal',
    previousViewBeforeSkills: 'terminal',
    pendingSkillShareId: null,
    pendingSkillsSharedView: false,
    previousViewBeforeMobile: 'terminal',
    previousViewBeforePlugins: 'terminal',
    previousViewBeforeArtifacts: 'terminal',
    setActiveView: (view) => set({ activeView: view }),
    newWorkspaceDraft: null
  }
}
