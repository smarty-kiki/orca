import type { GhAccountBinding } from '../../../shared/github/accounts/account-binding'
import { OptionalGhAccountExpectation } from '../../../shared/rpc-contract/github/github-repo-target-params'
import type { IpcHandleRegistrar } from '../lazy-ipc-handle-group'
import type { GitHubRepositoryIdentity as GitHubOwnerRepo } from '../../../shared/github/repositories/repository-identity'
import type { GitHubPRFile } from '../../../shared/github/pull-requests/pull-request-types'
import { getWorkItem, getWorkItemByOwnerRepo } from '../../github/client/fetch/get-work-item'
import { listWorkItems } from '../../github/client/list/list-work-items'
import { getPRFileContents } from '../../github/pull-requests/files/pull-request-file-contents'
import { getWorkItemDetails } from '../../github/work-items/work-item-details'
import type { Store } from '../../persistence/loading-store/store'
import { dispatchWorkItem, type WorkItemArgs } from './github-work-item-args'
import {
  assertRegisteredGitHubRepo,
  getGitHubLocalGitOptionArgs,
  getGitHubRepoConnectionId,
  readGitHubRepoUnlessWslStopped
} from './github-repo-routing'
import { broadcastGitHubWorkItemMutation } from '../../github/work-items/github-work-item-mutation-port'

export function registerGitHubWorkItemHandlers(store: Store, ipc: IpcHandleRegistrar): void {
  ipc.handle(
    'gh:listWorkItems',
    (
      _event,
      args: {
        repoPath: string
        repoId?: string
        limit?: number
        query?: string
        page?: number
        noCache?: boolean
        /** A Tasks Refresh/Retry/search or single-repo open: a user act that may start the distro. */
        wakeWslDistro?: boolean
      }
    ) => {
      const repo = assertRegisteredGitHubRepo(args, store)
      // A multi-repo Tasks open and the composer fan out across every repo: background (E9).
      return readGitHubRepoUnlessWslStopped(
        store,
        repo,
        () =>
          listWorkItems(
            repo.path,
            args.limit,
            args.query,
            args.page,
            repo.issueSourcePreference,
            getGitHubRepoConnectionId(repo),
            args.noCache,
            ...getGitHubLocalGitOptionArgs(store, repo)
          ),
        { wake: args.wakeWslDistro === true }
      )
    }
  )

  ipc.handle('gh:workItem', (_event, args: WorkItemArgs) => {
    const repo = assertRegisteredGitHubRepo(args, store)
    return dispatchWorkItem(args, repo, getWorkItem, getGitHubLocalGitOptionArgs(store, repo)[0])
  })

  ipc.handle(
    'gh:workItemByOwnerRepo',
    (
      _event,
      args: {
        repoPath: string
        owner: string
        repo: string
        host?: string
        number: number
        type: 'issue' | 'pr'
        preview?: boolean
      }
    ) => {
      const repo = assertRegisteredGitHubRepo(args, store)
      return getWorkItemByOwnerRepo(
        repo.path,
        { owner: args.owner, repo: args.repo, ...(args.host ? { host: args.host } : {}) },
        args.number,
        args.type,
        getGitHubRepoConnectionId(repo),
        getGitHubLocalGitOptionArgs(store, repo)[0],
        { preview: args.preview === true }
      )
    }
  )

  ipc.handle(
    'gh:workItemDetails',
    (
      _event,
      args: WorkItemArgs & {
        ownerRepo?: GitHubOwnerRepo
        canonical?: boolean
        expectedGhAccount?: GhAccountBinding | null
      }
    ) => {
      const repo = assertRegisteredGitHubRepo(args, store)
      const expectedGhAccount = OptionalGhAccountExpectation.parse(args.expectedGhAccount)
      return dispatchWorkItem(
        args,
        repo,
        expectedGhAccount !== undefined
          ? (...params) =>
              getWorkItemDetails(
                ...params,
                args.ownerRepo,
                args.ownerRepo ? args.canonical === true : false,
                expectedGhAccount
              )
          : args.ownerRepo
            ? (...params) => getWorkItemDetails(...params, args.ownerRepo, args.canonical === true)
            : getWorkItemDetails,
        getGitHubLocalGitOptionArgs(store, repo)[0]
      )
    }
  )

  ipc.handle(
    'gh:notifyWorkItemMutated',
    (event, args: { repoPath: string; repoId?: string; type: 'issue' | 'pr'; number: number }) => {
      const repo = args.repoId
        ? store.getRepos().find((candidate) => candidate.id === args.repoId)
        : assertRegisteredGitHubRepo(args, store)
      if (!repo) {
        return false
      }
      if (
        (args.type !== 'issue' && args.type !== 'pr') ||
        typeof args.number !== 'number' ||
        !Number.isInteger(args.number) ||
        args.number < 1
      ) {
        return false
      }
      broadcastGitHubWorkItemMutation(
        { repoPath: repo.path, repoId: repo.id, type: args.type, number: args.number },
        event.sender.id
      )
      return true
    }
  )

  ipc.handle(
    'gh:prFileContents',
    (
      _event,
      args: {
        repoPath: string
        prNumber: number
        prRepo?: GitHubOwnerRepo | null
        path: string
        oldPath?: string
        status: GitHubPRFile['status']
        headSha: string
        baseSha: string
      }
    ) => {
      const repo = assertRegisteredGitHubRepo(args, store)
      return getPRFileContents({
        repoPath: repo.path,
        connectionId: getGitHubRepoConnectionId(repo),
        localGitOptions: getGitHubLocalGitOptionArgs(store, repo)[0],
        prRepo: args.prRepo ?? null,
        prNumber: args.prNumber,
        path: args.path,
        oldPath: args.oldPath,
        status: args.status,
        headSha: args.headSha,
        baseSha: args.baseSha
      })
    }
  )
}
