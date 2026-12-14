import {
  BACKEND_CORE_IPC_INVOKE_CHANNELS,
  type BackendCoreIpcHostSendChannel
} from '../../shared/backend/backend-runtime-contract'
import { setGitHubWorkItemMutationPort } from '../github/work-items/github-work-item-mutation-port'
import type { IpcHandleRegistrar } from '../ipc/lazy-ipc-handle-group'
import type { Store } from '../persistence/loading-store/store'
import { registerLazyBackendIpcGroup } from './backend-core-ipc-host'
import type { BackendExposedCoreServices } from './core-runtime'

const channelsByPrefix = (prefix: string) =>
  BACKEND_CORE_IPC_INVOKE_CHANNELS.filter((c) => c.startsWith(prefix))

const GITHUB_WORK_ITEM_CHANNELS = [
  'gh:listWorkItems',
  'gh:workItem',
  'gh:workItemByOwnerRepo',
  'gh:workItemDetails',
  'gh:notifyWorkItemMutated',
  'gh:prFileContents'
] as const

const GITHUB_PR_READ_CHANNELS = [
  'gh:repoSlug',
  'gh:repoUpstream',
  'gh:prChecks',
  'gh:prCheckDetails',
  'gh:prComments',
  'gh:setPRCommentReaction',
  'gh:resolveReviewThread'
] as const

const GITHUB_PR_REVIEW_CHANNELS = [
  'gh:setPRFileViewed',
  'gh:addPRReviewCommentReply',
  'gh:addPRReviewComment'
] as const

const GITHUB_PR_MUTATION_CHANNELS = [
  'gh:updatePRTitle',
  'gh:updatePR',
  'gh:mergePR',
  'gh:setPRAutoMerge',
  'gh:updatePRState',
  'gh:markPRReadyForReview',
  'gh:rerunPRChecks',
  'gh:requestPRReviewers',
  'gh:removePRReviewers'
] as const

const GITHUB_ISSUE_MUTATION_CHANNELS = [
  'gh:updateIssue',
  'gh:addIssueComment',
  'gh:updateIssueCommentBySlug',
  'gh:deleteIssueCommentBySlug',
  'gh:listLabels',
  'gh:listAssignableUsers'
] as const

const GITHUB_ACCOUNT_CHANNELS = [
  'gh:viewer',
  'gh:checkOrcaStarred',
  'gh:starOrca',
  'gh:rateLimit',
  'gh:diagnoseAuth',
  'gh:listBindableAccounts',
  'gh:validateAccountBinding'
] as const

export type RegisterBackendIntegrationIpcOptions = {
  registrar: IpcHandleRegistrar
  store: Store
  services: BackendExposedCoreServices
  hasLiveDesktopRenderer: () => boolean
  hostSend: (
    senderId: number | null,
    channel: BackendCoreIpcHostSendChannel,
    args: unknown[]
  ) => void
}

/** Registers Row 11a + 11b integration IPC groups (GitHub, hosted review, link preview, GitLab, Linear, Bitbucket) in the desktop backend. */
export function registerBackendIntegrationIpcHandlers(
  opts: RegisterBackendIntegrationIpcOptions
): void {
  const { registrar, store, services, hasLiveDesktopRenderer, hostSend } = opts

  setGitHubWorkItemMutationPort((payload, senderId) => {
    if (hasLiveDesktopRenderer()) {
      hostSend(senderId ?? null, 'gh:workItemMutated', [payload])
    }
  })

  registerLazyBackendIpcGroup(registrar, GITHUB_WORK_ITEM_CHANNELS, async (ipc) => {
    const { registerGitHubWorkItemHandlers } =
      await import('../ipc/source-control/github-work-item-handlers')
    registerGitHubWorkItemHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, GITHUB_PR_READ_CHANNELS, async (ipc) => {
    const { registerGitHubPRReadHandlers } =
      await import('../ipc/source-control/github-pr-read-handlers')
    registerGitHubPRReadHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, GITHUB_PR_REVIEW_CHANNELS, async (ipc) => {
    const { registerGitHubPRReviewHandlers } =
      await import('../ipc/source-control/github-pr-review-handlers')
    registerGitHubPRReviewHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, GITHUB_PR_MUTATION_CHANNELS, async (ipc) => {
    const { registerGitHubPRMutationHandlers } =
      await import('../ipc/source-control/github-pr-mutation-handlers')
    registerGitHubPRMutationHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, GITHUB_ISSUE_MUTATION_CHANNELS, async (ipc) => {
    const { registerGitHubIssueMutationHandlers } =
      await import('../ipc/source-control/github-issue-mutation-handlers')
    registerGitHubIssueMutationHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, GITHUB_ACCOUNT_CHANNELS, async (ipc) => {
    const { registerGitHubAccountHandlers } =
      await import('../ipc/source-control/github-account-handlers')
    registerGitHubAccountHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, channelsByPrefix('hostedReview:'), async (ipc) => {
    const { registerHostedReviewHandlers } = await import('../ipc/source-control/hosted-review')
    registerHostedReviewHandlers(store, services.stats, ipc)
  })
  registerLazyBackendIpcGroup(registrar, channelsByPrefix('linkPreview:'), async (ipc) => {
    const { registerLinkPreviewHandlers } = await import('../ipc/link-preview')
    registerLinkPreviewHandlers(ipc)
  })
  registerLazyBackendIpcGroup(registrar, channelsByPrefix('gitlab:'), async (ipc) => {
    const { registerGitLabHandlers } = await import('../ipc/source-control/gitlab')
    registerGitLabHandlers(store, ipc)
  })
  registerLazyBackendIpcGroup(registrar, channelsByPrefix('linear:'), async (ipc) => {
    const { registerLinearHandlers } = await import('../ipc/linear/register-handlers')
    registerLinearHandlers(ipc)
  })
  registerLazyBackendIpcGroup(registrar, channelsByPrefix('bitbucket:'), async (ipc) => {
    const { registerBitbucketHandlers } = await import('../ipc/source-control/bitbucket')
    registerBitbucketHandlers(ipc)
  })
}
