/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Input, useAsyncAction } from '@loconet-web-gateway/ui'
import { type FormEvent, useState } from 'react'

import { acquire } from '../../../../store'
import { LOCO_ADDRESSES } from '../../../../utils/addressRange'
import parseAddress from '../../../../utils/parseAddress'

/**
 * A one-line form to acquire a loco by address.
 */
export default function AcquireForm() {
  const [text, setText] = useState('')
  const { busy, error, run, setError } = useAsyncAction()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const address = parseAddress(text, LOCO_ADDRESSES)
    if (address === null) {
      setError(
        `Enter a loco address from ${LOCO_ADDRESSES.min} to ${LOCO_ADDRESSES.max}.`
      )
      return
    }
    await run(async () => {
      await acquire(address, false)
      setText('')
    })
  }

  return (
    <form className="acquire-form" onSubmit={submit}>
      <Input
        inputMode="numeric"
        enterKeyHint="go"
        autoComplete="off"
        aria-label="Loco address"
        value={text}
        aria-invalid={error ? true : undefined}
        onChange={(event) => setText(event.target.value)}
        placeholder="Loco address"
      />
      <Button
        type="submit"
        variant={text ? 'primary' : 'outline'}
        icon="plus"
        disabled={busy || !text}
      >
        Drive
      </Button>
      <ErrorText error={error} />
    </form>
  )
}
