// @vitest-environment happy-dom
import { renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { useNativeChatSlackMirror } from './native-chat-slack-mirror'

const readFolderFromHost = vi.hoisted(() => vi.fn())
vi.mock('@/store/folder-workspaces/folder-workspace-host-read', () => ({ readFolderFromHost }))

it('never reads Slack mirror links or posts: Slack mirroring is retired', () => {
  const view = renderHook(() => useNativeChatSlackMirror(null, 's1', true))
  expect(view.result.current).toBeNull()
  expect(readFolderFromHost).not.toHaveBeenCalled()
})
