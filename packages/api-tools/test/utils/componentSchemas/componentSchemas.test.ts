/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import componentSchemas from '../../../src/utils/componentSchemas'
import { testApi } from '../../testApi'

describe('componentSchemas', () => {
  it('keys every named schema by its $id', () => {
    const api = testApi()
    expect(Object.keys(componentSchemas(api))).toEqual(
      api.schemas.map((schema) => schema.$id)
    )
  })
})
