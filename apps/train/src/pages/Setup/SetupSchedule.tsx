/* SPDX-License-Identifier: GPL-3.0-or-later */
import ScheduleGroup from '../../components/ScheduleGroup'
import type { SetupStepProps } from './setupStep'

/**
 * Setup step 5: the days the train runs, and when it starts and stops on each. The time zone
 * comes from this phone, and can be changed later with the clock in the settings.
 */
export default function SetupSchedule({
  config,
  errors,
  onChange,
}: SetupStepProps) {
  return (
    <>
      <p className="setup-lead">
        The train can start and finish by itself on the days you pick.
      </p>
      <ScheduleGroup
        schedule={config.schedule}
        errors={errors}
        onChange={(schedule) => onChange({ ...config, schedule })}
      />
    </>
  )
}
