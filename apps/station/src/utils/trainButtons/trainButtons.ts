import type { TrainConfig } from '@loconet-gateway/api'

export interface TrainButton {
  number: number
  label: string
  momentary: boolean
}

/**
 * The train's named functions: its lights first, then the configured buttons, each function once.
 * @param config The train configuration, or null before it has loaded.
 */
export default function trainButtons(
  config: TrainConfig | null
): TrainButton[] {
  if (!config) return []
  const lights =
    config.lights_function === null
      ? []
      : [{ number: config.lights_function, label: 'Lights', momentary: false }]
  const buttons = [...lights, ...config.functions]
  return buttons.filter(
    (button, index) =>
      buttons.findIndex((other) => other.number === button.number) === index
  )
}
