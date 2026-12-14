import React from 'react'
import { Input } from '@/components/ui/input'
import { useTranslate } from '@/i18n/use-translate'
import { shouldShowComposerBaseRefPicker } from '../branch-selection/base-ref-picker-visibility'
import { ComposerBaseRefPicker } from '../branch-selection/ComposerBaseRefPicker'
import type { NewWorkspaceComposerCardProps } from './new-workspace-composer-card-props'

type NewWorkspaceComposerNameSectionProps = Pick<
  NewWorkspaceComposerCardProps,
  | 'nameInputRef'
  | 'repoId'
  | 'name'
  | 'onNameValueChange'
  | 'selectedRepoRequiresConnection'
  | 'selectedRepoIsGit'
  | 'branchesEnabled'
  | 'baseBranch'
  | 'onBaseBranchChange'
  | 'startFromResetHint'
> & {
  onNamePlainEnter: () => void
}

export function NewWorkspaceComposerNameSection({
  nameInputRef,
  repoId,
  name,
  onNameValueChange,
  selectedRepoRequiresConnection,
  selectedRepoIsGit,
  branchesEnabled = true,
  baseBranch,
  onBaseBranchChange,
  startFromResetHint,
  onNamePlainEnter
}: NewWorkspaceComposerNameSectionProps): React.JSX.Element {
  const t = useTranslate()
  const showBaseRefPicker =
    Boolean(onBaseBranchChange) &&
    shouldShowComposerBaseRefPicker({ selectedRepoIsGit, branchesEnabled })
  return (
    <div className="min-w-0 space-y-1" data-contextual-tour-target="workspace-creation-name">
      <div className="flex items-center justify-between gap-2">
        <label className="min-w-0 truncate text-xs font-medium text-muted-foreground">
          {selectedRepoIsGit
            ? t('auto.components.NewWorkspaceComposerCard.ac3748dcda', 'Create From')
            : t('auto.components.NewWorkspaceComposerCard.0ee17638fe', 'Workspace name')}{' '}
          <span className="text-muted-foreground/70">
            {t('auto.components.NewWorkspaceComposerCard.0c5d6a479c', '[Optional]')}
          </span>
        </label>
        {showBaseRefPicker && onBaseBranchChange ? (
          <ComposerBaseRefPicker
            repoId={repoId}
            baseBranch={baseBranch}
            onBaseBranchChange={onBaseBranchChange}
            resetHint={startFromResetHint}
            readOnly={selectedRepoRequiresConnection}
          />
        ) : null}
      </div>
      <Input
        ref={nameInputRef}
        data-workspace-name-input="true"
        value={name}
        onChange={(event) => onNameValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
            onNamePlainEnter()
          }
        }}
        placeholder={
          selectedRepoRequiresConnection
            ? t(
                'auto.components.NewWorkspaceComposerCard.connectProjectFirst',
                'Connect this project first'
              )
            : t('auto.components.NewWorkspaceComposerCard.0ee17638fe', 'Workspace name')
        }
        disabled={selectedRepoRequiresConnection}
        className="h-9"
      />
    </div>
  )
}
