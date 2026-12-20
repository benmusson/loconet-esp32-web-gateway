import Stat from '../../components/Stat'
import useGateway from '../../hooks/useGateway'
import countLayout from '../../utils/countLayout'
import powerLook from '../../utils/powerLook'

/**
 * Counts of what the bus has reported: track power, switches, sensors and slots.
 */
export default function LayoutSummary() {
  const power = useGateway((state) => state.power.state)
  const switches = useGateway((state) => state.switches)
  const sensors = useGateway((state) => state.sensors)
  const slots = useGateway((state) => state.slots)
  const counts = countLayout(switches, sensors, slots)

  return (
    <div className="stat-grid">
      <Stat
        label="Track power"
        icon="power"
        value={powerLook(power).label}
        tone={
          power === 'on'
            ? 'success'
            : power === 'emergency_stop'
              ? 'danger'
              : undefined
        }
      />
      <Stat
        label="Switches"
        icon="split"
        value={counts.switches}
        detail={`${counts.thrown} thrown`}
      />
      <Stat
        label="Sensors"
        icon="radio"
        value={counts.sensors}
        detail={`${counts.sensorsOn} on now`}
        tone={counts.sensorsOn > 0 ? 'warning' : undefined}
      />
      <Stat
        label="Slots in use"
        icon="gauge"
        value={counts.slotsInUse}
        detail={`${counts.slotsSeen} seen`}
      />
    </div>
  )
}
