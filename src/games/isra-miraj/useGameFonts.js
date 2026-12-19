import { useEffect } from 'react'

const HREF = 'https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;700&family=Reem+Kufi:wght@500;700&display=swap'

// The game's display fonts are only loaded on the game pages.
export function useGameFonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${HREF}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = HREF
    document.head.appendChild(l)
  }, [])
}
