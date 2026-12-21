/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useNavigate } from 'react-router'

/**
 * A function that goes back a page: through the browser history when there is a page to go
 * back to, so it returns where it was scrolled, or else by replacing this page with `to`.
 */
export default function useBack(): (to: string) => void {
  const navigate = useNavigate()
  return (to) => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (index > 0) navigate(-1)
    else navigate(to, { replace: true })
  }
}
