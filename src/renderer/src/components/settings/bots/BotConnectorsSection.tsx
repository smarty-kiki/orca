import React from 'react'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/i18n/use-translate'
import type { Bot } from '../../../../../shared/bot-types'

/** External app connectors are retired: the bot's Connectors tab and settings explain that. */
export function BotNoConnectors({ bot: _bot }: { bot: Bot }): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
      <p className="max-w-64 text-xs leading-5 text-muted-foreground">
        {t('bots.connectors.unavailable', 'External app connectors are unavailable in Orca Lite.')}
      </p>
    </div>
  )
}

/** A list built like Connectors: its title with Add, then its rows on one rounded card; a row's page
 *  (`page`) takes the list's place, so the title steps aside and the card goes flat. */
export function BotConnectorList({
  title,
  onAdd,
  page = null,
  notices,
  children
}: {
  title: string
  onAdd: (() => void) | null
  page?: string | null
  /** Between the title and the card. */
  notices?: React.ReactNode
  children: React.ReactNode
}): React.JSX.Element {
  const t = useTranslate()
  return (
    <>
      {page === null ? (
        <>
          {/* pl-3.25: the rows' logos sit 13 px in (the list's 1 px border, p-1 and a row's px-2). */}
          <div className="flex items-center justify-between gap-2 pr-1 pb-1 pl-3.25">
            <h3 className="text-sm font-semibold">{title}</h3>
            {onAdd ? (
              <Button variant="ghost" size="xs" onClick={onAdd}>
                {t('bots.connectors.add', 'Add')}
              </Button>
            ) : null}
          </div>
          {notices}
        </>
      ) : null}
      {/* The same rows either way, so a page and its dialogs keep their state. */}
      <div
        data-page={page !== null}
        className="rounded-[10px] border border-border bg-card p-1 data-[page=true]:rounded-none data-[page=true]:border-0 data-[page=true]:bg-transparent data-[page=true]:p-0"
      >
        {children}
      </div>
    </>
  )
}

/**
 * The bot's connectors, one row per workspace, org or app, with Add in the list's header: the
 * bot page's Connectors tab and the Connectors page of its settings.
 */
export function BotConnectorsSection({
  bot
}: {
  bot: Bot
  /** A shared agent seen by a teammate: the list without Add. */
  readOnly?: boolean
}): React.JSX.Element {
  return (
    <section className="flex flex-col gap-0.5">
      <BotNoConnectors bot={bot} />
    </section>
  )
}
