import type { Translate } from '../../i18n/mobile-i18n'

export type SourceControlHubTab = 'changes' | 'pr'

// `history` predates the Commits screen; links carrying it open Commits over Changes.
export type SourceControlHubRouteTab = SourceControlHubTab | 'history'

/**
 * Pull request review is retired, so the hub offers no PR tab. `pr` stays in the type and the
 * parser: an older deep link that names it falls back to Changes instead of failing.
 */
export const SOURCE_CONTROL_HUB_TABS: readonly SourceControlHubTab[] = ['changes'] as const

export function sourceControlHubTabLabel(
  tab: SourceControlHubTab,
  t: Translate,
  provider?: string | null
): string {
  if (tab === 'pr') {
    return provider === 'gitlab'
      ? t('sourceControl.hubTab.mergeRequest', 'Merge request')
      : t('sourceControl.hubTab.pullRequest', 'Pull request')
  }
  return t('sourceControl.hubTab.changes', 'Changes')
}

/** A `pr` link now opens Changes, so the removed tab can never be selected by a stored route. */
export function parseSourceControlHubTab(
  value: string | string[] | undefined | null
): SourceControlHubRouteTab {
  const first = Array.isArray(value) ? value[0] : value
  return first === 'history' ? first : 'changes'
}
