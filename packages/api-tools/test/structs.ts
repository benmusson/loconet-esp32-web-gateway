/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { CEnum, CStruct } from '../src/types'

export const color: CEnum = {
  kind: 'enum',
  id: 'Color',
  values: ['red', 'dark_green'],
}

export const point: CStruct = {
  kind: 'struct',
  id: 'Point',
  encode: true,
  decode: true,
  complete: true,
  defaults: { x: 1, color: 'red' },
  fields: [
    {
      name: 'x',
      member: 'x',
      value: { kind: 'integer', type: 'uint8_t', minimum: 0, maximum: 9 },
      optional: false,
      nullable: false,
      defaulted: true,
    },
    {
      name: 'color',
      member: 'color',
      value: { kind: 'enum', enum: color },
      optional: true,
      nullable: false,
      defaulted: true,
      description: 'The colour.',
    },
  ],
}

export const shape: CStruct = {
  kind: 'struct',
  id: 'Shape',
  encode: true,
  decode: false,
  complete: false,
  fields: [
    {
      name: 'points',
      member: 'points',
      value: { kind: 'object', struct: point },
      optional: false,
      nullable: false,
      defaulted: false,
      array: { minItems: 1, maxItems: 4, counted: true },
    },
    {
      name: 'label',
      member: 'label',
      value: { kind: 'text', minLength: 0, maxLength: 7 },
      optional: false,
      nullable: true,
      defaulted: false,
    },
  ],
}
