import {
  normalizeExecutionHostId,
  type ExecutionHostId
} from '../../../../shared/execution-host/execution-host'
import { shouldApplyWorkspaceSourceAutoName } from '../../../../shared/new-workspace/workspace-source'
import type { WorkspaceCreationTargetHint } from '@/lib/workspace/creation/project-host-workspace-target'

export type ComposerDecisions = {
  getInitialAutoManagedWorkspaceName: (input: {
    draftName?: string | null
    initialName: string
  }) => string
  isExplicitWorkspaceNameInput: (input: {
    name: string
    lastAutoName: string
    lookupTextIsQuery?: boolean
  }) => boolean
  resolveInitialWorkspaceRunSeed: (input: InitialWorkspaceRunSeedInput) => {
    projectId: string | null
    hostId: ExecutionHostId | null
    projectHostSetupId: string | null
  }
}

export function isExplicitWorkspaceNameInput({
  name,
  lastAutoName,
  lookupTextIsQuery
}: {
  name: string
  lastAutoName: string
  lookupTextIsQuery?: boolean
}): boolean {
  // Why: a user-authored name must win over first-message AI naming.
  return !shouldApplyWorkspaceSourceAutoName({ currentName: name, lastAutoName, lookupTextIsQuery })
}

export function getInitialAutoManagedWorkspaceName({
  draftName,
  initialName
}: {
  draftName?: string | null
  initialName: string
}): string {
  // Why: a prefilled name counts as user input unless it matches the name Orca generated.
  const candidateName = draftName ?? initialName
  return candidateName || ''
}

export type InitialWorkspaceRunSeedInput = {
  draftProjectId?: string | null
  draftHostId?: string | null
  draftProjectHostSetupId?: string | null
  initialWorkspaceTarget?: WorkspaceCreationTargetHint | null
}

export function resolveInitialWorkspaceRunSeed({
  draftProjectId,
  draftHostId,
  draftProjectHostSetupId,
  initialWorkspaceTarget
}: InitialWorkspaceRunSeedInput): {
  projectId: string | null
  hostId: ExecutionHostId | null
  projectHostSetupId: string | null
} {
  return {
    projectId: draftProjectId ?? initialWorkspaceTarget?.projectId ?? null,
    hostId: normalizeExecutionHostId(draftHostId ?? initialWorkspaceTarget?.hostId),
    projectHostSetupId:
      draftProjectHostSetupId ?? initialWorkspaceTarget?.projectHostSetupId ?? null
  }
}
