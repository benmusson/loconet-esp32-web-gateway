import { Button, EmptyState, Field, Input, Section } from '@esp32-web/ui'
import { type FormEvent, useMemo, useState } from 'react'

import ErrorText from '../../components/ErrorText'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import parseAddress from '../../utils/parseAddress'
import sortedBy from '../../utils/sortedBy'
import SwitchTile from './SwitchTile'

const SWITCH_MAX = 2048

/**
 * Every switch seen on the bus plus any added here, each with buttons to set it.
 */
export default function Switches() {
  const switches = useGateway((state) => state.switches)
  const now = useGatewayNow()
  const [added, setAdded] = useState<number[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const addresses = useMemo(() => {
    const seen = sortedBy(switches, (item) => item.address).map(
      (item) => item.address
    )
    return [...new Set([...seen, ...added])].sort((a, b) => a - b)
  }, [switches, added])

  const add = (event: FormEvent) => {
    event.preventDefault()
    const address = parseAddress(text, 1, SWITCH_MAX)
    if (address === null) {
      setError(`Enter a switch address from 1 to ${SWITCH_MAX}.`)
      return
    }
    setError(null)
    setAdded((current) => [...current, address])
    setText('')
  }

  return (
    <Section title="Switches" description="Last position commanded on the bus.">
      <form className="add-switch" onSubmit={add}>
        <Field label="Switch address" className="add-switch-address">
          <Input
            inputMode="numeric"
            autoComplete="off"
            value={text}
            aria-invalid={error ? true : undefined}
            onChange={(event) => setText(event.target.value)}
            placeholder="12"
          />
        </Field>
        <Button type="submit" icon="plus" disabled={!text}>
          Add
        </Button>
        <ErrorText error={error} />
      </form>
      {addresses.length === 0 ? (
        <EmptyState>
          No switches seen yet. They appear when anything on the bus sets one,
          or add one above.
        </EmptyState>
      ) : (
        <div className="switch-grid">
          {addresses.map((address) => (
            <SwitchTile
              key={address}
              address={address}
              state={switches[address] ?? null}
              now={now}
            />
          ))}
        </div>
      )}
    </Section>
  )
}
