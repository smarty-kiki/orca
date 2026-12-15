// Webhooks are retired; old chats show nothing for a hook card.
import type React from 'react'
import type { NativeChatVisualOwner } from './media/visuals/native-chat-visual-owner'

export function NativeChatWebhookCard(_props: {
  owner: NativeChatVisualOwner
  hookId: string
}): React.ReactNode {
  return null
}
