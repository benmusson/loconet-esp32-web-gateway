import { errorMessage, useResource, useStore } from '@esp32-web/ui'
import { ErrorText } from '@loconet-gateway/common'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import useGateway from '../../hooks/useGateway'
import { recentLocosStore, showToast, trainSettingsResource } from '../../store'
import paletteCommands, {
  type PaletteCommand,
} from '../../utils/paletteCommands'
import trainActions from '../../utils/trainActions'
import { pageIds, pageLabels } from '../App/pages'
import StationIcon from '../StationIcon'
import runPaletteAction from './runPaletteAction'
import './commandPalette.css'

const pages = pageIds.map((id) => ({ id, label: pageLabels[id] }))

export interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

/**
 * A search box of commands: type an address to drive a loco or set a switch, or words to jump to a
 * page, switch track power or run the train. Arrow keys pick, Enter runs the best match for what
 * was typed, Escape or a tap outside closes. A toast reports the result.
 */
export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const recent = useStore(recentLocosStore, (state) => state)
  const throttles = useGateway((state) => state.throttles)
  const power = useGateway((state) => state.power.state)
  const train = useGateway((state) => state.train)
  const trainLoco =
    useResource(trainSettingsResource).data?.config.address ?? null
  const context = {
    power,
    train: train ? trainActions(train) : undefined,
    driven: Object.keys(throttles).map(Number),
    trainLoco,
    recent,
  }
  const commands = paletteCommands(query, pages, context)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) {
      setQuery('')
      setActive(0)
      setError(null)
      element.showModal()
    }
    if (!open && element.open) element.close()
  }, [open])

  const run = async (command: PaletteCommand | undefined) => {
    if (!command) return
    try {
      const result = await runPaletteAction(command.action)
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
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Commands"
      onClose={onClose}
      onPointerDown={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="palette-search">
        <StationIcon name="search" size={16} />
        <input
          autoFocus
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
    </dialog>
  )
}
