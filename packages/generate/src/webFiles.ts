/* SPDX-License-Identifier: GPL-3.0-or-later */
import { join } from 'node:path'
import { build } from 'vite'

import { repositoryRoot } from './repository'
import { type Files, readFiles } from './syncFiles'

/** The folders the web apps are built into under `generated/web`: each app's page and one shared set of assets. */
export const webFolders = ['train', 'station', 'assets']

/**
 * Build both web apps together with apps/bundle/vite.config.ts and read them back, the train's public files
 * alongside its page.
 * @returns The built files by folder.
 */
export async function webFiles(): Promise<Record<string, Files>> {
  const apps = join(repositoryRoot, 'apps')
  const dist = join(apps, 'bundle', 'dist')
  await build({
    configFile: join(apps, 'bundle', 'vite.config.ts'),
    logLevel: 'warn',
  })
  return {
    train: {
      ...readFiles(join(apps, 'train', 'public')),
      ...readFiles(join(dist, 'train')),
    },
    station: readFiles(join(dist, 'station')),
    assets: readFiles(join(dist, 'assets')),
  }
}
