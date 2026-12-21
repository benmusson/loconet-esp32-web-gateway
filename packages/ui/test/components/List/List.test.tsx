/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import List from '../../../src/components/List'
import Row from '../../../src/components/Row'

describe('List', () => {
  it('groups rows under a header with a footer', () => {
    const html = renderToStaticMarkup(
      <List header="Timetable" footer="Each wait is different.">
        <Row label="Shortest wait" />
      </List>
    )
    expect(html).toContain('<h2 class="ui-list-header">Timetable</h2>')
    expect(html).toContain('<ul class="ui-list-rows"><li')
    expect(html).toContain('Each wait is different.</div>')
  })
  it('leaves out a missing header and footer', () => {
    const html = renderToStaticMarkup(
      <List>
        <Row label="Name" />
      </List>
    )
    expect(html).not.toContain('ui-list-header')
    expect(html).not.toContain('ui-list-footer')
  })
})
