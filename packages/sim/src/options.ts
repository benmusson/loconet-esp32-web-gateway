/* SPDX-License-Identifier: GPL-3.0-or-later */

const flags = new Set(process.argv.slice(2))

/** The port the simulator listens on, from `PORT` or 5300. */
export const port = Number(process.env.PORT ?? 5300)

/** The port the stand-in WLED board listens on, from `WLED_PORT` or 5301. */
export const wledPort = Number(process.env.WLED_PORT ?? 5301)

/** How many times faster than real time the wall clock runs, from `CLOCK_RATE` or 1. */
export const clockRate = Number(process.env.CLOCK_RATE ?? 1)

/** Where the wall clock starts, from `CLOCK_START` as an ISO date and time, or now. */
export const clockStart =
  process.env.CLOCK_START === undefined
    ? null
    : Date.parse(process.env.CLOCK_START)

/** The cloud cover the stand-in weather reports, from `CLOUD_COVER` or 70. */
export const cloudCover = Number(process.env.CLOUD_COVER ?? 70)

/** Whether the simulator was started with a flag, such as `fresh` for `--fresh`. */
export type Flags = (name: string) => boolean

/**
 * Whether the simulator was started with a flag such as `--fresh`.
 * @param name The flag without its dashes.
 */
export const hasFlag = (name: string) => flags.has(`--${name}`)
