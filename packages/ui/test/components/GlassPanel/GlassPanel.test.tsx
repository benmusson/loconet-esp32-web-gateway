/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import GlassPanel from '../../../src/components/GlassPanel'

describe('GlassPanel', () => {
  it('renders the element asked for with the material class', () => {
    const html = renderToStaticMarkup(
      <GlassPanel as="section" className="status" aria-label="Status">
        Hello
      </GlassPanel>
    )
    expect(html).toBe(
      '<section class="ui-glass status" aria-label="Status">Hello</section>'
    )
  })
})
