import { bindDeferredRpcOperation, defineRpcOperation } from '../../transport/rpc/rpc-operation'
import { rpcResultVariant } from '../../transport/rpc/rpc-operation-result-reader'
import { connectionHostStatusRead } from '../../query/host-status-query'
import { hostStatusSchema } from '../../transport/hosts/host-status-reply-schema'
import {
  fileOwnershipSshStateSchema,
  fileOwnershipWorktreeSchema
} from './file-ownership-reply-schema'

// All ownership reads must succeed before a write: refusal or malformed replies abort with a named error rather than risking the wrong host.

// The runtime-status capability gate needs the host's status to succeed; refusal throws like the other legs.
export const fileOwnershipRuntimeStatusRead = connectionHostStatusRead(
  bindDeferredRpcOperation(
    defineRpcOperation({
      name: 'status.file-mutation-owner',
      method: 'status.get',
      acceptance: 'require-result-or-throw-message',
      barrier: 'after-caller-barrier',
      read: rpcResultVariant('runtime-status', hostStatusSchema)
    })
  )
)

export const fileOwnershipWorktreeRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'worktree.file-mutation-owner',
    method: 'worktree.show',
    acceptance: 'require-result-or-throw-message',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('worktree-summary', fileOwnershipWorktreeSchema)
  })
)

export const fileOwnershipSshStateRead = bindDeferredRpcOperation(
  defineRpcOperation({
    name: 'ssh.file-mutation-owner-state',
    method: 'ssh.getState',
    acceptance: 'require-result-or-throw-message',
    barrier: 'after-caller-barrier',
    read: rpcResultVariant('ssh-connection-state', fileOwnershipSshStateSchema)
  })
)

export type MobileFileOwnershipRpcSender = Parameters<typeof fileOwnershipWorktreeRead.request>[0]
