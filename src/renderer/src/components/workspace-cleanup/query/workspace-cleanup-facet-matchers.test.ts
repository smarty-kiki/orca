import { describe, expect, it } from 'vitest'
import { matchesWorkspaceCleanupReview } from './workspace-cleanup-facet-matchers'
import type { WorkspaceCleanupFacets } from './workspace-cleanup-facets'
import type { WorkspaceCleanupReviewFilterState } from '../../../../../shared/workspace-cleanup/workspace-cleanup-filter-model'

// Review evidence is retired: every facet reports no review, so a saved review filter must not
// hide the whole cleanup list.
const facetWithoutReview = {
  review: { hasReview: false, label: null, state: null, provider: null, title: null },
  reviewState: null
} as unknown as WorkspaceCleanupFacets

const savedFilter: WorkspaceCleanupReviewFilterState = {
  presence: 'any',
  states: ['open', 'merged'],
  providers: ['github']
}

describe('matchesWorkspaceCleanupReview', () => {
  it('passes every candidate for a saved review filter', () => {
    expect(matchesWorkspaceCleanupReview(facetWithoutReview, savedFilter)).toBe(true)
  })

  it('passes every candidate for a saved "has review" presence', () => {
    expect(
      matchesWorkspaceCleanupReview(facetWithoutReview, {
        presence: 'some',
        states: [],
        providers: []
      })
    ).toBe(true)
  })
})
