/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRAIN_ZONE_LIMIT, type TrainLearn } from '@loconet-web-gateway/api'

import type { LearnProblem } from '../learnedLoop'

/**
 * A problem with a learned lap in a few plain words, such as `Section 7 never cleared`.
 * @param problem The problem.
 */
export default function learnProblemText({
  kind,
  address,
}: LearnProblem): string {
  const section = `Section ${address}`
  switch (kind) {
    case 'too_few':
      return 'Fewer than two sections reported'
    case 'too_many':
      return `More than ${TRAIN_ZONE_LIMIT} sections reported`
    case 'repeated':
      return `${section} reported twice in one lap`
    case 'never_cleared':
      return `${section} never cleared`
    case 'no_handover':
      return `${section} stayed occupied too long`
  }
}

/**
 * Why learning stopped early, in a sentence.
 * @param problem What the gateway reported.
 */
export function learnFailureText(problem: TrainLearn['problem']): string {
  if (problem === 'timeout') {
    return 'No section reported for a while, so the train stopped. Check it is on the track and the detectors are on.'
  }
  if (problem === 'too_many') {
    return 'More sections reported than the gateway can note.'
  }
  return 'Learning stopped before the second lap was done.'
}
