import { useEffect } from 'react'

const HREF = 'https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&display=swap'

// Cairo, the game's reading font (Amiri for Quran text is loaded site-wide) are only loaded on the game pages.
export function useGameFonts() {
  useEffect(() => {
    if (document.querySelector(`link[href="${HREF}"]`)) return
    const l = document.createElement('link')
    l.rel = 'stylesheet'
    l.href = HREF
    document.head.appendChild(l)
  }, [])
}
