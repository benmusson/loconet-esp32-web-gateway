/* SPDX-License-Identifier: GPL-3.0-or-later */
import functionIcon from '../../../../utils/functionIcon'

/**
 * What a hold button says it does, such as `Hold to ring` for a bell or `Hold to blow` for a
 * whistle.
 * @param label The button's label.
 */
export default function holdHint(label: string): string {
  const icon = functionIcon(label)
  if (icon === 'bell') return 'Hold to ring'
  if (icon === 'megaphone') return 'Hold to blow'
  return 'Hold'
}
