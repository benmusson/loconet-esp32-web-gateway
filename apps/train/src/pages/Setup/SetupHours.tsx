/* SPDX-License-Identifier: GPL-3.0-or-later */
import HoursEditor from '../../components/HoursEditor'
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
      <p className="setup-intro">
        The trains can start and finish by themselves every day.
      </p>
      <HoursEditor
        hours={config.hours}
        errors={errors}
        onChange={(hours) => onChange({ ...config, hours })}
      />
    </>
  )
}
