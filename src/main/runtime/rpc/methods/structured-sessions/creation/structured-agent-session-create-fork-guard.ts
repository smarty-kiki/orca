import { agentSessionRefusalError } from '../../../../../../shared/agent-session/failures/agent-session-wire-refusals'

export function assertForkStructuredAgentSessionCreateValid(args: {
  forkFrom?: unknown
  resumeFrom?: unknown
  options?: unknown
  optionsMode?: unknown
  launchArgs?: unknown
  atRest?: boolean
}): void {
  if (
    args.forkFrom &&
    (args.resumeFrom || args.options || args.optionsMode || args.launchArgs || args.atRest !== true)
  ) {
    throw agentSessionRefusalError('agent_session_operation_invalid', {
      reason: 'requestMalformed'
    })
  }
}
