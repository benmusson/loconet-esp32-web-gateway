/* SPDX-License-Identifier: GPL-3.0-or-later */

const started = Date.now()

/** Milliseconds since the simulator started, like the gateway's uptime clock. */
export const now = () => Date.now() - started
