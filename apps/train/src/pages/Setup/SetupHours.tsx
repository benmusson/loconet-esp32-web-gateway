/* SPDX-License-Identifier: GPL-3.0-or-later */
import HoursGroup from '../../components/HoursGroup'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 5: the days the station opens, when it opens and closes on each, and in which time
 * zone.
 */
export default function SetupHours({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  return (
    <>
      <p className="setup-lead">
        The train can start and finish by itself on the days you pick.
      </p>
      <HoursGroup
        hours={config.hours}
        errors={errors}
        onChange={(hours) => onChange({ ...config, hours })}
      />
    </>
  )
}
