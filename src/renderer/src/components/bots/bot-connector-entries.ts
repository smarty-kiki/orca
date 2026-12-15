// The desktop's reads of a bot's connectors, as the shared list (src/shared/bots/bot-connector-entries). Settings
// and the bot page's Connectors tab list these rows; Needs you and the tab count the ones that need the owner.
import type { Translate } from '@/i18n/use-translate'
import type { BotDiscordView } from '@/lib/bot-discord-state'
import type { BotLarkView } from '@/lib/bot-lark-state'
import type { BotTelegramView } from '@/lib/bot-telegram-state'
import type { Bot } from '../../../../shared/bot-types'
import {
  botConnectorEntries as sharedBotConnectorEntries,
  type BotConnectorEntry
} from '../../../../shared/bots/bot-connector-entries'
import type { BotSlackView } from '@/lib/bot-slack-state'
import type { GoogleHostView } from './google/google-connect-client'
import type { ComposioBotView } from './composio/composio-client'
import type { BotToolsCheck, BotToolsView } from './bot-tool-checks'
import { discordCardFace } from './discord/use-discord-who-can-ask'
import { larkCardFace } from './lark/bot-lark-card-face'
import { slackCardFace } from './slack/bot-slack-card-face'
import { telegramCardFace } from './telegram/bot-telegram-card-face'
import { botConnectorTitleSeparator } from './bot-connector-titles'
import { translate } from '@/i18n/i18n'

export type {
  BotConnectorEntry,
  ComposioProblem
} from '../../../../shared/bots/bot-connector-entries'

/** What the list is built from: the stores each connector's row reads. */
export type BotConnectorSources = {
  slack: BotSlackView
  discord?: BotDiscordView
  telegram?: BotTelegramView
  lark?: BotLarkView
  google: GoogleHostView
  composio: ComposioBotView
  tools: BotToolsView
}

type BotConnectorInventory = {
  entries: BotConnectorEntry[]
  /** Absent rows from these services may still be configured on the host. */
  unresolved: string[]
}

const EMPTY_INVENTORY: BotConnectorInventory = { entries: [], unresolved: [] }

/**
 * The bot's connector rows in list order; null (no bot shown) reads nothing. Only a shown list
 * checks its apps' sign-ins (`apps`); counts and badges take a check it already ran (`finished`).
 */
export function useBotConnectorEntries(
  bot: Bot | null,
  appsCheck: Extract<BotToolsCheck, 'apps' | 'finished'> = 'finished'
): BotConnectorEntry[] {
  return useBotConnectorInventory(bot, appsCheck).entries
}

export function useBotConnectorInventory(
  _bot: Bot | null,
  _appsCheck: Extract<BotToolsCheck, 'apps' | 'finished'>
): BotConnectorInventory {
  // External connectors and app connections are retired; never read their host state.
  return EMPTY_INVENTORY
}

/** The list itself, from the bot and its sources. */
export function botConnectorEntries(
  bot: Bot,
  {
    slack,
    discord = { status: 'off' },
    telegram = { status: 'off' },
    lark = { status: 'off' },
    google,
    composio,
    tools
  }: BotConnectorSources,
  t: Translate = translate
): BotConnectorEntry[] {
  return sharedBotConnectorEntries(bot, {
    slack: (teamId) => {
      const face = slackCardFace(slack, teamId, null)
      return {
        workspace: face.workspace,
        // Can't check (signed in elsewhere aside) is not the owner's to fix.
        needsOwner: face.next !== null && face.next !== 'retry',
        updateNeeded: face.next === 'update'
      }
    },
    linearNeedsOwner: () => false,
    discordNeedsOwner: (server) =>
      discordCardFace(server, discord, null).status?.tone === 'attention',
    telegramNeedsOwner: (tg) => {
      const tone = telegramCardFace(tg, telegram).status?.tone
      return tone === 'attention'
    },
    larkNeedsOwner: (app) => {
      const tone = larkCardFace(app, lark).status?.tone
      return tone === 'attention' || tone === 'warning'
    },
    github: {
      installations: [],
      needsOwner: false
    },
    google:
      google.status === 'ready'
        ? { emails: google.google.accounts.map((account) => account.email) }
        : null,
    composio: {
      key: composio.status?.key,
      added: composio.status?.added === true,
      unread: Boolean(composio.error),
      connections: composio.connections?.connections ?? []
    },
    tools:
      tools.status === 'ready' && 'own' in tools.tools
        ? { own: tools.tools.own, problems: tools.problems }
        : null,
    words: {
      webhooks: t('bots.webhooks.name', 'Webhooks'),
      viaComposio: t('bots.composio.viaComposio', 'via Composio'),
      composioApps: t('bots.composio.toolName', 'Composio apps'),
      titleSeparator: botConnectorTitleSeparator()
    }
  })
}
