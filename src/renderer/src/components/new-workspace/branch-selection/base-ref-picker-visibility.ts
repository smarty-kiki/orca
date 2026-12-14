/** Base ref is independent of the workspace name; only a Git repo with branch selection enabled shows it. */
export function shouldShowComposerBaseRefPicker(args: {
  selectedRepoIsGit: boolean
  branchesEnabled: boolean
}): boolean {
  return args.selectedRepoIsGit && args.branchesEnabled
}
