/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { DriveRequest } from '@loconet-web-gateway/api'

/**
 * The drive request that turns one function on or off.
 * @param number The function number, 0..28.
 * @param on Its new state.
 */
export default function functionChange(
  number: number,
  on: boolean
): DriveRequest {
  return { functions: { [String(number)]: on } }
}
