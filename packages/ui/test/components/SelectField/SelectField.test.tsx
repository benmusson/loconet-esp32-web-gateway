/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import SelectField from '../../../src/components/SelectField'
import MenuSelect from '../../../src/components/SelectField/MenuSelect'

const OPTIONS = [
  { value: 'UTC0', label: 'UTC' },
  { value: 'CET-1CEST', label: 'Central Europe' },
]

describe('SelectField', () => {
  it('is the system select on a touch screen', () => {
    const html = renderToStaticMarkup(
      <SelectField
        label="Time zone"
        value="CET-1CEST"
        options={OPTIONS}
        onChange={() => {}}
      />
    )
    expect(html).toContain('<select')
    expect(html).toContain('aria-label="Time zone"')
    expect(html).toMatch(/<option value="CET-1CEST" selected="">/)
  })
  it('is a button showing the choice for a mouse', () => {
    const html = renderToStaticMarkup(
      <MenuSelect
        label="Time zone"
        value="CET-1CEST"
        options={OPTIONS}
        onChange={() => {}}
      />
    )
    expect(html).toContain('<button')
    expect(html).toContain('aria-haspopup="listbox"')
    expect(html).toContain('Central Europe')
  })
})
