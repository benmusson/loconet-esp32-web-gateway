/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { GatewayError, responseError } from '../../src/api/request'

describe('responseError', () => {
  it('uses the message and code of a gateway error body', () => {
    const error = responseError(
      409,
      'Conflict',
      '{"error":{"code":"conflict","message":"A scan is running."}}'
    )
    expect(error).toBeInstanceOf(GatewayError)
    expect(error).toMatchObject({
      message: 'A scan is running.',
      code: 'conflict',
      status: 409,
    })
  })
  it('falls back to the HTTP status for other bodies', () => {
    expect(responseError(502, 'Bad Gateway', 'oops')).toMatchObject({
      message: '502 Bad Gateway',
      code: null,
    })
  })
})
