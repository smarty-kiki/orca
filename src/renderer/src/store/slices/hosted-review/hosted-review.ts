import { createHostedReviewCreation } from './hosted-review-creation'
import type { StateCreator } from 'zustand'
import type {
  CreateHostedReviewResult,
  CreateStackedHostedReviewResult,
  HostedReviewCreationEligibility,
  HostedReviewCreationEligibilityArgs,
  HostedReviewInfo
} from '../../../../../shared/source-control/hosted-review/hosted-review-contracts'
import { callRuntimeRpc } from '@/runtime/rpc/calls/runtime-rpc-call'
import type { AppState } from '../../types'
import { getHostedReviewCacheKey, type LinkedReviewHints } from './hosted-review-cache-identity'
import {
  findHostedReviewRepoForFetch,
  hostedReviewRepoOwnerTarget,
  withCreationEligibilityTimeout,
  type CreateHostedReviewStoreInput,
  type CreateStackedHostedReviewStoreInput,
  type HostedReviewCacheEntry,
  type HostedReviewFetchOptions
} from './hosted-review-cache-state'

export type HostedReviewSlice = {
  hostedReviewCache: Record<string, HostedReviewCacheEntry<HostedReviewInfo>>
  getHostedReviewCreationEligibility: (
    args: HostedReviewCreationEligibilityArgs
  ) => Promise<HostedReviewCreationEligibility>
  createHostedReview: (
    repoPath: string,
    input: CreateHostedReviewStoreInput
  ) => Promise<CreateHostedReviewResult>
  createStackedHostedReview: (
    repoPath: string,
    input: CreateStackedHostedReviewStoreInput
  ) => Promise<CreateStackedHostedReviewResult>
  fetchHostedReviewForBranch: (
    repoPath: string,
    branch: string,
    options?: HostedReviewFetchOptions & LinkedReviewHints
  ) => Promise<HostedReviewInfo | null>
}

export const createHostedReviewSlice: StateCreator<AppState, [], [], HostedReviewSlice> = (
  _set,
  get
) => ({
  hostedReviewCache: {},

  getHostedReviewCreationEligibility: async (args) => {
    const repo = findHostedReviewRepoForFetch(get().repos, args.repoPath, args)
    const target = hostedReviewRepoOwnerTarget(repo)
    if (target.kind === 'environment') {
      const { repoOwnerExecutionHostId: _ownerHostId, ...requestArgs } = args
      const { repoPath: _repoPath, worktreePath, ...runtimeArgs } = requestArgs
      void _repoPath
      return callRuntimeRpc<HostedReviewCreationEligibility>(
        target,
        'hostedReview.getCreationEligibility',
        {
          repo: repo?.id ?? args.repoPath,
          ...(worktreePath ? { worktree: `path:${worktreePath}` } : {}),
          ...runtimeArgs
        },
        { timeoutMs: 30_000 }
      )
    }
    return withCreationEligibilityTimeout(
      window.api.hostedReview.getCreationEligibility({
        ...args,
        repoId: repo?.id ?? args.repoId,
        connectionId: repo?.connectionId ?? null
      })
    )
  },

  ...createHostedReviewCreation(get),

  fetchHostedReviewForBranch: async (
    repoPath,
    branch,
    options
  ): Promise<HostedReviewInfo | null> => {
    // Pull request review is retired: no surface draws a review, so no host may be polled for one.
    // The action keeps its signature for its callers and answers from cache only.
    const repo = findHostedReviewRepoForFetch(get().repos, repoPath, options)
    if (repo === null) {
      return null
    }
    const cacheKey =
      options?.exactReviewKey ??
      getHostedReviewCacheKey(
        repoPath,
        branch,
        get().settings,
        options?.repoId ?? repo?.id,
        repo?.connectionId,
        repo?.executionHostId,
        repo !== undefined
      )
    void options
    return get().hostedReviewCache[cacheKey]?.data ?? null
  }
})
