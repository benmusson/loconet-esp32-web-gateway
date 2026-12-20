import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import tuckedInText from '../../../src/utils/tuckedInText'

describe('tuckedInText', () => {
  it('says goodnight and when the next show is', () => {
    const config = trainConfig()
    config.schedule = { ...config.schedule, enabled: true, start: '17:00' }
    expect(tuckedInText(config, 1, 'en-US')).toMatch(
      /^All tucked in at .+\. See you at 5 PM$/i
    )
  })
  it('leaves out the time while the show is off', () => {
    const config = trainConfig()
    config.schedule = { ...config.schedule, enabled: false }
    expect(tuckedInText(config, 1)).toMatch(/^All tucked in at [^.]+$/)
  })
})
