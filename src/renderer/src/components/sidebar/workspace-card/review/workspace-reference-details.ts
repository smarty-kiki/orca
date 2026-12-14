/** Details a stored reference used to expose while its live review was loaded. */
export type WorkspaceReferenceDetails = {
  title?: string
  url?: string
  stateName?: string
  stateType?: string
}

export type WorkspaceReferenceDetailsMap = Readonly<
  Record<string, WorkspaceReferenceDetails | undefined>
>
