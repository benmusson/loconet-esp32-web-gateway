/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CField, CStruct, CValue } from '../../types'

const escapedCharacter = 6
const unboundedInteger = 20

function integerLength(minimum?: number, maximum?: number): number {
  if (minimum === undefined || maximum === undefined) return unboundedInteger
  return Math.max(String(minimum).length, String(maximum).length)
}

function flagsLength(minimum: number, maximum: number): number {
  let length = 2
  for (let key = minimum; key <= maximum; key++) {
    length += String(key).length + 2 + ':false,'.length
  }
  return length
}

function valueLength(value: CValue): number {
  switch (value.kind) {
    case 'bool':
      return 'false'.length
    case 'integer':
      return integerLength(value.minimum, value.maximum)
    case 'text':
      return 2 + value.maxLength * escapedCharacter
    case 'enum':
      return 2 + Math.max(...value.enum.values.map((name) => name.length))
    case 'object':
      return maxJsonLength(value.struct)
    case 'literal':
      return 2 + value.value.length
    case 'true':
      return 'true'.length
    case 'flags':
      return flagsLength(value.minimum, value.maximum)
    default:
      throw new Error(`A ${value.kind} value has no longest length`)
  }
}

function fieldLength(field: CField): number {
  const one = Math.max(valueLength(field.value), field.nullable ? 4 : 0)
  const value = field.array ? 2 + field.array.maxItems * (one + 1) : one
  return field.name.length + 3 + value + 1
}

/**
 * The longest compact JSON an object can be under its schema, counting every string character as an escape.
 * @param struct A type that can be decoded.
 * @returns The length in bytes.
 */
export default function maxJsonLength(struct: CStruct): number {
  return (
    2 + struct.fields.reduce((total, field) => total + fieldLength(field), 0)
  )
}
