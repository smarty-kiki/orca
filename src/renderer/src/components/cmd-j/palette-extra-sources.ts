import type { Worktree } from '../../../../shared/worktree/types'
import type { PaletteExtraSource } from './palette-extra-results'

/** Bots are retired: the palette lists no bot or bot-template rows. */
export function usePaletteExtraSources(_args: {
  query: string
  visible: boolean
  /** Showing only bots: template suggestions stay idle. */
  scoped: boolean
}): {
  sources: readonly PaletteExtraSource[]
  /** Workspaces any source lists as itself; stable while the sources' own predicates are. */
  hidesWorkspace: ((worktree: Worktree) => boolean) | null
} {
  return { sources: [], hidesWorkspace: null }
}
