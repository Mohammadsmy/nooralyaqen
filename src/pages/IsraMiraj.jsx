import { useEffect, useRef } from 'react'
import { usePageTitle } from '../hooks/usePageTitle'
import { useGameFonts } from '../games/isra-miraj/useGameFonts'
import { mountGame } from '../games/isra-miraj/game'
import { createBoard } from '../games/isra-miraj/board'
import '../games/isra-miraj/game.css'

export default function IsraMiraj() {
  usePageTitle('رحلة الإسراء والمعراج', 'لعبة تعليمية عن الإسراء والمعراج للأطفال من 9 إلى 14 سنة: ست محطات ولوحة لأعلى النتائج.')
  useGameFonts()
  const ref = useRef(null)
  useEffect(() => mountGame(ref.current, createBoard()), [])
  return <div ref={ref} className="isra isra-page" dir="rtl" lang="ar" />
}
