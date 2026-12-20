import { Button, useAsyncAction } from '@esp32-web/ui'
import type { TrainStatus } from '@loconet-gateway/api'

import { ErrorText } from '@loconet-gateway/common'
import { startShow, stopTrain } from '../../store'
import './showButtons.css'

const SHOW_RUNNING: TrainStatus['state'][] = [
  'starting',
  'locating',
  'running',
  'approaching',
  'dwelling',
]

/**
 * The two big buttons: start the show, and stop the train.
 */
export default function ShowButtons({ train }: { train: TrainStatus }) {
  const { busy, error, run } = useAsyncAction()
  const showRunning =
    train.mode === 'attract' && SHOW_RUNNING.includes(train.state)
  const stopped = train.state === 'stopped' && train.speed === 0

  return (
    <div className="show-buttons">
      <Button
        size="lg"
        variant="primary"
        icon="play"
        disabled={busy || showRunning}
        onClick={() => run(startShow)}
      >
        Start show
      </Button>
      <Button
        size="lg"
        variant="danger"
        icon="square"
        disabled={busy || stopped}
        onClick={() => run(stopTrain)}
      >
        Stop
      </Button>
      <ErrorText error={error} />
    </div>
  )
}
