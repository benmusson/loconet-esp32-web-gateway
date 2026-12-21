/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Button, errorMessage, useStateQuery } from '@loconet-web-gateway/ui'
import { useEffect } from 'react'

import {
  dismissToast,
  showToast,
  type Toast,
  toastsQuery,
} from '../../../../store'
import './toaster.css'

const TOAST_MS = 6_000

function ToastItem({ toast }: { toast: Toast }) {
  const dismiss = () => dismissToast(toast.id)

  useEffect(() => {
    const timer = setTimeout(() => dismissToast(toast.id), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast.id])

  const undo = async () => {
    dismiss()
    try {
      await toast.undo?.()
      showToast({ message: 'Undone', tone: 'info' })
    } catch (error) {
      showToast({
        message: `Could not undo: ${errorMessage(error)}`,
        tone: 'danger',
      })
    }
  }

  return (
    <div className="toast" data-tone={toast.tone} role="status">
      <span className="toast-message">{toast.message}</span>
      {toast.undo && (
        <Button size="sm" variant="ghost" onClick={undo}>
          Undo
        </Button>
      )}
      <Button
        size="sm"
        variant="ghost"
        icon="x"
        aria-label="Dismiss"
        onClick={dismiss}
      />
    </div>
  )
}

/**
 * The toasts reporting what commands did, at the bottom of the screen.
 */
export default function Toaster() {
  const toasts = useStateQuery(toastsQuery, (state) => state)
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
