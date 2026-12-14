import type { ComposerModel } from './composer-model'

type ComposerAsyncStateInput = Pick<
  ComposerModel,
  | 'agentPrompt'
  | 'connectionId'
  | 'decisions'
  | 'initialName'
  | 'name'
  | 'newWorkspaceDraft'
  | 'persistDraft'
  | 'selectedRepo'
  | 'selectedRepoConnectionId'
  | 'setName'
>

import { useState, useRef, useEffect, useCallback } from 'react'
import type {
  OrcaHooks,
  SetupAgentStartupPolicy
} from '../../../../shared/workspace-setup/orca-yaml-hook-types'
import type { WorkspaceCreateErrorDisplay } from '@/lib/workspace/creation/workspace-create-error-format'
import { CONTEXTUAL_TOUR_ENABLE_AUTO_WORKSPACE_NAME_EVENT } from '@/components/contextual-tours/contextual-tour-composer-events'
import { getRepoSetupAgentStartupPolicy } from '../../../../shared/workspace-setup/repo-hook-settings-defaults'

export function useComposerAsyncState(input: ComposerAsyncStateInput) {
  const {
    agentPrompt,
    connectionId,
    decisions,
    initialName,
    name,
    newWorkspaceDraft,
    persistDraft,
    selectedRepo,
    selectedRepoConnectionId,
    setName
  } = input
  const { getInitialAutoManagedWorkspaceName } = decisions

  const [yamlHooks, setYamlHooks] = useState<OrcaHooks | null>(null)

  const [checkedHooksContextKey, setCheckedHooksContextKey] = useState<string | null>(null)

  const [setupDecision, setSetupDecision] = useState<'run' | 'skip' | null>(null)

  const [setupAgentStartupPolicy, setSetupAgentStartupPolicy] = useState<SetupAgentStartupPolicy>(
    () => getRepoSetupAgentStartupPolicy(selectedRepo)
  )

  const setupAgentStartupPolicyRef = useRef(setupAgentStartupPolicy)

  useEffect(() => {
    setupAgentStartupPolicyRef.current = setupAgentStartupPolicy
  }, [setupAgentStartupPolicy])

  const setupAgentStartupPolicySaveRef = useRef<{
    repoId: string
    policy: SetupAgentStartupPolicy
    promise: Promise<boolean>
  } | null>(null)

  const setupAgentStartupPolicyDraftRef = useRef<{
    repoId: string
    policy: SetupAgentStartupPolicy
  } | null>(null)

  const [creating, setCreating] = useState(false)

  const [createError, setCreateError] = useState<WorkspaceCreateErrorDisplay | null>(null)

  const [createMultiple, setCreateMultiple] = useState(false)

  const [advancedOpen, setAdvancedOpen] = useState(
    persistDraft ? Boolean((newWorkspaceDraft?.note ?? '').trim()) : false
  )

  // A pending request (non-zero) opens Advanced and brings the Run/Skip choice into view once; the
  // choice clears it after revealing so a later remount (project switch) cannot replay it.
  const [setupChoiceRevealRequest, setSetupChoiceRevealRequest] = useState(0)
  const revealSetupChoice = useCallback(() => {
    setAdvancedOpen(true)
    setSetupChoiceRevealRequest((current) => current + 1)
  }, [])
  const clearSetupChoiceReveal = useCallback(() => setSetupChoiceRevealRequest(0), [])

  const [sparseEnabled, setSparseEnabled] = useState(false)

  const [sparseDirectories, setSparseDirectories] = useState('')

  const [sparseSelectedPresetId, setSparseSelectedPresetId] = useState<string | null>(null)

  const lastAutoNameRef = useRef<string>(undefined!)
  lastAutoNameRef.current ??= getInitialAutoManagedWorkspaceName({
    draftName: persistDraft ? newWorkspaceDraft?.name : null,
    initialName
  })

  const nameRef = useRef<string>(name)

  const branchAutoNameRef = useRef<string>('')

  useEffect(() => {
    nameRef.current = name
  }, [name])

  useEffect(() => {
    const clearAutoManagedName = (): void => {
      if (nameRef.current === lastAutoNameRef.current) {
        setName('')
        lastAutoNameRef.current = ''
        setCreateError(null)
      }
    }

    window.addEventListener(CONTEXTUAL_TOUR_ENABLE_AUTO_WORKSPACE_NAME_EVENT, clearAutoManagedName)
    return () => {
      window.removeEventListener(
        CONTEXTUAL_TOUR_ENABLE_AUTO_WORKSPACE_NAME_EVENT,
        clearAutoManagedName
      )
    }
  }, [setName])

  const composerRef = useRef<HTMLDivElement | null>(null)

  const promptTextareaRef = useRef<HTMLTextAreaElement | null>(null)

  const promptCaretFrameRef = useRef<number | null>(null)

  const nameInputRef = useRef<HTMLInputElement | null>(null)

  // Keep the once-mounted drop listener fresh without resubscribing and reordering composerDropStack.
  const agentPromptRef = useRef(agentPrompt)

  const connectionIdRef = useRef(connectionId)

  const selectedRepoConnectionIdRef = useRef(selectedRepoConnectionId)

  const selectedRepoPath = selectedRepo?.path

  const selectedRepoPathRef = useRef<string | undefined>(selectedRepoPath)

  useEffect(() => {
    agentPromptRef.current = agentPrompt
    connectionIdRef.current = connectionId
    selectedRepoConnectionIdRef.current = selectedRepoConnectionId
    selectedRepoPathRef.current = selectedRepoPath
  }, [agentPrompt, connectionId, selectedRepoConnectionId, selectedRepoPath])

  return {
    yamlHooks,
    setYamlHooks,
    checkedHooksContextKey,
    setCheckedHooksContextKey,
    setupDecision,
    setSetupDecision,
    setupAgentStartupPolicy,
    setSetupAgentStartupPolicy,
    setupAgentStartupPolicyRef,
    setupAgentStartupPolicySaveRef,
    setupAgentStartupPolicyDraftRef,
    creating,
    setCreating,
    createError,
    setCreateError,
    createMultiple,
    setCreateMultiple,
    advancedOpen,
    setAdvancedOpen,
    setupChoiceRevealRequest,
    revealSetupChoice,
    clearSetupChoiceReveal,
    sparseEnabled,
    setSparseEnabled,
    sparseDirectories,
    setSparseDirectories,
    sparseSelectedPresetId,
    setSparseSelectedPresetId,
    lastAutoNameRef,
    nameRef,
    branchAutoNameRef,
    composerRef,
    promptTextareaRef,
    promptCaretFrameRef,
    nameInputRef,
    agentPromptRef,
    connectionIdRef,
    selectedRepoConnectionIdRef,
    selectedRepoPath,
    selectedRepoPathRef
  }
}
