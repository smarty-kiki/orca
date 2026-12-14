import type { GhAccountBinding } from '../../../shared/github/accounts/account-binding'
import { ipcRenderer } from 'electron'
import type { GitHubReactionContent } from '../../../shared/github/comments/comment-types'
import type { GitHubRepositoryIdentity as GitHubOwnerRepo } from '../../../shared/github/repositories/repository-identity'
import type {
  GitHubWorkItem,
  ListWorkItemsResult
} from '../../../shared/github/work-items/work-item-types'
import type { TaskSourceContext } from '../../../shared/work-items/task-source-context'
import type { PreloadApi } from '../../api-types'

export const ghPullRequestsAndWorkItemsApi = {
  viewer: () => ipcRenderer.invoke('gh:viewer'),
  repoSlug: (args: { repoPath: string; repoId?: string }) =>
    ipcRenderer.invoke('gh:repoSlug', args),
  repoUpstream: (args: { repoPath: string; repoId?: string }) =>
    ipcRenderer.invoke('gh:repoUpstream', args),
  workItem: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    number: number
    type?: 'issue' | 'pr'
  }) => ipcRenderer.invoke('gh:workItem', args),
  workItemByOwnerRepo: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    owner: string
    repo: string
    host?: string
    number: number
    type: 'issue' | 'pr'
    preview?: boolean
  }) => ipcRenderer.invoke('gh:workItemByOwnerRepo', args),
  workItemDetails: (args: {
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    number: number
    type?: 'issue' | 'pr'
    ownerRepo?: GitHubOwnerRepo
    canonical?: boolean
  }) => ipcRenderer.invoke('gh:workItemDetails', args),
  notifyWorkItemMutated: (args: {
    repoPath: string
    repoId?: string | null
    type: 'issue' | 'pr'
    number: number
  }): Promise<boolean> => ipcRenderer.invoke('gh:notifyWorkItemMutated', args),
  prFileContents: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    prRepo?: GitHubOwnerRepo | null
    path: string
    oldPath?: string
    status: string
    headSha: string
    baseSha: string
  }) => ipcRenderer.invoke('gh:prFileContents', args),
  listWorkItems: (args: {
    repoPath: string
    repoId?: string | null
    limit?: number
    query?: string
    page?: number
    noCache?: boolean
    wakeWslDistro?: boolean
  }): Promise<ListWorkItemsResult<Omit<GitHubWorkItem, 'repoId'>>> =>
    ipcRenderer.invoke('gh:listWorkItems', args),
  prChecks: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    headSha?: string
    prRepo?: GitHubOwnerRepo | null
    noCache?: boolean
    wakeWslDistro?: boolean
  }) => ipcRenderer.invoke('gh:prChecks', args),
  prCheckDetails: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    checkRunId?: number
    workflowRunId?: number
    checkName?: string
    url?: string | null
    prRepo?: GitHubOwnerRepo | null
  }) => ipcRenderer.invoke('gh:prCheckDetails', args),
  rerunPRChecks: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    headSha?: string
    failedOnly?: boolean
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true; count: number } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:rerunPRChecks', args),
  prComments: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    prRepo?: GitHubOwnerRepo | null
    noCache?: boolean
  }) => ipcRenderer.invoke('gh:prComments', args),
  setPRCommentReaction: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    reactionSubjectId: string
    content: GitHubReactionContent
    reacted: boolean
    prRepo?: GitHubOwnerRepo | null
  }): Promise<boolean> => ipcRenderer.invoke('gh:setPRCommentReaction', args),
  resolveReviewThread: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    threadId: string
    resolve: boolean
    prRepo?: GitHubOwnerRepo | null
  }): Promise<boolean> => ipcRenderer.invoke('gh:resolveReviewThread', args),
  setPRFileViewed: (args: {
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    prRepo?: GitHubOwnerRepo | null
    pullRequestId: string
    path: string
    viewed: boolean
  }): Promise<boolean> => ipcRenderer.invoke('gh:setPRFileViewed', args),
  updatePRTitle: (args: {
    repoPath: string
    repoId?: string | null
    prNumber: number
    title: string
    prRepo?: GitHubOwnerRepo | null
  }): Promise<boolean> => ipcRenderer.invoke('gh:updatePRTitle', args),
  updatePR: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    updates: { title?: string; body?: string }
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:updatePR', args),
  mergePR: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    method?: 'merge' | 'squash' | 'rebase'
    prRepo?: GitHubOwnerRepo | null
    expectedHeadSha?: string | null
  }): Promise<{ ok: true } | { ok: false; error: string }> => ipcRenderer.invoke('gh:mergePR', args)
} satisfies Partial<PreloadApi['gh']>
