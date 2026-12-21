/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Status } from '@loconet-web-gateway/api'

/**
 * Packets the gateway lost or could not send cleanly: bad checksums, dropped packets and
 * collisions.
 * @param loconet The LocoNet counters from the status.
 */
export default function busErrors(loconet: Status['loconet']): number {
  return loconet.bad_checksums + loconet.dropped_packets + loconet.collisions
}
