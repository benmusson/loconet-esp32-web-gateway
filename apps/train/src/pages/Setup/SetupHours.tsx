/* SPDX-License-Identifier: GPL-3.0-or-later */
import HoursGroup from '../../components/HoursGroup'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 5: when the station opens and closes each day, and in which time zone.
 */
export default function SetupHours({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  return (
    <>
      <p className="setup-lead">
        The train can start and finish by itself every day.
      </p>
      <HoursGroup
        hours={config.hours}
        errors={errors}
        onChange={(hours) => onChange({ ...config, hours })}
      />
    </>
  )
}
