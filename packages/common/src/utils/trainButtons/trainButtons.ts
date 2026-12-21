/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainFunction } from '@loconet-web-gateway/api'

/**
 * The train's function buttons: a Lights toggle for the lights function first, then the
 * configured buttons, each function once.
 * @param config The train configuration.
 */
export default function trainButtons(
  config: Pick<TrainConfig, 'lights_function' | 'functions'>
): TrainFunction[] {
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
