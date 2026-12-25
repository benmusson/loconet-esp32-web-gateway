/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type CoalescedValue, useCoalescedValue } from '@loconet-web-gateway/ui'

import clampSpeed from '../../utils/clampSpeed'

/** A speed being set by hand, sent one request at a time. */
export interface CoalescedSpeed extends CoalescedValue<number> {
  setSpeed: (speed: number) => Promise<void>
}

/**
 * A speed set from a slider or buttons, kept to 0..limit in whole steps and coalesced, so dragging sends at most one
 * request at a time and the requested speed shows as `draft` until the train or loco has taken it.
 * @param send Sends one speed; keep it stable, a new function starts a new sender.
 * @param limit The highest speed allowed, 126 unless lower.
 * @returns The coalesced value, and `setSpeed`, which shows and sends a speed and rejects when a send failed.
 */
export default function useCoalescedSpeed(
  send: (speed: number) => Promise<unknown>,
  limit?: number
): CoalescedSpeed {
  const coalesced = useCoalescedValue(send)
  return {
    ...coalesced,
    setSpeed: (speed) => coalesced.set(clampSpeed(speed, limit)),
  }
}
