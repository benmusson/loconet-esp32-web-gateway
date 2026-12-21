/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMediaQuery } from '@loconet-web-gateway/ui'

import { LANDSCAPE, PORTRAIT, type TrackGeometry } from '../../utils/trackPoint'

const query = '(max-width: 699px) and (orientation: portrait)'

/**
 * The track shape that suits the screen: tall on upright phones, so the village fills the width
 * and much of the height, and wide everywhere else.
 */
export default function useMapGeometry(): TrackGeometry {
  return useMediaQuery(query) ? PORTRAIT : LANDSCAPE
}
