import type { ComposerModel } from '../composer-model'

type BranchStartPointActionsInput = Pick<
  ComposerModel,
  | 'baseBranch'
  | 'baseBranchNamesWorkspace'
  | 'branchAutoNameRef'
  | 'handleRepoChange'
  | 'initialProjectGroupAppliedRef'
  | 'setBaseBranch'
  | 'setBaseBranchNamesWorkspace'
  | 'setBranchNameOverride'
  | 'setBranchNameOverridePreservesNameEdits'
  | 'setProjectError'
  | 'setSelectedProjectGroupId'
  | 'setReuseEligibleBranch'
  | 'setReuseSelectedBranch'
  | 'setSparseDirectories'
  | 'setSparseEnabled'
  | 'setSparseSelectedPresetId'
  | 'setStartFromResetHint'
>

import { useCallback } from 'react'
import type { SparsePreset } from '../../../../../shared/worktree/create-types'

export function useBranchStartPointActions(input: BranchStartPointActionsInput) {
  const {
    baseBranch,
    baseBranchNamesWorkspace,
    branchAutoNameRef,
    handleRepoChange,
    initialProjectGroupAppliedRef,
    setBaseBranch,
    setBaseBranchNamesWorkspace,
    setBranchNameOverride,
    setBranchNameOverridePreservesNameEdits,
    setProjectError,
    setSelectedProjectGroupId,
    setReuseEligibleBranch,
    setReuseSelectedBranch,
    setSparseDirectories,
    setSparseEnabled,
    setSparseSelectedPresetId,
    setStartFromResetHint
  } = input

  const showProjectRequiredError = useCallback((): void => {
    setProjectError('Choose or add a project before creating a workspace.')
    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(
          '[data-contextual-tour-target="workspace-creation-project"] [data-project-combobox-root="true"][role="combobox"]'
        )
        ?.focus()
    })
  }, [setProjectError])

  const handleSparseSelectPreset = useCallback(
    (preset: SparsePreset | null): void => {
      if (preset) {
        setSparseEnabled(true)
        setSparseDirectories(preset.directories.join('\n'))
        setSparseSelectedPresetId(preset.id)
      } else {
        setSparseEnabled(false)
        setSparseDirectories('')
        setSparseSelectedPresetId(null)
      }
    },
    [setSparseDirectories, setSparseEnabled, setSparseSelectedPresetId]
  )

  const handleBaseBranchChange = useCallback(
    (next: string | undefined): void => {
      setBaseBranch(next)
      setBaseBranchNamesWorkspace(false)
      // Only source-owned refs pin a name that changing the base invalidates.
      if (baseBranch && baseBranchNamesWorkspace) {
        setBranchNameOverride(undefined)
        setBranchNameOverridePreservesNameEdits(false)
        branchAutoNameRef.current = ''
      }
      setReuseEligibleBranch(null)
      setReuseSelectedBranch(false)
      setStartFromResetHint(null)
    },
    [
      baseBranch,
      baseBranchNamesWorkspace,
      branchAutoNameRef,
      setBaseBranch,
      setBaseBranchNamesWorkspace,
      setBranchNameOverride,
      setBranchNameOverridePreservesNameEdits,
      setReuseEligibleBranch,
      setReuseSelectedBranch,
      setStartFromResetHint
    ]
  )

  const selectAddedProjectRepo = useCallback(
    (nextRepoId: string): void => {
      initialProjectGroupAppliedRef.current = true
      setSelectedProjectGroupId(null)
      setProjectError(null)
      handleRepoChange(nextRepoId)
    },
    [handleRepoChange, initialProjectGroupAppliedRef, setProjectError, setSelectedProjectGroupId]
  )

  return {
    showProjectRequiredError,
    handleSparseSelectPreset,
    handleBaseBranchChange,
    selectAddedProjectRepo
  }
}
