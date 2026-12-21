/* SPDX-License-Identifier: GPL-3.0-or-later */
import Diagnostics from './Diagnostics'
import FirmwareUpdate from './FirmwareUpdate'
import NetworkSettings from './NetworkSettings'
import StatusOverview from './StatusOverview'
import './system.css'

/**
 * Gateway status, network settings, firmware updates and diagnostics.
 */
export default function SystemPage() {
  return (
    <div className="page">
      <StatusOverview />
      <section className="system-settings">
        <h2 className="ui-section-title">Settings and maintenance</h2>
        <div className="system-columns">
          <NetworkSettings />
          <FirmwareUpdate />
        </div>
        <Diagnostics />
      </section>
    </div>
  )
}
