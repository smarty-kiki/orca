import type { ComposerModel } from './composer-model'
export type ComposerExternalSyncState = {
  hostRuntimeEffects: Pick<ComposerModel, 'onConnectSelectedRepo' | 'onConnectSelectedProjectGroup'>
}
