import type { ReactNode } from 'react'

import './tabLinks.css'

export interface TabLink<T extends string> {
  id: T
  label: ReactNode
  href: string
}

export interface TabLinksProps<T extends string> {
  items: TabLink<T>[]
  current: T
  'aria-label': string
}

/**
 * Navigation links styled as tabs; the current one is marked with `aria-current`.
 */
export default function TabLinks<T extends string>({
  items,
  current,
  ...aria
}: TabLinksProps<T>) {
  return (
    <nav className="ui-tab-links" {...aria}>
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          aria-current={item.id === current ? 'page' : undefined}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
