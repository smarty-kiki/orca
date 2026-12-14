import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { SlugRepo } from './github-repo-target-params'
import { requiredString } from '../rpc-param-primitives'

export const UpdateIssueCommentBySlug = lazyZodSchema(() =>
  SlugRepo.extend({
    commentId: z.number().int().positive(),
    body: requiredString('Comment body required')
  })
)

export const DeleteIssueCommentBySlug = lazyZodSchema(() =>
  SlugRepo.extend({
    commentId: z.number().int().positive()
  })
)

export type UpdateIssueCommentBySlugArgs = z.infer<typeof UpdateIssueCommentBySlug>
export type DeleteIssueCommentBySlugArgs = z.infer<typeof DeleteIssueCommentBySlug>

export type IssueCommentBySlugResult = { ok: true } | { ok: false; error: { message: string } }
