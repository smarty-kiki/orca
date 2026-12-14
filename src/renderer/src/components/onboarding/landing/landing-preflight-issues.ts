import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'
import { projectHostSetupProjectionFromRepos } from '../../../../../shared/project/host-setup/project-host-setup-projection'
import type { Repo } from '../../../../../shared/repository/repo-types'

export type PreflightIssue = {
  id: string
  title: string
  description: string
  fixLabel: string
  fixUrl: string
  /** Git is required globally; provider CLI setup nudges remain dismissible. */
  dismissible?: boolean
}

export type LandingPreflightStatus = {
  git: { installed: boolean }
  gh: { installed: boolean; authenticated: boolean }
}

export type LandingPreflightIssueOptions = {
  hasGitHubBackedProject: boolean
}

export function hasGitHubBackedProject(repos: readonly Repo[]): boolean {
  const projection = projectHostSetupProjectionFromRepos(repos)
  return projection.projects.some((project) => project.providerIdentity?.provider === 'github')
}

export function getLandingPreflightIssues(
  status: LandingPreflightStatus,
  _options: LandingPreflightIssueOptions,
  t: Translate = translate
): PreflightIssue[] {
  const issues: PreflightIssue[] = []

  if (!status.git.installed) {
    issues.push({
      id: 'git',
      title: t('auto.components.Landing.e5b7296d9d', 'Git is not installed'),
      description: t(
        'auto.components.Landing.b673e7cf1b',
        'Git is required for Git projects, source control, and workspace management.'
      ),
      fixLabel: t('auto.components.Landing.installGit', 'Install Git'),
      fixUrl: 'https://git-scm.com/downloads'
    })
  }

  return issues
}
