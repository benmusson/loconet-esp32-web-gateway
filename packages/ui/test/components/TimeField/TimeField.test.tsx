/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import TimeField from '../../../src/components/TimeField'
import SegmentedTimeField from '../../../src/components/TimeField/SegmentedTimeField'

describe('TimeField', () => {
  it('lays the system time input over the time as text on a touch screen', () => {
    const html = renderToStaticMarkup(
      <TimeField label="Monday start" value="17:00" onChange={() => {}} />
    )
    expect(html).toContain('type="time"')
    expect(html).toContain('aria-label="Monday start"')
    expect(html).toContain('value="17:00"')
    expect(html).toMatch(/class="ui-time-field-text"[^>]*>[^<]+</)
  })
  it('marks an invalid time', () => {
    const html = renderToStaticMarkup(
      <TimeField label="Stop" value="01:00" invalid onChange={() => {}} />
    )
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('data-invalid="true"')
  })
  it('splits the time into segments for a mouse and keyboard', () => {
    const html = renderToStaticMarkup(
      <SegmentedTimeField label="Start" value="17:05" onChange={() => {}} />
    )
    expect(html).toContain('role="group"')
    expect(html.match(/role="spinbutton"/g)?.length).toBeGreaterThanOrEqual(2)
    expect(html).toContain('>05<')
  })
})
