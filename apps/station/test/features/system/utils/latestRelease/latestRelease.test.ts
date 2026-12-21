/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import latestRelease, {
  latestReleaseUrl,
} from '../../../../../src/features/system/utils/latestRelease'

describe('latestRelease', () => {
  it('links to the latest release of a GitHub repository', () => {
    expect(latestReleaseUrl('git+https://github.com/owner/repo.git')).toBe(
      'https://github.com/owner/repo/releases/latest'
    )
  })
  it('reads the repository from the root package.json', () => {
    expect(latestRelease).toMatch(
      /^https:\/\/github\.com\/.+\/releases\/latest$/
    )
  })
})
