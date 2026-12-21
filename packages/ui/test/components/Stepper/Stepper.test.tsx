/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Stepper from '../../../src/components/Stepper'

describe('Stepper', () => {
  it('shows the value with its unit between minus and plus', () => {
    const html = renderToStaticMarkup(
      <Stepper
        label="Shortest wait"
        value={15}
        unit="s"
        min={0}
        max={60}
        onValueChange={() => {}}
      />
    )
    expect(html).toContain('aria-label="Shortest wait"')
    expect(html).toContain('value="15"')
    expect(html).toContain('>s</span>')
    expect(html).toContain('aria-label="Less"')
    expect(html).toContain('aria-label="More"')
  })
  it('turns off the button that would leave the range', () => {
    const html = renderToStaticMarkup(
      <Stepper
        label="Laps"
        value={3}
        min={1}
        max={3}
        onValueChange={() => {}}
      />
    )
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-label="More"/)
    expect(html).not.toMatch(/<button[^>]*disabled=""[^>]*aria-label="Less"/)
  })
  it('shows an empty, invalid value', () => {
    const html = renderToStaticMarkup(
      <Stepper
        label="Laps"
        value={Number.NaN}
        min={1}
        max={3}
        invalid
        onValueChange={() => {}}
      />
    )
    expect(html).toContain('value=""')
    expect(html).toContain('aria-invalid="true"')
    expect(html).toContain('data-invalid="true"')
  })
})
