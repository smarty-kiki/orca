import {
  planAgentCliArgsSuffix,
  type AgentStartupShell
} from '../../../../../shared/agent-launch/startup/tui-agent-startup-shell'
import { getAgentLabel } from '@/lib/agent-catalog/agent-catalog'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import { translate } from '@/i18n/i18n'

export function invalidTerminalArgsMessage(
  agent: TuiAgent,
  args: string | null | undefined,
  shell: AgentStartupShell
): string | null {
  return planAgentCliArgsSuffix(args, shell).ok
    ? null
    : translate(
        'agentLaunch.invalidArgs',
        'The CLI arguments for {{value0}} have an unclosed quote. Fix them, then try again.',
        { value0: getAgentLabel(agent) }
      )
}
