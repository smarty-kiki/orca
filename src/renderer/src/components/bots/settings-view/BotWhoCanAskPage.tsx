// Who can ask the bot, every connector at once: each Slack workspace and Discord server's own whole list.
import type { Bot, BotDiscordServer } from '../../../../../shared/bot-types'
import { BotNoConnectors } from '../../settings/bots/BotConnectorsSection'
import { type BotConnectorEntry, useBotConnectorEntries } from '../bot-connector-entries'
import { botConnectorTitleText } from '../bot-connector-titles'
import { ACCOUNT_CONNECTORS } from '../bot-connectors'
import { BotWhoCanAskList, type BotWhoCanAskService } from '../BotWhoCanAskList'
import { useDiscordCard } from '../discord/BotDiscordCard'
import { useSlackWhoCanAsk } from '../slack/use-slack-who-can-ask'

type PeopleEntry = Extract<BotConnectorEntry, { kind: 'slack' | 'discord' }>

function ConnectorPeople({
  bot,
  entry,
  people
}: {
  bot: Bot
  entry: PeopleEntry
  people: BotWhoCanAskService
}): React.JSX.Element {
  const connector = ACCOUNT_CONNECTORS.find((candidate) => candidate.id === entry.kind)
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <h3 className="flex items-center gap-2 px-1 text-xs font-medium text-muted-foreground">
        {connector ? <connector.Icon className="size-3.5 shrink-0" /> : null}
        <span className="min-w-0 truncate">{botConnectorTitleText(entry.title)}</span>
      </h3>
      <div className="rounded-[10px] bg-foreground/[0.035] p-3">
        <BotWhoCanAskList bot={bot} service={people} />
      </div>
    </section>
  )
}

function SlackPeople({
  bot,
  entry
}: {
  bot: Bot
  entry: PeopleEntry & { kind: 'slack' }
}): React.JSX.Element {
  return <ConnectorPeople bot={bot} entry={entry} people={useSlackWhoCanAsk(bot, entry.teamId)} />
}

function DiscordPeople(p: { bot: Bot; entry: PeopleEntry; server: BotDiscordServer }) {
  return (
    <ConnectorPeople bot={p.bot} entry={p.entry} people={useDiscordCard(p.bot, p.server).people} />
  )
}

export function BotWhoCanAskPage({ bot }: { bot: Bot }): React.JSX.Element {
  const entries = useBotConnectorEntries(bot).filter(
    (entry): entry is PeopleEntry => entry.kind === 'slack' || entry.kind === 'discord'
  )
  if (entries.length === 0) {
    return <BotNoConnectors bot={bot} />
  }
  return (
    <>
      {entries.map((entry) => {
        switch (entry.kind) {
          case 'slack':
            return <SlackPeople key={entry.key} bot={bot} entry={entry} />
          case 'discord':
            return <DiscordPeople key={entry.key} bot={bot} entry={entry} server={entry.discord} />
        }
      })}
    </>
  )
}
