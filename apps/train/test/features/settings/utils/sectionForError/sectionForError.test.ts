/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import sectionForError from '../../../../../src/features/settings/utils/sectionForError'

describe('sectionForError', () => {
  it('finds the section for a field', () => {
    expect(sectionForError('zones.2.sensor')).toBe('track')
    expect(sectionForError('zones')).toBe('track')
    expect(sectionForError('timetable.dwell_max_s')).toBe('timetable')
    expect(sectionForError('functions.0.label')).toBe('buttons')
    expect(sectionForError('hours.close')).toBe('hours')
    expect(sectionForError('speed_limit')).toBe('train')
  })
})
