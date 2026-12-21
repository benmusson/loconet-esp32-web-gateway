/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'

/**
 * Wrap a component in a router, for components that render links.
 * @param node What to render.
 */
export default function inRouter(node: ReactNode) {
  return <MemoryRouter>{node}</MemoryRouter>
}
