/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig, TrainFunction } from '@loconet-web-gateway/api'
import { useBack } from '@loconet-web-gateway/ui'
import { useRef } from 'react'
import { Navigate, useParams } from 'react-router'

import ButtonDetail from '../../features/settings/components/ButtonDetail'
import detailNumber from '../../features/settings/utils/detailNumber'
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
  const number = detailNumber(useParams().number, train.functions.length)
  const last = useRef<{ index: number; button: TrainFunction } | null>(null)
  if (number !== null) {
    last.current = { index: number - 1, button: train.functions[number - 1] }
  }
  if (last.current === null) {
    return <Navigate to={settingsPath('train')} replace />
  }
  const { index, button } = last.current
  const changeButtons = (functions: TrainConfig['train']['functions']) =>
    onChange({ ...draft, train: { ...train, functions } })
  return (
    <DetailScreen
      title={button.label.trim() || `Button ${index + 1}`}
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
