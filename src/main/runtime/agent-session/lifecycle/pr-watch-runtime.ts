// Owns the host's CI-line watches apart from the chat host. Pull request review is retired, so the
// host no longer reads PR heads in the background: every entry point below stays declared for the
// startup wiring but starts no watch service. `PRWatchRuntimeDeps` keeps its shape for the
// workspace source picker the bootstrap still builds.
import type { PRWatchWorkspace } from '../../../github/pr-watch/pr-watch-types'
import type { TeammateHomeBots } from '../records/agent-session-record-home-names'
import type { JournalWriterCommit } from '../../../native-chat/agent-session-journal/journal-writer-changes'
import type { AgentSessionJournal } from '../../../native-chat/agent-session-journal/journal-store'
import type { StructuredAgentSessionLogger } from '../../../native-chat/agent-session-wire/host/structured-agent-session-logger'

export type PRWatchRuntimeDeps = {
  stateDirectory: string
  legacySessionTabIds: readonly string[]
  teammateHomeBots: TeammateHomeBots
  hostId: string
  logger: StructuredAgentSessionLogger
  resolveWorkspace: (workspaceId: string) => Promise<PRWatchWorkspace | 'not-git' | null>
}

/** Inert: no watch service starts, so the host never polls a forge for a chat's CI lines. */
export function startPRWatchRuntime(
  _deps: PRWatchRuntimeDeps,
  _options: { admit?: boolean } = {}
): Promise<void> {
  return Promise.resolve()
}

/** Every record-store opener's location: the maintenance hook stays wired but resumes nothing. */
export function withPRWatchRecovery<T extends object>(
  location: T
): T & { onMaintenanceTick: () => void } {
  return { ...location, onMaintenanceTick: resumePRWatchRuntime }
}

export function resumePRWatchRuntime(): void {}

export function stopPRWatchRuntime(): void {}

export function observePRWatchCommittedRows(
  _sessionId: string,
  _journal: AgentSessionJournal,
  _rows: JournalWriterCommit | undefined
): void {}
