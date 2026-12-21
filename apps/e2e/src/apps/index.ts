import { station } from './station.ts'
import { train } from './train.ts'

export { station } from './station.ts'
export { train } from './train.ts'
export * from './types.ts'

/** Both apps. */
export const apps = [train, station]

/**
 * A view's route and, for a tab within a page, the tab.
 * @param view The view, as `route` or `route/tab`.
 */
export const viewParts = (view: string) => {
  const [route, tab] = view.split('/')
  return { route, tab }
}

/**
 * The URL of a page of an app.
 * @param app The app.
 * @param view The view; a tab is left for the page to open.
 */
export const urlFor = (app: { path: string }, view: string) =>
  `${app.path}#/${viewParts(view).route}`
