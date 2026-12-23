/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  TRAIN_LEARN_LIMIT,
  TRAIN_TIMETABLE_LENGTH,
  TRAIN_ZONE_LIMIT,
} from '@loconet-web-gateway/api'

/** The most zones a loop can have. */
export const ZONE_LIMIT = TRAIN_ZONE_LIMIT

/** The most sections one measured lap records. */
export const LEARN_LIMIT = TRAIN_LEARN_LIMIT

/** How many trips the plan holds. */
export const TIMETABLE_LENGTH = TRAIN_TIMETABLE_LENGTH

/** F0 to F28. */
export const FUNCTION_COUNT = 29

/** Percentages run from 0 to this. */
export const PERCENT_MAX = 100

/** Milliseconds in a second. */
export const MS_PER_S = 1000
