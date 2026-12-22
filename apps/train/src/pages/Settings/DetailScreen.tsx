/* SPDX-License-Identifier: GPL-3.0-or-later */
import { NavBar } from '@loconet-web-gateway/ui'
import type { ReactNode } from 'react'

import SaveStatus from '../../components/SaveStatus'
import Screen from '../../components/Screen'
import settingsPath from '../../features/settings/utils/settingsPath'

export interface DetailScreenProps {
  title: string
  back?: { label: string; href: string }
  children: ReactNode
}

/**
 * A settings page one step in from the first, with a back button to it, or to the page given as `back`, and how the
 * latest change saved.
 */
export default function DetailScreen({
  title,
  back = { label: 'Settings', href: settingsPath() },
  children,
}: DetailScreenProps) {
  return (
    <Screen
      nav={<NavBar title={title} back={back} trailing={<SaveStatus />} />}
    >
      {children}
    </Screen>
  )
}
