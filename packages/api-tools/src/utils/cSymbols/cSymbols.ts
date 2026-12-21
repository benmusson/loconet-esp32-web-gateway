/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CField, CIntegerType, CStruct, CValue } from '../../types'
import { snakeCase, upperCase } from '../cNames'

/**
 * The C type name for a generated type.
 * @param id The type's id, such as `TrainZone`.
 * @returns Such as `ApiTrainZone`.
 */
export function typeName(id: string): string {
  return `Api${id}`
}

/**
 * The prefix of a generated type's functions and constants.
 * @param id The type's id, such as `TrainZone`.
 * @returns Such as `api_train_zone`.
 */
export function functionPrefix(id: string): string {
  return `api_${snakeCase(id)}`
}

/**
 * The prefix of a generated enum's constants.
 * @param id The enum's id, such as `SpeedSteps`.
 * @returns Such as `API_SPEED_STEPS`.
 */
export function constantPrefix(id: string): string {
  return `API_${upperCase(id)}`
}

/**
 * The constant for one value of an enum, or one member of a union's tag.
 * @param id The enum's or union's id, such as `SpeedSteps`.
 * @param value One of its values, such as `28_trinary`.
 * @returns Such as `API_SPEED_STEPS_28_TRINARY`.
 */
export function constantName(id: string, value: string): string {
  return `${constantPrefix(id)}_${upperCase(value)}`
}

/**
 * The C handler the application writes for an operation.
 * @param operationId Such as `getSlot`.
 * @returns Such as `api_get_slot`.
 */
export function handlerName(operationId: string): string {
  return functionPrefix(operationId)
}

function isSigned(type: CIntegerType): boolean {
  return type.startsWith('int')
}

/**
 * The api_codec kind of a value.
 * @param value The value.
 * @returns Such as `API_CODEC_UNSIGNED`.
 */
export function codecKind(value: CValue): string {
  switch (value.kind) {
    case 'integer':
      return isSigned(value.type) ? 'API_CODEC_SIGNED' : 'API_CODEC_UNSIGNED'
    case 'textPointer':
      return 'API_CODEC_TEXT_POINTER'
    case 'list':
      return 'API_CODEC_CUSTOM'
    default:
      return `API_CODEC_${upperCase(value.kind)}`
  }
}

/**
 * The C type of a member holding a value, without any array size.
 * @param value The value.
 * @returns Such as `uint8_t` or `ApiTrainZone`; undefined for a literal, which has no member.
 */
export function memberType(value: CValue): string | undefined {
  switch (value.kind) {
    case 'bool':
      return 'bool'
    case 'integer':
      return value.type
    case 'text':
      return 'char'
    case 'textPointer':
      return 'const char *'
    case 'enum':
      return typeName(value.enum.id)
    case 'object':
      return typeName(value.struct.id)
    case 'flags':
      return 'ApiFlags'
    case 'json':
      return 'ApiJson'
    case 'list':
      return typeName(value.list.id)
    default:
      return undefined
  }
}

/**
 * The member that says whether an optional or nullable field holds a value.
 * @param field The field.
 * @returns Such as `has_lights_function`.
 */
export function hasMember(field: CField): string {
  return `has_${field.member}`
}

/**
 * Whether a field has a `has_` member.
 * @param field The field.
 * @returns True for an optional or nullable field.
 */
export function hasFlag(field: CField): boolean {
  return field.optional || field.nullable
}

/**
 * Whether a struct gets a `_default` constant: it is decoded, which starts from its defaults in lenient mode, and
 * its schema gives at least one.
 * @param type The struct.
 * @returns Whether it has defaults.
 */
export function hasDefaults(type: CStruct): boolean {
  return type.decode && type.defaults !== undefined
}

/**
 * Whether a struct gets a lenient decoder: it is decoded and every required field has a default.
 * @param type The struct.
 * @returns Whether it has one.
 */
export function hasLenientDecoder(type: CStruct): boolean {
  return type.decode && type.complete && type.defaults !== undefined
}
