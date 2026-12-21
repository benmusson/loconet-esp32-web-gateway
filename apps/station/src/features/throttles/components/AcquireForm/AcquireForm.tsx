/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Input } from '@loconet-web-gateway/ui'
import { type FormEvent, useState } from 'react'

import { LOCO_ADDRESSES } from '../../../../utils/addressRange'
import parseAddress from '../../../../utils/parseAddress'
import useAcquire from '../../hooks/useAcquire'

/**
 * A one-line form to acquire a loco by address.
 */
export default function AcquireForm() {
  const [text, setText] = useState('')
  const [invalid, setInvalid] = useState<string | null>(null)
  const take = useAcquire()
  const error = invalid ?? take.error

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const address = parseAddress(text, LOCO_ADDRESSES)
    setInvalid(null)
    if (address === null) {
      setInvalid(
        `Enter a loco address from ${LOCO_ADDRESSES.min} to ${LOCO_ADDRESSES.max}.`
      )
      return
    }
    take.mutate(address, { onSuccess: () => setText('') })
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
        disabled={take.isPending || !text}
      >
        Drive
      </Button>
      <ErrorText error={error} />
    </form>
  )
}
