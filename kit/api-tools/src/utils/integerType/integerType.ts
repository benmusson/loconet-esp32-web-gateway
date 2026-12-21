/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CIntegerType } from '../../types'

const unsignedTypes: [CIntegerType, number][] = [
  ['uint8_t', 0xff],
  ['uint16_t', 0xffff],
  ['uint32_t', 0xffffffff],
]

/**
 * The smallest C integer type that holds a schema's range. A range with no maximum, or no minimum, needs
 * `int64_t`.
 * @param minimum The schema's minimum.
 * @param maximum The schema's maximum.
 * @returns The C type.
 */
export default function integerType(
  minimum?: number,
  maximum?: number
): CIntegerType {
  if (minimum === undefined || maximum === undefined) return 'int64_t'
  if (minimum >= 0) {
    const fit = unsignedTypes.find(([, limit]) => maximum <= limit)
    if (fit) return fit[0]
  }
  const int32 = minimum >= -0x80000000 && maximum <= 0x7fffffff
  return int32 ? 'int32_t' : 'int64_t'
}
