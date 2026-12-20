import { station } from './station.ts'
import { train } from './train.ts'

export { station } from './station.ts'
export { train } from './train.ts'
export * from './types.ts'

/** Both apps. */
export const apps = [train, station]

/**
 * The URL of a page of an app.
 * @param app The app.
 * @param route The page's route.
 */
export const urlFor = (app: { path: string }, route: string) =>
  `${app.path}#/${route}`
