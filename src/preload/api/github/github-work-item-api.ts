import type { GhAccountBinding } from '../../../shared/github/accounts/account-binding'
import type { TaskSourceContext } from '../../../shared/work-items/task-source-context'
import type { GitHubCommentResult } from '../../../shared/github/comments/comment-types'
import type { GitHubAssignableUser } from '../../../shared/github/pull-requests/pull-request-types'
import type { GitHubRepositoryIdentity as GitHubOwnerRepo } from '../../../shared/github/repositories/repository-identity'
import type {
  GitHubWorkItem,
  GitHubWorkItemDetails,
  ListWorkItemsResult
} from '../../../shared/github/work-items/work-item-types'
import type { GitHubIssueUpdate } from '../../../shared/work-items/issue-mutation-types'
import type {
  DeleteIssueCommentBySlugArgs,
  IssueCommentBySlugResult,
  UpdateIssueCommentBySlugArgs
} from '../../../shared/rpc-contract/github/github-comment-by-slug-params'

export type GitHubRepoSelectorArgs = {
  repoOwnerExecutionHostId?: string
  repoPath: string
  repoId?: string | null
  sourceContext?: TaskSourceContext | null
}

export type GithubWorkItemApi = {
  workItem: (args: {
    repoPath: string
    repoId?: string
    sourceContext?: TaskSourceContext | null
    number: number
    type?: 'issue' | 'pr'
  }) => Promise<Omit<GitHubWorkItem, 'repoId'> | null>
  workItemByOwnerRepo: (args: {
    repoPath: string
    repoId?: string
    sourceContext?: TaskSourceContext | null
    owner: string
    repo: string
    host?: string
    number: number
    type: 'issue' | 'pr'
  }) => Promise<Omit<GitHubWorkItem, 'repoId'> | null>
  workItemDetails: (
    args: GitHubRepoSelectorArgs & {
      expectedGhAccount?: GhAccountBinding | null
      number: number
      type?: 'issue' | 'pr'
      ownerRepo?: GitHubOwnerRepo
      canonical?: boolean
    }
  ) => Promise<GitHubWorkItemDetails | null>
  notifyWorkItemMutated: (args: {
    repoPath: string
    repoId?: string
    type: 'issue' | 'pr'
    number: number
  }) => Promise<boolean>
  listWorkItems: (args: {
    repoPath: string
    repoId?: string
    limit?: number
    query?: string
    page?: number
    noCache?: boolean
    wakeWslDistro?: boolean
  }) => Promise<ListWorkItemsResult<Omit<GitHubWorkItem, 'repoId'>>>
  updateIssue: (
    args: GitHubRepoSelectorArgs & {
      number: number
      updates: GitHubIssueUpdate
      ownerRepo?: GitHubOwnerRepo
    }
  ) => Promise<{ ok: true; bodyImageUrls?: Record<string, string> } | { ok: false; error: string }>
  addIssueComment: (
    args: GitHubRepoSelectorArgs & {
      number: number
      body: string
      /** Keep PR and issue cache invalidation separate when their numbers match. */
      type?: 'issue' | 'pr'
      prRepo?: GitHubOwnerRepo | null
    }
  ) => Promise<GitHubCommentResult>
  updateIssueCommentBySlug: (
    args: UpdateIssueCommentBySlugArgs
  ) => Promise<IssueCommentBySlugResult>
  deleteIssueCommentBySlug: (
    args: DeleteIssueCommentBySlugArgs
  ) => Promise<IssueCommentBySlugResult>
  listLabels: (args: {
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string
    sourceContext?: TaskSourceContext | null
    ownerRepo?: GitHubOwnerRepo
  }) => Promise<string[]>
  listAssignableUsers: (args: {
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string
    sourceContext?: TaskSourceContext | null
    ownerRepo?: GitHubOwnerRepo
  }) => Promise<GitHubAssignableUser[]>
  /** Invalidate work-item caches across windows after local mutations. */
  onWorkItemMutated: (
    callback: (payload: {
      repoPath: string
      repoId?: string
      type: 'issue' | 'pr'
      number: number
    }) => void
  ) => () => void
}
