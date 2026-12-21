/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import cDeclarations from '../../../src/utils/cDeclarations'
import { color, point, shape } from '../../structs'

describe('cDeclarations', () => {
  it('declares an enum, its count and its names', () => {
    const lines = cDeclarations(color)
    expect(lines).toContain('    API_COLOR_DARK_GREEN,')
    expect(lines).toContain('#define API_COLOR_COUNT 2')
    expect(lines).toContain(
      'extern const char *const api_color_names[API_COLOR_COUNT];'
    )
  })
  it('documents members and flags optional ones', () => {
    const lines = cDeclarations(point)
    expect(lines).toContain('    bool has_color;')
    expect(lines).toContain('    /** @brief The colour. */')
    expect(lines).toContain('extern const ApiPoint api_point_default;')
  })
  it('gives a counted array its count', () => {
    const lines = cDeclarations(shape)
    expect(lines).toContain('    ApiPoint points[4];')
    expect(lines).toContain('    size_t points_count;')
    expect(lines).toContain('    char label[8];')
  })
})
