const started = Date.now()
const pad = (value: number) => String(value).padStart(2, '0')

/** Milliseconds since the simulator started, like the gateway's uptime clock. */
export const now = () => Date.now() - started

/** The local time of day as `HH:MM`. */
export const clockText = (date = new Date()) =>
  `${pad(date.getHours())}:${pad(date.getMinutes())}`

/** The local date and time as an ISO string without a zone. */
export const localIsoTime = (date = new Date()) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 19)

/** Minutes since local midnight. */
export const minutesOfDay = (date = new Date()) =>
  date.getHours() * 60 + date.getMinutes()
