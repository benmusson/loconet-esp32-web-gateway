/* SPDX-License-Identifier: GPL-3.0-or-later */
/** The smallest and largest whole number a setting takes. */
export interface Range {
  min: number
  max: number
}

/** The ranges of the train's number settings, shared by the forms and their validation. */
export const RANGES = {
  address: { min: 0, max: 9999 },
  speed: { min: 0, max: 126 },
  tripSpeed: { min: 1, max: 126 },
  sensor: { min: 1, max: 2048 },
  stopDelay: { min: 0, max: 600 },
  zoneTimeout: { min: 5, max: 600 },
  dwell: { min: 0, max: 3600 },
  percent: { min: 0, max: 100 },
  extraLaps: { min: 1, max: 3 },
  functionNumber: { min: 0, max: 28 },
} satisfies Record<string, Range>

/** The most zones the loop can have. */
export const ZONE_LIMIT = 8

/** The most extra buttons the home screen can have. */
export const BUTTON_LIMIT = 8

/** The longest zone name. */
export const ZONE_NAME_LENGTH = 23

/** The longest button label. */
export const BUTTON_LABEL_LENGTH = 15

/** Every function number on the train, from 0 to 28. */
export const FUNCTION_NUMBERS = Array.from(
  { length: RANGES.functionNumber.max + 1 },
  (_, number) => number
)
