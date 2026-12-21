/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { Button, Input } from '@loconet-web-gateway/ui'
import { type FormEvent, useState } from 'react'

import { SWITCH_ADDRESSES } from '../../utils/addressRange'
import parseAddress from '../../utils/parseAddress'

/**
 * A one-line form to add a switch by address.
 */
export default function AddSwitchForm({
  onAdd,
}: {
  onAdd: (address: number) => void
}) {
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const add = (event: FormEvent) => {
    event.preventDefault()
    const address = parseAddress(text, SWITCH_ADDRESSES)
    if (address === null) {
      setError(
        `Enter a switch address from ${SWITCH_ADDRESSES.min} to ${SWITCH_ADDRESSES.max}.`
      )
      return
    }
    setError(null)
    onAdd(address)
    setText('')
  }

  return (
    <form className="inline-form" onSubmit={add}>
      <Input
        inputMode="numeric"
        enterKeyHint="done"
        autoComplete="off"
        aria-label="Switch address"
        value={text}
        aria-invalid={error ? true : undefined}
        onChange={(event) => setText(event.target.value)}
        placeholder="Switch address"
      />
      <Button type="submit" icon="plus" disabled={!text}>
        Add switch
      </Button>
      <ErrorText error={error} />
    </form>
  )
}
