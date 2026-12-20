import type { ReactNode } from 'react'

import './emptyState.css'

/**
 * The placeholder shown where a list has no items yet.
 */
export default function EmptyState({ children }: { children: ReactNode }) {
  return <p className="ui-empty">{children}</p>
}
