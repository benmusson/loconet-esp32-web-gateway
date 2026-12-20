import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import showStartText from '../../../src/utils/showStartText'

const { schedule } = trainConfig()

describe('showStartText', () => {
  it('says today before the end time and tomorrow after it', () => {
    expect(showStartText(schedule, '09:00')).toBe('Show starts at 17:00')
    expect(showStartText(schedule, '22:00')).toBe(
      'Show starts tomorrow at 17:00'
    )
  })
  it('says today when the time is unknown', () => {
    expect(showStartText(schedule, null)).toBe('Show starts at 17:00')
  })
})
