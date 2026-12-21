/* SPDX-License-Identifier: GPL-3.0-or-later */
import { NavBar } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import Screen from '../../components/Screen'
import settingsPath from '../../features/settings/utils/settingsPath'

export interface DetailScreenProps {
  title: string
  children: ReactNode
}

/**
 * A settings page one step in from the first, with a back button to it.
 */
export default function DetailScreen({ title, children }: DetailScreenProps) {
  return (
    <Screen
      nav={
        <NavBar
          title={title}
          back={{ label: 'Settings', href: settingsPath() }}
        />
      }
    >
      {children}
    </Screen>
  )
}
