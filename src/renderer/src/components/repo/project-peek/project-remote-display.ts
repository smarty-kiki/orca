import type { Repo } from '../../../../../shared/repository/repo-types'
import { buildGitHubRepoUrl } from '../../../../../shared/github/repositories/links'
import { normalizeGitRemoteUrl } from '../../../../../shared/git/remotes/git-remote-identity'
import { getGitRemoteProviderIdentity } from '../../../../../shared/project/host-setup/project-host-setup-projection'

export type ProjectRemoteDisplay = {
  provider: 'github' | 'gitlab' | 'other'
  /** `owner/repo` for hosted remotes, else the normalized remote path. */
  slug: string
  /** Set for GitHub remotes, where the avatar can be offered as the project icon. */
  owner: string | null
  name: string | null
  /** Only off the provider's main host (GHES, self-hosted GitLab); shown on hover, never in place of the slug. */
  host: string | null
  webUrl: string | null
}

type RemoteRepo = Pick<Repo, 'gitRemoteIdentity' | 'upstream' | 'repoIcon'>

function cleanRemotePath(path: string): string | null {
  const parts = path
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
    .split('/')
    .filter(Boolean)
  return parts.length >= 2 ? parts.join('/') : null
}

/** Best-effort browse URL for a remote; the identity key alone can drop the scheme or port. */
function buildRemoteWebUrl(remoteUrl: string): string | null {
  const trimmed = remoteUrl.trim().replace(/^git\+/, '')
  if (!trimmed) {
    return null
  }
  const scpLike = !trimmed.includes('://')
    ? trimmed.match(/^(?:[^@/:]+@)?([^:\s/]+):([^\s]+?)(?:\.git)?$/)
    : null
  if (scpLike) {
    const path = cleanRemotePath(scpLike[2])
    return path ? `https://${scpLike[1].toLowerCase()}/${path}` : null
  }
  try {
    const url = new URL(trimmed)
    if (!['git:', 'http:', 'https:', 'ssh:'].includes(url.protocol)) {
      return null
    }
    const path = cleanRemotePath(url.pathname)
    if (!path) {
      return null
    }
    const origin =
      url.protocol === 'http:' || url.protocol === 'https:'
        ? `${url.protocol}//${url.host}`
        : `https://${url.hostname.toLowerCase()}`
    return `${origin.replace(/\/+$/, '')}/${path}`
  } catch {
    return null
  }
}

// Repos registered before remote identities were recorded still carry the slug on their GitHub avatar.
function githubIdentityFromAvatar(
  repo: RemoteRepo
): { owner: string; repo: string; host?: string } | null {
  if (repo.repoIcon?.type !== 'image' || repo.repoIcon.source !== 'github') {
    return null
  }
  const [owner, name, ...rest] = (repo.repoIcon.label ?? '').split('/')
  return owner && name && rest.length === 0 ? { owner, repo: name } : null
}

/** The checkout's own remote; a fork's parent is reported separately by the fork indicator. */
export function getProjectRemoteDisplay(repo: RemoteRepo): ProjectRemoteDisplay | null {
  const github = getGitRemoteProviderIdentity(repo) ?? githubIdentityFromAvatar(repo)
  if (github) {
    const host = github.host && github.host !== 'github.com' ? github.host : null
    return {
      provider: 'github',
      slug: `${github.owner}/${github.repo}`,
      owner: github.owner,
      name: github.repo,
      host,
      webUrl: buildGitHubRepoUrl(github)
    }
  }
  const remoteUrl = repo.gitRemoteIdentity?.remoteUrl
  const normalized = remoteUrl ? normalizeGitRemoteUrl(remoteUrl) : null
  if (!remoteUrl || !normalized) {
    return null
  }
  const slash = normalized.indexOf('/')
  const host = slash > 0 ? normalized.slice(0, slash) : normalized
  const slug = slash > 0 ? normalized.slice(slash + 1) : normalized
  const isGitLab = host === 'gitlab.com' || host.startsWith('gitlab.')
  return {
    provider: isGitLab ? 'gitlab' : 'other',
    slug,
    owner: null,
    name: null,
    host: host === 'gitlab.com' ? null : host,
    // The identity key drops the scheme and port that self-hosted http(s) forges need.
    webUrl: buildRemoteWebUrl(remoteUrl) ?? `https://${normalized}`
  }
}
