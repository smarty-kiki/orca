import type { Repo } from '../../../../../../shared/repository/repo-types'

export type RepoAppearanceUpdate = Partial<Pick<Repo, 'repoIcon' | 'badgeColor' | 'upstream'>>

export type RepositoryIconActions = {
  loadingGitHub: boolean
  applyGitHubAvatar: () => Promise<void>
  resetToDefault: () => void
}

export function useRepositoryIconActions(
  repo: Repo,
  updateRepo: (repoId: string, updates: RepoAppearanceUpdate) => void
): RepositoryIconActions {
  // The GitHub avatar lookup was removed with the GitHub integration; the action stays as a no-op
  // so the picker's shape is unchanged.
  const applyGitHubAvatar = (): Promise<void> => Promise.resolve()

  // The default mark is the project's letters, so resetting just clears the chosen icon.
  const resetToDefault = (): void => {
    updateRepo(repo.id, { repoIcon: null })
  }

  return { loadingGitHub: false, applyGitHubAvatar, resetToDefault }
}
