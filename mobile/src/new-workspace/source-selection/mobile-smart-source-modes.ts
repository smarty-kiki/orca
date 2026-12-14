import type { SmartNameMode } from '../../../../src/shared/new-workspace/smart-workspace-source-results'
import type { Translate } from '../../i18n/mobile-i18n'

export type SmartModeIcon = { type: 'lucide'; name: 'sparkles' | 'git-branch' | 'case-sensitive' }

export type SmartModeOption = {
  id: SmartNameMode
  label: (t: Translate) => string
  icon: SmartModeIcon
}

export const SMART_MODE_OPTIONS: readonly SmartModeOption[] = [
  {
    id: 'smart',
    label: (t) => t('tasks.smartSourceModes.smart', 'Smart'),
    icon: { type: 'lucide', name: 'sparkles' }
  },
  {
    id: 'branches',
    label: (t) => t('tasks.smartSourceModes.branch', 'Branch'),
    icon: { type: 'lucide', name: 'git-branch' }
  },
  {
    id: 'text',
    label: (t) => t('tasks.smartSourceModes.name', 'Name'),
    icon: { type: 'lucide', name: 'case-sensitive' }
  }
]

export type SmartModeAvailabilityInput = {
  textOnly: boolean
  hasRepo: boolean
}

export function resolveAvailableSmartModes(input: SmartModeAvailabilityInput): SmartNameMode[] {
  if (input.textOnly) {
    return ['text']
  }
  return SMART_MODE_OPTIONS.filter((option) => {
    switch (option.id) {
      case 'smart':
        return true
      case 'branches':
        return input.hasRepo
      case 'text':
        return true
      case 'github':
      case 'gitlab':
      case 'linear':
        return false
    }
  }).map((option) => option.id)
}

export function resolveDefaultSmartMode(input: SmartModeAvailabilityInput): SmartNameMode {
  const available = resolveAvailableSmartModes(input)
  if (available.includes('smart')) {
    return 'smart'
  }
  return available[0] ?? 'text'
}

export function normalizeSmartMode(
  mode: SmartNameMode,
  input: SmartModeAvailabilityInput
): SmartNameMode {
  const available = resolveAvailableSmartModes(input)
  return available.includes(mode) ? mode : resolveDefaultSmartMode(input)
}
