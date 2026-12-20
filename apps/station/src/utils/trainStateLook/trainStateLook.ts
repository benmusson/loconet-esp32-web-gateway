import type { Tone } from '@esp32-web/ui'
import type { TrainState } from '@loconet-gateway/api'

const looks: Record<TrainState, { label: string; tone: Tone }> = {
  stopped: { label: 'Stopped', tone: 'neutral' },
  starting: { label: 'Starting', tone: 'info' },
  locating: { label: 'Finding the train', tone: 'info' },
  running: { label: 'Running', tone: 'success' },
  approaching: { label: 'Approaching', tone: 'success' },
  dwelling: { label: 'At station', tone: 'warning' },
  stalled: { label: 'Stalled', tone: 'danger' },
}

/**
 * The badge label and tone for a train state.
 * @param state The train's state.
 */
export default function trainStateLook(state: TrainState) {
  return looks[state]
}
