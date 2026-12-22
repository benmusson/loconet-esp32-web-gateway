/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, StatusRow } from '@loconet-web-gateway/ui'

import RowIcon from '../../components/RowIcon'

/**
 * Setup step 1: what is about to happen.
 */
export default function SetupWelcome() {
  return (
    <>
      <p className="setup-lead">
        Let's get the Christmas train ready. It takes about five minutes.
      </p>
      <List>
        <StatusRow
          leading={<RowIcon name="train" />}
          label="Put the train on the track"
        />
        <StatusRow
          leading={<RowIcon name="refresh" />}
          label="Let it drive one lap"
          detail="So it learns the way round"
        />
        <StatusRow
          leading={<RowIcon name="flag" />}
          label="Name the places"
          detail="And pick the two stations"
        />
        <StatusRow
          leading={<RowIcon name="clock" />}
          label="Set the schedule"
        />
      </List>
    </>
  )
}
