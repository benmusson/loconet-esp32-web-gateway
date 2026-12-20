let unsaved: string | null = null

/**
 * Say that the page has unsaved changes, so leaving it asks first; null when everything is saved.
 * @param question The question to ask before leaving, or null.
 */
export function setUnsaved(question: string | null) {
  unsaved = question
}

/**
 * Whether it is fine to leave the page: true when nothing is unsaved or the user agrees to lose
 * the changes. Agreeing clears the unsaved state.
 */
export function confirmLeave(): boolean {
  if (unsaved === null) return true
  const leave = window.confirm(unsaved)
  if (leave) unsaved = null
  return leave
}

/**
 * Whether there are unsaved changes now.
 */
export function hasUnsaved(): boolean {
  return unsaved !== null
}
