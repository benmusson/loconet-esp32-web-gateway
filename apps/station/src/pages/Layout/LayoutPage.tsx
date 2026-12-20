import LayoutSummary from './LayoutSummary'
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
      <LayoutSummary />
      <div className="layout-columns">
        <Switches />
        <Sensors />
      </div>
      <Slots />
    </div>
  )
}
