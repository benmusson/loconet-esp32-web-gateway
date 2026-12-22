/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'

import HousesGroup from '../../features/lights/components/HousesGroup'
import LightsBoardGroup from '../../features/lights/components/LightsBoardGroup'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'

/** The village lights: the WLED board and the houses with their own LEDs. Changes take effect at once. */
export default function LightsPage() {
  const loading = useLightsSettings()
  const { config, errors, saveError, onChange } = useLightsDraft()
  const status = useTrain((state) => state.lights)
  return (
    <DetailScreen title="Village lights">
      <ErrorText error={saveError ?? loading.error} />
      {config && (
        <>
          <LightsBoardGroup
            wled={config.wled}
            status={status}
            errors={errors}
            onChange={(wled) => onChange({ ...config, wled })}
          />
          <HousesGroup
            houses={config.houses}
            errors={errors}
            onChange={(houses) => onChange({ ...config, houses })}
          />
        </>
      )}
    </DetailScreen>
  )
}
