/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { usePress } from 'react-aria'
import { Link } from 'react-router'

import classNames from '../../utils/classNames'
import letPressPropagate from '../../utils/letPressPropagate'
import Icon from '../Icon'
import './row.css'

export type RowAccessory = 'chevron' | 'check' | 'expand'

export type RowTone = 'accent' | 'danger'

export interface RowProps {
  label?: ReactNode
  detail?: ReactNode
  value?: ReactNode
  leading?: ReactNode
  accessory?: RowAccessory
  checked?: boolean
  expanded?: boolean
  href?: string
  reloadDocument?: boolean
  onClick?: () => void
  disabled?: boolean
  field?: boolean
  tone?: RowTone
  error?: ReactNode
  className?: string
  children?: ReactNode
}

function Accessory({
  accessory,
  checked,
}: {
  accessory: RowAccessory
  checked?: boolean
}) {
  if (accessory === 'check') {
    return (
      <span className="ui-row-accessory" data-accessory="check" aria-hidden>
        {checked && <Icon name="check" size={20} />}
      </span>
    )
  }
  return (
    <span className="ui-row-accessory" data-accessory={accessory} aria-hidden>
      <Icon name={accessory === 'expand' ? 'chevronDown' : 'chevronRight'} />
    </span>
  )
}

/**
 * One row of a `List`, at least 44 points tall: an optional leading icon or badge, a label with a
 * detail line under it, then a value, a control (its children) and an accessory. With `href` it
 * is a link, with `onClick` a button and with `field` a label for the control inside. An `error`
 * shows under the label, or under the whole row when it has none. The separator under it
 * starts where its text starts.
 */
export default function Row({
  label,
  detail,
  value,
  leading,
  accessory,
  checked,
  expanded,
  href,
  reloadDocument,
  onClick,
  disabled,
  field,
  tone,
  error,
  className,
  children,
}: RowProps) {
  const titled = Boolean(label || detail)
  const pressable = Boolean((href || onClick) && !disabled)
  const { pressProps, isPressed } = usePress({
    isDisabled: !pressable,
    onPress: href ? undefined : onClick,
    onPressStart: letPressPropagate,
  })
  const pressing = { ...pressProps, 'data-pressed': isPressed || undefined }
  const content = (
    <>
      {leading && <span className="ui-row-leading">{leading}</span>}
      <span className="ui-row-body">
        {titled && (
          <span className="ui-row-text">
            {label && <span className="ui-row-label">{label}</span>}
            {detail && <span className="ui-row-detail">{detail}</span>}
            {error && <span className="ui-row-error">{error}</span>}
          </span>
        )}
        {children}
        {value !== undefined && <span className="ui-row-value">{value}</span>}
        {accessory && <Accessory accessory={accessory} checked={checked} />}
        {!titled && error && (
          <span className="ui-row-error" data-own-line>
            {error}
          </span>
        )}
      </span>
    </>
  )

  const main = href ? (
    disabled ? (
      <span className="ui-row-main" aria-disabled>
        {content}
      </span>
    ) : (
      <Link
        className="ui-row-main"
        to={href}
        reloadDocument={reloadDocument}
        {...pressing}
      >
        {content}
      </Link>
    )
  ) : onClick ? (
    <button
      type="button"
      className="ui-row-main"
      disabled={disabled}
      aria-pressed={accessory === 'check' ? Boolean(checked) : undefined}
      aria-expanded={accessory === 'expand' ? Boolean(expanded) : undefined}
      {...pressing}
    >
      {content}
    </button>
  ) : field ? (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed in as children
    <label className="ui-row-main">{content}</label>
  ) : (
    <div className="ui-row-main">{content}</div>
  )

  return (
    <li
      className={classNames('ui-row', className)}
      data-tone={tone}
      data-invalid={error ? true : undefined}
      data-expanded={expanded || undefined}
    >
      {main}
    </li>
  )
}
