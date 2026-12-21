/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import listFiles from './listFiles'
import { repositoryRoot } from './repository'

/** A group of generated files, stamped with the hash of its inputs in `generated/<stamp>.sha256`. */
export type Stamp = 'api' | 'web'

const hiddenPath = /(^|\/)\./

const sha256 = (data: string | Uint8Array) =>
  createHash('sha256').update(data).digest('hex')

function filesIn(root: string, entry: string): string[] {
  const path = join(root, entry)
  if (!existsSync(path)) return []
  if (!statSync(path).isDirectory()) return [entry]
  return listFiles(path).map((file) => `${entry}/${file}`)
}

function listedEntries(list: string): string[] {
  return readFileSync(list, 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
}

/**
 * Hash the files an input list names, exactly as `input_hash` in packages/generate/cmake/inputHash.cmake does. The
 * list names one file or folder per line, relative to the root; blank lines and missing entries are skipped. Each
 * file, except those in a folder or with a name starting with a dot, gives a line of its content's SHA-256, a
 * space and its path relative to the root with forward slashes. The lines, sorted by path and each ending in a
 * newline, are hashed again.
 * @param root The folder the entries are relative to.
 * @param list The input list's path.
 * @returns The hash, in lowercase hex.
 */
export function inputHash(root: string, list: string): string {
  const paths = listedEntries(list).flatMap((entry) => filesIn(root, entry))
  const manifest = [...new Set(paths)]
    .filter((path) => !hiddenPath.test(path))
    .sort()
    .map((path) => `${sha256(readFileSync(join(root, path)))} ${path}\n`)
    .join('')
  return sha256(manifest)
}

/**
 * Hash the inputs of a stamp, listed in `packages/generate/inputs/<stamp>.txt`.
 * @param stamp The stamp.
 * @returns The hash, in lowercase hex.
 */
export function stampHash(stamp: Stamp): string {
  const list = join(repositoryRoot, 'packages/generate/inputs', `${stamp}.txt`)
  return inputHash(repositoryRoot, list)
}
