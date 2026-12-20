import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import zoneName from '../../../src/utils/zoneName'

describe('zoneName', () => {
  it('names zones counted from 1', () => {
    expect(zoneName(trainConfig(), 1)).toBe('Station')
    expect(zoneName(trainConfig(), 8)).toBe('Farm')
  })
  it('falls back to the number for unknown zones', () => {
    expect(zoneName(trainConfig({ zones: [] }), 3)).toBe('zone 3')
  })
})
