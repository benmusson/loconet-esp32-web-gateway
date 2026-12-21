/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type MouseEvent, useRef } from 'react'
import { mergeProps, useButton } from 'react-aria'

import useMomentaryPress from '../../hooks/useMomentaryPress'
import classNames from '../../utils/classNames'
import letPressPropagate from '../../utils/letPressPropagate'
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
  const ref = useRef<HTMLButtonElement>(null)
  const hold = useMomentaryPress(onChange)
  const { buttonProps, isPressed } = useButton(
    {
      isDisabled: disabled,
      'aria-pressed': on && !disabled,
      onPress: momentary ? undefined : () => onChange(!on),
      onPressStart: letPressPropagate,
    },
    ref
  )
  const pressed = isPressed || (momentary && hold.isPressed)
  return (
    <button
      ref={ref}
      className={classNames('ui-icon-key', className)}
      data-momentary={momentary || undefined}
      data-wide={wide || undefined}
      data-pressed={pressed || undefined}
      {...mergeProps(
        buttonProps,
        momentary && !disabled ? hold.pressProps : {},
        { onContextMenu: (event: MouseEvent) => event.preventDefault() }
      )}
    >
      <span className="ui-icon-key-face">
        <Icon name={icon} size={30} />
      </span>
      <span className="ui-icon-key-label">{label}</span>
      {state && <span className="ui-icon-key-state">{state}</span>}
    </button>
  )
}
