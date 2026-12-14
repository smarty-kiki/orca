import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import { getSettingsFocusedExecutionHostId } from '../../../../../shared/execution-host/execution-host'
import { ipcOrRuntimeTargetForHostId } from '@/runtime/rpc/targets/runtime-client-target'
import type { RuntimeClientTarget } from '../../../../../shared/remote-runtime/host-catalog/runtime-client-target'

type DefaultHostSettings = Pick<GlobalSettings, 'activeRuntimeEnvironmentId'> | null | undefined

function readDefaultHost(settings: DefaultHostSettings): RuntimeClientTarget {
  return (
    ipcOrRuntimeTargetForHostId(getSettingsFocusedExecutionHostId(settings)) ?? { kind: 'local' }
  )
}

/**
 * The "Default host for new projects" setting. Only a creation flow with no source row reads it;
 * everything else routes by the resource's owner.
 */
export function defaultCreationHost(settings: DefaultHostSettings): RuntimeClientTarget {
  return readDefaultHost(settings)
}

/**
 * Initial host of a row-less source (Linear) or a settings scope, until the page's own host
 * picker overrides it.
 */
export function defaultScopeHost(settings: DefaultHostSettings): RuntimeClientTarget {
  return readDefaultHost(settings)
}

/** "No source chosen yet": a row-less source that runs on the default scope host. */
export type DefaultScopeSource = { kind: 'default-scope'; settings: DefaultHostSettings }

export function defaultScopeSource(settings: DefaultHostSettings): DefaultScopeSource {
  return { kind: 'default-scope', settings }
}

/** A row-less source: an explicit host or the default scope host. */
export type RowLessSource = RuntimeClientTarget | DefaultScopeSource

export function rowLessSourceTarget(source: RowLessSource): RuntimeClientTarget {
  return source.kind === 'default-scope' ? readDefaultHost(source.settings) : source
}
