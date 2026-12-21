/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import FadeSwap from '../../../src/components/FadeSwap'

describe('FadeSwap', () => {
  it('shows its content without animating at first', () => {
    const html = renderToStaticMarkup(
      <FadeSwap swapKey="Westbury">Westbury</FadeSwap>
    )
    expect(html).toContain('Westbury')
    expect(html).not.toContain('data-entering')
    expect(html).not.toContain('data-leaving')
  })
})
