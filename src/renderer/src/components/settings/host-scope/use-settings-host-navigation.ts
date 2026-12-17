import { useCallback, useState } from 'react'
import type { SettingsNavigationTarget } from '@/components/settings/navigation/settings-navigation-types'
import type { RuntimeClientTarget } from '../../../../../shared/remote-runtime/host-catalog/runtime-client-target'

/** A chat-scoped account view lasts only for this Settings visit. */
export function useSettingsHostNavigation(target: SettingsNavigationTarget | null) {
  const [choice, setChoice] = useState<RuntimeClientTarget | null>(null)
  const consumeSettingsNavigation = useCallback((next: SettingsNavigationTarget) => {
    setChoice((previous) => next.hostScope ?? previous)
  }, [])
  const setSettingsHostChoice = useCallback((next: RuntimeClientTarget | null) => {
    setChoice(next)
  }, [])
  // Pending navigation owns the first frame, before its effect clears the target.
  return {
    settingsHostChoice: target?.hostScope ?? choice,
    consumeSettingsNavigation,
    setSettingsHostChoice
  }
}
