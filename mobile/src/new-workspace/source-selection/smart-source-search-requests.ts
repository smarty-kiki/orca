import { legacyBaseRefSearchResult } from '../../../../src/shared/worktree/base-refs/base-ref-search-result'
import type { BaseRefSearchResult } from '../../../../src/shared/repository/repo-types'
import type { RpcClient } from '../../transport/rpc/rpc-client-contract'
import { repoBaseRefSearchRead } from '../../source-control/branches/mobile-repo-base-ref-operations'

const BRANCH_LIMIT = 20

export async function searchBranches(
  client: RpcClient,
  repoId: string,
  query: string
): Promise<BaseRefSearchResult[]> {
  const reply = await repoBaseRefSearchRead.request(
    client,
    { repo: `id:${repoId}`, query: query.trim(), limit: BRANCH_LIMIT },
    { timeoutMs: 30_000 }
  )
  const result = repoBaseRefSearchRead.interpret(reply)
  return result.refDetails ?? (result.refs ?? []).map(legacyBaseRefSearchResult)
}
