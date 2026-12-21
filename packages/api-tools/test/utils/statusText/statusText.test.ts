/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import statusText from '../../../src/utils/statusText'

describe('statusText', () => {
  it('gives the status line and reply suffix', () => {
    expect(statusText(204)).toEqual(['204 No Content', 'no_content'])
  })
  it('refuses a status the routes do not send', () => {
    expect(() => statusText(206)).toThrow('206')
  })
})
