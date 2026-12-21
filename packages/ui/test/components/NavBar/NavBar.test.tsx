/* SPDX-License-Identifier: GPL-3.0-or-later */
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import NavBar, { NavBarAction } from '../../../src/components/NavBar'
import inRouter from '../../inRouter'

describe('NavBar', () => {
  it('shows a large title under the bar, and hides the small one', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <NavBar
          title="Settings"
          large
          leading={<NavBarAction href="/">Cancel</NavBarAction>}
          trailing={
            <NavBarAction strong disabled onClick={() => {}}>
              Save
            </NavBarAction>
          }
        />
      )
    )
    expect(html).toContain('<h1 class="ui-navbar-large">Settings</h1>')
    expect(html).toContain('<span class="ui-navbar-title" aria-hidden="true">')
    expect(html).toMatch(/href="\/"[^>]*>Cancel<\/a>/)
    expect(html).toMatch(/disabled="" data-strong="true">Save<\/button>/)
  })
  it('goes back with the previous title', () => {
    const html = renderToStaticMarkup(
      inRouter(
        <NavBar
          title="Church"
          back={{ label: 'Settings', href: '/settings' }}
        />
      )
    )
    expect(html).toContain('<a class="ui-navbar-back" href="/settings"')
    expect(html).toContain('>Settings</span>')
    expect(html).toContain('<h1 class="ui-navbar-title">Church</h1>')
  })
})
