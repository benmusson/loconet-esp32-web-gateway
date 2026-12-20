import { Alert, Button, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'

import { startShow } from '../../store'

/**
 * The red notice under a stalled train's status, with a button to start it again.
 */
export default function StallNotice() {
  const { busy, error, run } = useAsyncAction()
  return (
    <>
      <Alert
        tone="danger"
        title="The train needs a hand"
        actions={
          <Button
            size="lg"
            variant="primary"
            icon="refresh"
            disabled={busy}
            onClick={() => run(startShow)}
          >
            Try again
          </Button>
        }
      >
        Check that it is on the track and nothing is in its way, then press Try
        again.
      </Alert>
      <ErrorText error={error} />
    </>
  )
}
