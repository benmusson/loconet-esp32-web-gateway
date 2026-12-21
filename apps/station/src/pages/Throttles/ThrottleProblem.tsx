/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import { Alert, Button } from '@loconet-web-gateway/ui'
import { useMutation } from '@tanstack/react-query'

import isAcquiring from '../../features/throttles/utils/isAcquiring'
import throttleErrorText from '../../features/throttles/utils/throttleErrorText'
import { acquire } from '../../store'

/**
 * What to show for a throttle that is not driving: progress while acquiring, or the reason it
 * failed or was lost with a way to try again.
 */
export default function ThrottleProblem({ throttle }: { throttle: Throttle }) {
  const {
    isPending: busy,
    error,
    mutate: retry,
  } = useMutation({
    mutationFn: (steal: boolean) => acquire(throttle.address, steal),
  })

  if (isAcquiring(throttle.state)) {
    return (
      <p className="throttle-progress" aria-live="polite">
        Asking the command station for loco {throttle.address}.
      </p>
    )
  }

  const lost = throttle.state === 'lost'
  const takenElsewhere = lost || throttle.error === 'in_use'
  return (
    <>
      <Alert
        tone="warning"
        title={
          lost ? 'This loco was taken away' : throttleErrorText(throttle.error)
        }
        actions={
          <>
            {!lost && (
              <Button size="sm" disabled={busy} onClick={() => retry(false)}>
                Try again
              </Button>
            )}
            {takenElsewhere && (
              <Button
                size="sm"
                variant="primary"
                disabled={busy}
                onClick={() => retry(true)}
              >
                Take over
              </Button>
            )}
          </>
        }
      >
        {lost
          ? 'Another throttle took it, or the command station freed its slot.'
          : takenElsewhere
            ? 'Taking over stops the other throttle from driving it.'
            : undefined}
      </Alert>
      <ErrorText error={error} />
    </>
  )
}
