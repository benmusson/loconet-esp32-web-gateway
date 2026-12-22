/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, type TrainConfig } from '@loconet-web-gateway/api'
import { ActionRow, List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import RowIcon from '../../components/RowIcon'
import lightsState from '../../features/lights/utils/lightsState'
import BackupRows from '../../features/settings/components/BackupRows'
import ProblemsGroup from '../../features/settings/components/ProblemsGroup'
import useGatewayClock from '../../features/settings/hooks/useGatewayClock'
import useUnassignedSections from '../../features/settings/hooks/useUnassignedSections'
import clockReading from '../../features/settings/utils/clockReading'
import settingsPath from '../../features/settings/utils/settingsPath'
import type { SettingsProblem } from '../../features/settings/utils/settingsProblems'
import {
  buildingsSummary,
  lightsSummary,
  placesSummary,
  scheduleSummary,
  timetableSummary,
  trainSummary,
} from '../../features/settings/utils/settingsSummaries'
import useTrackGeometry from '../../features/track/hooks/useTrackGeometry'
import trackProblems from '../../features/track/utils/trackProblems'
import useVillageBuildings from '../../features/village/hooks/useVillageBuildings'
import useVillageScenery from '../../features/village/hooks/useVillageScenery'
import buildingsOnTrack from '../../features/village/utils/buildingsOnTrack'
import sceneryOnTrack from '../../features/village/utils/sceneryOnTrack'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import useVillageSettings from '../../hooks/useVillageSettings'

export interface SettingsGroupsProps {
  config: TrainConfig
  problems: SettingsProblem[]
  onRestored: () => void
}

/**
 * The first page of the settings, every setting one step away: what needs fixing or looking at, while anything does,
 * such as a section the train passed that no place uses; the train,
 * its timetable, schedule and places and the test lap; the village's buildings and lights; and the gateway's clock,
 * Light Controller, backups and the way to the Command Station. Each row sums up what is behind it.
 */
export default function SettingsGroups({
  config,
  problems,
  onRestored,
}: SettingsGroupsProps) {
  const navigate = useNavigate()
  const unassigned = useUnassignedSections(config.zones)
  const { buildings } = useVillageBuildings()
  const geometry = useTrackGeometry()
  const scenery = useVillageScenery()
  const onTrack = {
    buildings: buildings ? buildingsOnTrack(buildings, geometry).length : 0,
    scenery: scenery ? sceneryOnTrack(scenery, geometry).length : 0,
  }
  const track = trackProblems(
    useVillageSettings().data?.config.track ?? DEFAULT_TRACK
  )
  const stranded = onTrack.buildings + onTrack.scenery + track.length
  const lights = useTrain((state) => state.lights)
  const wled = useLightsSettings().data?.config.wled
  const clock = useGatewayClock().data
  const unreachable = Boolean(wled?.enabled && !lights?.connected)
  return (
    <>
      {(problems.length > 0 || unassigned.length > 0 || stranded > 0) && (
        <ProblemsGroup
          problems={problems}
          unassigned={unassigned}
          onTrack={onTrack}
          track={track}
        />
      )}
      <List header="Train">
        <NavigationRow
          leading={<RowIcon name="train" />}
          label="Train"
          detail={trainSummary(config)}
          href={settingsPath('train')}
        />
        <NavigationRow
          leading={<RowIcon name="sliders" />}
          label="Timetable"
          detail={timetableSummary(config)}
          href={settingsPath('timetable')}
        />
        <NavigationRow
          leading={<RowIcon name="calendar" />}
          label="Schedule"
          detail={scheduleSummary(config.schedule, new Date())}
          href={settingsPath('schedule')}
        />
        <NavigationRow
          leading={<RowIcon name="flag" />}
          label="Places and stations"
          detail={placesSummary(config)}
          href={settingsPath('places')}
        />
        <ActionRow
          leading={<RowIcon name="play" />}
          label="Test lap"
          onClick={() => navigate(settingsPath('lap'))}
        />
      </List>
      <List header="Village">
        <NavigationRow
          leading={<RowIcon name="treePine" />}
          label="Buildings"
          detail={buildings ? buildingsSummary(buildings) : undefined}
          href={settingsPath('village')}
        />
        <NavigationRow
          leading={<RowIcon name="house" />}
          label="Lights"
          detail={
            buildings
              ? lightsSummary(buildings, lights?.sky ?? null)
              : undefined
          }
          error={unreachable ? 'Light Controller not connected' : undefined}
          href={settingsPath(unreachable ? 'controller' : 'lights')}
        />
      </List>
      <List header="Gateway">
        <NavigationRow
          leading={<RowIcon name="clock" />}
          label="Clock"
          detail={clock ? clockReading(clock).time : undefined}
          href={settingsPath('clock')}
        />
        <NavigationRow
          leading={<RowIcon name="lightbulb" />}
          label="Light Controller"
          detail={lightsState(wled?.enabled ?? false, lights)}
          href={settingsPath('controller')}
        />
        <BackupRows onRestored={onRestored} />
        <NavigationRow
          leading={<RowIcon name="gauge" />}
          label="Command Station"
          href="/station/"
          external
        />
      </List>
    </>
  )
}
