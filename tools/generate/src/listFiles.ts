/* SPDX-License-Identifier: GPL-3.0-or-later */
import { existsSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'

/**
 * List the files in a folder and its subfolders.
 * @param folder The folder.
 * @returns Their paths relative to the folder, with forward slashes, or none when the folder doesn't exist.
 */
export default function listFiles(folder: string): string[] {
  if (!existsSync(folder)) return []
  return readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((found) => found.isFile())
    .map((found) =>
      relative(folder, join(found.parentPath, found.name)).replaceAll('\\', '/')
    )
}
