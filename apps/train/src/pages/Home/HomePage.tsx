/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, useMediaQuery } from '@loconet-web-gateway/ui'
import { Link } from 'react-router'

import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import HomeNotices from './HomeNotices'
import HomePhone from './HomePhone'
import HomeSkeleton from './HomeSkeleton'
import HomeWide from './HomeWide'
import './home.css'

export interface HomePageProps {
  setupSkipped: boolean
}

const WIDE = '(min-width: 700px)'

/**
 * The railway station, one screen that never scrolls: the village and the train fill it, with the
 * status over the sky and the controls below. Phones keep the controls in a tray that pulls up
 * for more; tablets lay everything out at once, like a diorama.
 */
export default function HomePage({ setupSkipped }: HomePageProps) {
  const wide = useMediaQuery(WIDE)
  const train = useTrain((state) => state.train)
  const settings = useSettings()
  const config = settings.data?.config
  const menu = (
    <Link className="home-menu-button" to="/settings" aria-label="Settings">
      <Icon name="ellipsis" size={22} />
    </Link>
  )

  if (!train || !config) {
    return (
      <HomeSkeleton
        wide={wide}
        unreachable={Boolean(settings.error) && !config}
        menu={menu}
      />
    )
  }

  const Layout = wide ? HomeWide : HomePhone
  return (
    <Layout
      train={train}
      config={config}
      menu={menu}
      notices={<HomeNotices setupSkipped={setupSkipped} />}
    />
  )
}
