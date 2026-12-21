/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type ReactNode, type RefObject, useRef } from 'react'
import { DismissButton, Overlay, usePopover } from 'react-aria'
import type { OverlayTriggerState } from 'react-stately'

export interface SelectPopoverProps {
  state: OverlayTriggerState
  triggerRef: RefObject<HTMLElement | null>
  children: ReactNode
}

/** The raised card a select's list opens in, under its button and kept on screen. */
export default function SelectPopover({
  state,
  triggerRef,
  children,
}: SelectPopoverProps) {
  const popover = useRef<HTMLDivElement>(null)
  const { popoverProps, underlayProps } = usePopover(
    {
      triggerRef,
      popoverRef: popover,
      placement: 'bottom end',
      offset: 6,
      containerPadding: 16,
    },
    state
  )
  return (
    <Overlay>
      <div {...underlayProps} className="ui-popover-underlay" />
      <div {...popoverProps} ref={popover} className="ui-popover">
        <DismissButton onDismiss={state.close} />
        {children}
        <DismissButton onDismiss={state.close} />
      </div>
    </Overlay>
  )
}
