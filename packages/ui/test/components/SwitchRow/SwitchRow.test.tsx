/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import SwitchRow from '../../../src/components/SwitchRow'

describe('SwitchRow', () => {
  it('is a switch the whole row wide', () => {
    const html = renderToStaticMarkup(
      <SwitchRow
        label="Open every day"
        detail="5:00 pm to 9:00 pm"
        checked
        onCheckedChange={() => {}}
      />
    )
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="true"')
    expect(html).toContain('Open every day')
    expect(html).toContain('5:00 pm to 9:00 pm')
  })
})
