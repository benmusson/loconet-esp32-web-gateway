/* SPDX-License-Identifier: GPL-3.0-or-later */

const flags = new Set(process.argv.slice(2))

/** The port the simulator listens on, from `PORT` or 5300. */
export const port = Number(process.env.PORT ?? 5300)

/**
 * Whether the simulator was started with a flag such as `--fresh`.
 * @param name The flag without its dashes.
 */
export const hasFlag = (name: string) => flags.has(`--${name}`)
