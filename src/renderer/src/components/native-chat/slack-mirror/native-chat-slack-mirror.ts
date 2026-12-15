// Slack mirroring is retired: bot chats never read or post to Slack threads.
import { createContext, useContext } from 'react'
import {
  useConfirmationDialog,
  type ConfirmationDialogContextValue
} from '@/components/dismiss/confirmation/confirmation-dialog-context'
import type { Bot } from '../../../../../shared/bot-types'
import type { ExternalConversationLink } from '../../../../../shared/connectors/external-conversation-link'
import type { SlackMirrorStatus } from '../../../../../shared/connectors/connector-slack-mirror-contract'

export type NativeChatSlackMirror = {
  /** The bot as the catalog has it now; null once it is gone. */
  bot: () => Bot | null
  botName: string
  sessionId: string
  link: ExternalConversationLink
  /** Some message of this chat is in the thread. */
  anyPosted: boolean
  setOn: (on: boolean) => Promise<boolean>
  post: (itemId: string, action: 'retry' | 'dismiss' | 'delete') => Promise<boolean>
  status: () => Promise<SlackMirrorStatus | null>
}

export const NativeChatSlackMirrorContext = createContext<NativeChatSlackMirror | null>(null)

export function useNativeChatSlackMirrorContext(): NativeChatSlackMirror | null {
  return useContext(NativeChatSlackMirrorContext)
}

/** Slack mirror is retired, so no chat has a mirror link. */
export function useNativeChatSlackMirror(
  _bot: Bot | null,
  _sessionId: string,
  _isVisible: boolean
): NativeChatSlackMirror | null {
  return null
}

/** The confirm a rewind asks with. */
export function useNativeChatRewindConfirm(): ConfirmationDialogContextValue {
  return useConfirmationDialog()
}
