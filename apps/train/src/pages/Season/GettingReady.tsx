/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { ErrorText } from '@loconet-web-gateway/common'
import {
  hashFor,
  List,
  Row,
  SwitchRow,
  useAsyncAction,
} from '@loconet-web-gateway/ui'

import RowIcon from '../../components/RowIcon'
import { saveSettings } from '../../store'
import hoursText from '../../utils/hoursText'

export interface GettingReadyProps {
  config: TrainConfig
  lapStatus: string
}

/**
 * Getting ready for the season: a test lap, with how it went, and the opening hours switched on
 * so the train starts and finishes by itself.
 */
export default function GettingReady({ config, lapStatus }: GettingReadyProps) {
  const { busy, error, run } = useAsyncAction()
  const { hours } = config
  return (
    <>
      <List
        header="Getting ready"
        footer="Set the train on the track and switch everything on, then run a test lap to check the layout sees the train at every place."
      >
        <Row
          leading={<RowIcon name="play" />}
          label="Test lap"
          detail={lapStatus}
          href={hashFor('season/lap')}
          accessory="chevron"
        />
        <SwitchRow
          leading={<RowIcon name="calendar" />}
          label="Opening hours"
          detail={hours.enabled ? hoursText(hours) : 'Off'}
          checked={hours.enabled}
          disabled={busy}
          onCheckedChange={(enabled) =>
            run(() => saveSettings({ ...config, hours: { ...hours, enabled } }))
          }
        />
      </List>
      <ErrorText error={error} />
    </>
  )
}
