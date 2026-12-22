import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'

const GAME = {
  title: 'رحلة الإسراء والمعراج — لعبة تعليمية للأطفال',
  description: 'ست محطات تفاعلية للأطفال من 9 إلى 14 سنة عن رحلة الإسراء والمعراج، من الجوال مباشرةً، مع لوحة لأعلى النتائج.',
  url: 'https://nooralyaqen.vercel.app/isra-miraj',
  image: 'https://nooralyaqen.vercel.app/isra-miraj/og.jpg',
}

// Two more copies of index.html (the app itself is the same; see vercel.json):
// - isra-miraj.html: WhatsApp and others read the preview from the HTML, so the game needs its own.
// - 404.html: Vercel serves it, with status 404, for any address not listed in vercel.json.
function extraPages() {
  return {
    name: 'extra-pages',
    apply: 'build',
    closeBundle() {
      const html = readFileSync('dist/index.html', 'utf8')
      const swap = (s, re, value) => {
        if (!re.test(s)) throw new Error(`index.html: nothing matches ${re}`)
        return s.replace(re, (_, before, after) => before + value + after)
      }
      const meta = (name) => new RegExp(`(<meta (?:property|name)="${name}" content=")[^"]*(")`)
      let game = swap(html, /(<title>)[^<]*(<\/title>)/, GAME.title)
      for (const [name, value] of [
        ['description', GAME.description], ['og:title', GAME.title], ['og:description', GAME.description],
        ['og:url', GAME.url], ['og:image', GAME.image], ['og:image:alt', GAME.title],
      ]) game = swap(game, meta(name), value)
      writeFileSync('dist/isra-miraj.html', game)
      writeFileSync('dist/404.html', swap(html, /(<head>)()/, '\n    <meta name="robots" content="noindex" />'))
    },
  }
}

export default defineConfig({
  plugins: [react(), extraPages()],
})
