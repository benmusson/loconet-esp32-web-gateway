/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  Alert,
  Button,
  LinkButton,
  useDelayedFlag,
  useInView,
} from '@loconet-web-gateway/ui'
import DepartureBoard from '../../features/board/components/DepartureBoard'
import DriveByHand from '../../features/drive/components/DriveByHand'
import FunctionPad from '../../features/drive/components/FunctionPad'
import MainAction from '../../features/drive/components/MainAction'
import QuickButtons from '../../features/drive/components/QuickButtons'
import StatusCard from '../../features/status/components/StatusCard'
import TrainFacts from '../../features/status/components/TrainFacts'
import VillageMap from '../../features/village/components/VillageMap'
import useSettings from '../../hooks/useSettings'
import useTrain from '../../hooks/useTrain'
import { settingsResource } from '../../store'
import HomeSkeleton from './HomeSkeleton'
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
    const waiting =
      connection === 'closed'
        ? 'Looking for the train'
        : 'Connecting to the train'
    return <HomeSkeleton message={slow ? waiting : null} />
  }

  return (
    <div className="home">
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
