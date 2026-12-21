import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import listFiles from './listFiles'

const hiddenPath = /(^|\/)\./

const sha256 = (data: string | Uint8Array) =>
  createHash('sha256').update(data).digest('hex')

function filesIn(root: string, entry: string): string[] {
  const path = join(root, entry)
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [entry]
  return listFiles(path).map((file) => `${entry}/${file}`)
}

/**
 * Read a list of inputs: one file or folder per line, relative to the root.
 * @param path The list's path.
 * @returns The entries, without blank lines.
 */
export function readInputs(path: string): string[] {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/**
 * Hash a set of input files the way tools/generate/cmake/inputHash.cmake does. Each file under the entries,
 * except those in a folder or with a name starting with a dot, gives a line of its content's SHA-256, a space
 * and its path relative to the root with forward slashes. The lines, sorted by path and each ending in a
 * newline, are hashed again.
 * @param root The folder the entries are relative to.
 * @param entries Files and folders.
 * @returns The hash, in lowercase hex.
 */
export function inputHash(root: string, entries: string[]): string {
  const paths = [...new Set(entries.flatMap((entry) => filesIn(root, entry)))]
    .filter((path) => !hiddenPath.test(path))
    .sort()
  const manifest = paths
    .map((path) => `${sha256(readFileSync(join(root, path)))} ${path}\n`)
    .join('')
  return sha256(manifest)
}
