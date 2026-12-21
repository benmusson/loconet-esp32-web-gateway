/* SPDX-License-Identifier: GPL-3.0-or-later */

import { PERCENT_MAX } from './constants.ts'

const FALLBACK_SEED = 0x9e3779b9

/** Something holding an xorshift32 state. */
export interface RandomState {
  random: number
}

/**
 * A usable xorshift32 state for a seed, which may be 0.
 * @param seed The seed.
 */
export const randomSeed = (seed: number) =>
  seed >>> 0 === 0 ? FALLBACK_SEED : seed >>> 0

/**
 * The next xorshift32 value, advancing the state.
 * @param state The state to advance.
 */
export function randomNext(state: RandomState): number {
  let value = state.random
  value = (value ^ (value << 13)) >>> 0
  value = (value ^ (value >>> 17)) >>> 0
  value = (value ^ (value << 5)) >>> 0
  state.random = value
  return value
}

/**
 * A random whole number below `bound`, or 0 when `bound` is 0.
 * @param state The random state.
 * @param bound The bound.
 */
export const randomBelow = (state: RandomState, bound: number) =>
  bound === 0 ? 0 : randomNext(state) % bound

/**
 * True with the given chance.
 * @param state The random state.
 * @param percent The chance in percent.
 */
export const randomChance = (state: RandomState, percent: number) =>
  randomBelow(state, PERCENT_MAX) < percent
