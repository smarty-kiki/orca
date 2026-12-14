import type {
  AgentPickerDraft,
  AgentPickerEntry
} from '../../../../../shared/agent-launch/picker/agent-launch-picker'
import type { AgentLaunchSurface } from '@/lib/agent-session/launch/routing/agent-session-launch-plan'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import type { WorkspaceSource as WorkspaceCreateTelemetrySource } from '../../../../../shared/workspace/creation/workspace-source'
import type { WorkspaceStatus } from '../../../../../shared/worktree/types'
import type { WorkspaceCreationTargetHint } from '@/lib/workspace/creation/project-host-workspace-target'

export type ComposerModalData = {
  recovery?: {
    note: string
    agent: TuiAgent | null
    surface?: AgentLaunchSurface
    draft?: AgentPickerDraft
    entry?: AgentPickerEntry
    contextKey?: string
  }
  prefilledName?: string
  initialRepoId?: string
  initialEphemeralVmRecipeId?: string
  initialProjectGroupId?: string
  initialWorkspaceTarget?: WorkspaceCreationTargetHint | null
  initialBaseBranch?: string
  initialParentWorktreeId?: string
  initialWorkspaceStatus?: WorkspaceStatus
  /** Creation-surface telemetry; each opener supplies it, otherwise use unknown. */
  telemetrySource?: WorkspaceCreateTelemetrySource
  contextualTourSource?: string
  setupGuideTourRequestId?: string
}

export function hasComposerModalUnsavedDraft(
  cardProps: {
    name: string
    note: string
    branchNameOverride?: string
    setupDecision?: 'run' | 'skip' | null
    defaultSetupDecision?: 'run' | 'skip' | null
    sparseSelectedPresetId?: string | null
  },
  modalData: ComposerModalData,
  pickerDraft?: AgentPickerDraft
): boolean {
  return (
    cardProps.name.trim() !== (modalData.prefilledName ?? '').trim() ||
    cardProps.note.trim() !== (modalData.recovery?.note ?? '').trim() ||
    Boolean(cardProps.branchNameOverride?.trim()) ||
    (cardProps.setupDecision ?? null) !== (cardProps.defaultSetupDecision ?? null) ||
    Boolean(cardProps.sparseSelectedPresetId) ||
    Boolean(pickerDraft?.pendingArguments?.trim() || pickerDraft?.arguments?.trim())
  )
}
