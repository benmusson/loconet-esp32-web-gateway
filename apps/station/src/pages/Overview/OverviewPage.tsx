import PageHeader from '../../components/PageHeader'
import useGateway from '../../hooks/useGateway'
import LayoutSummary from '../Layout/LayoutSummary'
import BusPanel from './BusPanel'
import GatewayPanel from './GatewayPanel'
import Panel from './Panel'
import SensorsPanel from './SensorsPanel'
import SwitchesPanel from './SwitchesPanel'
import ThrottlesPanel from './ThrottlesPanel'
import TrainPanel from './TrainPanel'
import './overview.css'

/**
 * Everything live on one screen: the Christmas Train first, then throttles, sensors, switches,
 * the gateway's health and bus traffic.
 */
export default function OverviewPage() {
  const sensorsOn = useGateway(
    (state) =>
      Object.values(state.sensors).filter((sensor) => sensor.state === 'on')
        .length
  )
  const throttles = useGateway((state) => Object.keys(state.throttles).length)

  return (
    <div className="page overview">
      <PageHeader title="Overview" />
      <LayoutSummary />
      <div className="panel-grid">
        <Panel title="Christmas Train" icon="train" page="train" span="wide">
          <TrainPanel />
        </Panel>
        <Panel
          title="Throttles"
          icon="gauge"
          page="throttles"
          status={throttles > 0 ? `${throttles} driven` : undefined}
        >
          <ThrottlesPanel />
        </Panel>
        <Panel
          title="Sensors"
          icon="radio"
          page="layout"
          status={`${sensorsOn} on`}
        >
          <SensorsPanel />
        </Panel>
        <Panel title="Switches" icon="split" page="layout">
          <SwitchesPanel />
        </Panel>
        <Panel title="Gateway" icon="cpu" page="system">
          <GatewayPanel />
        </Panel>
        <Panel title="Bus traffic" icon="activity" page="monitor" span="full">
          <BusPanel />
        </Panel>
      </div>
    </div>
  )
}
