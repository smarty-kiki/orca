import type { GhAccountBinding } from '../../../shared/github/accounts/account-binding'
import { ipcRenderer } from 'electron'
import type { GitHubCommentResult } from '../../../shared/github/comments/comment-types'
import type { GitHubAssignableUser } from '../../../shared/github/pull-requests/pull-request-types'
import type { GitHubRepositoryIdentity as GitHubOwnerRepo } from '../../../shared/github/repositories/repository-identity'
import type { GetRateLimitResult } from '../../../shared/github/api/rate-limit-types'
import type {
  GhAccountBindingInventory,
  GhAccountBindingValidationResult,
  GhAuthDiagnostic
} from '../../../shared/github/accounts/auth-types'
import type { TaskSourceContext } from '../../../shared/work-items/task-source-context'
import type { AppStarSource } from '../../../shared/github/repositories/gh-star-source'
import type {
  DeleteIssueCommentBySlugArgs,
  IssueCommentBySlugResult,
  UpdateIssueCommentBySlugArgs
} from '../../../shared/rpc-contract/github/github-comment-by-slug-params'
import type { PreloadApi } from '../../api-types'

export const ghMutationsApi = {
  setPRAutoMerge: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    enabled: boolean
    method?: 'merge' | 'squash' | 'rebase'
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:setPRAutoMerge', args),
  updatePRState: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    updates: { state: 'open' | 'closed' }
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:updatePRState', args),
  markPRReadyForReview: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:markPRReadyForReview', args),
  requestPRReviewers: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    reviewers: string[]
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:requestPRReviewers', args),
  removePRReviewers: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    reviewers: string[]
    prRepo?: GitHubOwnerRepo | null
  }): Promise<{ ok: true } | { ok: false; error: string }> =>
    ipcRenderer.invoke('gh:removePRReviewers', args),
  updateIssue: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    number: number
    updates: unknown
  }): Promise<
    { ok: true; bodyImageUrls?: Record<string, string> } | { ok: false; error: string }
  > => ipcRenderer.invoke('gh:updateIssue', args),
  addIssueComment: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    number: number
    body: string
    type?: 'issue' | 'pr'
    prRepo?: GitHubOwnerRepo | null
  }): Promise<GitHubCommentResult> => ipcRenderer.invoke('gh:addIssueComment', args),
  updateIssueCommentBySlug: (
    args: UpdateIssueCommentBySlugArgs
  ): Promise<IssueCommentBySlugResult> => ipcRenderer.invoke('gh:updateIssueCommentBySlug', args),
  deleteIssueCommentBySlug: (
    args: DeleteIssueCommentBySlugArgs
  ): Promise<IssueCommentBySlugResult> => ipcRenderer.invoke('gh:deleteIssueCommentBySlug', args),
  addPRReviewCommentReply: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    commentId: number
    body: string
    threadId?: string
    path?: string
    line?: number
    prRepo?: GitHubOwnerRepo | null
  }): Promise<GitHubCommentResult> => ipcRenderer.invoke('gh:addPRReviewCommentReply', args),
  addPRReviewComment: (args: {
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
    prNumber: number
    prRepo?: GitHubOwnerRepo | null
    commitId: string
    path: string
    line: number
    startLine?: number
    body: string
  }): Promise<GitHubCommentResult> => ipcRenderer.invoke('gh:addPRReviewComment', args),
  listLabels: (args: {
    ownerRepo?: GitHubOwnerRepo
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
  }): Promise<string[]> => ipcRenderer.invoke('gh:listLabels', args),
  listAssignableUsers: (args: {
    ownerRepo?: GitHubOwnerRepo
    expectedGhAccount?: GhAccountBinding | null
    repoPath: string
    repoId?: string | null
    sourceContext?: TaskSourceContext | null
  }): Promise<GitHubAssignableUser[]> => ipcRenderer.invoke('gh:listAssignableUsers', args),
  onWorkItemMutated: (
    callback: (payload: {
      repoPath: string
      repoId?: string
      type: 'issue' | 'pr'
      number: number
    }) => void
  ): (() => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      payload: { repoPath: string; repoId?: string; type: 'issue' | 'pr'; number: number }
    ): void => callback(payload)
    ipcRenderer.on('gh:workItemMutated', listener)
    return () => ipcRenderer.removeListener('gh:workItemMutated', listener)
  },
  checkOrcaStarred: (): Promise<boolean | null> => ipcRenderer.invoke('gh:checkOrcaStarred'),
  starOrca: (source: AppStarSource): Promise<boolean> => ipcRenderer.invoke('gh:starOrca', source),
  rateLimit: (args?: { force?: boolean }): Promise<GetRateLimitResult> =>
    ipcRenderer.invoke('gh:rateLimit', args),
  diagnoseAuth: (args?: { host?: string }): Promise<GhAuthDiagnostic> =>
    ipcRenderer.invoke('gh:diagnoseAuth', args),
  listBindableAccounts: (args: {
    repoPath: string
    repoId?: string
    refreshCapability?: boolean
  }): Promise<GhAccountBindingInventory> => ipcRenderer.invoke('gh:listBindableAccounts', args),
  validateAccountBinding: (args: {
    repoPath: string
    repoId?: string
    host: string
    user: string
  }): Promise<GhAccountBindingValidationResult> =>
    ipcRenderer.invoke('gh:validateAccountBinding', args)
} satisfies Partial<PreloadApi['gh']>
