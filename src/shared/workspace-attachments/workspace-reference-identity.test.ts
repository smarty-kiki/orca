import { describe, expect, it } from 'vitest'
import type { WorkspaceAttachmentMetadata } from './workspace-attachment-legacy'
import { getWorkspaceAttachments, hasWorkspaceAttachments } from './workspace-attachments'
import { normalizeWorkspaceAttachment } from './workspace-attachment-normalization'
import {
  parseWorkspaceReferenceQuery,
  parseWorkspaceReferenceUrl
} from './workspace-reference-identity'

describe('parseWorkspaceReferenceUrl', () => {
  it('rejects GitHub issue URLs', () => {
    expect(() => parseWorkspaceReferenceUrl('https://github.com/acme/orca/issues/42')).toThrow(
      /GitHub issue/
    )
    expect(() =>
      parseWorkspaceReferenceUrl('https://github.example.com/acme/orca/issues/42', 'github')
    ).toThrow(/GitHub issue/)
  })

  it('keeps GitHub pull request URLs', () => {
    expect(parseWorkspaceReferenceUrl('https://github.com/acme/orca/pull/42')).toMatchObject({
      provider: 'github',
      type: 'pr',
      number: 42
    })
  })

  it('keeps GitLab issue and merge request URLs', () => {
    expect(parseWorkspaceReferenceUrl('https://gitlab.com/acme/orca/-/issues/42')).toMatchObject({
      provider: 'gitlab',
      type: 'issue',
      number: 42
    })
    expect(
      parseWorkspaceReferenceUrl('https://gitlab.com/acme/orca/-/merge_requests/42')
    ).toMatchObject({ provider: 'gitlab', type: 'mr', number: 42 })
  })

  it('keeps Linear issue URLs', () => {
    expect(parseWorkspaceReferenceUrl('https://linear.app/acme/issue/ENG-42')).toMatchObject({
      provider: 'linear',
      type: 'issue'
    })
  })
})

describe('parseWorkspaceReferenceQuery', () => {
  it('rejects GitHub issue URLs', () => {
    expect(() => parseWorkspaceReferenceQuery('https://github.com/acme/orca/issues/42')).toThrow(
      /GitHub issue/
    )
  })
})

describe('normalizeWorkspaceAttachment', () => {
  it('drops GitHub issue attachments', () => {
    expect(
      normalizeWorkspaceAttachment({
        provider: 'github',
        type: 'issue',
        number: 42,
        url: 'https://github.com/acme/orca/issues/42'
      })
    ).toBeNull()
  })
})

describe('getWorkspaceAttachments', () => {
  it('drops stored GitHub issue attachments instead of showing them as links', () => {
    const meta: WorkspaceAttachmentMetadata = {
      linkedItems: [
        { provider: 'github', type: 'issue', number: 42 },
        { provider: 'github', type: 'pr', number: 42 }
      ]
    }
    expect(getWorkspaceAttachments(meta)).toMatchObject([
      { provider: 'github', type: 'pr', number: 42 }
    ])
  })

  it('ignores the legacy linkedIssue slot', () => {
    const meta: WorkspaceAttachmentMetadata & { linkedIssue: number } = { linkedIssue: 42 }
    expect(hasWorkspaceAttachments(meta)).toBe(false)
    expect(getWorkspaceAttachments(meta)).toEqual([])
  })
})
