import { hashFor } from '@esp32-web/ui'

import {
  morePageIds,
  type PageId,
  pageIcons,
  pageLabels,
  phonePageIds,
} from '../App/pages'
import StationIcon from '../StationIcon'
import './phoneNav.css'

export interface PhoneNavProps {
  current: PageId
  onMore: () => void
}

/**
 * The bottom bar on a phone: the four most used pages and a More button for the rest.
 */
export default function PhoneNav({ current, onMore }: PhoneNavProps) {
  const inMore = morePageIds.includes(current)
  return (
    <nav className="phone-nav" aria-label="Pages">
      {phonePageIds.map((id) => (
        <a
          key={id}
          href={hashFor(id)}
          aria-current={id === current ? 'page' : undefined}
        >
          <StationIcon name={pageIcons[id]} size={20} />
          <span>{pageLabels[id]}</span>
        </a>
      ))}
      <button
        type="button"
        aria-current={inMore ? 'page' : undefined}
        aria-haspopup="dialog"
        onClick={onMore}
      >
        <StationIcon name={inMore ? pageIcons[current] : 'menu'} size={20} />
        <span>{inMore ? pageLabels[current] : 'More'}</span>
      </button>
    </nav>
  )
}
