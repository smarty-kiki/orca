import type { KeybindingActionId } from './types'

/**
 * Actions whose feature no longer exists. They stay declared so a profile that names them still
 * parses and a synced file keeps the row, but they are not listed in Settings, claim no chord, and
 * run nothing: the Checks tab and the Tasks page have no entry point left.
 */
export const RETIRED_KEYBINDING_ACTION_IDS = [
  'sidebar.checks.toggle',
  'view.tasks'
] as const satisfies readonly KeybindingActionId[]
