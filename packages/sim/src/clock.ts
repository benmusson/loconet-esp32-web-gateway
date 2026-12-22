/* SPDX-License-Identifier: GPL-3.0-or-later */

import { clockRate, clockStart } from './options.ts'

const started = Date.now()
const origin = clockStart ?? started

/**
 * The simulator's idea of this computer's clock: the real one, or with `CLOCK_START` and
 * `CLOCK_RATE` one that starts at a set time and runs faster, to watch a whole evening.
 */
export const systemTime = () => origin + (Date.now() - started) * clockRate

/** Milliseconds since the simulator started, like the gateway's uptime clock. */
export const now = () => Date.now() - started

/** The uptime at the simulated clock's rate, for the village's moments. */
export const villageNow = () => systemTime() - origin
