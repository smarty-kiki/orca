// @protected-copy scope=file
import type { AppState } from '@/store/types'
import type { Translate } from '@/i18n/use-translate'
import { getRepoExecutionHostId } from '../../../../../shared/execution-host/execution-host'
import type { HostedReviewProvider } from '../../../../../shared/source-control/hosted-review/hosted-review-contracts'
import type { Repo } from '../../../../../shared/repository/repo-types'
import type { Worktree } from '../../../../../shared/worktree/types'
import type { WorkspaceCleanupCandidate } from '../../../../../shared/workspace-cleanup/workspace-cleanup'
import './workspace-cleanup-host-indexes'
import { getWorkspaceCleanupCandidateHostId } from '../../../../../shared/workspace-cleanup/workspace-cleanup-host-identity'
import { selectWorktreesByRepo } from '@/store/workspaces/catalog/workspace-record-fields'

export type WorkspaceCleanupReviewInfo = {
  hasReview: boolean
  label: string | null
  state: 'open' | 'closed' | 'merged' | 'draft' | 'unknown' | null
  provider: HostedReviewProvider | null
  title: string | null
}

export type WorkspaceCleanupRendererStateInputs = Pick<
  AppState,
  'worktreesByRepo' | 'hostedReviewCache' | 'repos' | 'settings'
>

export type WorkspaceCleanupReviewLookup = {
  reposById: ReadonlyMap<string, readonly Repo[]>
  worktreesByRepoAndId: ReadonlyMap<string, readonly Worktree[]>
}

/**
 * A cleanup candidate names no review: Orca no longer reviews pull/merge requests, so no
 * candidate carries review evidence and the review filter keeps only its stored values.
 */
export function getWorkspaceCleanupReviewInfo(
  _candidate: WorkspaceCleanupCandidate,
  _state: WorkspaceCleanupRendererStateInputs,
  _lookup: WorkspaceCleanupReviewLookup = buildWorkspaceCleanupReviewLookup(_state),
  _t?: Translate
): WorkspaceCleanupReviewInfo {
  return {
    hasReview: false,
    label: null,
    state: null,
    provider: null,
    title: null
  }
}

export function buildWorkspaceCleanupReviewLookup(
  state: Pick<WorkspaceCleanupRendererStateInputs, 'repos' | 'worktreesByRepo'>
): WorkspaceCleanupReviewLookup {
  const reposById = groupWorkspaceCleanupReposById(state.repos)
  const worktreesByRepoAndId = new Map<string, Worktree[]>()
  for (const [repoId, worktrees] of Object.entries(selectWorktreesByRepo(state))) {
    for (const worktree of worktrees) {
      const key = `${repoId}\0${worktree.id}`
      const matches = worktreesByRepoAndId.get(key) ?? []
      matches.push(worktree)
      worktreesByRepoAndId.set(key, matches)
    }
  }
  return { reposById, worktreesByRepoAndId }
}

/** Repo ids repeat across hosts, so a candidate's repo is resolved per host. */
export function groupWorkspaceCleanupReposById(
  repos: readonly Repo[]
): ReadonlyMap<string, readonly Repo[]> {
  const reposById = new Map<string, Repo[]>()
  for (const repo of repos) {
    const matches = reposById.get(repo.id) ?? []
    matches.push(repo)
    reposById.set(repo.id, matches)
  }
  return reposById
}

export function findWorkspaceCleanupCandidateRepo(
  candidate: WorkspaceCleanupCandidate,
  reposById: ReadonlyMap<string, readonly Repo[]>
): Repo | null {
  const matches = reposById.get(candidate.repoId) ?? []
  if (!candidate.executionHostId && !candidate.connectionId) {
    return matches.length === 1 ? matches[0] : null
  }
  const hostId = getWorkspaceCleanupCandidateHostId(candidate)
  const hostMatches = matches.filter((repo) => getRepoExecutionHostId(repo) === hostId)
  return hostMatches.length === 1 ? hostMatches[0] : null
}
