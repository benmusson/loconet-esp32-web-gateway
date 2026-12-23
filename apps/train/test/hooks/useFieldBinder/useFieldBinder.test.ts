/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it, vi } from 'vitest'

import useFieldBinder from '../../../src/hooks/useFieldBinder'

describe('useFieldBinder', () => {
  it('binds a number row to its field, range, label and error', () => {
    const zone = trainConfig().zones[1]
    const onChange = vi.fn()
    const field = useFieldBinder(
      zone,
      onChange,
      { 'zones.1.sensor': 'Taken.' },
      'zones.1'
    )
    const sensor = field.number('sensor')
    expect(sensor).toMatchObject({
      label: 'Track spot',
      value: zone.sensor,
      range: { min: 1, max: 2048 },
      error: 'Taken.',
    })
    sensor.onValueChange(9)
    expect(onChange).toHaveBeenCalledWith({ ...zone, sensor: 9 })
  })
  it('binds a text row with its length from the schema', () => {
    const zone = trainConfig().zones[0]
    const name = useFieldBinder(zone, vi.fn(), {}, 'zones.0').text('name')
    expect(name).toMatchObject({ label: 'Name', maxLength: 23 })
  })
})
