/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon, type IconName } from '@loconet-web-gateway/ui'
import './rowIcon.css'

/**
 * A small gold-tinted tile with an icon, to lead a list row.
 */
export default function RowIcon({ name }: { name: IconName }) {
  return (
    <span className="row-icon" aria-hidden>
      <Icon name={name} size={18} />
    </span>
  )
}
