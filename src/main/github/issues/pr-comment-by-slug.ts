import { ghExecFileAsync } from '../../git/command-runner/hosted-cli/gh-exec-file'
import { extractExecError } from '../../git/command-runner/process-capture/exec-error'
import { githubHostOrDefault } from '../../../shared/github/repositories/repository-identity-key'
import type {
  DeleteIssueCommentBySlugArgs,
  IssueCommentBySlugResult,
  UpdateIssueCommentBySlugArgs
} from '../../../shared/rpc-contract/github/github-comment-by-slug-params'

/** A PR conversation comment is GitHub's issue-comment resource; the checks panel edits it by repo slug. */
export async function updateIssueCommentBySlug(
  args: UpdateIssueCommentBySlugArgs
): Promise<IssueCommentBySlugResult> {
  try {
    await ghExecFileAsync(
      [
        'api',
        '-X',
        'PATCH',
        `repos/${args.owner}/${args.repo}/issues/comments/${args.commentId}`,
        '--raw-field',
        `body=${args.body}`
      ],
      { encoding: 'utf-8', host: githubHostOrDefault(args.host) }
    )
    return { ok: true }
  } catch (error) {
    return { ok: false, error: { message: execErrorMessage(error) } }
  }
}

export async function deleteIssueCommentBySlug(
  args: DeleteIssueCommentBySlugArgs
): Promise<IssueCommentBySlugResult> {
  try {
    await ghExecFileAsync(
      ['api', '-X', 'DELETE', `repos/${args.owner}/${args.repo}/issues/comments/${args.commentId}`],
      { encoding: 'utf-8', host: githubHostOrDefault(args.host) }
    )
    return { ok: true }
  } catch (error) {
    return { ok: false, error: { message: execErrorMessage(error) } }
  }
}

function execErrorMessage(error: unknown): string {
  const { stderr, stdout } = extractExecError(error)
  return (stderr || stdout).trim() || (error instanceof Error ? error.message : String(error))
}
