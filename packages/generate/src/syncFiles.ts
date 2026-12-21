/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'

import listFiles from './listFiles'

/** File contents by path relative to their folder, with forward slashes. */
export type Files = Record<string, string | Uint8Array>

const contentOf = (data: string | Uint8Array) =>
  typeof data === 'string' ? Buffer.from(data, 'utf8') : Buffer.from(data)

function removeEmptyFolders(folder: string): void {
  if (!existsSync(folder)) return
  for (const found of readdirSync(folder, { withFileTypes: true })) {
    if (!found.isDirectory()) continue
    const path = join(folder, found.name)
    removeEmptyFolders(path)
    if (readdirSync(path).length === 0) rmdirSync(path)
  }
}

/**
 * Write a file unless it already holds the same bytes, so its timestamp changes only with its content.
 * @param path Where to write.
 * @param data The content.
 * @returns Whether the file was written.
 */
export function writeIfChanged(path: string, data: string | Uint8Array) {
  const content = contentOf(data)
  if (existsSync(path) && readFileSync(path).equals(content)) return false
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content)
  return true
}

/**
 * Read every file in a folder and its subfolders.
 * @param folder The folder.
 * @returns The files, by path relative to the folder.
 */
export function readFiles(folder: string): Files {
  return Object.fromEntries(
    listFiles(folder).map((path) => [path, readFileSync(join(folder, path))])
  )
}

/**
 * Make a folder hold exactly the given files: write those that changed and delete the rest.
 * @param folder The folder.
 * @param files What it should hold.
 * @returns The paths written or deleted, relative to the folder.
 */
export function syncFiles(folder: string, files: Files): string[] {
  const stale = listFiles(folder).filter((path) => !(path in files))
  for (const path of stale) rmSync(join(folder, path))
  removeEmptyFolders(folder)
  const written = Object.entries(files)
    .filter(([path, data]) => writeIfChanged(join(folder, path), data))
    .map(([path]) => path)
  return [...stale, ...written].sort()
}
