/* SPDX-License-Identifier: GPL-3.0-or-later */

import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'

/** An app's built files served under a URL prefix. */
export interface Mount {
  prefix: string
  root: string
}

/** Where a request for a static file ends up. */
export type Resolution =
  | { kind: 'file'; path: string; immutable: boolean }
  | { kind: 'redirect'; location: string }
  | { kind: 'missing' }

const isFile = (path: string) => existsSync(path) && statSync(path).isFile()

const hasExtension = (path: string) =>
  (path.split('/').pop() ?? '').includes('.')

const mountFor = (mounts: Mount[], path: string) =>
  mounts
    .filter((mount) => path.startsWith(mount.prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]

/**
 * Resolve a URL path the way the gateway's asset server does: the file itself, a redirect from an
 * app's directory without its slash, or the app's index.html for paths without an extension.
 * @param mounts The apps and where they are served.
 * @param path The request's path.
 */
export function resolve(mounts: Mount[], path: string): Resolution {
  const asDirectory = mounts.find((mount) => mount.prefix === `${path}/`)
  if (asDirectory) return { kind: 'redirect', location: `${path}/` }
  const mount = mountFor(mounts, path)
  if (!mount) return { kind: 'missing' }
  const relative = path.slice(mount.prefix.length)
  const file = join(mount.root, relative || 'index.html')
  if (isFile(file)) {
    return {
      kind: 'file',
      path: file,
      immutable: relative.startsWith('assets/'),
    }
  }
  const index = join(mount.root, 'index.html')
  if (hasExtension(path) || !isFile(index)) return { kind: 'missing' }
  return { kind: 'file', path: index, immutable: false }
}
