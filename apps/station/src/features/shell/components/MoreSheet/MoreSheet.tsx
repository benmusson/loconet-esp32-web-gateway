/* SPDX-License-Identifier: GPL-3.0-or-later */

import { type AppTheme, ThemePicker } from '@loconet-web-gateway/common'
import { Link } from 'react-router'
import { Drawer } from 'vaul'

import StationIcon from '../../../../components/StationIcon'
import pagePath from '../../utils/pagePath'
import { morePageIds, pageIcons, pageLabels } from '../App/pages'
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
  return (
    <Drawer.Root
      open={open}
      noBodyStyles
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <Drawer.Portal>
        <Drawer.Overlay className="more-sheet-scrim" />
        <Drawer.Content className="more-sheet" aria-describedby={undefined}>
          <Drawer.Title className="visually-hidden">More</Drawer.Title>
          <div className="more-sheet-body">
            <div className="more-sheet-grip" aria-hidden />
            <nav className="more-sheet-links" aria-label="More pages">
              {morePageIds.map((id) => (
                <Link key={id} to={pagePath(id)} onClick={onClose}>
                  <StationIcon name={pageIcons[id]} size={20} />
                  {pageLabels[id]}
                  <StationIcon name="chevronRight" size={16} />
                </Link>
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
            <button
              type="button"
              className="more-sheet-close"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
