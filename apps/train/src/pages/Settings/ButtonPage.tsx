/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useBack } from '@loconet-web-gateway/ui'
import { Navigate } from 'react-router'

import ButtonDetail from '../../features/settings/components/ButtonDetail'
import useListDetail from '../../features/settings/hooks/useListDetail'
import buttonName from '../../features/settings/utils/buttonName'
import lightsAt from '../../features/settings/utils/lightsAt'
import settingsPath from '../../features/settings/utils/settingsPath'
import replaceAt from '../../utils/replaceAt'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** One of the train's buttons. Once removed, it stays on screen as it was while the page goes back. */
export default function ButtonPage() {
  const { draft, errors, onChange } = useSettingsContext()
  const goBack = useBack()
  const { train } = draft
  const shown = useListDetail(train.functions)
  if (shown === null) {
    return <Navigate to={settingsPath('train')} replace />
  }
  const { index, item: button } = shown
  const changeButtons = (functions: TrainConfig['train']['functions']) =>
    onChange({ ...draft, train: { ...train, functions } })
  return (
    <DetailScreen
      title={buttonName(button, index + 1)}
      back={{ label: 'Train', href: settingsPath('train') }}
    >
      <ButtonDetail
        button={button}
        index={index}
        errors={errors}
        onChange={(changed) =>
          changeButtons(replaceAt(train.functions, index, changed))
        }
        onLightsChange={(lights) =>
          changeButtons(lightsAt(train.functions, lights ? index : null))
        }
        onRemove={() => {
          changeButtons(train.functions.filter((_, at) => at !== index))
          goBack(settingsPath('train'))
        }}
      />
    </DetailScreen>
  )
}
