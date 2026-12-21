/* SPDX-License-Identifier: GPL-3.0-or-later */

const started = Date.now()

/** Milliseconds since the simulator started, like the gateway's uptime clock. */
export const now = () => Date.now() - started

/** The local date and time as an ISO string without a zone. */
export const localIsoTime = (date = new Date()) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19)
