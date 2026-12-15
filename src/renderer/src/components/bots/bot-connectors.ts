import {
  LOCAL_EXECUTION_HOST_ID,
  type ExecutionHostId
} from '../../../../shared/execution-host/execution-host'
import type { ComponentType } from 'react'
import { translate } from '@/i18n/i18n'
import {
  botDiscordServers,
  botLarkApps,
  botLinearWorkspaces,
  botSlackApps,
  botTelegramBots,
  type Bot
} from '../../../../shared/bot-types'

export type BotConnector = {
  id: 'slack' | 'discord' | 'telegram' | 'lark' | 'google' | 'linear' | 'github' | 'webhooks'
  label: string
  Icon: ComponentType<{ className?: string }>
  /** False shows the connector as "Coming soon"; see useBotConnectorAvailable for Linear and GitHub. */
  available: boolean
  /** link: an account the connector list links. chat: set up by asking the bot in its Chat. */
  add: 'link' | 'chat'
}

/** External service connections (Slack, Discord, Telegram, Lark, Google, Webhooks, etc.) are retired. */
export const BOT_CONNECTORS: readonly BotConnector[] = []

/** The connectors that link an account, for lists of linked accounts across bots. */
export const ACCOUNT_CONNECTORS = BOT_CONNECTORS.filter((connector) => connector.add === 'link')

/** External connectors are retired, so none can be added or offered. */
export function useBotConnectorAvailable(
  _hostId: ExecutionHostId = LOCAL_EXECUTION_HOST_ID
): (connector: BotConnector) => boolean {
  return () => false
}

/** The same test the bot's Connectors settings use, for connectors a bot's own record shows. */
export function connectorAdded(bot: Bot, id: BotConnector['id']): boolean {
  return (
    (id === 'slack' && botSlackApps(bot).length > 0) ||
    (id === 'discord' && botDiscordServers(bot).length > 0) ||
    (id === 'telegram' && botTelegramBots(bot).length > 0) ||
    (id === 'lark' && botLarkApps(bot).length > 0) ||
    (id === 'linear' && botLinearWorkspaces(bot).length > 0) ||
    (id === 'github' && bot.github !== null) ||
    (id === 'google' && bot.google === true)
  )
}

/** A computer's line for a connector whose links live on its bots. */
export function botsLinkSummary(bots: readonly Bot[], id: 'discord' | 'telegram' | 'lark'): string {
  return bots.some((bot) => connectorAdded(bot, id))
    ? translate('settings.bots.slackConnected', 'Connected')
    : id === 'discord'
      ? translate('settings.bots.noDiscordBots', 'No bots on Discord yet')
      : id === 'telegram'
        ? translate('settings.bots.noTelegramBots', 'No bots on Telegram yet')
        : translate('settings.bots.noLarkBots', 'No bots on Feishu / Lark yet')
}

/** External connectors are retired: every bot has no addable connectors. */
export function useBotConnectorState(_bot: Bot): {
  catalog: readonly BotConnector[]
  available: (connector: BotConnector) => boolean
  added: (connector: BotConnector) => boolean
} {
  return { catalog: [], available: () => false, added: () => false }
}

/** The action that adds access to a connected account connector, on its chat card and its row: GitHub's
 *  install page adds repositories or organizations, Slack and Linear another workspace. */
export function connectorAddAccessLabel(id: 'slack' | 'linear' | 'github' | 'discord'): string {
  if (id === 'github') {
    return translate('bots.connectors.addGitHubAccess', 'Add repositories or organizations')
  }
  if (id === 'discord') {
    return translate('bots.connectors.addAnotherServer', 'Add another server')
  }
  return translate('bots.connectors.addAnotherWorkspace', 'Add another workspace')
}
