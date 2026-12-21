/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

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
        <Row
          leading={<RowIcon name="train" />}
          label="Put the train on the track"
        />
        <Row
          leading={<RowIcon name="refresh" />}
          label="Let it drive one lap"
          detail="So it learns the way round"
        />
        <Row
          leading={<RowIcon name="flag" />}
          label="Name the places"
          detail="And pick the two stations"
        />
        <Row leading={<RowIcon name="clock" />} label="Set the opening hours" />
      </List>
    </>
  )
}
