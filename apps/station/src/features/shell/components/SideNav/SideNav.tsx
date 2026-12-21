/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Link } from 'react-router'

import StationIcon from '../../../../components/StationIcon'
import useNavCounts from '../../hooks/useNavCounts'
import pagePath from '../../utils/pagePath'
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
        <Link
          key={id}
          to={pagePath(id)}
          title={`${pageLabels[id]} (Alt ${index + 1})`}
          aria-current={id === current ? 'page' : undefined}
        >
          <StationIcon name={pageIcons[id]} size={17} />
          <span className="side-nav-label">{pageLabels[id]}</span>
          {counts[id] && <span className="side-nav-count">{counts[id]}</span>}
        </Link>
      ))}
    </nav>
  )
}
