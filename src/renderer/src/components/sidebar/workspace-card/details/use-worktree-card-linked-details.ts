import { useTranslate } from '@/i18n/use-translate'
import { getReadonlyWorkspaceAttachments } from '../../../../../../shared/workspace-attachments/workspace-attachments'
import type { LinearIssue } from '../../../../../../shared/linear/issue-types'
import {
  coerceWorktreeCardVisibleTitle,
  getWorktreeCardTitleDisplay
} from '../identity/worktree-card-title-display'
import { useWorkspaceDeleteModifierPressed } from '../../workspace-actions/deletion/workspace-delete-quick-action'
import type { WorktreeCardProps } from '../controller/worktree-card-model'
import type { useWorktreeCardFoundation } from '../controller/use-worktree-card-foundation'
import type { useWorktreeCardReviewDetails } from './use-worktree-card-review-details'

type Foundation = ReturnType<typeof useWorktreeCardFoundation>
type ReviewDetails = ReturnType<typeof useWorktreeCardReviewDetails>

export function useWorktreeCardLinkedDetails({
  worktree,
  newCardStyle,
  deleteState,
  branch,
  linearIssueEntry,
  linearIssueFallbackEntry
}: Pick<WorktreeCardProps, 'worktree'> &
  Pick<Foundation, 'newCardStyle' | 'deleteState'> &
  Pick<ReviewDetails, 'branch' | 'linearIssueEntry' | 'linearIssueFallbackEntry'>) {
  const t = useTranslate()
  // The Linear issue cache and review lookup are retired; stored links show a fallback title.
  const linearIssue: LinearIssue | null = null

  let linearIssueUrlFallback: string | undefined
  if (worktree.linkedLinearIssue && !linearIssue) {
    const attachments = getReadonlyWorkspaceAttachments(worktree)
    let matchCount = 0
    for (let i = 0; i < attachments.length; i += 1) {
      const item = attachments[i]
      if (
        item.provider === 'linear' &&
        (item.identifier ?? item.linearIdentifier) === worktree.linkedLinearIssue
      ) {
        matchCount += 1
        if (matchCount === 1) {
          linearIssueUrlFallback = item.url
        } else {
          linearIssueUrlFallback = undefined
          break
        }
      }
    }
  }

  const linearIssueDisplay = worktree.linkedLinearIssue
    ? {
        identifier: worktree.linkedLinearIssue,
        title:
          linearIssueEntry || linearIssueFallbackEntry
            ? t(
                'auto.components.sidebar.useWorktreeCardLinkedDetails.linearIssueUnavailable',
                'Linear issue details unavailable'
              )
            : t(
                'auto.components.sidebar.useWorktreeCardLinkedDetails.loadingLinearIssue',
                'Loading Linear issue...'
              ),
        url: linearIssueUrlFallback
      }
    : null
  const visibleCardTitle = newCardStyle
    ? getWorktreeCardTitleDisplay({
        storedDisplayName: worktree.displayName,
        displayNameMode: worktree.displayNameMode,
        branchName: branch
      })
    : coerceWorktreeCardVisibleTitle(worktree.displayName)
  const isDeleting = deleteState?.isDeleting ?? false
  const isQueuedForDeletion = deleteState?.phase === 'queued'
  const deleteLabel = isDeleting
    ? isQueuedForDeletion
      ? t('auto.components.sidebar.WorktreeCard.ef18787206', 'Queued for deletion')
      : t('auto.components.sidebar.WorktreeCard.691ccfd622', 'Deleting…')
    : ''
  const deleteModifierPressed = useWorkspaceDeleteModifierPressed()

  return {
    linearIssue,
    linearIssueDisplay,
    visibleCardTitle,
    isDeleting,
    isQueuedForDeletion,
    deleteLabel,
    deleteModifierPressed
  }
}
