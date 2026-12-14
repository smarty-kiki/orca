import type { ComposerModel } from '../composer-model'

type MultipleCreateResetInput = Pick<
  ComposerModel,
  | 'lastAutoNameRef'
  | 'nameInputRef'
  | 'setAgentPrompt'
  | 'setAttachmentPaths'
  | 'setCreateError'
  | 'setName'
  | 'setNote'
>

import { useCallback } from 'react'

export function useMultipleCreateReset(input: MultipleCreateResetInput) {
  const {
    lastAutoNameRef,
    nameInputRef,
    setAgentPrompt,
    setAttachmentPaths,
    setCreateError,
    setName,
    setNote
  } = input
  const resetForNextCreate = useCallback(() => {
    setName('')
    lastAutoNameRef.current = ''
    setAgentPrompt('')
    setNote('')
    setAttachmentPaths([])
    setCreateError(null)
    requestAnimationFrame(() => nameInputRef.current?.focus())
  }, [
    lastAutoNameRef,
    nameInputRef,
    setAgentPrompt,
    setAttachmentPaths,
    setCreateError,
    setName,
    setNote
  ])

  return {
    resetForNextCreate
  }
}
