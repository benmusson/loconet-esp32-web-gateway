import { Button, Input } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { type FormEvent, useState } from 'react'

import parseAddress from '../../utils/parseAddress'

const SWITCH_MAX = 2048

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
    const address = parseAddress(text, 1, SWITCH_MAX)
    if (address === null) {
      setError(`Enter a switch address from 1 to ${SWITCH_MAX}.`)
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
