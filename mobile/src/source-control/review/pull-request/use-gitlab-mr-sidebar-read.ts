import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { QueryClient, UseQueryResult } from '@tanstack/react-query'
import type { PRInfo } from '../../../../../src/shared/github/pull-requests/pull-request-types'
import type { GitLabProjectRef } from '../../../../../src/shared/gitlab/gitlab-types'
import { useHostQuery } from '../../../query/host-query'
import { isHostNotConnectedError } from '../../../query/host-query-errors'
import { hostQueryKey, type HostQueryTarget } from '../../../query/host-query-key'
import { useLastShownData } from '../../../query/use-last-shown-data'
import type { RpcClient } from '../../../transport/rpc/rpc-client-contract'
import {
  gitlabMrChecksQuery,
  gitlabMrDetailsQuery,
  NO_GITLAB_MR,
  type GitLabMrDetailsInput
} from './mobile-gitlab-mr-queries'
import { prDetailsQuery, type PrDetailsInput } from './mobile-pr-queries'
import type { PrSidebarProvider } from './mobile-pr-sidebar-state'

export function isSidebarQueryReadFailed(query: UseQueryResult<unknown>): boolean {
  return query.isError && !isHostNotConnectedError(query.error)
}

/**
 * Pull request review is retired: no screen draws a PR, so mounting a Source Control screen must
 * not run a forge probe on the host. The hook keeps its shape and reports no supported provider.
 */
export function useHostedReviewProviderRead(args: {
  queryClient: QueryClient
  host: { hostId: string; client: RpcClient | null }
  target: HostQueryTarget
  worktreeId: string
}) {
  void args
  const refreshRepoProbe = useCallback(async (): Promise<boolean> => false, [])
  return {
    provider: null,
    supportedProvider: null,
    isGithubRepo: false,
    isGitLabRepo: false,
    isSupportedRepo: false,
    probeLoaded: true,
    refreshRepoProbe
  }
}

export function usePrSidebarDemand(scope: string | null, initialDemand?: 'summary' | 'details') {
  const [demand, setDemand] = useState<{ scope: string | null; details: boolean } | null>(null)
  const raised = demand?.scope === scope ? demand : null
  const demanded = raised !== null || initialDemand !== undefined
  const detailsDemanded = raised?.details === true || initialDemand === 'details'
  const raiseDemand = useCallback(
    (details: boolean) =>
      setDemand((current) =>
        current?.scope === scope && (current.details || !details) ? current : { scope, details }
      ),
    [scope]
  )
  return { demanded, detailsDemanded, raiseDemand }
}

export function useGitLabMrSidebarRead(args: {
  queryClient: QueryClient
  host: { hostId: string; client: RpcClient | null }
  target: HostQueryTarget
  pr: PRInfo | null
  reviewProvider: PrSidebarProvider
  gitlabProject: GitLabProjectRef | null
  demanded: boolean
  detailsDemanded: boolean
  scope: string | null
  resource: string | null
}) {
  const {
    queryClient,
    host,
    target,
    pr,
    reviewProvider,
    gitlabProject,
    demanded,
    detailsDemanded,
    scope,
    resource
  } = args
  const gitlabDetailsInput = useMemo(
    (): GitLabMrDetailsInput | null =>
      pr && reviewProvider === 'gitlab'
        ? {
            iid: pr.number,
            projectHost: gitlabProject?.host ?? null,
            projectPath: gitlabProject?.path ?? null
          }
        : null,
    [pr, reviewProvider, gitlabProject]
  )
  const resourceScope = scope && resource && `${scope}\u0000${resource}`
  const gitlabChecksQuery = useHostQuery(
    gitlabMrChecksQuery,
    host,
    target,
    gitlabDetailsInput ?? NO_GITLAB_MR,
    { enabled: demanded && !detailsDemanded && gitlabDetailsInput !== null }
  )
  const gitlabDetailsQuery = useHostQuery(
    gitlabMrDetailsQuery,
    host,
    target,
    gitlabDetailsInput ?? NO_GITLAB_MR,
    { enabled: detailsDemanded && gitlabDetailsInput !== null }
  )
  // Seed the lightweight checks cache before polling effects mount so a fresh details read never triggers a duplicate RPC.
  useLayoutEffect(() => {
    if (!gitlabDetailsInput || !gitlabDetailsQuery.data || gitlabDetailsQuery.dataUpdatedAt === 0) {
      return
    }
    const checksKey = hostQueryKey(
      host.hostId,
      gitlabMrChecksQuery.family,
      target,
      gitlabDetailsInput
    )
    const current = queryClient.getQueryState(checksKey)
    if (!current || current.dataUpdatedAt < gitlabDetailsQuery.dataUpdatedAt) {
      queryClient.setQueryData(checksKey, gitlabDetailsQuery.data, {
        updatedAt: gitlabDetailsQuery.dataUpdatedAt
      })
    }
  }, [
    gitlabDetailsInput,
    gitlabDetailsQuery.data,
    gitlabDetailsQuery.dataUpdatedAt,
    host.hostId,
    queryClient,
    target
  ])
  const gitlabChecksData = useLastShownData(gitlabChecksQuery.data, resourceScope)
  const gitlabDetailsData = useLastShownData(gitlabDetailsQuery.data, resourceScope)
  const fresherChecks =
    gitlabChecksQuery.data &&
    gitlabDetailsQuery.data &&
    gitlabChecksQuery.dataUpdatedAt > gitlabDetailsQuery.dataUpdatedAt
      ? gitlabChecksQuery.data.checks
      : (gitlabDetailsData?.checks ?? gitlabChecksData?.checks)
  return {
    gitlabDetailsInput,
    gitlabChecksQuery,
    gitlabDetailsQuery,
    gitlabData: gitlabDetailsData,
    gitlabChecks: fresherChecks
  }
}

export function usePrDetailsUpdatedAtSync(args: {
  queryClient: QueryClient
  hostId: string
  target: HostQueryTarget
  isGitLabRepo: boolean
  detailsInput: PrDetailsInput | null
  gitlabDetailsInput: GitLabMrDetailsInput | null
  prUpdatedAt: string | undefined
  detailsUpdatedAt: string | undefined
  detailsReadAt: number
  reviewReadAt: number
}) {
  const {
    queryClient,
    hostId,
    target,
    isGitLabRepo,
    detailsInput,
    gitlabDetailsInput,
    prUpdatedAt,
    detailsUpdatedAt,
    detailsReadAt,
    reviewReadAt
  } = args
  useEffect(() => {
    const activeDetailsKey =
      isGitLabRepo && gitlabDetailsInput
        ? hostQueryKey(hostId, gitlabMrDetailsQuery.family, target, gitlabDetailsInput)
        : !isGitLabRepo && detailsInput
          ? hostQueryKey(hostId, prDetailsQuery.family, target, detailsInput)
          : null
    if (
      activeDetailsKey &&
      prUpdatedAt &&
      detailsUpdatedAt &&
      Date.parse(prUpdatedAt) > Date.parse(detailsUpdatedAt) &&
      detailsReadAt < reviewReadAt
    ) {
      void queryClient.invalidateQueries(
        { queryKey: activeDetailsKey, exact: true },
        { cancelRefetch: false }
      )
    }
  }, [
    detailsInput,
    detailsReadAt,
    detailsUpdatedAt,
    gitlabDetailsInput,
    hostId,
    isGitLabRepo,
    prUpdatedAt,
    queryClient,
    reviewReadAt,
    target
  ])
}
