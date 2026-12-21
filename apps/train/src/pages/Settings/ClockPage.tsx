/* SPDX-License-Identifier: GPL-3.0-or-later */
import ClockDetail from '../../features/settings/components/ClockDetail'
import DetailScreen from './DetailScreen'

/** The gateway's clock. */
export default function ClockPage() {
  return (
    <DetailScreen title="Clock">
      <ClockDetail />
    </DetailScreen>
  )
}
