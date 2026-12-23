/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Slider } from '@loconet-web-gateway/ui'

/** A speed set by hand, as the train and throttle drivers give it. */
export interface SpeedControl {
  speed: number
  setSpeed: (speed: number) => void
  startDrag: () => void
  endDrag: () => void
}

export interface SpeedSliderProps {
  driver: SpeedControl
  limit: number
  'aria-label': string
}

/** A large slider from 0 to the limit that drives a speed, read out as how far it is of the limit. */
export default function SpeedSlider({
  driver,
  limit,
  'aria-label': label,
}: SpeedSliderProps) {
  return (
    <Slider
      size="lg"
      min={0}
      max={limit}
      value={Math.min(driver.speed, limit)}
      aria-label={label}
      aria-valuetext={`${driver.speed} of ${limit}`}
      onValueChange={driver.setSpeed}
      onDragStart={driver.startDrag}
      onDragEnd={driver.endDrag}
    />
  )
}
