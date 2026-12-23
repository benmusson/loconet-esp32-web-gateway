/* SPDX-License-Identifier: GPL-3.0-or-later */

import { trainConfigProblem } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import { trainConfig, vectors } from './vectors.ts'

const cases =
  vectors<{ name: string; config: unknown; problem: string | null }[]>(
    'train_config.json'
  )

describe('train configuration problems the firmware shares', () => {
  it.each(cases)('$name', ({ config, problem }) => {
    expect(trainConfigProblem(trainConfig(config))).toBe(problem)
  })
})
