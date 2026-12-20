import { describe, expect, it } from 'vitest'

import sectionForError from '../../../src/utils/sectionForError'

describe('sectionForError', () => {
  it('finds the section for a field', () => {
    expect(sectionForError('zones.2.sensor')).toBe('track')
    expect(sectionForError('zones')).toBe('track')
    expect(sectionForError('functions.0.label')).toBe('buttons')
    expect(sectionForError('schedule.end')).toBe('show')
    expect(sectionForError('cruise_speed')).toBe('train')
  })
})
