/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsMoments } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'

import DuskGroup from '../../features/lights/components/DuskGroup'
import HousePartyGroup from '../../features/lights/components/HousePartyGroup'
import LightsOutGroup from '../../features/lights/components/LightsOutGroup'
import NightLifeGroup from '../../features/lights/components/NightLifeGroup'
import VillageTownGroup from '../../features/lights/components/VillageTownGroup'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import skyText from '../../features/lights/utils/skyText'
import settingsPath from '../../features/settings/utils/settingsPath'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'

/**
 * The village's moments, each with its switch and its few times, and the village's location that Dusk and the
 * weather need. Each change saves a moment later.
 */
export default function MomentsPage() {
  const loading = useLightsSettings()
  const draft = useLightsDraft()
  const sky = useTrain((state) => state.lights?.sky ?? null)
  const config = draft.value
  if (!config) {
    return (
      <DetailScreen
        title="Moments"
        back={{ label: 'Village lights', href: settingsPath('lights') }}
      >
        <ErrorText error={loading.error} />
      </DetailScreen>
    )
  }
  const { moments } = config
  const change = (next: Partial<LightsMoments>) =>
    draft.onChange({ ...config, moments: { ...moments, ...next } })
  return (
    <DetailScreen
      title="Moments"
      back={{ label: 'Village lights', href: settingsPath('lights') }}
    >
      <ErrorText error={draft.saveError ?? loading.error} />
      <DuskGroup
        dusk={moments.dusk}
        errors={draft.errors}
        status={sky ? skyText(sky, config.location !== null) : ''}
        onChange={(dusk) => change({ dusk })}
      />
      <LightsOutGroup
        lightsOut={moments.lights_out}
        errors={draft.errors}
        onChange={(lights_out) => change({ lights_out })}
      />
      <NightLifeGroup
        nightLife={moments.night_life}
        errors={draft.errors}
        onChange={(night_life) => change({ night_life })}
      />
      <HousePartyGroup
        party={moments.house_party}
        errors={draft.errors}
        onChange={(house_party) => change({ house_party })}
      />
      <VillageTownGroup
        location={config.location}
        saving={draft.saving}
        onChange={(location) => draft.onSave({ ...config, location })}
      />
    </DetailScreen>
  )
}
