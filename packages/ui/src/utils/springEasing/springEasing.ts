/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface Spring {
  easing: string
  durationMs: number
}

const SETTLED = 0.001
const STEPS = 48

function position(time: number, damping: number, omega: number): number {
  if (damping >= 1) {
    return 1 - Math.exp(-omega * time) * (1 + omega * time)
  }
  const damped = omega * Math.sqrt(1 - damping * damping)
  const decay = Math.exp(-damping * omega * time)
  return (
    1 -
    decay *
      (Math.cos(damped * time) +
        ((damping * omega) / damped) * Math.sin(damped * time))
  )
}

function settleTime(damping: number, omega: number): number {
  return -Math.log(SETTLED) / (Math.min(damping, 1) * omega)
}

/**
 * A spring as a CSS `linear()` easing and the time it takes to settle, for transitions and the
 * Web Animations API.
 * @param response Roughly how long one swing takes, in seconds, as SwiftUI's springs.
 * @param damping 1 settles without overshoot; lower values bounce a little.
 */
export default function springEasing(response = 0.35, damping = 0.85): Spring {
  const omega = (2 * Math.PI) / response
  const total = settleTime(damping, omega)
  const stops = Array.from({ length: STEPS + 1 }, (_, step) => {
    const value =
      step === STEPS ? 1 : position((step / STEPS) * total, damping, omega)
    return Number(value.toFixed(4))
  })
  return {
    easing: `linear(${stops.join(', ')})`,
    durationMs: Math.round(total * 1000),
  }
}
