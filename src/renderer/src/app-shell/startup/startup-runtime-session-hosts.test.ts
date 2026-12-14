import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  toRuntimeExecutionHostId,
  type ExecutionHostId
} from '../../../../shared/execution-host/execution-host'
import type { PublicKnownRuntimeEnvironment } from '../../../../shared/remote-runtime/host-catalog/runtime-environments'
import {
  folderWorkspaceKey,
  type WorkspaceKey
} from '../../../../shared/workspace/identity/workspace-scope'
import type { WorkspaceSessionState } from '../../../../shared/workspace-session/workspace-session-state-types'
import { fetchWorkspaceSessionWithRuntimeHostOwners } from '../../lib/workspace/persistence/workspace-session-host-hydration'
import { collectFolderWorkspaceKeysFromSession } from '../../lib/workspace/persistence/workspace-session-hydration-keys'
import { useAppStore } from '../../store/index'
import { listRuntimeSessionHostsForStartup } from './startup-runtime-session-hosts'

const SHARED_ENV_ID = '635ff26d-bc9a-4f16-910a-11a0a128004a'
const SHARED_WORKSPACE = folderWorkspaceKey('4b620be2-2f45-4055-878a-f06556f2dc4a')

const PAIRED_ENV_ID = 'paired-server-env-1'
const PAIRED_HOST_ID = toRuntimeExecutionHostId(PAIRED_ENV_ID)
const PAIRED_WORKSPACE = folderWorkspaceKey('paired-workspace-1')

const LOCAL_WORKSPACE = folderWorkspaceKey('owner-local-workspace-1')

function makeSplitPartition(args: {
  workspaceKey: WorkspaceKey
  hostId: ExecutionHostId
  leftGroupId: string
  rightGroupId: string
  chatTabId: string
  chatSessionId: string
  terminalTabId: string
}): WorkspaceSessionState {
  const {
    workspaceKey,
    hostId,
    leftGroupId,
    rightGroupId,
    chatTabId,
    chatSessionId,
    terminalTabId
  } = args
  return {
    activeRepoId: null,
    activeWorktreeId: workspaceKey,
    activeWorkspaceKey: workspaceKey,
    activeWorkspaceExecutionHostId: hostId,
    activeTabId: terminalTabId,
    tabsByWorktree: {
      [workspaceKey]: [
        {
          id: terminalTabId,
          ptyId: `${hostId}@@term-1`,
          worktreeId: workspaceKey,
          title: 'Terminal',
          defaultTitle: 'Terminal',
          customTitle: null,
          color: null,
          isPinned: false,
          sortOrder: 0,
          createdAt: 100
        }
      ]
    },
    terminalLayoutsByTabId: {
      [terminalTabId]: {
        root: { type: 'leaf', leafId: 'leaf-1' },
        activeLeafId: 'leaf-1',
        expandedLeafId: null
      }
    },
    unifiedTabs: {
      [workspaceKey]: [
        {
          id: chatTabId,
          entityId: chatSessionId,
          groupId: leftGroupId,
          worktreeId: workspaceKey,
          executionHostId: hostId,
          contentType: 'agent-session',
          agentSessionAgent: 'claude',
          label: 'Home',
          customLabel: null,
          color: null,
          sortOrder: 0,
          createdAt: 99,
          isPinned: true
        },
        {
          id: terminalTabId,
          entityId: terminalTabId,
          groupId: rightGroupId,
          worktreeId: workspaceKey,
          executionHostId: hostId,
          contentType: 'terminal',
          label: 'Terminal',
          customLabel: null,
          color: null,
          sortOrder: 0,
          createdAt: 100,
          isPreview: false,
          isPinned: false
        }
      ]
    },
    tabGroups: {
      [workspaceKey]: [
        {
          id: leftGroupId,
          worktreeId: workspaceKey,
          activeTabId: chatTabId,
          tabOrder: [chatTabId],
          recentTabIds: [chatTabId]
        },
        {
          id: rightGroupId,
          worktreeId: workspaceKey,
          activeTabId: terminalTabId,
          tabOrder: [terminalTabId],
          recentTabIds: [terminalTabId]
        }
      ]
    },
    tabGroupLayouts: {
      [workspaceKey]: {
        type: 'split',
        direction: 'horizontal',
        first: { type: 'leaf', groupId: leftGroupId },
        second: { type: 'leaf', groupId: rightGroupId },
        ratio: 0.5
      }
    },
    activeGroupIdByWorktree: {
      [workspaceKey]: rightGroupId
    },
    activeTabIdByWorktree: {
      [workspaceKey]: terminalTabId
    },
    activeWorktreeIdsOnShutdown: [workspaceKey],
    terminalTopologyRevisionByRepoId: {}
  }
}

function resetTabStore(): void {
  useAppStore.setState({
    groupsByWorktree: {},
    layoutByWorktree: {},
    unifiedTabsByWorktree: {},
    activeGroupIdByWorktree: {},
    hydratedRuntimeSessionHostIds: []
  })
}

function pairedEnvironment(id: string, sshTargetId?: string): PublicKnownRuntimeEnvironment {
  return {
    id,
    name: 'Paired Server',
    createdAt: 1,
    updatedAt: 1,
    lastUsedAt: null,
    runtimeId: 'rt-1',
    endpoints: [],
    preferredEndpointId: 'ep-1',
    ...(sshTargetId
      ? {
          sshAccess: {
            sshTargetId,
            sshTargetGeneration: 1,
            localPort: 2222,
            remotePort: 6779,
            endpointId: 'ep-1',
            previousPreferredEndpointId: 'ep-1'
          }
        }
      : {})
  }
}

describe('listRuntimeSessionHostsForStartup', () => {
  beforeEach(() => {
    resetTabStore()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    resetTabStore()
  })

  it('restores owner local and paired-server splits without consulting shared bot hosts', async () => {
    const localPartition = makeSplitPartition({
      workspaceKey: LOCAL_WORKSPACE,
      hostId: 'local',
      leftGroupId: 'owner-left',
      rightGroupId: 'owner-right',
      chatTabId: 'structured-agent-session-owner-chat',
      chatSessionId: 'owner-chat',
      terminalTabId: 'owner-term-1'
    })
    const pairedPartition = makeSplitPartition({
      workspaceKey: PAIRED_WORKSPACE,
      hostId: PAIRED_HOST_ID,
      leftGroupId: 'paired-left',
      rightGroupId: 'paired-right',
      chatTabId: 'structured-agent-session-paired-chat',
      chatSessionId: 'paired-chat',
      terminalTabId: 'paired-term-1'
    })
    const sessionApi = {
      get: async (hostId?: ExecutionHostId) =>
        hostId === PAIRED_HOST_ID ? pairedPartition : localPartition
    }
    const sharedList = vi.fn(async () => ({
      hosts: [
        {
          environmentId: SHARED_ENV_ID,
          shareId: 'share-1',
          botId: 'agent-1',
          botName: 'Workspace Agent',
          ownerName: 'Owner',
          link: 'live' as const,
          holds: false,
          held: []
        }
      ],
      sharing: true
    }))
    vi.stubGlobal('window', {
      api: {
        runtimeEnvironments: {
          list: async () => [pairedEnvironment(PAIRED_ENV_ID, 'ssh-target-1')]
        },
        sharedBotHosts: { list: sharedList }
      }
    })

    const startupHosts = await listRuntimeSessionHostsForStartup()
    const sessionRead = await fetchWorkspaceSessionWithRuntimeHostOwners(
      sessionApi,
      [],
      startupHosts.hostIds,
      startupHosts.sshHostIdByRuntimeHostId
    )
    const options = {
      additionalValidWorkspaceKeys: collectFolderWorkspaceKeysFromSession(sessionRead.session)
    }
    useAppStore.getState().hydrateWorkspaceSession(sessionRead.session, {
      ...sessionRead,
      ...options
    })
    useAppStore.getState().hydrateTabsSession(sessionRead.session, options)

    expect(startupHosts.hostIds).toEqual([PAIRED_HOST_ID])
    expect([...startupHosts.sshHostIdByRuntimeHostId.entries()]).toEqual([
      [PAIRED_HOST_ID, 'ssh:ssh-target-1']
    ])
    expect(sharedList).not.toHaveBeenCalled()
    const state = useAppStore.getState()
    expect(state.layoutByWorktree[LOCAL_WORKSPACE]).toEqual({
      type: 'split',
      direction: 'horizontal',
      first: { type: 'leaf', groupId: 'owner-left' },
      second: { type: 'leaf', groupId: 'owner-right' },
      ratio: 0.5
    })
    expect(state.layoutByWorktree[PAIRED_WORKSPACE]).toEqual({
      type: 'split',
      direction: 'horizontal',
      first: { type: 'leaf', groupId: 'paired-left' },
      second: { type: 'leaf', groupId: 'paired-right' },
      ratio: 0.5
    })
    expect(state.layoutByWorktree[SHARED_WORKSPACE]).toBeUndefined()
    expect(sessionRead.runtimeHostIdByWorkspaceSessionKey[PAIRED_WORKSPACE]).toBe(PAIRED_HOST_ID)
  })
})
