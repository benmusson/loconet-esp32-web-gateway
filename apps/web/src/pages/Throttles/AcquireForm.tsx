import { Button, Field, Input, useAsyncAction } from '@esp32-web/ui'
import { type FormEvent, useState } from 'react'

import ErrorText from '../../components/ErrorText'
import { acquire } from '../../store'
import parseAddress from '../../utils/parseAddress'

const ADDRESS_MAX = 9999

/**
 * A form to acquire a loco by address.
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
      <Field label="Loco address" className="acquire-address">
        <Input
          inputMode="numeric"
          enterKeyHint="go"
          autoComplete="off"
          value={text}
          aria-invalid={error ? true : undefined}
          onChange={(event) => setText(event.target.value)}
          placeholder="3"
        />
      </Field>
      <Button
        type="submit"
        variant="primary"
        icon="plus"
        disabled={busy || !text}
      >
        Acquire
      </Button>
      <ErrorText error={error} />
    </form>
  )
}
