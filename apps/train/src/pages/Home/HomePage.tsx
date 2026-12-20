import { Alert, LinkButton, useDelayedFlag } from '@esp32-web/ui'

import DriveByHand from '../../components/DriveByHand'
import FunctionPad from '../../components/FunctionPad'
import ShowButtons from '../../components/ShowButtons'
import StallNotice from '../../components/StallNotice'
import StatusHeadline from '../../components/StatusHeadline'
import TrainStats from '../../components/TrainStats'
import VillageMap from '../../components/VillageMap'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import describeStatus from '../../utils/describeStatus'
import './home.css'

export interface HomePageProps {
  setupSkipped: boolean
}

/**
 * The show: what the train is doing in plain words, the start and stop buttons, the village map,
 * the train's buttons and driving by hand.
 */
export default function HomePage({ setupSkipped }: HomePageProps) {
  const train = useTrain((state) => state.train)
  const settings = useSettings()
  const config = settings.data?.config
  const waiting = useDelayedFlag(!train || !config, 800)

  if (!train || !config) {
    if (settings.error) {
      return (
        <Alert tone="danger" title="The train settings could not be loaded">
          {settings.error}
        </Alert>
      )
    }
    return waiting ? (
      <p className="home-waiting">Connecting to the train</p>
    ) : null
  }

  const status = describeStatus(train, config)
  return (
    <div className="home">
      {!settings.data?.saved && setupSkipped && (
        <Alert
          title="The train is not set up yet"
          actions={
            <LinkButton size="sm" href="#/setup">
              Set up
            </LinkButton>
          }
        >
          It runs with the standard zones until you set it up.
        </Alert>
      )}
      <StatusHeadline status={status} />
      {train.state === 'stalled' && <StallNotice />}
      <ShowButtons train={train} />
      <VillageMap train={train} config={config} />
      <FunctionPad train={train} config={config} />
      <DriveByHand train={train} config={config} />
      <TrainStats train={train} />
    </div>
  )
}
