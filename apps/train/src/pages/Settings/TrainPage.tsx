/* SPDX-License-Identifier: GPL-3.0-or-later */
import TrainGroup from '../../features/settings/components/TrainGroup'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/** The train: its number, top speed and buttons. */
export default function TrainPage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen title="Train">
      <TrainGroup
        train={draft.train}
        errors={errors}
        onChange={(train) => onChange({ ...draft, train })}
      />
    </DetailScreen>
  )
}
