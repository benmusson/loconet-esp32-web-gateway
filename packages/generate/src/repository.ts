/* SPDX-License-Identifier: GPL-3.0-or-later */
import { fileURLToPath } from 'node:url'

/** The repository's root folder. */
export const repositoryRoot = fileURLToPath(
  new URL('../../../', import.meta.url)
)

/** The folder everything generated is written to, relative to the root. */
export const generatedFolder = 'generated'
