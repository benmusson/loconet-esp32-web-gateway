import type { TrainConfig, TrainFunction } from '@loconet-gateway/api'

/**
 * The function buttons to show: a Lights toggle for the lights function, then the configured
 * buttons, leaving out any that repeat the lights function.
 * @param config The train configuration.
 */
export default function trainButtons(config: TrainConfig): TrainFunction[] {
  const lights = config.lights_function
  const others = config.functions.filter((button) => button.number !== lights)
  return lights === null
    ? others
    : [{ number: lights, label: 'Lights', momentary: false }, ...others]
}
