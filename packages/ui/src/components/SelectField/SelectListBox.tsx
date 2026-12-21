/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useRef } from 'react'
import { type AriaListBoxOptions, useListBox, useOption } from 'react-aria'
import type { ListState, Node } from 'react-stately'

import Icon from '../Icon'

export interface SelectListBoxProps extends AriaListBoxOptions<unknown> {
  state: ListState<unknown>
}

function SelectOption({
  item,
  state,
}: {
  item: Node<unknown>
  state: ListState<unknown>
}) {
  const ref = useRef<HTMLLIElement>(null)
  const { optionProps, isSelected, isFocused } = useOption(
    { key: item.key },
    state,
    ref
  )
  return (
    <li
      {...optionProps}
      ref={ref}
      className="ui-listbox-option"
      data-selected={isSelected || undefined}
      data-focused={isFocused || undefined}
    >
      <span className="ui-listbox-label">{item.rendered}</span>
      {isSelected && <Icon name="check" size={18} />}
    </li>
  )
}

/** The choices of a select, one per line, the chosen one ticked. */
export default function SelectListBox({ state, ...props }: SelectListBoxProps) {
  const ref = useRef<HTMLUListElement>(null)
  const { listBoxProps } = useListBox(props, state, ref)
  return (
    <ul {...listBoxProps} ref={ref} className="ui-listbox">
      {[...state.collection].map((item) => (
        <SelectOption key={item.key} item={item} state={state} />
      ))}
    </ul>
  )
}
