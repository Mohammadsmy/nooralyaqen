import { ImageResponse } from '@vercel/og'
import { FONT_B64 } from './_font.js'
import { FONT_BOLD_B64 } from './_fontBold.js'
import { LABELS, AR_LABEL, SITE_HOST, postAt } from '../src/data/posts.js'

export const config = { runtime: 'edge' }

function h(type, props, ...children) {
  const c = children.filter(x => x != null && x !== false)
  return {
    $$typeof: Symbol.for('react.element'),
    type, key: null, ref: null,
    props: { ...props, ...(c.length === 1 ? { children: c[0] } : c.length > 1 ? { children: c } : {}) },
    _owner: null, _store: {},
  }
}

function b64ToBuffer(b64) {
  const bin = atob(b64)
  const buf = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i)
  return buf.buffer
}

// The image font cannot place harakat, so the card shows the same text without them.
// Letters (including every hamza) are left exactly as they are.
function stripHarakat(text) {
  return text.replace(/[\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/\s+/g, ' ').trim()
}

// The image library lays words out left to right, which reverses Arabic sentences.
// So each word is its own box, and the boxes run from the right and wrap.
function arabicLine(text, style) {
  return h('div', { style: { display:'flex', flexDirection:'row-reverse', flexWrap:'wrap', columnGap:'0.28em', ...style } },
    ...text.split(' ').map(w => h('span', { style: { display:'flex' } }, w)))
}

export default async function handler(req) {
  const { searchParams } = new URL(req.url)

  // Only the reviewed posts can be drawn: text is never taken from the address.
  const post = postAt(searchParams.get('i') ?? '0')
  if (!post) return new Response('Unknown card. Use ?i=0, 1, 2…', { status: 400 })
  const { en: english, ref, type } = post
  const arabic = stripHarakat(post.ar)

  const label   = LABELS[type]   || LABELS.quran
  const arLabel = AR_LABEL[type] || AR_LABEL.quran
  const engSize = english.length > 350 ? '20px' : english.length > 180 ? '26px' : english.length > 110 ? '32px' : '38px'
  const arSize  = arabic.length  > 200 ? '30px' : arabic.length  > 80  ? '38px' : arabic.length  > 45  ? '46px' : '56px'
  const gold    = '#f0b429'
  const goldDim = 'rgba(240,180,41,0.7)'

  const fonts = [
    { name: 'Tajawal', data: b64ToBuffer(FONT_B64),      weight: 400, style: 'normal' },
    { name: 'Tajawal', data: b64ToBuffer(FONT_BOLD_B64), weight: 700, style: 'normal' },
  ]

  return new ImageResponse(
    h('div', { style: { width:'100%', height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#0d3d29', fontFamily:'Tajawal, sans-serif', padding:'60px', boxSizing:'border-box' } },
      h('div', { style: { display:'flex', flexDirection:'column', width:'100%', maxWidth:'940px', boxSizing:'border-box', background:'rgba(255,255,255,0.08)', border:'1.5px solid rgba(255,255,255,0.15)', borderRadius:'28px', padding:'60px 72px 52px', gap:'0' } },
        h('div', { style: { display:'flex', flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:'40px' } },
          h('div', { style: { display:'flex', alignItems:'center', gap:'10px' } },
            h('span', { style: { color: gold, fontSize:'22px', display:'flex' } }, '✨'),
            h('span', { style: { color: gold, fontSize:'16px', fontWeight:700, letterSpacing:'0.2em', display:'flex' } }, label),
          ),
          arabicLine(arLabel, { color: gold, fontSize:'18px' }),
        ),
        arabicLine(arabic, { fontWeight:700, fontSize: arSize, color:'#ffffff', lineHeight:1.7, marginBottom:'36px', width:'100%' }),
        h('div', { style: { color:'rgba(255,255,255,0.85)', fontSize: engSize, fontStyle:'italic', lineHeight:1.65, display:'flex', flexWrap:'wrap', marginBottom:'32px' } }, `"${english}"`),
        h('div', { style: { color: gold, fontSize:'17px', fontWeight:600, letterSpacing:'0.06em', display:'flex' } }, ref ? `— ${ref}` : ''),
      ),
      h('div', { style: { position:'absolute', bottom:'40px', display:'flex', flexDirection:'column', alignItems:'center', gap:'4px' } },
        h('span', { style: { color: goldDim, fontSize:'13px', letterSpacing:'0.24em', fontWeight:700, display:'flex' } }, 'NOOR AL-YAQEEN'),
        h('span', { style: { color:'rgba(255,255,255,0.22)', fontSize:'11px', letterSpacing:'0.14em', display:'flex' } }, SITE_HOST),
      ),
    ),
    { width: 1080, height: 1080, fonts }
  )
}
