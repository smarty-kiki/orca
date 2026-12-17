// A bot's launch arguments: a per-agent override for the host's Settings → Agents arguments.
import { useContext, useId, useRef, useState } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { useTranslate } from '@/i18n/use-translate'
import { botAgentLabel } from '@/components/bots/bot-presentation'
import {
  SettingsControlsOffContext,
  SettingsInsetGroup
} from '@/components/bots/settings-view/BotSettingsRows'
import {
  BOT_LAUNCH_ARGUMENTS_MAX_LENGTH,
  botAgentAcceptsArguments,
  botLaunchWithArguments
} from '../../../../../shared/bots/bot-launch'
import type { Bot } from '../../../../../shared/bot-types'
import type { BotUpdateParams } from '../../../../../shared/rpc-contract/bots-params'
import { useSaveOnClose } from './use-save-on-close'

type Update = (updates: BotUpdateParams['updates']) => Promise<Bot | null>

export function BotArgumentsSettings({
  bot,
  update
}: {
  bot: Bot
  update: Update
}): React.JSX.Element {
  const t = useTranslate()
  const inputId = useId()
  const helperId = useId()
  const controlsOff = useContext(SettingsControlsOffContext)
  const supported = botAgentAcceptsArguments(bot.agent)
  const saved = bot.launch?.arguments ?? ''
  const [draft, setDraft] = useState(saved)
  const [seenSaved, setSeenSaved] = useState(saved)
  const [saving, setSaving] = useState(false)
  const savingRef = useRef(false)
  if (saved !== seenSaved) {
    setSeenSaved(saved)
    if (draft.trim() === seenSaved.trim()) {
      setDraft(saved)
    }
  }
  const dirty = draft.trim() !== saved.trim()
  const commit = async (raw: string): Promise<void> => {
    if (controlsOff || !supported || savingRef.current) {
      return
    }
    const next = raw.trim()
    if (next === saved.trim()) {
      setDraft(next)
      return
    }
    savingRef.current = true
    setSaving(true)
    try {
      const updated = await update({ launch: botLaunchWithArguments(bot.launch, next) })
      setDraft(updated ? (updated.launch?.arguments ?? '') : raw)
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }
  useSaveOnClose(dirty && supported ? () => void commit(draft) : null)
  const agent = botAgentLabel(bot.agent)
  const label = t('settings.bots.arguments', 'Arguments')
  return (
    <SettingsInsetGroup>
      <div className="flex min-w-0 flex-col gap-2 px-3 py-2.5">
        <div className="min-w-0 text-[13px]">
          <label htmlFor={inputId} className="block font-medium leading-[18px]">
            {label}
          </label>
          <p className="text-xs leading-4 text-muted-foreground">
            {supported
              ? t(
                  'settings.bots.argumentsDescription',
                  'Command-line arguments passed to {{agent}} when this bot starts its agent.',
                  { agent }
                )
              : t(
                  'settings.bots.argumentsUnsupported',
                  '{{agent}} doesn’t accept launch arguments for chats yet.',
                  { agent }
                )}
          </p>
        </div>
        <Textarea
          id={inputId}
          variant="code"
          rows={2}
          value={draft}
          disabled={!supported || controlsOff || saving}
          readOnly={saving}
          spellCheck={false}
          maxLength={BOT_LAUNCH_ARGUMENTS_MAX_LENGTH}
          aria-describedby={supported ? helperId : undefined}
          placeholder={t('settings.bots.argumentsPlaceholder', '--flag value')}
          onChange={(event) => setDraft(event.target.value.replace(/[\r\n]/g, ''))}
          onBlur={() => void commit(draft)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault()
              event.currentTarget.blur()
            }
          }}
          className="min-h-14 resize-none"
        />
        {supported ? (
          <p id={helperId} className="text-xs leading-4 text-muted-foreground">
            {t(
              'settings.bots.argumentsHelper',
              'Replaces this computer’s default arguments from Settings → Agents. Applies to new chats and when an existing chat starts its agent again; leave empty to use the default.'
            )}
          </p>
        ) : null}
      </div>
    </SettingsInsetGroup>
  )
}
