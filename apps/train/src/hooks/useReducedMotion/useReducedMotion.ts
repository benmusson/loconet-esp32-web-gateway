import { useEffect, useState } from 'react'

const query = '(prefers-reduced-motion: reduce)'

/**
 * Whether the user asked the system for less motion.
 */
export default function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const media = matchMedia(query)
    const follow = () => setReduced(media.matches)
    media.addEventListener('change', follow)
    return () => media.removeEventListener('change', follow)
  }, [])
  return reduced
}
