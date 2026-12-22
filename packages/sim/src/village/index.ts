/* SPDX-License-Identifier: GPL-3.0-or-later */

import { hasFlag } from '../options.ts'
import { createVillageStore } from './store.ts'

export { villageProblem } from './store.ts'

/** The simulated gateway's saved village layout. */
export const village = createVillageStore(hasFlag)
