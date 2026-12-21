/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { useButton, useSelect } from 'react-aria'
import { Item, useSelectState } from 'react-stately'

import classNames from '../../utils/classNames'
import type { SelectFieldProps } from './SelectField'
import SelectListBox from './SelectListBox'
import SelectPopover from './SelectPopover'

/** A button showing the choice, opening the list in a popover under it. */
export default function MenuSelect({
  label,
  value,
  options,
  className,
  onChange,
}: SelectFieldProps) {
  const trigger = useRef<HTMLButtonElement>(null)
  const props = {
    'aria-label': label,
    items: options,
    value,
    onChange: (key: string | number | null) => {
      if (key !== null) onChange(String(key))
    },
    children: (option: (typeof options)[number]) => (
      <Item key={option.value}>{option.label}</Item>
    ),
  }
  const state = useSelectState(props)
  const { triggerProps, valueProps, menuProps } = useSelect(
    props,
    state,
    trigger
  )
  const { buttonProps } = useButton(triggerProps, trigger)
  return (
    <>
      <button
        {...buttonProps}
        ref={trigger}
        className={classNames('ui-select', className)}
        data-open={state.isOpen || undefined}
      >
        <span {...valueProps} className="ui-select-value">
          {state.selectedItem?.textValue ?? ''}
        </span>
      </button>
      {state.isOpen && (
        <SelectPopover state={state} triggerRef={trigger}>
          <SelectListBox {...menuProps} state={state} />
        </SelectPopover>
      )}
    </>
  )
}
