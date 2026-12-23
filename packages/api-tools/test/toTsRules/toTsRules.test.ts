/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'

import toTsRules from '../../src/toTsRules'

const Item = Type.Object({ size: Type.Integer({ minimum: 1, maximum: 9 }) })

describe('toTsRules', () => {
  const text = toTsRules(
    'MIT',
    ['Generated.'],
    { Pair: Type.Object({ first: Item, second: Item }) },
    { Item },
    './types'
  )

  it('builds each identical part once and names the roots', () => {
    expect(text.match(/= integer\(/g)).toHaveLength(1)
    expect(text.match(/= object\(/g)).toHaveLength(2)
    expect(text).toContain('  Pair: r2,')
  })

  it('works the defaults out now and imports only the checks it uses', () => {
    expect(text).toContain(
      "import { integer, object } from '@loconet-web-gateway/api-tools/rules'"
    )
    expect(text).toContain('  Item: {"size":1} as Item,')
  })

  it('refuses a keyword the checks would ignore', () => {
    expect(() =>
      toTsRules(
        'MIT',
        [],
        { Odd: Type.String({ format: 'email' }) },
        {},
        './types'
      )
    ).toThrow("String format isn't supported")
  })
})
