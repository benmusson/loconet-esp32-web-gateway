/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import toCModel from '../../../src/toCModel'
import cErrors, {
  errorConstant,
  errorDeclarations,
} from '../../../src/utils/cErrors'
import { ErrorBody, testApi } from '../../testApi'

describe('cErrors', () => {
  const { errors } = toCModel(testApi())

  it('finds the code and message in the error body', () => {
    expect(errors.body.id).toBe('ErrorBody')
    expect(errors.code.id).toBe('ErrorCode')
    expect(errors.codeMember).toBe('error.code')
    expect(errors.messageMember).toBe('error.message')
  })
  it('names the code each status replies with', () => {
    expect(errorConstant(errors, 400)).toBe('API_ERROR_CODE_BAD_REQUEST')
    expect(() => errorConstant(errors, 404)).toThrow('No error code')
  })
  it('sends each code with its status', () => {
    const text = cErrors(errors).join('\n')
    expect(text).toContain('[API_ERROR_CODE_BAD_REQUEST] = "400 Bad Request",')
    expect(text).toContain(
      'const ApiErrorBody body = {.error.code = code, .error.message = message};'
    )
    expect(text).toContain('&api_error_body_codec, &body);')
    expect(errorDeclarations(errors).join('\n')).toContain(
      'esp_err_t api_reply_error(httpd_req_t *req, ApiErrorCode code, const char *message);'
    )
  })
  it('refuses a code without a status', () => {
    const api = testApi({
      errors: { body: ErrorBody, statuses: { bad_request: 400 } },
    })
    expect(() => toCModel(api)).toThrow('without a status: internal')
  })
  it('refuses a body without one code', () => {
    const body = Type.Object({ message: Type.String() })
    const api = testApi({ errors: { body, statuses: {} } })
    expect(() => toCModel(api)).toThrow('exactly one code enum')
  })
})
