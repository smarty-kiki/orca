// @vitest-environment happy-dom

import { makeFolderWorkspace } from '@/store/folder-workspaces/folder-workspace.test-fixture'
import type React from 'react'
import { act, cleanup, render, renderHook } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '@/store/index'
import { ConfirmationDialogProvider } from '@/components/dismiss/confirmation/confirmation-dialog'
import { TooltipProvider } from '@/components/ui/tooltip'
import { publishBots, readBots } from '@/lib/bot-catalog-snapshot'
import { dispatchWorkspaceTabCommand } from '@/lib/workspace/tabs/workspace-tab-commands'
import { setLocalRuntimeCapabilitiesForTests } from '@/runtime/hosts/capabilities/local-runtime-capabilities'
import { runtimeCompatibilityChecks } from '@/runtime/rpc/compatibility/runtime-compatibility-cache'
import { useWebSessionTabsSync } from '@/runtime/web-session-tabs-sync/use-web-session-tabs-sync'
import { resetWebSessionTabsSyncTestState } from '@/runtime/web-session-tabs-sync/testing/web-session-tabs-sync.test-fixture'
import { useTeammateViewLifetime } from '@/runtime/teammate-view/teammate-view-lifetime'
import { endTeammateView, viewTeammateWorkspace } from '@/runtime/teammate-view/teammate-view-owner'
import { teammateViewOwner } from '../../../../shared/workspace/identity/teammate-view-owner-name'
import { findPinnedHomeTabId } from '../tab-bar/model/pinned-home-tab'
import type { TabBarItem } from '../tab-bar/model/tab-bar-item-model'
import { canCloseChatPane } from '../native-chat/pane/actions/use-structured-chat-pane-actions'
import { BotHomeChat } from './BotHomeChat'
import { displayedTabOrder, homeBotLookupFor } from './bot-home-tab-order'
import { openBotSession } from './bot-session-open'
import { isBotChatTab } from './bot-workspace'
import { structuredAgentSessionTargetForTab } from '@/runtime/native-chat/session-ownership/structured-agent-session-owner'
import { useBotNewChatLaunch } from './use-bot-new-chat-launch'
import { openWorkspaceHomeChatRow } from './workspace-agent-target'
import type { Bot } from '../../../../shared/bot-types'
import { resolveWorkspaceAgent } from '../../../../shared/bots/workspace-agent-resolution'
import { STRUCTURED_AGENT_SESSION_REVEAL_RUNTIME_CAPABILITY } from '../../../../shared/agent-session/capabilities/structured-agent-session-surface-capabilities'
import {
  LOCAL_EXECUTION_HOST_ID,
  toRuntimeExecutionHostId
} from '../../../../shared/execution-host/execution-host'
import {
  MIN_COMPATIBLE_RUNTIME_CLIENT_VERSION,
  RUNTIME_PROTOCOL_VERSION
} from '../../../../shared/remote-runtime/protocol/protocol-version'
import { SESSION_TABS_PERSON_LIST_RUNTIME_CAPABILITY } from '../../../../shared/remote-runtime/protocol/session-tabs-runtime-capabilities'
import { createGlobalSettingsFixture } from '../../../../shared/settings/global-settings-test-fixture'
import {
  OWNER_VIEW_ACCOUNT,
  personWorkspaceKey
} from '../../../../shared/workspace/identity/person-workspace-key'
import { OWNER_UNMADE_HOME_ID } from '../../../../shared/bots/bot-chat-tree-homes'
import { folderWorkspaceKey } from '../../../../shared/workspace/identity/workspace-scope'
import type { Tab } from '../../../../shared/workspace-layout/tab-groups/tab-types'
import { offerTeamSharing } from '@/runtime/hosts/shared-bot-hosts/team-sharing-offered.test-fixture'

const FOLDER_ID = 'home-1'
const HOME = folderWorkspaceKey(FOLDER_ID)
const AGENT_ID = 'agent-1'
const MATE_ACCOUNT_ID = 'acct-mate'
const VIEW = personWorkspaceKey({
  folderWorkspaceId: FOLDER_ID,
  botId: AGENT_ID,
  accountId: MATE_ACCOUNT_ID
})
const VIEW_ENV_ID = teammateViewOwner(VIEW)
const OWNER_HOME_SESSION = 'owner-home-session'
const MATE_HOME_SESSION = 'mate-home-session'
const MATE_SIDE_SESSION = 'mate-side-session'
const OWNER_SIDE_SESSION = 'owner-side-session'

const VIEW_ENV_STATUS = {
  runtimeId: 'rt-view-1',
  rendererGraphEpoch: 'epoch-1',
  graphStatus: 'ready',
  authoritativeWindowId: null,
  liveTabCount: 1,
  liveLeafCount: 1,
  runtimeProtocolVersion: RUNTIME_PROTOCOL_VERSION,
  minCompatibleRuntimeClientVersion: MIN_COMPATIBLE_RUNTIME_CLIENT_VERSION,
  capabilities: [STRUCTURED_AGENT_SESSION_REVEAL_RUNTIME_CAPABILITY],
  appVersion: '1.0.0',
  protocolVersion: RUNTIME_PROTOCOL_VERSION,
  minCompatibleMobileVersion: MIN_COMPATIBLE_RUNTIME_CLIENT_VERSION
}

function makeAgent(overrides: Partial<Bot> = {}): Bot {
  return {
    id: AGENT_ID,
    name: 'Atlas',
    hostId: LOCAL_EXECUTION_HOST_ID,
    folder: 'atlas',
    folderWorkspaceId: FOLDER_ID,
    agent: 'claude',
    avatar: null,
    paused: false,
    notifications: { needsPermission: true, taskComplete: true, couldNotFinish: true },
    members: [],
    shares: [
      {
        kind: 'account',
        shareId: 'share-1',
        accountId: MATE_ACCOUNT_ID,
        name: 'Maya',
        email: 'maya@example.com',
        addedAt: 1,
        homeSessionId: MATE_HOME_SESSION
      }
    ],
    slack: null,
    linear: null,
    github: null,
    chatSessionId: OWNER_HOME_SESSION,
    createdAt: 1,
    updatedAt: 1,
    ...overrides
  }
}

type ChatTab = Tab & { contentType: 'agent-session' }

function makeChatTab(
  worktreeId: string,
  sessionId: string,
  overrides: Partial<ChatTab> = {}
): ChatTab {
  return {
    id: `structured-agent-session-${sessionId}`,
    entityId: sessionId,
    groupId: `group-${worktreeId}`,
    worktreeId,
    contentType: 'agent-session',
    label: sessionId,
    customLabel: null,
    color: null,
    sortOrder: 0,
    createdAt: 1,
    executionHostId: LOCAL_EXECUTION_HOST_ID,
    agentSessionAgent: 'claude',
    ...overrides
  }
}

function toTabBarItem(tab: Tab): TabBarItem {
  if (tab.contentType !== 'agent-session') {
    throw new Error(`Expected agent-session tab, got ${tab.contentType}`)
  }
  return {
    type: 'agent-session',
    id: tab.id,
    unifiedTabId: tab.id,
    isPinned: tab.isPinned === true,
    data: { ...tab, contentType: 'agent-session' }
  }
}

function withProviders({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <TooltipProvider>
      <ConfirmationDialogProvider>{children}</ConfirmationDialogProvider>
    </TooltipProvider>
  )
}

function seedOwnerHomeInStore(): void {
  useAppStore.setState(useAppStore.getInitialState(), true)
  const ownerHomeTab = makeChatTab(HOME, OWNER_HOME_SESSION, { isPinned: true })
  const ownerSideTab = makeChatTab(HOME, OWNER_SIDE_SESSION)
  useAppStore.setState({
    workspaceSessionReady: true,
    activeView: 'terminal',
    activeWorktreeId: HOME,
    activeWorkspaceKey: HOME,
    activeWorkspaceExecutionHostId: LOCAL_EXECUTION_HOST_ID,
    settings: createGlobalSettingsFixture({
      botsEnabled: true,
      skipNewHomeChatConfirm: true
    }),
    unifiedTabsByWorktree: {
      [HOME]: [ownerHomeTab, ownerSideTab]
    },
    groupsByWorktree: {
      [HOME]: [
        {
          id: ownerHomeTab.groupId,
          worktreeId: HOME,
          activeTabId: ownerHomeTab.id,
          tabOrder: [ownerHomeTab.id, ownerSideTab.id]
        }
      ]
    },
    activeGroupIdByWorktree: { [HOME]: ownerHomeTab.groupId },
    activeTabIdByWorktree: { [HOME]: ownerHomeTab.id },
    activeTabTypeByWorktree: { [HOME]: 'agent-session' },
    activeTabId: ownerHomeTab.id
  })
}

/** Enters K with the window's real paired tab sync mounted; its list arrives on the view's stream. */
async function enterTeammateViewWithChats(
  runtimeCall: ReturnType<typeof vi.fn>,
  envCall: ReturnType<typeof vi.fn> = vi.fn(async (request: { method: string }) =>
    request.method === 'status.get'
      ? { ok: true, result: VIEW_ENV_STATUS }
      : { ok: true, result: {} }
  ),
  options: { empty?: boolean } = {}
): Promise<{ leave: () => void }> {
  let push: ((response: unknown) => void) | null = null
  resetWebSessionTabsSyncTestState()
  setLocalRuntimeCapabilitiesForTests([SESSION_TABS_PERSON_LIST_RUNTIME_CAPABILITY])
  vi.stubGlobal('api', {
    ...window.api,
    ui: {
      ...window.api?.ui,
      setShortcutRecorderFocused: vi.fn()
    },
    folderWorkspaces: {
      list: vi.fn(async () => [])
    },
    runtime: {
      ...window.api?.runtime,
      call: runtimeCall,
      subscribe: vi.fn(async () => ({ unsubscribe: vi.fn() }))
    },
    runtimeEnvironments: {
      ...window.api?.runtimeEnvironments,
      call: envCall,
      getStatus: vi.fn(async () => ({ ok: true, result: VIEW_ENV_STATUS })),
      subscribe: vi.fn(
        async (
          args: { selector: string; method: string },
          callbacks: { onResponse: (response: unknown) => void }
        ) => {
          if (args.selector === VIEW_ENV_ID && args.method === 'session.tabs.subscribe') {
            push = callbacks.onResponse
          }
          return { unsubscribe: vi.fn(), sendBinary: vi.fn() }
        }
      )
    }
  })
  const agent = makeAgent()
  publishBots([agent])
  const { unmount } = renderHook(() => {
    useWebSessionTabsSync()
    useTeammateViewLifetime()
  })
  act(() => viewTeammateWorkspace(agent, MATE_ACCOUNT_ID, 'people-row'))
  await vi.waitFor(() => expect(push).not.toBeNull())
  const snapshotTab = (
    sessionId: string,
    title: string,
    isActive: boolean,
    isPinned?: boolean
  ) => ({
    type: 'agent-session',
    id: `agent-session:${sessionId}`,
    sessionId,
    title,
    agent: 'claude',
    isActive,
    ...(isPinned ? { isPinned: true } : {})
  })
  // As main's view channel sends it: keyed by K, where the teammate's own devices read the Home.
  const snapshot = options.empty
    ? {
        type: 'snapshot',
        worktree: VIEW,
        publicationEpoch: 'renderer:epoch-1',
        snapshotVersion: 1,
        activeGroupId: null,
        activeTabId: null,
        activeTabType: null,
        tabGroups: [],
        tabs: []
      }
    : {
        // The owner's Home and a side chat come BEFORE the teammate's Home, to prove pinning and order.
        type: 'snapshot',
        worktree: VIEW,
        publicationEpoch: 'renderer:epoch-1',
        snapshotVersion: 1,
        activeGroupId: 'g-mate',
        activeTabId: `agent-session:${OWNER_HOME_SESSION}`,
        activeTabType: 'agent-session',
        tabGroups: [
          {
            id: 'g-mate',
            activeTabId: `agent-session:${OWNER_HOME_SESSION}`,
            tabOrder: [
              `agent-session:${OWNER_HOME_SESSION}`,
              `agent-session:${MATE_SIDE_SESSION}`,
              `agent-session:${MATE_HOME_SESSION}`
            ]
          }
        ],
        tabs: [
          snapshotTab(OWNER_HOME_SESSION, "Owner's Home", true),
          snapshotTab(MATE_SIDE_SESSION, 'Side chat', false),
          snapshotTab(MATE_HOME_SESSION, 'Home', false, true)
        ]
      }
  act(() => push?.({ ok: true, result: snapshot }))
  expect(useAppStore.getState().activeWorktreeId).toBe(VIEW)
  if (!options.empty) {
    await vi.waitFor(() =>
      expect(useAppStore.getState().unifiedTabsByWorktree[VIEW] ?? []).toHaveLength(3)
    )
  }
  return {
    leave: () => {
      act(() => endTeammateView(HOME, 'back'))
      unmount()
    }
  }
}

function requestMethodOf(request: unknown): string {
  return typeof request === 'object' &&
    request !== null &&
    'method' in request &&
    typeof request.method === 'string'
    ? request.method
    : ''
}

// The TabBar + menu's body is a lazy chunk; load it once up front so a cold transform (slow CI
// workers) is not charged to the first menu open's findByText wait.
beforeAll(async () => {
  await import('../tab-bar/create-menu/TabBarNewTabMenuContent')
})

let stopSharing = (): void => {}
// This account has sharing on, as main says it.
beforeEach(async () => {
  stopSharing = (await offerTeamSharing()).stop
})

afterEach(() => {
  // A failed test skips its own unmount; unmount it while its window.api stubs still exist.
  cleanup()
  stopSharing()
  runtimeCompatibilityChecks.clear()
  publishBots([])
  useAppStore.setState(useAppStore.getInitialState(), true)
  setLocalRuntimeCapabilitiesForTests([])
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('workspace-scoped agent resolution', () => {
  it('opens the owner’s Home not made yet from its row in his workspace, never the row’s id', async () => {
    useAppStore.setState(useAppStore.getInitialState(), true)
    const envCall = vi.fn(async (request: { method: string }) =>
      request.method === 'bots.chat.open'
        ? { ok: true, result: { sessionId: 'owner-home-new' } }
        : { ok: true, result: VIEW_ENV_STATUS }
    )
    vi.stubGlobal('api', {
      ...window.api,
      runtimeEnvironments: {
        ...window.api?.runtimeEnvironments,
        call: envCall,
        getStatus: vi.fn(async () => ({ ok: true, result: VIEW_ENV_STATUS }))
      }
    })
    const agent = makeAgent({ chatSessionId: null })
    publishBots([agent])
    const owners = personWorkspaceKey({
      folderWorkspaceId: FOLDER_ID,
      botId: AGENT_ID,
      accountId: OWNER_VIEW_ACCOUNT
    })
    await openWorkspaceHomeChatRow(agent, OWNER_UNMADE_HOME_ID, owners).catch(() => false)
    expect(envCall.mock.calls.map(([request]) => request.method)).toContain('bots.chat.open')
  })

  it('never auto-opens owner Home when mounting BotHomeChat in an empty teammate workspace', async () => {
    seedOwnerHomeInStore()
    const runtimeCall = vi.fn(async (request: { method: string; params?: unknown }) => {
      if (request.method === 'bots.list') {
        return { ok: true, result: { bots: [makeAgent()], botsEnabled: true } }
      }
      if (request.method === 'bots.groups.list') {
        return { ok: true, result: { groups: [] } }
      }
      return { ok: true, result: { sessionId: 'unexpected-open' } }
    })
    const { leave } = await enterTeammateViewWithChats(runtimeCall, undefined, { empty: true })
    try {
      expect(useAppStore.getState().unifiedTabsByWorktree[VIEW] ?? []).toEqual([])
      const mounted = render(<BotHomeChat workspaceId={VIEW} />)
      await act(async () => {
        await Promise.resolve()
      })
      mounted.unmount()

      const chatOpenCalls = runtimeCall.mock.calls
        .map(([request]) => requestMethodOf(request))
        .filter((method) => method === 'bots.chat.open')
      expect(chatOpenCalls).toEqual([])
    } finally {
      leave()
    }
  })

  it('pins and locks the teammate Home chat in K while leaving the owner Home chat unlocked there', async () => {
    seedOwnerHomeInStore()
    const runtimeCall = vi.fn(async () => ({ ok: true, result: {} }))
    const { leave } = await enterTeammateViewWithChats(runtimeCall)
    try {
      const tabsInView = useAppStore.getState().unifiedTabsByWorktree[VIEW] ?? []
      const ownerHomeInView = tabsInView.find((tab) => tab.entityId === OWNER_HOME_SESSION)!
      const mateSideInView = tabsInView.find((tab) => tab.entityId === MATE_SIDE_SESSION)!
      const mateHomeInView = tabsInView.find((tab) => tab.entityId === MATE_HOME_SESSION)!

      expect(isBotChatTab(mateHomeInView, useAppStore.getState())).toBe(true)
      expect(isBotChatTab(ownerHomeInView, useAppStore.getState())).toBe(false)
      expect(isBotChatTab(mateSideInView, useAppStore.getState())).toBe(false)

      // Pinned Home lookup and displayed tab order place teammate's Home first in K, never owner's Home.
      const lookup = homeBotLookupFor(readBots(), VIEW)
      expect(lookup).not.toBeNull()
      const rawOrder = [ownerHomeInView.id, mateSideInView.id, mateHomeInView.id]
      expect(displayedTabOrder(rawOrder, tabsInView, VIEW)).toEqual([
        mateHomeInView.id,
        ownerHomeInView.id,
        mateSideInView.id
      ])
      expect(
        findPinnedHomeTabId(
          [ownerHomeInView, mateSideInView, mateHomeInView].map(toTabBarItem),
          lookup
        )
      ).toBe(mateHomeInView.id)

      // Home close lock blocks Cmd+W / close command and chat pane close for teammate's Home, not owner's.
      expect(
        canCloseChatPane(1, mateHomeInView, isBotChatTab(mateHomeInView, useAppStore.getState()))
      ).toBe(false)
      expect(
        canCloseChatPane(1, ownerHomeInView, isBotChatTab(ownerHomeInView, useAppStore.getState()))
      ).toBe(true)
      dispatchWorkspaceTabCommand({
        type: 'close',
        target: { kind: 'tab', worktreeId: VIEW, tabId: mateHomeInView.id }
      })
      expect(
        useAppStore.getState().unifiedTabsByWorktree[VIEW]?.some((t) => t.id === mateHomeInView.id)
      ).toBe(true)

      // Side chat pin rule refuses pinning a side chat in K.
      useAppStore.getState().pinTab(mateSideInView.id)
      expect(
        useAppStore.getState().unifiedTabsByWorktree[VIEW]?.find((t) => t.id === mateSideInView.id)
          ?.isPinned
      ).not.toBe(true)

      // K's chats are the view's, as a teammate's device holds them: reached over the view, never locally.
      const viewHostId = toRuntimeExecutionHostId(VIEW_ENV_ID)
      for (const tab of [ownerHomeInView, mateSideInView, mateHomeInView]) {
        expect(tab.executionHostId).toBe(viewHostId)
        expect(structuredAgentSessionTargetForTab(useAppStore.getState(), tab)).toEqual({
          kind: 'environment',
          environmentId: VIEW_ENV_ID
        })
      }
    } finally {
      leave()
    }
  })

  it('keeps owner behavior outside K byte-identical across Home pin, New Home Chat, side chat, open, and legacy tabs', async () => {
    seedOwnerHomeInStore()
    const ownerAgent = makeAgent()
    publishBots([ownerAgent])

    const calls: { method: string; params: unknown }[] = []
    const runtimeCall = vi.fn(async (request: { method: string; params?: unknown }) => {
      calls.push({ method: request.method, params: request.params })
      if (request.method === 'bots.chat.reset') {
        return { ok: true, result: { sessionId: 'owner-home-reset' } }
      }
      if (request.method === 'bots.session.start') {
        return { ok: true, result: { sessionId: 'owner-side-new' } }
      }
      if (request.method === 'bots.chat.open') {
        return { ok: true, result: { sessionId: OWNER_HOME_SESSION } }
      }
      if (request.method === 'bots.list') {
        return { ok: true, result: { bots: [ownerAgent], botsEnabled: true } }
      }
      return { ok: true, result: {} }
    })
    vi.stubGlobal('api', {
      ...window.api,
      folderWorkspaces: { list: vi.fn(async () => []) },
      runtime: { ...window.api?.runtime, call: runtimeCall }
    })

    // Exact catalog object identity and Home pointer preserved outside K.
    const resolved = resolveWorkspaceAgent(readBots(), HOME)
    expect(resolved?.agent).toBe(ownerAgent)
    expect(resolved?.homeSessionId).toBe(OWNER_HOME_SESSION)
    expect(resolved?.isOwnWorkspace).toBe(true)

    const ownerTabs = useAppStore.getState().unifiedTabsByWorktree[HOME]!
    const ownerHomeTab = ownerTabs.find((tab) => tab.entityId === OWNER_HOME_SESSION)!
    const ownerSideTab = ownerTabs.find((tab) => tab.entityId === OWNER_SIDE_SESSION)!
    expect(isBotChatTab(ownerHomeTab, useAppStore.getState())).toBe(true)
    expect(isBotChatTab(ownerSideTab, useAppStore.getState())).toBe(false)
    expect(displayedTabOrder([ownerSideTab.id, ownerHomeTab.id], ownerTabs, HOME)).toEqual([
      ownerHomeTab.id,
      ownerSideTab.id
    ])

    // Old saved tab missing `executionHostId` still resolves as Home once this app's records own the workspace.
    const oldSavedHomeTab: Tab = { ...ownerHomeTab, executionHostId: undefined }
    useAppStore.setState({ folderWorkspaces: [makeFolderWorkspace({ id: FOLDER_ID })] })
    expect(isBotChatTab(oldSavedHomeTab, useAppStore.getState())).toBe(true)
    expect(
      displayedTabOrder(
        [ownerSideTab.id, oldSavedHomeTab.id],
        [ownerSideTab, oldSavedHomeTab],
        HOME
      )
    ).toEqual([oldSavedHomeTab.id, ownerSideTab.id])

    const { result } = renderHook(() => useBotNewChatLaunch(ownerAgent, HOME), {
      wrapper: withProviders
    })
    const beforeResetIndex = calls.length
    await act(async () => {
      await result.current.newHomeChat()
    })
    expect(calls.slice(beforeResetIndex)).toContainEqual({
      method: 'bots.chat.reset',
      params: { botId: AGENT_ID }
    })

    const beforeSideIndex = calls.length
    act(() => {
      result.current.startSideChat('codex')
    })
    await vi.waitFor(() =>
      expect(calls.slice(beforeSideIndex)).toContainEqual({
        method: 'bots.session.start',
        params: { agent: 'codex', botId: AGENT_ID }
      })
    )

    openBotSession(ownerAgent, OWNER_SIDE_SESSION, HOME)
    await vi.waitFor(() =>
      expect(useAppStore.getState().groupsByWorktree[HOME]?.[0]?.activeTabId).toBe(ownerSideTab.id)
    )
    expect(useAppStore.getState().activeWorktreeId).toBe(HOME)

    const beforeOpenIndex = calls.length
    await openWorkspaceHomeChatRow(ownerAgent, OWNER_HOME_SESSION, HOME)
    expect(calls.slice(beforeOpenIndex)).toContainEqual({
      method: 'bots.chat.open',
      params: { botId: AGENT_ID }
    })
  })
})
