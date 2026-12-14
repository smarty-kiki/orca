import type { SettingsNavSection } from '@/components/settings/navigation/settings-navigation-types'
import type { SettingsNavigationBuildOptions } from './settings-navigation-build-options'

// Bots are retired: Settings lists neither the Bots page nor per-bot pages.
export function buildBotsPageSettingsSections(
  _options: SettingsNavigationBuildOptions
): SettingsNavSection[] {
  return []
}

export function buildBotSettingsSections(
  _options: SettingsNavigationBuildOptions
): SettingsNavSection[] {
  return []
}
