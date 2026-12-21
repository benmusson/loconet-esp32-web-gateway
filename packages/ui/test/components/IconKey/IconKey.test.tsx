/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import IconKey from '../../../src/components/IconKey'

describe('IconKey', () => {
  it('shows its label and whether it is on', () => {
    const html = renderToStaticMarkup(
      <IconKey icon="bell" label="Bell" on onChange={() => {}} />
    )
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('>Bell</span>')
  })
  it('marks momentary keys', () => {
    const html = renderToStaticMarkup(
      <IconKey
        icon="bell"
        label="Bell"
        on={false}
        momentary
        onChange={() => {}}
      />
    )
    expect(html).toContain('data-momentary="true"')
    expect(html).toContain('aria-pressed="false"')
  })
  it('is never shown as on while disabled', () => {
    const html = renderToStaticMarkup(
      <IconKey
        icon="lightbulb"
        label="Lights"
        on
        disabled
        onChange={() => {}}
      />
    )
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('disabled')
  })
  it('shows its state at the end of a wide key', () => {
    const html = renderToStaticMarkup(
      <IconKey
        icon="lightbulb"
        label="Lights"
        on={false}
        wide
        state="Off"
        onChange={() => {}}
      />
    )
    expect(html).toContain('data-wide="true"')
    expect(html).toContain('>Off</span>')
  })
})
