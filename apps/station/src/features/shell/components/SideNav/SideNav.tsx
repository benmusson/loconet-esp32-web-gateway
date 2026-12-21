/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hashFor } from '@loconet-web-gateway/ui'

import StationIcon from '../../../../components/StationIcon'
import useNavCounts from '../../hooks/useNavCounts'
import { type PageId, pageIcons, pageIds, pageLabels } from '../App/pages'
import './sideNav.css'

/**
 * Links to every page with a live note beside some, and Alt and a number to jump to each.
 */
export default function SideNav({ current }: { current: PageId }) {
  const counts = useNavCounts()
  return (
    <nav className="side-nav" aria-label="Pages">
      {pageIds.map((id, index) => (
        <a
          key={id}
          href={hashFor(id)}
          title={`${pageLabels[id]} (Alt ${index + 1})`}
          aria-current={id === current ? 'page' : undefined}
        >
          <StationIcon name={pageIcons[id]} size={17} />
          <span className="side-nav-label">{pageLabels[id]}</span>
          {counts[id] && <span className="side-nav-count">{counts[id]}</span>}
        </a>
      ))}
    </nav>
  )
}
