/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 6: all set.
 */
export default function SetupDone({ config }: SetupStepProps) {
  const stations = config.zones.filter((zone) => zone.station)
  return (
    <div className="setup-done">
      <p className="setup-done-mark" aria-hidden>
        ✦
      </p>
      <p className="setup-intro">
        {config.zones.length} places round the village, with the train running
        between {stations.map((zone) => zone.name).join(' and ')}. You can
        change any of it later in Settings.
      </p>
    </div>
  )
}
