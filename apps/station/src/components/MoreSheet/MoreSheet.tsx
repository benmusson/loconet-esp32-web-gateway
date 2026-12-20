import { hashFor } from '@esp32-web/ui'
import { type AppTheme, ThemePicker } from '@loconet-gateway/common'
import { useEffect, useRef } from 'react'

import { morePageIds, pageIcons, pageLabels } from '../App/pages'
import StationIcon from '../StationIcon'
import './moreSheet.css'

export interface MoreSheetProps {
  open: boolean
  theme: AppTheme
  onThemeChange: (theme: AppTheme) => void
  onClose: () => void
}

/**
 * A sheet that slides up on a phone with the pages the bottom bar has no room for, the theme and
 * the link to the Christmas Train app.
 */
export default function MoreSheet({
  open,
  theme,
  onThemeChange,
  onClose,
}: MoreSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
  }, [open])

  return (
    <dialog
      ref={dialog}
      className="more-sheet"
      aria-label="More"
      onClose={onClose}
      onPointerDown={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="more-sheet-body">
        <div className="more-sheet-grip" aria-hidden />
        <nav className="more-sheet-links" aria-label="More pages">
          {morePageIds.map((id) => (
            <a key={id} href={hashFor(id)} onClick={onClose}>
              <StationIcon name={pageIcons[id]} size={20} />
              {pageLabels[id]}
              <StationIcon name="chevronRight" size={16} />
            </a>
          ))}
          <a href="/">
            <StationIcon name="treePine" size={20} />
            Christmas Train app
            <StationIcon name="externalLink" size={16} />
          </a>
        </nav>
        <div className="more-sheet-row">
          <span>Theme</span>
          <ThemePicker theme={theme} onThemeChange={onThemeChange} />
        </div>
        <button type="button" className="more-sheet-close" onClick={onClose}>
          Close
        </button>
      </div>
    </dialog>
  )
}
