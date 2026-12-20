import { Button, Input, useAsyncAction } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { type FormEvent, useState } from 'react'

import { acquire } from '../../store'
import parseAddress from '../../utils/parseAddress'

const ADDRESS_MAX = 9999

/**
 * A one-line form to acquire a loco by address.
 */
export default function AcquireForm() {
  const [text, setText] = useState('')
  const { busy, error, run, setError } = useAsyncAction()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const address = parseAddress(text, 0, ADDRESS_MAX)
    if (address === null) {
      setError(`Enter a loco address from 0 to ${ADDRESS_MAX}.`)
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
