/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { LightsBoard } from '@loconet-web-gateway/api'

interface WledInfo {
  ver: string
  leds: { count: number; maxseg: number }
}

async function getJson<T>(address: string, path: string): Promise<T> {
  const response = await fetch(`http://${address}${path}`)
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return (await response.json()) as T
}

/**
 * Read what a WLED board is and which effects it has, as the gateway does before it sets the
 * board up.
 * @param address The board's name or address, with a port if it isn't 80.
 */
export async function readBoard(
  address: string
): Promise<{ board: LightsBoard; effects: string[] }> {
  const info = await getJson<WledInfo>(address, '/json/info')
  const effects = await getJson<string[]>(address, '/json/eff')
  return {
    board: {
      version: info.ver,
      led_count: info.leds.count,
      segment_limit: info.leds.maxseg,
    },
    effects,
  }
}
