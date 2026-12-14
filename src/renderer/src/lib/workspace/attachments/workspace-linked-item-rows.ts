import type { WorkspaceAttachment, Worktree } from '../../../../../shared/worktree/types'
import { getWorkspaceAttachments } from '../../../../../shared/workspace-attachments/workspace-attachments'
import { getWorkspaceAttachmentKey } from '../../../../../shared/workspace-attachments/workspace-attachment-normalization'

export type WorkspaceLinkedItemRow = {
  item: WorkspaceAttachment
  /** The saved link behind the row, if any; `item` may carry a live URL that changes its key. */
  storedItem?: WorkspaceAttachment
  key: string
  url: string | undefined
  detail: { title?: string; stateName?: string } | undefined
  /** Live review state was retired with the PR review surface. */
  live: null
  liveTask: null
}

export function getWorkspaceLinkedItemRows(workspace: Worktree): WorkspaceLinkedItemRow[] {
  // Why: references are stored in link order; surfaces list the newest first.
  return getWorkspaceAttachments(workspace)
    .toReversed()
    .map((item) => ({
      item,
      key: getWorkspaceAttachmentKey(item),
      url: item.url || undefined,
      detail: undefined,
      live: null,
      liveTask: null
    }))
}
