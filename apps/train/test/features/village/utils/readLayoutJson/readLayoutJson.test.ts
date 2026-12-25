/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import readLayoutJson from '../../../../../src/features/village/utils/readLayoutJson'

const layout = {
  buildings: [],
  track: DEFAULT_TRACK,
  scenery: [],
  scenery_saved: false,
}

describe('readLayoutJson', () => {
  it('takes a layout the schema allows', () => {
    expect(readLayoutJson(JSON.stringify(layout))).toEqual({
      layout,
      errors: [],
    })
  })
  it('says where a layout breaks the schema and how', () => {
    const broken = {
      ...layout,
      track: {
        ...DEFAULT_TRACK,
        pieces: [{ ...DEFAULT_TRACK.pieces[0], x: 900 }],
      },
    }
    const { layout: read, errors } = readLayoutJson(JSON.stringify(broken))
    expect(read).toBeNull()
    expect(errors).toEqual([
      {
        path: 'track.pieces.0.x',
        message: 'Enter a whole number from 0 to 800.',
      },
    ])
  })
  it('says when the text is not JSON at all', () => {
    const { errors } = readLayoutJson('{ nope')
    expect(errors[0].message).toMatch(/^Not JSON/)
  })
})
