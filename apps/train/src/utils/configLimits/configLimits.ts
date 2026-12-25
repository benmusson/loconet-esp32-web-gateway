/* SPDX-License-Identifier: GPL-3.0-or-later */
import rangeAt from '../rangeAt'

/** Every function number on the train, from 0 to 28. */
export const FUNCTION_NUMBERS = Array.from(
  { length: rangeAt('train.functions.*.number').max + 1 },
  (_, number) => number
)
