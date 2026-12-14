import { useRef, useState } from 'react'
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger
} from '@/components/ui/context-menu'
import { defineFixture } from '../../../../component-fixtures/component-fixture'
import { WorktreeCardDetailsHover } from './WorktreeCardMeta'
import { useWorktreeCardDetailsHoverControl } from './worktree-card-details-hover-state'
import type { WorktreeCardDetailsHoverProps } from '../metadata/worktree-card-meta-types'
import type { WorkspaceAttachment, Worktree } from '../../../../../../shared/worktree/types'
import { makeWorktree } from '../../../worktree-jump/worktree-jump-palette-test-fixtures'
import { getWorkspaceAttachmentKey } from '../../../../../../shared/workspace-attachments/workspace-attachment-normalization'

const noop = (): void => {}

function PendingRenameHover(): React.JSX.Element {
  const control = useWorktreeCardDetailsHoverControl()
  const [title, setTitle] = useState('Rename me')
  const completeSave = useRef<() => void>(() => {})
  return (
    <div className="h-96 p-4">
      <ContextMenu onOpenChange={control.setContextMenuOpen}>
        <ContextMenuTrigger asChild>
          <div>
            <WorktreeCardDetailsHover
              linearIssue={null}
              review={null}
              comment={null}
              workspaceTitle={title}
              hoverControl={control}
              openDelay={0}
              onRenameWorkspaceTitle={(nextTitle) =>
                new Promise<void>((resolve) => {
                  completeSave.current = () => {
                    setTitle(nextTitle)
                    resolve()
                  }
                })
              }
            >
              <button type="button">Workspace row</button>
            </WorktreeCardDetailsHover>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>Dismiss menu</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <button type="button" onClick={() => completeSave.current()}>
        Finish saving
      </button>
    </div>
  )
}

export const pendingRename = defineFixture({
  width: 600,
  render: () => <PendingRenameHover />
})

const review = {
  provider: 'github' as const,
  number: 37162,
  title: 'perf(renderer): pause long-lived status animations offscreen and honor reduced motion',
  state: 'merged' as const,
  status: 'success' as const,
  url: 'https://github.com/stablyai/orca/pull/37162',
  updatedAt: '2026-03-01T00:00:00.000Z',
  mergeable: 'MERGEABLE' as const
}

const linearIssue = {
  identifier: 'ORC-412',
  title: 'Sidebar hovercard should summarize linked tasks without crowding the PR row',
  url: 'https://linear.app/orca/issue/ORC-412',
  stateName: 'In Progress',
  stateType: 'started',
  labels: ['design', 'sidebar']
}

function workspaceWith(linkedItems: WorkspaceAttachment[]): Worktree {
  return makeWorktree('repo-1::/tmp/fixture', 'Fixture', { linkedItems })
}

function OpenHover(
  props: Omit<WorktreeCardDetailsHoverProps, 'children' | 'comment' | 'hoverControl'> & {
    comment?: string | null
  }
): React.JSX.Element {
  const control = useWorktreeCardDetailsHoverControl()
  return (
    <div style={{ height: 420 }}>
      <WorktreeCardDetailsHover
        comment={null}
        {...props}
        hoverControl={{ ...control, hoverOpen: true }}
        openDelay={0}
      >
        <span style={{ display: 'inline-block', width: 1, height: 1 }} />
      </WorktreeCardDetailsHover>
    </div>
  )
}

export const linearIssueWithReview = defineFixture({
  width: 400,
  render: () => (
    <OpenHover
      linearIssue={linearIssue}
      review={{ ...review, state: 'open', status: 'pending' }}
      onManageLinks={noop}
      onOpenLinearIssueInOrca={noop}
      onOpenReviewInOrca={noop}
    />
  )
})

export const linearIssueManyLabels = defineFixture({
  width: 400,
  render: () => (
    <OpenHover
      linearIssue={{
        ...linearIssue,
        identifier: 'ORC-9021',
        title: 'Terminal paste drops trailing newline',
        labels: ['bug', 'terminal', 'good first issue', 'needs-repro', 'os:Linux', 'priority:high']
      }}
      review={null}
      onManageLinks={noop}
      onOpenIssueInBrowser={noop}
    />
  )
})

export const linkedCollection = defineFixture({
  width: 400,
  render: () => (
    <OpenHover
      workspace={workspaceWith([
        {
          provider: 'linear',
          type: 'issue',
          number: 0,
          identifier: linearIssue.identifier,
          url: linearIssue.url
        },
        { provider: 'github', type: 'pr', number: review.number, url: review.url }
      ])}
      linearIssue={linearIssue}
      review={review}
      onManageLinks={noop}
      onOpenReviewInOrca={noop}
    />
  )
})

const storedPr: WorkspaceAttachment = {
  provider: 'github',
  type: 'pr',
  number: 801,
  url: 'https://github.com/example/sample/pull/801'
}
const storedReview = {
  ...review,
  number: 801,
  title: 'Earlier change on this workspace',
  url: storedPr.url!
}

// A stored PR that is not the branch's live one stays listed beside it.
export const storedAndLiveReview = defineFixture({
  width: 400,
  render: () => (
    <OpenHover
      workspace={workspaceWith([storedPr])}
      referenceDetails={{
        [getWorkspaceAttachmentKey(storedPr)]: {
          title: storedReview.title,
          url: storedReview.url
        }
      }}
      linearIssue={null}
      review={{
        ...review,
        number: 802,
        title: 'Follow-up change on the same branch',
        state: 'open',
        url: 'https://github.com/example/sample/pull/802'
      }}
      onManageLinks={noop}
      onOpenReviewInOrca={noop}
      onUnlinkReview={noop}
    />
  )
})

export const narrowLongMetadata = defineFixture({
  width: 330,
  render: () => (
    <>
      {/* Why: the card is portaled, so frame width alone does not narrow it. */}
      <style>{'[data-slot="hover-card-content"]{width:300px}'}</style>
      <OpenHover
        linearIssue={{
          ...linearIssue,
          stateName: 'Backlog',
          stateType: 'backlog',
          labels: ['needs-investigation-from-platform', 'regression', 'p1']
        }}
        review={review}
        onManageLinks={noop}
        onOpenIssueInBrowser={noop}
        onOpenReviewInOrca={noop}
      />
    </>
  )
})
