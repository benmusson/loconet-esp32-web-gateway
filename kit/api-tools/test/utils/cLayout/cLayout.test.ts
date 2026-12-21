/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { cIf, cList } from '../../../src/utils/cLayout'

describe('cLayout', () => {
  it('keeps a short call on one line', () => {
    expect(cList('', 'f', ['a', 'b'], ';')).toEqual(['f(a, b);'])
  })
  it('puts each argument of a long call on its own line', () => {
    const long = 'x'.repeat(70)
    expect(cList('    ', 'f', [long, long], ';')).toEqual([
      '    f(',
      `        ${long},`,
      `        ${long}`,
      '    );',
    ])
  })
  it('braces an if whose body does not fit', () => {
    expect(cIf('', 'a', 'return;')).toEqual(['if (a) return;'])
    expect(cIf('', 'a'.repeat(115), 'return;')).toHaveLength(3)
  })
})
