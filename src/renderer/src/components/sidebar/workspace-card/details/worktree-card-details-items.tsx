import React from 'react'
import { useComposedRefs } from 'radix-ui/internal'
import { getReadonlyWorkspaceAttachments } from '../../../../../../shared/workspace-attachments/workspace-attachments'
import type { WorkspaceAttachment } from '../../../../../../shared/worktree/types'
import { WorktreeCardDetailsHover } from './WorktreeCardMeta'
import { WorktreeCardMetaBadges } from '../metadata/WorktreeCardMetaBadges'
import { WorktreeCardPortsDetails, WorktreeCardPortsTrigger } from './WorktreeCardPorts'
import type { WorktreeCardController } from '../controller/use-worktree-card-controller'
import type { WorktreeCardPrDisplay } from '../review/worktree-card-pr-display'
import type { WorktreeCardLinearIssueDisplay } from '../metadata/worktree-card-meta-types'
import { WorktreeCardLineActivity } from './worktree-card-line-activity'
import { useWorktreeCardDetailsHoverControl } from './worktree-card-details-hover-state'
import { createIndicatorHoverHandlers } from '../identity/worktree-card-header-items'

const EMPTY_ATTACHMENTS: readonly WorkspaceAttachment[] = []

/** Ports and linked-item badges; the new card style keeps reviews beside the title.
 *  Why an element, not a component: hover triggers merge their props onto this exact div. */
export function renderWorktreeCardIndicators(
  card: WorktreeCardController,
  hasHoverDetails = false
): React.ReactElement | null {
  const { worktree, hasDetails, showPR, newCardStyle, newCardStyleV2, compactLine } = card
  // Review display is retired; the status lane and badges show no PR state.
  const reviewInStatusLane = false
  // A bot's worker line has no room for ports or branch/PR marks; its hover card lists them.
  const hasPorts = card.hasPorts && !compactLine
  if (!hasDetails && !hasPorts) {
    return null
  }
  const attachments = getReadonlyWorkspaceAttachments(worktree)
  let detailItemCount = 0
  let reviewCount = 0
  if (reviewInStatusLane) {
    for (let index = 0; index < attachments.length; index += 1) {
      if (attachments[index].type !== 'issue') {
        reviewCount += 1
      }
    }
  }
  const showReviewsInBadges = showPR && !compactLine && (!reviewInStatusLane || reviewCount > 1)
  let referenceItems: WorkspaceAttachment[] | null = null
  for (let index = 0; index < attachments.length; index += 1) {
    const item = attachments[index]
    if (newCardStyleV2 && item.type !== 'issue') {
      continue
    }
    detailItemCount += 1
    const showItem =
      item.type !== 'issue'
        ? showReviewsInBadges
        : item.provider === 'linear'
          ? card.showLinearIssue
          : true
    if (showItem) {
      if (referenceItems === null) {
        referenceItems = []
      }
      referenceItems.push(item)
    }
  }
  return (
    <div className="flex shrink-0 items-center gap-1">
      {hasPorts && <WorktreeCardPortsTrigger ports={card.workspacePorts} />}
      {hasDetails && (
        <WorktreeCardMetaBadges
          linkedItemCount={detailItemCount}
          referenceItems={referenceItems ?? EMPTY_ATTACHMENTS}
          referenceDetails={card.referenceDetails}
          linearIssue={card.metaLinearIssue}
          review={newCardStyle || compactLine ? null : card.metaReview}
          comment={card.metaComment}
          automationProvenance={card.metaAutomationProvenance}
          cliProvenance={card.metaCliProvenance}
          bot={card.metaBot}
          className="ml-0 pr-0"
          wrapLinear={
            newCardStyleV2
              ? (badge, item) => (
                  <WorktreeCardReferenceDetailsHover
                    card={card}
                    hasHoverDetails={hasHoverDetails}
                    linearIssue={item ? linearAttachmentDisplay(item) : card.metaLinearIssue}
                  >
                    {badge}
                  </WorktreeCardReferenceDetailsHover>
                )
              : undefined
          }
          wrapTaskStack={
            newCardStyleV2
              ? (badge) => (
                  <WorktreeCardReferenceDetailsHover
                    card={card}
                    hasHoverDetails={hasHoverDetails}
                    linkedItems="tasks"
                  >
                    {badge}
                  </WorktreeCardReferenceDetailsHover>
                )
              : undefined
          }
        />
      )}
    </div>
  )
}

function linearAttachmentDisplay(item: WorkspaceAttachment): WorktreeCardLinearIssueDisplay {
  const identifier = item.identifier ?? item.linearIdentifier ?? ''
  // Stored links only: live Linear details were retired with the issue cache.
  return {
    identifier,
    title: identifier,
    url: item.url
  }
}

/** Minimal cards' hover over one PR or Linear icon, or a multi-reference stack. */
export function WorktreeCardReferenceDetailsHover({
  card,
  hasHoverDetails,
  review = null,
  linearIssue = null,
  linkedItems = false,
  children
}: {
  card: WorktreeCardController
  /** Whether a whole-card details hover also wraps this icon. */
  hasHoverDetails: boolean
  review?: WorktreeCardPrDisplay | null
  linearIssue?: WorktreeCardLinearIssueDisplay | null
  linkedItems?: boolean | 'reviews' | 'tasks'
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>
}): React.JSX.Element {
  const { worktree, affiliateListMode, titleRenaming, reportReferenceHoverOpen } = card
  const control = useWorktreeCardDetailsHoverControl()
  const { hoverOpen, closeHover, handleHoverOpenChange } = control
  React.useEffect(() => {
    if (titleRenaming) {
      closeHover()
    }
  }, [titleRenaming, closeHover])
  // Why: the card only reads linked-item details while one of its hovers is open.
  React.useEffect(() => {
    if (!hoverOpen) {
      return
    }
    reportReferenceHoverOpen(true)
    return () => reportReferenceHoverOpen(false)
  }, [hoverOpen, reportReferenceHoverOpen])
  // Review linking is retired; hovers show stored items only and offer no unlink.
  const onUnlinkReview = undefined
  // Why: marked as an identity indicator so a whole-card hover (rename error) yields to it.
  const indicator = createIndicatorHoverHandlers(
    card.detailsHoverControl.handleHoverOpenChange,
    hasHoverDetails
  )
  const indicatorProps: React.HTMLAttributes<HTMLElement> & {
    'data-worktree-card-identity-indicator': string
  } = {
    'data-worktree-card-identity-indicator': '',
    ...indicator,
    onPointerLeave: (event) => {
      indicator.onPointerLeave(event)
      // Why: handing back to the whole-card hover must not leave this one open beside it.
      const next = event.relatedTarget
      if (
        hasHoverDetails &&
        next instanceof Element &&
        event.currentTarget.closest('[data-worktree-card-hover-trigger]')?.contains(next)
      ) {
        handleHoverOpenChange(false)
      }
    }
  }
  return (
    <WorktreeCardDetailsHover
      workspace={worktree}
      linkedItems={linkedItems}
      referenceDetails={card.referenceDetails}
      onManageLinks={affiliateListMode ? undefined : card.handleManageLinks}
      linearIssue={linkedItems === 'tasks' ? card.hoverLinearIssue : linearIssue}
      review={linkedItems === 'reviews' ? card.hoverReview : review}
      comment={null}
      hoverControl={{
        ...control,
        handleHoverOpenChange: (open) => {
          if (!(open && titleRenaming)) {
            handleHoverOpenChange(open)
          }
        }
      }}
      onOpenLinearIssueInOrca={undefined}
      onOpenReviewInOrca={undefined}
      onUnlinkReview={onUnlinkReview}
    >
      {React.cloneElement(children, indicatorProps)}
    </WorktreeCardDetailsHover>
  )
}

/** The classic card's hover over its meta-row badges. */
export function WorktreeCardMetaDetailsHover({
  card,
  children
}: {
  card: WorktreeCardController
  children: React.ReactElement
}): React.JSX.Element {
  const { worktree, affiliateListMode, workspacePorts } = card
  return (
    <WorktreeCardDetailsHover
      workspace={worktree}
      referenceDetails={card.referenceDetails}
      onManageLinks={affiliateListMode ? undefined : card.handleManageLinks}
      linearIssue={card.metaLinearIssue}
      review={null}
      comment={card.metaComment}
      automationProvenance={card.metaAutomationProvenance}
      cliProvenance={card.metaCliProvenance}
      bot={card.metaBot}
      autoNameFailure={card.autoNameFailure}
      detailsAfter={card.hasPorts ? <WorktreeCardPortsDetails ports={workspacePorts} /> : null}
      hoverControl={card.detailsHoverControl}
      onEditComment={affiliateListMode ? undefined : card.handleEditComment}
      onOpenLinearIssueInOrca={undefined}
      onOpenReviewInOrca={undefined}
      onOpenReviewInBrowser={undefined}
      onOpenAutomation={affiliateListMode ? undefined : card.handleOpenAutomation}
      onOpenAutomationRun={affiliateListMode ? undefined : card.handleOpenAutomationRun}
      onUnlinkReview={undefined}
    >
      {children}
    </WorktreeCardDetailsHover>
  )
}

/** The hover card over a card's identity (title and meta row). */
export function WorktreeCardIdentityHover({
  card,
  branchName,
  workspaceTitle,
  closed = false,
  children
}: {
  card: WorktreeCardController
  branchName: string | undefined
  workspaceTitle: string | undefined
  /** Drops open requests, e.g. while the title is being renamed, without unmounting the title. */
  closed?: boolean
  children: React.ReactElement<React.RefAttributes<HTMLElement>>
}): React.JSX.Element {
  const { worktree, affiliateListMode, workspacePorts } = card
  const identityRef = React.useRef<HTMLElement>(null)
  const ref = useComposedRefs(children.props.ref, identityRef)
  const hoverControl = card.detailsHoverControl
  return (
    <WorktreeCardDetailsHover
      workspace={worktree}
      referenceDetails={card.referenceDetails}
      onManageLinks={affiliateListMode ? undefined : card.handleManageLinks}
      linearIssue={card.hoverLinearIssue}
      review={null}
      comment={card.hoverComment}
      automationProvenance={card.metaAutomationProvenance}
      cliProvenance={card.metaCliProvenance}
      bot={card.metaBot}
      autoNameFailure={card.autoNameFailure}
      branchName={branchName}
      workspaceTitle={workspaceTitle}
      workspaceTitleRenameDisabled={card.isDeleting || affiliateListMode}
      detailsAfter={
        card.compactLine || workspacePorts.length > 0 ? (
          <>
            {card.compactLine ? (
              <WorktreeCardLineActivity
                worktreeId={worktree.id}
                executionHostId={worktree.hostId ?? 'local'}
                runtimeOwnerEnvironmentId={worktree.runtimeOwnerEnvironmentId}
                workspaceMenuEnabled={!affiliateListMode}
              />
            ) : null}
            {workspacePorts.length > 0 ? <WorktreeCardPortsDetails ports={workspacePorts} /> : null}
          </>
        ) : null
      }
      openDelay={100}
      hoverControl={{
        ...hoverControl,
        handleHoverOpenChange: (open) => {
          if (open && closed) {
            return
          }
          if (
            !open ||
            !identityRef.current?.querySelector(
              // Why: an indicator may wrap its focusable control, e.g. the PR icon's link.
              '[data-worktree-card-identity-indicator]:hover, [data-worktree-card-identity-indicator]:focus-visible, [data-worktree-card-identity-indicator] :focus-visible'
            )
          ) {
            hoverControl.handleHoverOpenChange(open)
          }
        }
      }}
      onRenameWorkspaceTitle={affiliateListMode ? undefined : card.handleRenameTitle}
      onEditComment={affiliateListMode ? undefined : card.handleEditComment}
      onOpenLinearIssueInOrca={undefined}
      onOpenReviewInOrca={undefined}
      onOpenReviewInBrowser={undefined}
      onOpenAutomation={affiliateListMode ? undefined : card.handleOpenAutomation}
      onOpenAutomationRun={affiliateListMode ? undefined : card.handleOpenAutomationRun}
      onUnlinkReview={undefined}
    >
      {React.cloneElement(children, { ref })}
    </WorktreeCardDetailsHover>
  )
}
