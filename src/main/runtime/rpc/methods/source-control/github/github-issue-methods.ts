import { defineMethod } from '../../../core'
import { UploadGitHubAttachment } from '../../../../../../shared/rpc-contract/github/github-attachment-params'
import { claimClipboardImageUpload } from '../../clipboard/clipboard'
import {
  IssueComment,
  UpdateIssue
} from '../../../../../../shared/rpc-contract/github/github-issue-params'
import {
  DeleteIssueCommentBySlug,
  UpdateIssueCommentBySlug
} from '../../../../../../shared/rpc-contract/github/github-comment-by-slug-params'

export const GITHUB_ISSUE_METHODS = [
  defineMethod({
    name: 'github.uploadAttachment',
    permission: 'workspace',
    share: 'not-shared',
    params: UploadGitHubAttachment,
    handler: (params, ctx) =>
      ctx.runtime.uploadGitHubAttachment(
        params,
        claimClipboardImageUpload(params.uploadId, ctx),
        ctx.signal
      )
  }),
  defineMethod({
    name: 'github.updateIssue',
    permission: 'workspace',
    share: 'not-shared',
    params: UpdateIssue,
    handler: async (params, { runtime }) =>
      runtime.updateRepoIssue(
        params.repo,
        params.number,
        params.updates,
        ...(params.ownerRepo ? ([params.ownerRepo] as const) : ([] as const))
      )
  }),
  defineMethod({
    name: 'github.addIssueComment',
    permission: 'workspace',
    share: 'not-shared',
    params: IssueComment,
    handler: async (params, { runtime }) =>
      params.type
        ? runtime.addRepoIssueComment(
            params.repo,
            params.number,
            params.body,
            params.prRepo ?? null,
            params.type
          )
        : runtime.addRepoIssueComment(
            params.repo,
            params.number,
            params.body,
            params.prRepo ?? null
          )
  }),
  defineMethod({
    name: 'github.updateIssueCommentBySlug',
    permission: 'workspace',
    share: 'not-shared',
    params: UpdateIssueCommentBySlug,
    handler: async (params, { runtime }) => runtime.updateIssueCommentBySlug(params)
  }),
  defineMethod({
    name: 'github.deleteIssueCommentBySlug',
    permission: 'workspace',
    share: 'not-shared',
    params: DeleteIssueCommentBySlug,
    handler: async (params, { runtime }) => runtime.deleteIssueCommentBySlug(params)
  })
]
