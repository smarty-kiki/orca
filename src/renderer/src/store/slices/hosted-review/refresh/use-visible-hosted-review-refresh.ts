import { useEffect } from 'react'

/**
 * Review refresh is retired with pull request review: nothing on screen draws a review, so the
 * scheduler must not poll any host for one. The hook stays declared for its one caller, which
 * keeps the shell's service wiring unchanged if reviews ever return.
 */
export function useVisibleHostedReviewRefresh({ enabled }: { enabled: boolean }): void {
  useEffect(() => {
    void enabled
  }, [enabled])
}
