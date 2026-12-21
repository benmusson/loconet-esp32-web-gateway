/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'

import type { SetupStepProps } from './setupStep'

/**
 * Setup step 6: all set, with a summary of the village.
 */
export default function SetupDone({ config }: SetupStepProps) {
  const stations = config.zones.filter((zone) => zone.station)
  return (
    <div className="setup-done">
      <span className="setup-done-mark" aria-hidden>
        <Icon name="sparkles" size={44} />
      </span>
      <p className="setup-lead">
        {config.zones.length} places round the village, with the train running
        between {stations.map((zone) => zone.name).join(' and ')}.
      </p>
      <p className="setup-note">You can change any of it later in Settings.</p>
    </div>
  )
}
