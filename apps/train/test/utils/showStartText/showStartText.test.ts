import { describe, expect, it } from 'vitest'
import { trainConfig } from '../../../../common/test/fixtures'
import showStartText from '../../../src/utils/showStartText'

const { schedule } = trainConfig()

describe('showStartText', () => {
  it('says today before the end time and tomorrow after it', () => {
    expect(showStartText(schedule, '09:00', 'en-GB')).toBe(
      'Show starts at 17:00'
    )
    expect(showStartText(schedule, '22:00', 'en-GB')).toBe(
      'Show starts tomorrow at 17:00'
    )
  })
  it('follows the locale', () => {
    expect(showStartText(schedule, '09:00', 'en-US')).toBe(
      'Show starts at 5 pm'
    )
  })
  it('says today when the time is unknown', () => {
    expect(showStartText(schedule, null, 'en-GB')).toBe('Show starts at 17:00')
  })
})
