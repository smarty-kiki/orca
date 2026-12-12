import type { HostedReviewProvider } from './hosted-review-contracts'

export type HostedReviewCreationProvider =
  | 'github'
  | 'gitlab'
  | 'bitbucket'
  | 'azure-devops'
  | 'gitea'

// Accept arbitrary wire strings so newer hosts’ unknown provider tokens fail the creation gate safely.
//
// Orca no longer creates or reviews pull/merge requests on any forge. The type stays for reading
// stored links and older hosts' payloads, but nothing is a creation provider, so every creation
// gate closes: the Source Control primary action falls back to commit/push, the Create PR composer
// never opens, and `hostedReview.create` refuses the request.
export function supportsHostedReviewCreation(
  provider: string | null | undefined
): provider is HostedReviewCreationProvider {
  // The predicate narrows callers until the feature returns; today no provider passes.
  void provider
  return false
}

export function resolveHostedReviewCreationProvider(
  provider: HostedReviewProvider | null | undefined
): HostedReviewCreationProvider {
  return supportsHostedReviewCreation(provider) ? provider : 'github'
}
