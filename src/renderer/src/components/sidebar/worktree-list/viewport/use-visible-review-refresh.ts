import type React from 'react'
import type { VirtualItem } from '@tanstack/react-virtual'
import type { Worktree } from '../../../../../../shared/worktree/types'
import type { WorktreeGroupBy } from '../../../../../../shared/sidebar-list/row-types'
import type { RenderRow } from '../listing/render-row'

export function installWorktreeVisibleRefreshVisibilityListener(onChange: () => void): () => void {
  document.addEventListener('visibilitychange', onChange)
  return () => document.removeEventListener('visibilitychange', onChange)
}

export function installVisibleReviewCardScrollListener(
  scroll: Pick<HTMLElement, 'addEventListener' | 'removeEventListener'>,
  update: () => void
): () => void {
  let frame: number | null = null
  const onScroll = (): void => {
    if (frame !== null) {
      return
    }
    frame = requestAnimationFrame(() => {
      frame = null
      update()
    })
  }
  scroll.addEventListener('scroll', onScroll, { passive: true })
  return () => {
    scroll.removeEventListener('scroll', onScroll)
    if (frame !== null) {
      cancelAnimationFrame(frame)
    }
  }
}

export function visibleReviewCardIds(args: {
  renderRows: RenderRow[]
  virtualItems: readonly VirtualItem[]
  viewportTop: number
  viewportHeight: number
}): string[] {
  const { renderRows, virtualItems, viewportTop, viewportHeight } = args
  const bottom = viewportTop + viewportHeight
  const ids: string[] = []
  for (let i = 0; i < virtualItems.length; i += 1) {
    const item = virtualItems[i]
    if (item.start >= bottom || item.end <= viewportTop) {
      continue
    }
    const row = renderRows[item.index]
    if (
      row?.type === 'item' &&
      (row.repo?.kind ?? 'git') === 'git' &&
      !row.worktree.isBare &&
      !row.worktree.isArchived &&
      Boolean(row.worktree.branch)
    ) {
      ids.push(row.worktree.id)
    }
  }
  return ids
}

export function useVisiblePrRefreshReporting(_args: {
  currentWorktreeId: string | null
  worktreeMap: Map<string, Worktree>
  groupBy: WorktreeGroupBy
  newCardStyle: boolean
  newCardStyleV2?: boolean
  renderRows: RenderRow[]
  virtualItems: readonly VirtualItem[]
  scrollRef: React.RefObject<HTMLDivElement | null>
}): void {
  // Why: reporting the visible cards drove the retired background PR refresh; nothing publishes now.
}
