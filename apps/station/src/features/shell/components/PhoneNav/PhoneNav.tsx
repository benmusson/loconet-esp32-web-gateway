/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Link } from 'react-router'

import StationIcon from '../../../../components/StationIcon'
import pagePath from '../../utils/pagePath'
import {
  morePageIds,
  type PageId,
  pageIcons,
  pageLabels,
  phonePageIds,
} from '../App/pages'
import StopAllButton from '../StopAllButton'
import './phoneNav.css'

export interface PhoneNavProps {
  current: PageId
  onMore: () => void
}

function PageLink({ id, current }: { id: PageId; current: PageId }) {
  return (
    <Link to={pagePath(id)} aria-current={id === current ? 'page' : undefined}>
      <StationIcon name={pageIcons[id]} size={20} />
      <span>{pageLabels[id]}</span>
    </Link>
  )
}

/**
 * The bottom bar on a phone: the four most used pages, a Stop all button in the middle and a
 * More button for the rest.
 */
export default function PhoneNav({ current, onMore }: PhoneNavProps) {
  const inMore = morePageIds.includes(current)
  const [first, second, ...rest] = phonePageIds
  return (
    <nav className="phone-nav" aria-label="Pages">
      <PageLink id={first} current={current} />
      <PageLink id={second} current={current} />
      <StopAllButton />
      {rest.map((id) => (
        <PageLink key={id} id={id} current={current} />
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
