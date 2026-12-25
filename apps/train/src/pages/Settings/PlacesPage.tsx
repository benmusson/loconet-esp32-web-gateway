/* SPDX-License-Identifier: GPL-3.0-or-later */
import PlacesGroup from '../../features/settings/components/PlacesGroup'
import SectionsGroup from '../../features/settings/components/SectionsGroup'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/**
 * The places round the loop in order, the stations marked, each opening its own page, and a row that adds one; then
 * the way to learn the track and any sections the train passed that no place uses.
 */
export default function PlacesPage() {
  const { draft, errors, onChange } = useSettingsContext()
  return (
    <DetailScreen title="Places and stations">
      <PlacesGroup
        zones={draft.zones}
        errors={errors}
        onChange={(zones) => onChange({ ...draft, zones })}
      />
      <SectionsGroup
        zones={draft.zones}
        onChange={(zones) => onChange({ ...draft, zones })}
      />
    </DetailScreen>
  )
}
