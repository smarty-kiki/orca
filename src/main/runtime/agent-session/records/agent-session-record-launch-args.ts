import type { AgentSessionRecord } from '../../../../shared/agent-session/lifecycle/agent-session-record'

export function setAgentSessionRecordLaunchArgs(
  record: AgentSessionRecord,
  launchArgs: string[] | null,
  now: number
): AgentSessionRecord {
  if (launchArgs) {
    return { ...record, launchArgs: [...launchArgs], updatedAt: now }
  }
  if (record.launchArgs === undefined) {
    return record
  }
  const { launchArgs: _previous, ...rest } = record
  return { ...rest, updatedAt: now }
}
