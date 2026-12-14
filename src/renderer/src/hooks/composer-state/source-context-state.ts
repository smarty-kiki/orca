import type * as React from 'react'
import type { ComposerModel } from './composer-model'

type ComposerSourceContextStateInput = Pick<
  ComposerModel,
  | 'initialName'
  | 'initialPrompt'
  | 'initialNote'
  | 'newWorkspaceDraft'
  | 'persistDraft'
  | 'onRepoIdOverrideChange'
  | 'setInternalRepoId'
  | 'setPendingInitialWorkspaceTarget'
>

import { useCallback, useState } from 'react'

export type ComposerSourceContextModel = {
  setRepoId: (value: string) => void
  name: string
  setName: React.Dispatch<React.SetStateAction<string>>
  agentPrompt: string
  setAgentPrompt: React.Dispatch<React.SetStateAction<string>>
  note: string
  setNote: React.Dispatch<React.SetStateAction<string>>
  attachmentPaths: string[]
  setAttachmentPaths: React.Dispatch<React.SetStateAction<string[]>>
}

export function useComposerSourceContextState(
  input: ComposerSourceContextStateInput
): ComposerSourceContextModel {
  const {
    initialName,
    initialPrompt,
    initialNote,
    newWorkspaceDraft,
    persistDraft,
    onRepoIdOverrideChange,
    setInternalRepoId,
    setPendingInitialWorkspaceTarget
  } = input
  const setRepoId = useCallback(
    (value: string) => {
      setPendingInitialWorkspaceTarget(null)
      if (onRepoIdOverrideChange) {
        onRepoIdOverrideChange(value)
      } else {
        setInternalRepoId(value)
      }
    },
    [onRepoIdOverrideChange, setInternalRepoId, setPendingInitialWorkspaceTarget]
  )

  const [name, setName] = useState<string>(
    persistDraft ? (newWorkspaceDraft?.name ?? initialName) : initialName
  )

  const [agentPrompt, setAgentPrompt] = useState<string>(
    persistDraft ? (newWorkspaceDraft?.prompt ?? initialPrompt) : initialPrompt
  )

  const [note, setNote] = useState<string>(
    persistDraft ? (newWorkspaceDraft?.note ?? initialNote ?? '') : (initialNote ?? '')
  )

  const [attachmentPaths, setAttachmentPaths] = useState<string[]>(
    persistDraft ? (newWorkspaceDraft?.attachments ?? []) : []
  )

  return {
    setRepoId,
    name,
    setName,
    agentPrompt,
    setAgentPrompt,
    note,
    setNote,
    attachmentPaths,
    setAttachmentPaths
  }
}
