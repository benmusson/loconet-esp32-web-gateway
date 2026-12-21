/* SPDX-License-Identifier: GPL-3.0-or-later */

import { ErrorText } from '@loconet-web-gateway/common'
import { errorMessage, useStateQuery } from '@loconet-web-gateway/ui'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import StationIcon from '../../../../components/StationIcon'
import useGateway from '../../../../hooks/useGateway'
import useTrainConfig from '../../../../hooks/useTrainConfig'
import { recentLocosQuery, showToast } from '../../../../store'
import trainActions from '../../../../utils/trainActions'
import { pageIds, pageLabels } from '../../../shell/components/App/pages'
import paletteCommands, {
  type PaletteCommand,
} from '../../utils/paletteCommands'
import runPaletteAction from './runPaletteAction'

const pages = pageIds.map((id) => ({ id, label: pageLabels[id] }))

export interface PaletteSearchProps {
  onClose: () => void
}

/**
 * The search box and matching commands of the command palette, fresh each time it opens.
 */
export default function PaletteSearch({ onClose }: PaletteSearchProps) {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => input.current?.focus(), [])
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const recent = useStateQuery(recentLocosQuery, (state) => state)
  const throttles = useGateway((state) => state.throttles)
  const power = useGateway((state) => state.power.state)
  const train = useGateway((state) => state.train)
  const trainLoco = useTrainConfig()?.train.address ?? null
  const context = {
    power,
    train: train ? trainActions(train) : undefined,
    driven: Object.keys(throttles).map(Number),
    trainLoco,
    recent,
  }
  const commands = paletteCommands(query, pages, context)

  const run = async (command: PaletteCommand | undefined) => {
    if (!command) return
    try {
      const result = await runPaletteAction(command.action, navigate)
      onClose()
      if (command.action.kind !== 'page') showToast({ ...result, tone: 'info' })
    } catch (thrown) {
      setError(errorMessage(thrown))
    }
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive(
        (active + step + commands.length) % Math.max(1, commands.length)
      )
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const typed = event.currentTarget.value
      run(
        typed === query
          ? commands[active]
          : paletteCommands(typed, pages, context)[0]
      )
    }
  }

  return (
    <>
      <div className="palette-search">
        <StationIcon name="search" size={16} />
        <input
          ref={input}
          value={query}
          placeholder="Loco or switch address, page or command"
          aria-label="Command"
          onKeyDown={onKeyDown}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setError(null)
          }}
        />
        <kbd>Esc</kbd>
      </div>
      {!query && (
        <p className="palette-tip">
          Try <code>3</code>, <code>throw 12</code>, <code>f0 3</code> or{' '}
          <code>release 3</code>. Keys: <kbd>Alt</kbd> and a number opens a
          page, <kbd>P</kbd> switches track power; on a focused speed dial the
          arrow keys change speed and <kbd>Space</kbd> stops.
        </p>
      )}
      <ul className="palette-list">
        {commands.length === 0 && (
          <li className="palette-empty">No commands match.</li>
        )}
        {commands.map((command, index) => (
          <li key={command.id}>
            <button
              type="button"
              className="palette-item"
              data-active={index === active || undefined}
              onMouseEnter={() => setActive(index)}
              onClick={() => run(command)}
            >
              <span>{command.label}</span>
              <span className="palette-hint">{command.hint}</span>
            </button>
          </li>
        ))}
      </ul>
      <ErrorText error={error} />
    </>
  )
}
