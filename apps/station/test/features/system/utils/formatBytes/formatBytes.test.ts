/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatBytes from '../../../../../src/features/system/utils/formatBytes'

describe('formatBytes', () => {
  it('picks B, KB or MB', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(120_000)).toBe('117 KB')
    expect(formatBytes(1_572_864)).toBe('1.5 MB')
  })
})
