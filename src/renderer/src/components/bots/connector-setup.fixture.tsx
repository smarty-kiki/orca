import { defineFixture } from '../../component-fixtures/component-fixture'
import { withBotConnectorRuntime } from '@/lib/bot-connector-host-calls.test-fixture'
import { ConfirmationDialogProvider } from '../dismiss/confirmation/confirmation-dialog'
import { publishBots } from '@/lib/bot-catalog-snapshot'
import { stubBots } from '../../component-fixtures/fixture-bots'
import type { Bot } from '../../../../shared/bot-types'
import { BotSlackCard } from './slack/BotSlackCard'
import { BotSlackSetupDialog } from './slack/BotSlackSetupDialog'

const triage: Bot = {
  id: 'bot-triage',
  name: 'Triage bot',
  hostId: 'local',
  folder: 'triage',
  folderWorkspaceId: 'fw-triage',
  agent: 'claude',
  avatar: null,
  paused: false,
  notifications: { needsPermission: true, taskComplete: true, couldNotFinish: true },
  members: [],
  slack: null,
  linear: null,
  github: null,
  chatSessionId: null,
  createdAt: 1,
  updatedAt: 1
}

const notAnswered = async (): Promise<{ ok: false; error: string }> => ({
  ok: false,
  error: 'fixture'
})

// The bot in one Slack workspace, its card open on who can ask it.
const slackBot: Bot = {
  ...triage,
  slack: { appId: 'A1', teamId: 'T1' },
  members: [{ id: 'U-sam', name: 'Sam Lee' }]
}

export const slackInstalled = defineFixture({
  width: 1100,
  setup: () => {
    publishBots([slackBot])
    Reflect.set(window.api, 'botSlack', {
      state: async () => ({
        ok: true,
        value: {
          state: 'installed',
          teamId: 'T1',
          teamName: 'Acme',
          appId: 'A1',
          botUserId: 'UB',
          installerUserId: 'U-dana'
        }
      }),
      members: notAnswered
    })
  },
  render: () => (
    <ConfirmationDialogProvider>
      <BotSlackCard bot={slackBot} defaultOpen />
    </ConfirmationDialogProvider>
  )
})

const slackState = (): unknown => ({
  ok: true,
  value: {
    state: 'installed',
    teamId: 'T1',
    teamName: 'Acme',
    appId: 'A1',
    botUserId: 'UB',
    installerUserId: 'U-dana',
    installerName: 'Dana Lee',
    postAs: 'person',
    poster: { name: 'Dana Lee' }
  }
})

function slackSetupDone(subject: Bot): ReturnType<typeof defineFixture> {
  return defineFixture({
    width: 1100,
    setup: () => {
      stubBots([subject])
      Reflect.set(window.api, 'botSlack', { state: async () => slackState(), members: notAnswered })
      withBotConnectorRuntime(window.api)
    },
    render: () => (
      <ConfirmationDialogProvider>
        <BotSlackSetupDialog bot={subject} teamId="T1" open onOpenChange={() => {}} />
      </ConfirmationDialogProvider>
    )
  })
}

// A long bot name, handle and login: the title ends in an ellipsis on one line, the full name on
// hover; in the try-it sample the ask gives way before the handle.
const longSlackBot: Bot = {
  ...slackBot,
  name: 'Orchestration builder for the whole engineering team'
}

// Slack's setup, once installed: how to ask it, before Done.
export const slackSetupInstalled = slackSetupDone(slackBot)
// A long bot name: the title and the mention end in an ellipsis on one line.
export const slackSetupInstalledLongName = slackSetupDone(longSlackBot)

// A Full access bot's Slack row: the advice and what Sam reaches.
export const slackRowOpenSetup = defineFixture({
  width: 720,
  setup: () => {
    publishBots([{ ...slackBot, permissionMode: 'full-access', agent: 'codex' }])
    Reflect.set(window.api, 'botSlack', { state: async () => slackState(), members: notAnswered })
  },
  render: () => (
    <ConfirmationDialogProvider>
      <BotSlackCard
        bot={{ ...slackBot, permissionMode: 'full-access', agent: 'codex' }}
        defaultOpen
      />
    </ConfirmationDialogProvider>
  )
})
