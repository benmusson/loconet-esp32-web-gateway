/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import filterOperations from '../../../../../src/features/api/utils/filterOperations'
import type {
  Operation,
  TagGroup,
} from '../../../../../src/features/api/utils/operationsByTag'

function operation(method: string, path: string, summary: string): Operation {
  return {
    id: `${method} ${path}`,
    method,
    path,
    summary,
    description: null,
    parameters: [],
    requestBody: null,
    responses: [],
  }
}

const groups: TagGroup[] = [
  {
    name: 'train',
    description: null,
    operations: [
      operation('get', '/api/train', 'The train'),
      operation('post', '/api/train/start', 'Start the timetable'),
    ],
  },
  {
    name: 'system',
    description: null,
    operations: [operation('post', '/api/system/restart', 'Restart')],
  },
]

describe('filterOperations', () => {
  it('keeps everything for an empty filter', () => {
    expect(filterOperations(groups, ' ')).toEqual(groups)
  })
  it('keeps matching operations and drops empty groups', () => {
    const shown = filterOperations(groups, 'TIMETABLE')
    expect(shown).toHaveLength(1)
    expect(shown[0].operations.map((item) => item.path)).toEqual([
      '/api/train/start',
    ])
  })
  it('matches the method and path', () => {
    expect(filterOperations(groups, 'post /api/system')[0].name).toBe('system')
  })
})
