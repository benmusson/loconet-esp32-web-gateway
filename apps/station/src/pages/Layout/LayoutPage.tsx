/* SPDX-License-Identifier: GPL-3.0-or-later */
import PageHeader from '../../components/PageHeader'
import LayoutSummary from '../../features/layout/components/LayoutSummary'
import Sensors from './Sensors'
import Slots from './Slots'
import Switches from './Switches'
import './layout.css'

/**
 * Switches, sensors and command station slots as seen on the bus.
 */
export default function LayoutPage() {
  return (
    <div className="page">
      <PageHeader
        title="Layout"
        description="Switches, sensors and command station slots as seen on the bus."
      />
      <LayoutSummary />
      <div className="layout-columns">
        <Switches />
        <Sensors />
      </div>
      <Slots />
    </div>
  )
}
