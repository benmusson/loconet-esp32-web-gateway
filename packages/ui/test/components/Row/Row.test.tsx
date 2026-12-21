/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Row from '../../../src/components/Row'
import inRouter from '../../inRouter'

describe('Row', () => {
  it('links with a chevron', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <Row
          label="Church"
          value="Station"
          href="/places/1"
          accessory="chevron"
        />
      )
    )
    expect(html).toMatch(/<a class="ui-row-main"[^>]* href="\/places\/1"/)
    expect(html).toContain('<span class="ui-row-value">Station</span>')
    expect(html).toContain('data-accessory="chevron"')
  })
  it('is a button that shows whether it is checked', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <Row label="Station" accessory="check" checked onClick={() => {}} />
      )
    )
    expect(html).toContain('<button type="button" class="ui-row-main"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('<svg')
  })
  it('says whether it is expanded', () => {
    const html = renderToStaticMarkup(
      inRouter(<Row label="Advanced" accessory="expand" onClick={() => {}} />)
    )
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('data-expanded')
  })
  it('labels the control inside it and shows an error', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <Row label="Name" field error="Enter a name.">
          <input />
        </Row>
      )
    )
    expect(html).toContain('<label class="ui-row-main">')
    expect(html).toContain('<span class="ui-row-error">Enter a name.</span>')
    expect(html).toContain('data-invalid="true"')
  })
  it('cannot be followed while disabled', () => {
    const html = renderToStaticMarkup(
      inRouter(<Row label="Next" href="/next" disabled />)
    )
    expect(html).not.toContain('href=')
    expect(html).toContain('aria-disabled="true"')
  })
  it('puts an error on its own line when there is no label', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <Row error="Enter a name.">
          <input />
        </Row>
      )
    )
    expect(html).toContain('<span class="ui-row-error" data-own-line="true">')
    expect(html).not.toContain('ui-row-text')
  })
})
