/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hashFor, Icon, type IconName, Sheet } from '@loconet-web-gateway/ui'
import { useState } from 'react'

interface MenuItem {
  href: string
  icon: IconName
  label: string
  detail: string
}

const ITEMS: MenuItem[] = [
  {
    href: hashFor('season'),
    icon: 'calendar',
    label: 'The season',
    detail: 'Getting ready, packing up, backups',
  },
  {
    href: hashFor('settings'),
    icon: 'sliders',
    label: 'Settings',
    detail: 'Timetable, places, hours and buttons',
  },
  {
    href: '/station/',
    icon: 'gauge',
    label: 'Command Station',
    detail: 'Every train and signal on the layout',
  },
]

/**
 * The one menu on the home screen: a round button that opens a sheet with the season's jobs,
 * the settings and the Command Station.
 */
export default function HomeMenu() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="home-menu-button"
        aria-label="Menu"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="ellipsis" size={22} />
      </button>
      <Sheet label="Menu" modal open={open} onClose={() => setOpen(false)}>
        <nav className="home-menu" aria-label="Menu">
          <h2 className="home-menu-title">Christmas Train</h2>
          <ul className="home-menu-list">
            {ITEMS.map((item) => (
              <li key={item.href}>
                <a className="home-menu-row" href={item.href}>
                  <span className="home-menu-icon">
                    <Icon name={item.icon} size={20} />
                  </span>
                  <span className="home-menu-text">
                    <span className="home-menu-label">{item.label}</span>
                    <span className="home-menu-detail">{item.detail}</span>
                  </span>
                  <Icon name="chevronRight" size={18} />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Sheet>
    </>
  )
}
