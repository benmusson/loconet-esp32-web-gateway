import { join } from 'node:path'

import { inputHash, readInputs } from './inputHash'
import { repositoryRoot } from './repository'

/** A group of generated files, stamped with the hash of its inputs in `generated/<name>.sha256`. */
export type Stamp = 'api' | 'web'

/**
 * Hash the inputs of a stamp, listed in `tools/generate/inputs/<name>.txt`.
 * @param stamp The stamp's name.
 * @returns The hash, in lowercase hex.
 */
export default function stampHash(stamp: Stamp): string {
  const list = join(repositoryRoot, 'tools/generate/inputs', `${stamp}.txt`)
  return inputHash(repositoryRoot, readInputs(list))
}
