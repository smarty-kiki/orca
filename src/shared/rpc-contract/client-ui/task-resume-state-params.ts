import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'

/** Strict state behind ui.set’s field catch: a future key drops the whole state while reporting success.
 * Only add cross-version state here; per-device view preferences belong in local storage. */
export const TaskResumeState = lazyZodSchema(() =>
  z
    .object({
      linearMode: z.enum(['issues', 'projects', 'views', 'in-orca']).optional(),
      linearPreset: z.enum(['assigned', 'created', 'all', 'completed']).optional(),
      linearQuery: z.string().optional(),
      linearContext: z
        .object({
          kind: z.enum(['project', 'view']),
          id: z.string(),
          workspaceId: z.string(),
          model: z.enum(['issue', 'project']).optional()
        })
        .strict()
        .optional()
    })
    .strict()
)
