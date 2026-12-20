import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import showTimesText from '../../../src/utils/showTimesText'

describe('showTimesText', () => {
  it('gives the times of an enabled show', () => {
    expect(showTimesText(trainConfig().schedule)).toBe(
      'Daily show 17:00 to 21:00'
    )
  })
  it('says when there is no daily show', () => {
    expect(showTimesText({ ...trainConfig().schedule, enabled: false })).toBe(
      'No daily show'
    )
  })
})
