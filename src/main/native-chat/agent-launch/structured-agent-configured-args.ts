import { projectAgentLaunchProfile } from '../../../shared/agent-launch/choices/agent-launch-profile'
import { isTuiAgent } from '../../../shared/agent-launch/catalog/tui-agent-config'
import type { GlobalSettings } from '../../../shared/settings/global-settings-types'
import {
  resolveTuiAgentLaunchArgs,
  type AgentLaunchProfileSettings
} from '../../../shared/agent-launch/choices/tui-agent-launch-defaults'
import {
  tokenizeStartupCommand,
  type AgentStartupShell
} from '../../../shared/agent-launch/startup/tui-agent-startup-shell'
import { isAgentSessionLaunchArgs } from '../../../shared/agent-session/lifecycle/records/agent-session-launch-args'
import { resolveLocalWindowsAgentStartupShell } from '../../../shared/shell/launch/windows-terminal-shell'
import { resolveCachedWindowsTerminalShell } from '../../pty/shell-startup/git-bash'

type StructuredAgentArgsSettings = AgentLaunchProfileSettings &
  Partial<Pick<GlobalSettings, 'terminalWindowsShell'>>

function structuredAgentStartupShell(
  settings: StructuredAgentArgsSettings,
  platform: NodeJS.Platform
): AgentStartupShell {
  return (
    resolveLocalWindowsAgentStartupShell({
      platform,
      isRemote: false,
      terminalWindowsShell: resolveCachedWindowsTerminalShell(
        settings.terminalWindowsShell,
        platform
      )
    }) ?? 'posix'
  )
}

/** A per-session Arguments string, tokenized with the host's startup shell. */
export function parseStructuredAgentLaunchArgs(
  agent: string,
  args: string,
  settings: StructuredAgentArgsSettings,
  platform: NodeJS.Platform = process.platform
): string[] {
  const shell = structuredAgentStartupShell(settings, platform)
  const parsed = tokenizeStartupCommand(args, shell)
  const label = agent ? `${agent[0]!.toUpperCase()}${agent.slice(1)}` : agent
  if (!parsed.ok) {
    throw new Error(`${label} Arguments are invalid: ${parsed.error}`)
  }
  if (!isAgentSessionLaunchArgs(parsed.tokens)) {
    throw new Error(`${label} Arguments are too long.`)
  }
  return parsed.tokens
}

/** Match terminal argument grouping before filtering provider-owned flags. */
export function structuredAgentConfiguredArgs(
  agent: string,
  settings: StructuredAgentArgsSettings,
  platform: NodeJS.Platform = process.platform
): string[] {
  const shell = structuredAgentStartupShell(settings, platform)
  const parsed = tokenizeStartupCommand(
    isTuiAgent(agent)
      ? projectAgentLaunchProfile(
          agent,
          { ...settings, agentLaunchChoices: undefined },
          { target: 'structured', shell }
        ).args
      : resolveTuiAgentLaunchArgs(agent, settings),
    shell
  )
  if (!parsed.ok) {
    throw new Error(`${agent} Arguments are invalid: ${parsed.error}`)
  }
  return parsed.tokens
}
