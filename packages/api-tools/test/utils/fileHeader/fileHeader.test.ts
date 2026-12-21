import { describe, expect, it } from 'vitest'
import fileHeader from '../../../src/utils/fileHeader'

describe('fileHeader', () => {
  it('starts a file with the license and a line for each notice line', () => {
    expect(fileHeader('MIT', ['Generated.', 'a */ b'])).toEqual([
      '/* SPDX-License-Identifier: MIT */',
      '/* Generated. */',
      '/* a * / b */',
    ])
  })
})
