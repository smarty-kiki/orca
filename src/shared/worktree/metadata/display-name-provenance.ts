import { getRuntimePathBasename } from '../../file-access/cross-platform-path'

/** A rename with text pins the label; empty text returns it to automatic. */
export function displayNameUpdatePinsLabel(displayName: string | undefined): boolean {
  return Boolean(displayName?.trim())
}

/** The label an unpinned workspace shows: the main checkout's folder, else its branch, else its project's name, else its folder. */
export function automaticWorktreeDisplayName(args: {
  branch: string
  projectName: string | undefined
  path: string
  isMainWorktree?: boolean
}): string {
  const branchName = args.branch.replace(/^refs\/heads\//, '')
  if (args.isMainWorktree) {
    return getRuntimePathBasename(args.path) || args.projectName || branchName
  }
  return branchName || args.projectName || getRuntimePathBasename(args.path)
}
