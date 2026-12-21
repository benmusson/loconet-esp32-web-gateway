/* SPDX-License-Identifier: GPL-3.0-or-later */

import { extname } from 'node:path'

const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
}

/**
 * The MIME type the gateway serves a file with.
 * @param path The file's path.
 */
export const contentType = (path: string) =>
  TYPES[extname(path)] ?? 'application/octet-stream'
