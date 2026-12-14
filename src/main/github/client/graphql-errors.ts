export type GhGraphqlError = {
  type?: string
  message?: string
  path?: (string | number)[]
  extensions?: { code?: string; fieldName?: string; typeName?: string }
}

export function extractGraphqlErrors(stderr: string, stdout: string): GhGraphqlError[] {
  // GraphQL errors can arrive as JSON on stdout even with nonzero exit; try it before stderr.
  const sources = [stdout, stderr]
  for (const src of sources) {
    if (!src) {
      continue
    }
    try {
      const parsed: { errors?: GhGraphqlError[] } = JSON.parse(src)
      if (parsed.errors && parsed.errors.length > 0) {
        return parsed.errors
      }
    } catch {
      // Try the next diagnostic stream.
    }
  }
  return []
}
