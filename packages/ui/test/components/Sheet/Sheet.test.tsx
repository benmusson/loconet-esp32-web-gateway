/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import Sheet from '../../../src/components/Sheet'

describe('Sheet', () => {
  it('labels the sheet and offers more from the lowest detent', () => {
    const html = renderToStaticMarkup(
      <Sheet label="Controls" detents={[200, 400]}>
        <p>Inside</p>
      </Sheet>
    )
    expect(html).toContain('aria-label="Controls"')
    expect(html).toContain('aria-label="Show more"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('<p>Inside</p>')
    expect(html).toContain('height:400px')
  })
  it('offers less from the tallest detent', () => {
    const html = renderToStaticMarkup(
      <Sheet label="Controls" detents={[200, 400]} detent={1}>
        <p>Inside</p>
      </Sheet>
    )
    expect(html).toContain('aria-label="Show less"')
    expect(html).toContain('data-expanded="true"')
  })
  it('puts a modal sheet in a dialog with a scrim', () => {
    const html = renderToStaticMarkup(
      <Sheet label="Menu" modal onClose={() => {}}>
        <p>Inside</p>
      </Sheet>
    )
    expect(html).toContain('<dialog')
    expect(html).toContain('ui-sheet-scrim')
    expect(html).toContain('data-modal="true"')
  })
  it('renders nothing while a modal sheet is closed', () => {
    const html = renderToStaticMarkup(
      <Sheet label="Menu" modal open={false}>
        <p>Inside</p>
      </Sheet>
    )
    expect(html).toBe('')
  })
})
