import type { AppSpec } from './types.ts'

/** The Christmas Train app at `/`. */
export const train: AppSpec = {
  name: 'train',
  path: '/',
  routes: ['home', 'season', 'settings'],
  content: '.app-main',
  heading: '.app-main :is(h1, .status-card-headline)',
  theme: { key: 'loconet-train-theme', unlike: 'light' },
  pinned: (_layout, route) => ({
    header: { selector: '.app-header', anchor: 'top' },
    ...(route === 'home'
      ? { actions: { selector: '.home-actions', anchor: 'bottom' as const } }
      : {}),
  }),
  link: async (page, route) =>
    route === 'home'
      ? page.locator('.app-brand')
      : page.locator(`.app-tools a[href="#/${route}"]`),
  otherApp: async (page) => page.locator('a[href="/station/"]:visible').first(),
}
