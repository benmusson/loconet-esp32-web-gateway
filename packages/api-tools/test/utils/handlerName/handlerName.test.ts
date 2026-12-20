import { describe, expect, it } from 'vitest'
import handlerName from '../../../src/utils/handlerName'

describe('handlerName', () => {
  it('converts camelCase to snake_case with the prefix', () => {
    expect(handlerName('listSlotsNow', 'api_')).toBe('api_list_slots_now')
  })
})
