import type { ComposerModel } from '../composer-model'

type QuickSubmitSourcePreparationInput = Pick<
  ComposerModel,
  | 'branchNameOverride'
  | 'disabledTuiAgents'
  | 'decisions'
  | 'fallbackCreatureName'
  | 'lastAutoNameRef'
  | 'name'
>

import { useCallback } from 'react'
import { isTuiAgentEnabled } from '../../../../../shared/agent-launch/catalog/tui-agent-selection'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'

export function useQuickSubmitSourcePreparation(input: QuickSubmitSourcePreparationInput) {
  const {
    branchNameOverride,
    disabledTuiAgents,
    decisions,
    fallbackCreatureName,
    lastAutoNameRef,
    name
  } = input
  const { isExplicitWorkspaceNameInput } = decisions

  const prepareQuickSubmitSource = useCallback(
    (requestedAgent: TuiAgent | null, workspaceNameSeed: string) => {
      const agent =
        requestedAgent && isTuiAgentEnabled(requestedAgent, disabledTuiAgents)
          ? requestedAgent
          : null

      const nameIsAutoManaged = !isExplicitWorkspaceNameInput({
        name,
        lastAutoName: lastAutoNameRef.current
      })

      const workspaceName = workspaceNameSeed

      if (!workspaceName) {
        return null
      }

      // Retire only Orca-generated names, not user-entered creature words.
      const nameWasGenerated = !name.trim() && workspaceName === fallbackCreatureName

      return {
        agent,
        nameIsAutoManaged,
        workspaceName,
        nameWasGenerated,
        submitBranchNameOverride: branchNameOverride
      }
    },
    [
      branchNameOverride,
      disabledTuiAgents,
      fallbackCreatureName,
      isExplicitWorkspaceNameInput,
      lastAutoNameRef,
      name
    ]
  )

  return {
    prepareQuickSubmitSource
  }
}
