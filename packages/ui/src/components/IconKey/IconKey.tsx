/* SPDX-License-Identifier: GPL-3.0-or-later */
import useMomentaryPress from '../../hooks/useMomentaryPress'
import classNames from '../../utils/classNames'
import Icon, { type IconName } from '../Icon'
import './iconKey.css'

export interface IconKeyProps {
  icon: IconName
  label: string
  on: boolean
  onChange: (on: boolean) => void
  momentary?: boolean
  disabled?: boolean
  wide?: boolean
  state?: string
  className?: string
}

/**
 * A big round key with an icon and a label under it, like a phone's control centre: it dips the
 * moment a finger lands and glows while on. A momentary key is on only while held. A `wide` key
 * is a full-width row instead, with its `state` (such as On or Off) at the end, for a key that
 * stands alone.
 */
export default function IconKey({
  icon,
  label,
  on,
  onChange,
  momentary = false,
  disabled = false,
  wide = false,
  state,
  className,
}: IconKeyProps) {
  const press = useMomentaryPress(onChange)
  const handlers = momentary ? press : { onClick: () => onChange(!on) }
  return (
    <button
      type="button"
      className={classNames('ui-icon-key', className)}
      data-momentary={momentary || undefined}
      data-wide={wide || undefined}
      aria-pressed={on && !disabled}
      disabled={disabled}
      {...handlers}
    >
      <span className="ui-icon-key-face">
        <Icon name={icon} size={30} />
      </span>
      <span className="ui-icon-key-label">{label}</span>
      {state && <span className="ui-icon-key-state">{state}</span>}
    </button>
  )
}
