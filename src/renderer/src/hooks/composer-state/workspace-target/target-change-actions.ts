import type { ComposerModel } from '../composer-model'
import { getProjectGroupingSettings } from '../../../../../shared/project/grouping/project-grouping-settings'

type TargetChangeActionsInput = Pick<
  ComposerModel,
  | 'baseBranch'
  | 'branchAutoNameRef'
  | 'folderSourceRepos'
  | 'hostOptions'
  | 'projectHostSetupOptions'
  | 'repoId'
  | 'selectedRepoProjectId'
  | 'setBaseBranch'
  | 'setBranchNameOverride'
  | 'setBranchNameOverridePreservesNameEdits'
  | 'setProjectError'
  | 'setRepoId'
  | 'setReuseEligibleBranch'
  | 'setReuseSelectedBranch'
  | 'setSelectedProjectHostSetupOverrideId'
  | 'setSelectedProjectHostSetupOverrideHostId'
  | 'setSparseDirectories'
  | 'setSparseEnabled'
  | 'setSparseSelectedPresetId'
  | 'setStartFromResetHint'
  | 'userSelectedHostRef'
>

import { useCallback } from 'react'
import {
  buildProjectHostSetupOptions,
  getProjectHostSetupSelectionKey,
  type ProjectHostSetupOption,
  type ReadyProjectHostSetupOption
} from '@/lib/workspace/creation/project-host-setup-options'
import { useAppStore } from '@/store/index'
import { getNewWorkspaceDialogEligibleRepos } from '../../../../../shared/new-workspace/new-workspace-dialog-repo'

export function useTargetChangeActions(input: TargetChangeActionsInput) {
  const {
    baseBranch,
    branchAutoNameRef,
    folderSourceRepos,
    hostOptions,
    projectHostSetupOptions,
    repoId,
    selectedRepoProjectId,
    setBaseBranch,
    setBranchNameOverride,
    setBranchNameOverridePreservesNameEdits,
    setProjectError,
    setRepoId,
    setReuseEligibleBranch,
    setReuseSelectedBranch,
    setSelectedProjectHostSetupOverrideId,
    setSelectedProjectHostSetupOverrideHostId,
    setSparseDirectories,
    setSparseEnabled,
    setSparseSelectedPresetId,
    setStartFromResetHint,
    userSelectedHostRef
  } = input

  const handleRepoChange = useCallback(
    (
      value: string,
      options: { preserveStartFrom?: boolean; forceResetStartFrom?: boolean } = {}
    ): void => {
      setProjectError(null)
      if (value === repoId && !options.forceResetStartFrom) {
        if (!options.preserveStartFrom) {
          setSelectedProjectHostSetupOverrideId(null)
          setSelectedProjectHostSetupOverrideHostId(null)
        }
        setRepoId(value)
        return
      }
      // Retain the previous checkout-source label so repo switches can show what reset.
      const hint = !options.preserveStartFrom && baseBranch ? `was ${baseBranch}` : null
      setRepoId(value)
      if (!options.preserveStartFrom) {
        setSelectedProjectHostSetupOverrideId(null)
        setSelectedProjectHostSetupOverrideHostId(null)
      }
      setSparseEnabled(false)
      setSparseDirectories('')
      setSparseSelectedPresetId(null)
      // Clear repo-scoped checkout source to undefined so the new repo supplies its effective base.
      if (!options.preserveStartFrom) {
        setBaseBranch(undefined)
        setBranchNameOverride(undefined)
        setBranchNameOverridePreservesNameEdits(false)
        branchAutoNameRef.current = ''
        setReuseEligibleBranch(null)
        setReuseSelectedBranch(false)
        setStartFromResetHint(hint)
      }
    },
    [
      baseBranch,
      repoId,
      setRepoId,
      branchAutoNameRef,
      setBaseBranch,
      setBranchNameOverride,
      setBranchNameOverridePreservesNameEdits,
      setProjectError,
      setReuseEligibleBranch,
      setReuseSelectedBranch,
      setSelectedProjectHostSetupOverrideId,
      setSelectedProjectHostSetupOverrideHostId,
      setSparseDirectories,
      setSparseEnabled,
      setSparseSelectedPresetId,
      setStartFromResetHint
    ]
  )

  const handleFolderSourceRepoChange = useCallback(
    (value: string): void => {
      if (!folderSourceRepos.some((repo) => repo.id === value)) {
        return
      }
      setRepoId(value)
    },
    [folderSourceRepos, setRepoId]
  )

  const handleProjectHostSetupChange = useCallback(
    (setupId: string): void => {
      const matchesSelection = (
        candidate: Pick<ProjectHostSetupOption, 'id' | 'hostId'>
      ): boolean =>
        candidate.id === setupId || getProjectHostSetupSelectionKey(candidate) === setupId
      const option = projectHostSetupOptions.find(matchesSelection)
      // Rebuild new setups through normal eligibility/host/dedupe policy before selecting; raw records can retarget away from the chosen location.
      const target =
        option?.kind === 'ready'
          ? option
          : buildProjectHostSetupOptions({
              projectId: selectedRepoProjectId,
              projectHostSetups: useAppStore.getState().projectHostSetups,
              eligibleRepos: getNewWorkspaceDialogEligibleRepos(useAppStore.getState().repos),
              hosts: hostOptions,
              groupingSettings: getProjectGroupingSettings(useAppStore.getState().settings)
            }).find(
              (candidate): candidate is ReadyProjectHostSetupOption =>
                matchesSelection(candidate) && candidate.kind === 'ready'
            )
      if (!target) {
        return
      }
      // Why: switching run host for the same project must not erase the task/PR source the user is starting from.
      userSelectedHostRef.current = true
      setSelectedProjectHostSetupOverrideId(target.id)
      setSelectedProjectHostSetupOverrideHostId(target.hostId)
      handleRepoChange(target.repoId, {
        preserveStartFrom: true,
        forceResetStartFrom: true
      })
    },
    [
      handleRepoChange,
      hostOptions,
      projectHostSetupOptions,
      selectedRepoProjectId,
      setSelectedProjectHostSetupOverrideId,
      setSelectedProjectHostSetupOverrideHostId,
      userSelectedHostRef
    ]
  )

  return {
    handleRepoChange,
    handleFolderSourceRepoChange,
    handleProjectHostSetupChange
  }
}
