import React from 'react'
import type { BotConnectorId } from './AddConnectorDialog'
import type { Bot } from '../../../../shared/bot-types'

/** External service connections are retired; old chat cards can no longer start connector setup. */
export function useConnectorSetup(_bot: Bot): {
  start: (connector: BotConnectorId, options?: { workspace?: string }) => void
  dialogs: React.ReactNode
} {
  return {
    start: () => {},
    dialogs: null
  }
}
