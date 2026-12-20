import { describe, expect, it } from 'vitest'

import stretchPath from '../../../src/utils/stretchPath'
import trackPoint from '../../../src/utils/trackPoint'

describe('stretchPath', () => {
  it('runs along the track from one point to the other', () => {
    const path = stretchPath(0.1, 0.2)
    const start = trackPoint(0.1)
    const end = trackPoint(0.2)
    expect(
      path.startsWith(`M${start.x.toFixed(1)} ${start.y.toFixed(1)}`)
    ).toBe(true)
    expect(path.endsWith(`L${end.x.toFixed(1)} ${end.y.toFixed(1)}`)).toBe(true)
  })
})
