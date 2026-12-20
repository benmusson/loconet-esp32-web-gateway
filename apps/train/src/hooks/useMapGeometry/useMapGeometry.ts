import { useEffect, useState } from 'react'

import { LANDSCAPE, PORTRAIT, type TrackGeometry } from '../../utils/trackPoint'

const query = '(max-width: 899px) and (orientation: portrait)'

/**
 * The track shape that suits the screen: tall on upright phones and tablets, so the village
 * fills the width and much of the height, and wide everywhere else.
 */
export default function useMapGeometry(): TrackGeometry {
  const [narrow, setNarrow] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const follow = () => setNarrow(media.matches)
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])
  return narrow ? PORTRAIT : LANDSCAPE
}
