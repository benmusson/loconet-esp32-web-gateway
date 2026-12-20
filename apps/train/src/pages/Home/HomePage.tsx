import { Alert, Button, LinkButton, useDelayedFlag } from '@esp32-web/ui'
import DepartureBoard from '../../components/DepartureBoard'
import DriveByHand from '../../components/DriveByHand'
import FunctionPad from '../../components/FunctionPad'
import MainAction from '../../components/MainAction'
import QuickButtons from '../../components/QuickButtons'
import StatusCard from '../../components/StatusCard'
import TrainFacts from '../../components/TrainFacts'
import VillageMap from '../../components/VillageMap'
import useInView from '../../hooks/useInView'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import { settingsResource } from '../../store'
import './home.css'

export interface HomePageProps {
  setupSkipped: boolean
}

/**
 * The railway station. On wide screens the village fills the window like a diorama, with the
 * ticket and the departure board beside it and the controls docked below; on phones the ticket,
 * the village, the departure board and the controls stack, with the main action, the lights and
 * the bell kept in a bar along the bottom until the full row of buttons comes into view. Guest
 * mode leaves out driving by hand.
 */
export default function HomePage({ setupSkipped }: HomePageProps) {
  const train = useTrain((state) => state.train)
  const connection = useTrain((state) => state.connection)
  const settings = useSettings()
  const config = settings.data?.config
  const slow = useDelayedFlag(!train || !config, 250)
  const [pad, padInView] = useInView<HTMLDivElement>()

  if (!train || !config) {
    if (settings.error && !config) {
      return (
        <Alert
          tone="danger"
          title="Could not reach the train"
          actions={
            <Button size="sm" onClick={() => settingsResource.reload()}>
              Try again
            </Button>
          }
        >
          Check the gateway is switched on and on the same network.
        </Alert>
      )
    }
    return slow ? (
      <div className="home-waiting" role="status">
        <span className="home-waiting-dot" />
        {connection === 'closed'
          ? 'Looking for the train'
          : 'Connecting to the train'}
      </div>
    ) : null
  }

  return (
    <div className="home" data-guest={config.guest_mode || undefined}>
      {!settings.data?.saved && setupSkipped && !config.guest_mode && (
        <Alert
          title="The train is not set up yet"
          actions={
            <LinkButton size="sm" href="#/setup">
              Set up
            </LinkButton>
          }
        >
          It uses the standard zones until you set it up.
        </Alert>
      )}
      <div className="home-stage">
        <div className="home-map">
          <VillageMap train={train} config={config} />
        </div>
        <div className="home-ticket">
          <StatusCard train={train} config={config} />
        </div>
        <div className="home-board">
          <DepartureBoard train={train} config={config} />
        </div>
        <div className="home-dock">
          <div
            className="home-actions"
            data-pad-in-view={padInView || undefined}
          >
            <MainAction train={train} config={config} />
            <QuickButtons train={train} config={config} />
          </div>
          <div className="home-pad" ref={pad}>
            <FunctionPad train={train} config={config} />
          </div>
          {!config.guest_mode && <DriveByHand train={train} config={config} />}
        </div>
      </div>
      <TrainFacts train={train} />
    </div>
  )
}
