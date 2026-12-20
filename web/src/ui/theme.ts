import { useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

const KEY = 'loconet-gateway-theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')

function saved(): Theme | null {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : null
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
}

/** Apply the theme before first render to avoid a flash. */
export function initTheme() {
  apply(saved() ?? (media.matches ? 'dark' : 'light'))
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => saved() ?? (media.matches ? 'dark' : 'light'))

  useEffect(() => {
    apply(theme)
  }, [theme])

  // Follow the system until the user picks a theme.
  useEffect(() => {
    const onChange = () => !saved() && setTheme(media.matches ? 'dark' : 'light')
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem(KEY, next)
    setTheme(next)
  }
  return [theme, toggle]
}
