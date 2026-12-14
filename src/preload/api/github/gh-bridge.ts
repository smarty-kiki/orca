import type { PreloadApi } from '../../api-types'
import { ghPullRequestsAndWorkItemsApi } from './gh-bridge-pull-requests-and-work-items'
import { ghMutationsApi } from './gh-bridge-mutations'

export const ghApi = {
  ...ghPullRequestsAndWorkItemsApi,
  ...ghMutationsApi
} satisfies PreloadApi['gh']
