import type { GitHubRepositoryIdentity as GitHubOwnerRepo } from '../../../shared/github/repositories/repository-identity'
import type { IssueInfo } from '../../../shared/github/pull-requests/pull-request-types'
import { mapIssueInfo } from '../api/github-read-response'
import type { LocalGitExecOptions } from '../repositories/github-repository-identity'
import {
  getIssueGitHubApiRepository,
  resolveGitHubRepoExecution
} from '../repositories/github-api-repository'
// prettier-ignore
import { ghExecFileAsync } from '../../git/command-runner/hosted-cli/gh-exec-file'
import { acquire, release } from '../execution/github-operation-slots'
import { revalidateGitHubRestJson } from '../api/github-rest-revalidation'
import { noteRepositoryRateLimitSpend, repositoryRateLimitGuard } from '../api/rate-limit'

/** Linked URLs pin the repository; number-only links keep heuristic resolution so list preference cannot retarget them. */
export async function getIssue(
  repoPath: string,
  issueNumber: number,
  connectionId?: string | null,
  localGitOptions: LocalGitExecOptions = {},
  repositoryOverride?: GitHubOwnerRepo
): Promise<IssueInfo | null> {
  const { ownerRepo, ghOptions } = await resolveGitHubRepoExecution(
    repoPath,
    repositoryOverride ??
      (() => getIssueGitHubApiRepository(repoPath, connectionId, localGitOptions)),
    connectionId,
    localGitOptions
  )
  // Without local cwd, unresolved connection-backed or pinned requests could target gh's default repository.
  if ((connectionId || repositoryOverride) && !ownerRepo) {
    return null
  }
  const bucket = ownerRepo ? 'core' : 'graphql'
  if (repositoryRateLimitGuard(ownerRepo, bucket, ghOptions).blocked) {
    return null
  }
  await acquire()
  try {
    if (ownerRepo) {
      // ETag revalidation avoids spending primary quota when the issue has not changed.
      const stdout = await revalidateGitHubRestJson(
        ownerRepo,
        `repos/${ownerRepo.owner}/${ownerRepo.repo}/issues/${issueNumber}`,
        ghOptions
      )
      const data = JSON.parse(stdout)
      return mapIssueInfo(data)
    }
    // Local compatibility path relies on gh repository discovery.
    const { stdout } = await ghExecFileAsync(
      ['issue', 'view', String(issueNumber), '--json', 'number,title,state,url,labels,body'],
      ghOptions
    )
    noteRepositoryRateLimitSpend(null, 'graphql', 1, ghOptions)
    const data = JSON.parse(stdout)
    return mapIssueInfo(data)
  } catch {
    return null
  } finally {
    release()
  }
}
