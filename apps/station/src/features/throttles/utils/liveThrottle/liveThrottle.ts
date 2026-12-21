/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Throttle, TrainStatus } from '@loconet-web-gateway/api'

/**
 * A throttle as it is driven now: while the Christmas Train runs its own loco, the train's speed
 * and functions are the live ones.
 * @param throttle The throttle as the store has it.
 * @param train The train's status, or null.
 * @param trainAddress The train's loco address, or null when unknown.
 */
export default function liveThrottle(
  throttle: Throttle,
  train: TrainStatus | null,
  trainAddress: number | null
): Throttle {
  if (!train || trainAddress !== throttle.address) return throttle
  if (train.state === 'stopped' && train.speed === 0) return throttle
  return { ...throttle, speed: train.speed, functions: train.functions }
}
