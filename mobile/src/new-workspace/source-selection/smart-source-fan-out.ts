import type { BaseRefSearchResult } from '../../../../src/shared/repository/repo-types'
import {
  isSmartWorkspaceSourceQueryWithinLimit,
  type SmartNameMode
} from '../../../../src/shared/new-workspace/smart-workspace-source-results'
import type { RpcClient } from '../../transport/rpc/rpc-client-contract'
import { searchBranches } from './smart-source-search-requests'

export type SmartFanOutResult = {
  branches: BaseRefSearchResult[]
  error: string
}

const EMPTY: SmartFanOutResult = {
  branches: [],
  error: ''
}

type FanOutArgs = {
  client: RpcClient
  mode: SmartNameMode
  query: string
  repoId: string | null
}

// Single-mode failures surface; smart mode tolerates them and still offers a name.
export async function fanOutSmartSearch(args: FanOutArgs): Promise<SmartFanOutResult> {
  if (!isSmartWorkspaceSourceQueryWithinLimit(args.query)) {
    // Bound outbound searches too: oversized pasted input must never fan out to SSH hosts.
    return { ...EMPTY }
  }
  const { client, mode, query, repoId } = args
  const shouldSearch =
    Boolean(repoId) && (mode === 'branches' || (mode === 'smart' && query.trim().length > 0))
  if (!shouldSearch || !repoId) {
    return { ...EMPTY }
  }
  try {
    return { branches: await searchBranches(client, repoId, query), error: '' }
  } catch (reason) {
    return {
      ...EMPTY,
      error: mode === 'smart' ? '' : reason instanceof Error ? reason.message : 'Search failed'
    }
  }
}
