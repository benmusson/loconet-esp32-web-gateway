/* SPDX-License-Identifier: GPL-3.0-or-later */
import { join } from 'node:path'
import { build } from 'vite'

import { repositoryRoot } from './repository'
import { type Files, readFiles } from './syncFiles'

/** The web apps built into `generated/web`, by folder name. */
export const webApps = ['train', 'station']

/**
 * Build a web app with Vite into its dist folder.
 * @param app The app's folder in apps/.
 * @returns The built files.
 */
export async function webFiles(app: string): Promise<Files> {
  const root = join(repositoryRoot, 'apps', app)
  await build({ root, logLevel: 'warn' })
  return readFiles(join(root, 'dist'))
}
