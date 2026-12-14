import { resolve } from 'node:path'
import { getRepoExecutionHostId } from '../../../shared/execution-host/execution-host'
import type { Repo } from '../../../shared/repository/repo-types'
import type { TaskSourceContext } from '../../../shared/work-items/task-source-context'
import type { Store } from '../../persistence/loading-store/store'
import {
  getLocalProjectGhExecOptions,
  type LocalProjectGhExecOptions
} from '../../workspaces/execution-host/project-runtime-git-options'
import {
  guardWslUncPathAccess,
  WslDistroStoppedError
} from '../../wsl/filesystem/wsl-unc-access-gate'

export type GitHubRepoScopedArgs = {
  repoPath: string
  repoId?: string | null
  repoOwnerExecutionHostId?: string
  sourceContext?: TaskSourceContext | null
}

type RegisteredRepoValidationResult =
  | { kind: 'ok'; repo: Repo }
  | {
      kind: 'denied'
      reason: 'unknown-repo' | 'repo-path-mismatch' | 'host-mismatch'
      message: string
    }

type RegisteredRepoQuery = {
  repoPath: string
  repoId?: string | null
  repoOwnerExecutionHostId?: string
  /** Picks between twins (one id on two hosts); a lone row's own fields still win (they may be stale). */
  hostHint?: Parameters<typeof getRepoExecutionHostId>[0] | null
  sourceContext?: TaskSourceContext | null
}

function validateRegisteredRepo(
  query: RegisteredRepoQuery,
  repos: readonly Repo[]
): RegisteredRepoValidationResult {
  const { repoId, sourceContext } = query
  const resolvedRepoPath = resolve(query.repoPath)
  const idRows = repoId ? repos.filter((candidate) => candidate.id === repoId) : []
  if (repoId && idRows.length === 0) {
    return {
      kind: 'denied',
      reason: 'unknown-repo',
      message: 'Access denied: unknown repository path'
    }
  }
  // Same-ID twins can live on different hosts; match path as well as ID.
  const pathRows = (repoId ? idRows : repos).filter(
    (candidate) => resolve(candidate.path) === resolvedRepoPath
  )
  if (pathRows.length === 0) {
    return repoId
      ? {
          kind: 'denied',
          reason: 'repo-path-mismatch',
          message: 'Access denied: repository path does not match repo id'
        }
      : {
          kind: 'denied',
          reason: 'unknown-repo',
          message: 'Access denied: unknown repository path'
        }
  }
  const ownerHostId =
    query.repoOwnerExecutionHostId ??
    (sourceContext?.provider === 'github' ? sourceContext.hostId : null)
  if (ownerHostId) {
    const repo = pathRows.find(
      (candidate) =>
        getRepoExecutionHostId(candidate) === ownerHostId &&
        (sourceContext?.provider !== 'github' || sourceContext.hostId === ownerHostId)
    )
    return repo
      ? { kind: 'ok', repo }
      : {
          kind: 'denied',
          reason: 'host-mismatch',
          message: 'Access denied: GitHub source host does not match repository host'
        }
  }
  const hintHostId = query.hostHint ? getRepoExecutionHostId(query.hostHint) : null
  const repo =
    (hintHostId
      ? pathRows.find((candidate) => getRepoExecutionHostId(candidate) === hintHostId)
      : undefined) ?? pathRows[0]
  return { kind: 'ok', repo }
}

function registeredRepoQuery(args: string | GitHubRepoScopedArgs): RegisteredRepoQuery {
  return typeof args === 'string'
    ? { repoPath: args }
    : {
        repoPath: args.repoPath,
        repoId: args.repoId,
        repoOwnerExecutionHostId: args.repoOwnerExecutionHostId,
        sourceContext: args.sourceContext
      }
}

function assertRegisteredRepo(query: RegisteredRepoQuery, store: Store): Repo {
  const result = validateRegisteredRepo(query, store.getRepos())
  if (result.kind === 'denied') {
    throw new Error(result.message)
  }
  return result.repo
}

export function assertRegisteredGitHubRepo(
  args: string | GitHubRepoScopedArgs,
  store: Store
): Repo {
  return assertRegisteredRepo(registeredRepoQuery(args), store)
}

export function getGitHubRepoConnectionId(repo: Repo): string | null {
  return repo.connectionId ?? null
}

export function getGitHubLocalGitOptionArgs(
  store: Store,
  repo: Repo
): [] | [LocalProjectGhExecOptions] {
  const localGitOptions = getLocalProjectGhExecOptions(store, repo)
  return Object.keys(localGitOptions).length > 0 ? [localGitOptions] : []
}

/**
 * gh (and its git remote probe) for a WSL repo runs in that distro, which boots it when stopped.
 * A poll refuses instead (E9); `wake` marks a user act, e.g. Refresh, that may start it.
 * `retryStartsIt: false` words the refusal for surfaces whose Retry is itself a background read.
 */
export async function readGitHubRepoUnlessWslStopped<T>(
  store: Store,
  repo: Repo,
  read: () => Promise<T>,
  options: { wake?: boolean; retryStartsIt?: boolean } = {}
): Promise<T> {
  try {
    return await guardWslUncPathAccess(repo.path, read, {
      wake: options.wake,
      wslDistro: getLocalProjectGhExecOptions(store, repo).wslDistro
    })
  } catch (error) {
    if (options.retryStartsIt === false && error instanceof WslDistroStoppedError) {
      throw new WslDistroStoppedError(error.distro, { retryStartsIt: false })
    }
    throw error
  }
}
