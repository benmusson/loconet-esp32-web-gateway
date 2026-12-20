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
      <div className="system-grid">
        <NetworkSettings />
        <FirmwareUpdate />
      </div>
      <Diagnostics />
    </div>
  )
}
