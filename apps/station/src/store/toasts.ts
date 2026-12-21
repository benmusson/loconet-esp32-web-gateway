/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createStore } from '@loconet-web-gateway/ui'

export interface Toast {
  id: number
  message: string
  tone: 'info' | 'danger'
  undo?: () => Promise<unknown>
}

export type ToastAction =
  { type: 'show'; toast: Omit<Toast, 'id'> } | { type: 'dismiss'; id: number }

export const TOAST_LIMIT = 3

/**
 * The toasts on screen after an action, newest last, at most three.
 * @param toasts The toasts on screen.
 * @param action A toast to show or one to dismiss.
 */
export function toastsReducer(
  toasts: readonly Toast[],
  action: ToastAction
): Toast[] {
  if (action.type === 'dismiss') {
    return toasts.filter((toast) => toast.id !== action.id)
  }
  const id = (toasts.at(-1)?.id ?? 0) + 1
  return [...toasts, { ...action.toast, id }].slice(-TOAST_LIMIT)
}

export const toastStore = createStore(toastsReducer, [] as Toast[])

/**
 * Show a short message at the bottom of the screen, with an Undo button when `undo` is given.
 * @param toast The message, its tone and how to undo what it reports.
 */
export function showToast(toast: Omit<Toast, 'id'>): void {
  toastStore.dispatch({ type: 'show', toast })
}
