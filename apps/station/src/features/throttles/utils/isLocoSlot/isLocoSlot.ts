/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Slot } from '@loconet-web-gateway/api'

/**
 * Whether a slot holds a loco: it is not free and has an address other than 0.
 * @param slot The slot.
 */
export default function isLocoSlot(slot: Slot): boolean {
  return slot.status.activity !== 'free' && slot.address > 0
}
