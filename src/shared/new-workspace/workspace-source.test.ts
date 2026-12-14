import { describe, expect, it } from 'vitest'
import { buildWorkspaceSourceSelection, getWorkspaceSourceProvider } from './workspace-source'

describe('getWorkspaceSourceProvider', () => {
  it('classifies a Linear URL without provider metadata', () => {
    expect(
      getWorkspaceSourceProvider({
        type: 'issue',
        number: 0,
        title: 'Fix login',
        url: 'https://linear.app/acme/issue/ENG-42/fix-login'
      })
    ).toBe('linear')
  })

  it('classifies a GitLab issue URL as gitlab', () => {
    expect(
      getWorkspaceSourceProvider({
        type: 'issue',
        number: 42,
        title: 'Fix login',
        url: 'https://gitlab.com/acme/app/-/issues/42'
      })
    ).toBe('gitlab')
  })

  it('classifies a GitHub pull request URL as github', () => {
    expect(
      getWorkspaceSourceProvider({
        type: 'pr',
        number: 42,
        title: 'Fix login',
        url: 'https://github.com/acme/app/pull/42'
      })
    ).toBe('github')
  })
})

describe('buildWorkspaceSourceSelection', () => {
  it('does not select a GitHub issue as a source', () => {
    expect(
      buildWorkspaceSourceSelection({
        linkedWorkItem: {
          provider: 'github',
          type: 'issue',
          number: 42,
          title: 'Fix login',
          url: 'https://github.com/acme/app/issues/42'
        }
      })
    ).toBeNull()
  })

  it('selects a GitHub pull request as a source', () => {
    expect(
      buildWorkspaceSourceSelection({
        linkedWorkItem: {
          provider: 'github',
          type: 'pr',
          number: 42,
          title: 'Fix login',
          url: 'https://github.com/acme/app/pull/42'
        }
      })
    ).toMatchObject({ kind: 'github-pr', url: 'https://github.com/acme/app/pull/42' })
  })
})
