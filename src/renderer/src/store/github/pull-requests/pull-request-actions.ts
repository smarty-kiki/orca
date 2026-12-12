import type { StateCreator } from 'zustand'
import type { AppState } from '../../types'
import type { GitHubSlice } from '../github-slice-contract'
import type { PRInfo } from '../../../../../shared/github/pull-requests/pull-request-types'

export const createPullRequestActions = (
  _set: Parameters<StateCreator<AppState>>[0],
  _get: Parameters<StateCreator<AppState>>[1]
): Pick<GitHubSlice, 'fetchPRForBranch'> => ({
  /**
   * Pull request review is retired: no surface draws a PR, so nothing may poll a forge for one.
   * The action keeps its signature for its callers; it answers null without any request.
   */
  fetchPRForBranch: async (_repoPath, _branch, _options): Promise<PRInfo | null> => null
})
