/* SPDX-License-Identifier: GPL-3.0-or-later */

import { createReadStream } from 'node:fs'
import type { ServerResponse } from 'node:http'
import { fileURLToPath } from 'node:url'

import { contentType } from './contentTypes.ts'
import { type Mount, type Resolution, resolve } from './mounts.ts'

const generated = (path: string) =>
  fileURLToPath(new URL(`../../../../generated/${path}`, import.meta.url))

const MOUNTS: Mount[] = [
  { prefix: '/', root: generated('web/train/') },
  { prefix: '/station/', root: generated('web/station/') },
]

const OPEN_API: Resolution = {
  kind: 'file',
  path: generated('openapi.json'),
  immutable: false,
}

/**
 * Serve the apps built by `npm run generate` as the gateway does: the Christmas Train at `/`, the
 * Command Station at `/station/` and the OpenAPI document at `/openapi.json`.
 * @param path The request's path.
 * @param response Where to send the file.
 */
export function serveAsset(path: string, response: ServerResponse): void {
  const found =
    path === '/openapi.json'
      ? OPEN_API
      : resolve(MOUNTS, decodeURIComponent(path))
  if (found.kind === 'redirect') {
    response.writeHead(301, { Location: found.location })
    response.end()
    return
  }
  if (found.kind === 'missing') {
    response.writeHead(404, { 'Content-Type': 'text/plain' })
    response.end('Not found')
    return
  }
  response.writeHead(200, {
    'Content-Type': contentType(found.path),
    'Cache-Control': found.immutable
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  })
  createReadStream(found.path).pipe(response)
}
