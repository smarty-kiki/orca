import { useEffect, useMemo, useRef, useState } from 'react'
import {
  buildSmartWorkspaceSourceRows,
  getSmartWorkspaceEmptyHint,
  type SmartNameMode,
  type SmartWorkspaceSourceRow
} from '../../../../src/shared/new-workspace/smart-workspace-source-results'
import type { RpcClient } from '../../transport/rpc/rpc-client-contract'
import { fanOutSmartSearch, type SmartFanOutResult } from './smart-source-fan-out'

const DEBOUNCE_MS = 200
const RESULT_LIMIT = 36

export type UseSmartWorkspaceSourceArgs = {
  client: RpcClient | null
  enabled: boolean
  mode: SmartNameMode
  query: string
  repoId: string | null
}

const EMPTY_FAN: SmartFanOutResult = {
  branches: [],
  error: ''
}

export function useSmartWorkspaceSource(args: UseSmartWorkspaceSourceArgs) {
  const { client, enabled, mode, query, repoId } = args
  const [fan, setFan] = useState<SmartFanOutResult>(EMPTY_FAN)
  const [loading, setLoading] = useState(false)
  // Keep results during debounce, but clear on mode/repo switches before another source’s rows can render.
  const scopeRef = useRef('')

  useEffect(() => {
    if (!client || !enabled || mode === 'text') {
      setFan(EMPTY_FAN)
      setLoading(false)
      return
    }
    const scope = `${mode}:${repoId ?? ''}`
    const scopeChanged = scopeRef.current !== scope
    scopeRef.current = scope
    if (scopeChanged) {
      setFan(EMPTY_FAN)
    }
    setLoading(true)
    let stale = false
    const timer = setTimeout(() => {
      void fanOutSmartSearch({ client, mode, query, repoId })
        .then((result) => {
          if (stale) {
            return
          }
          setFan(result)
          setLoading(false)
        })
        .catch(() => {
          if (!stale) {
            setLoading(false)
          }
        })
    }, DEBOUNCE_MS)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [client, enabled, mode, query, repoId])

  const rows = useMemo<SmartWorkspaceSourceRow[]>(
    () =>
      buildSmartWorkspaceSourceRows({
        branches: fan.branches,
        githubItems: [],
        gitlabAvailable: false,
        gitlabItems: [],
        linearAvailable: false,
        linearIssues: [],
        mode,
        resultLimit: RESULT_LIMIT,
        value: query
      }),
    [fan, mode, query]
  )

  return {
    rows,
    loading,
    error: fan.error,
    emptyHint: getSmartWorkspaceEmptyHint(mode)
  }
}
