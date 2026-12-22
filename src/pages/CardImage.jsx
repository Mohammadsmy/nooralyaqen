import { LABELS, AR_LABEL, SITE_HOST, postAt } from '../data/posts'

// Full-screen 1080x1080 card for an Instagram screenshot: /card-image?i=0, 1, 2…
// Only the reviewed posts can be shown: no text is ever taken from the address.

export default function CardImage() {
  const p = new URLSearchParams(window.location.search)

  const post = postAt(p.get('i') ?? '0') || postAt('0')
  const { ar: arabic, en: english, ref, type } = post

  const label   = LABELS[type]   || LABELS.quran
  const arLabel = AR_LABEL[type] || AR_LABEL.quran
  const arSize  = arabic.length > 350 ? '30px' : arabic.length > 100 ? '38px' : arabic.length > 60 ? '46px' : '58px'
  const enSize  = english.length > 350 ? '20px' : english.length > 160 ? '26px' : english.length > 100 ? '30px' : '36px'

  return (
    <div style={{
      width: '1080px', height: '1080px', overflow: 'hidden',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: '#0d3d29',
      padding: '60px', boxSizing: 'border-box',
      position: 'relative',
    }}>

      {/* Card panel */}
      <div style={{
        width: '100%', display: 'flex', flexDirection: 'column',
        background: 'rgba(255,255,255,0.08)',
        border: '1.5px solid rgba(255,255,255,0.15)',
        borderRadius: '28px', padding: '56px 68px 52px',
        boxSizing: 'border-box',
      }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ color: '#f0b429', fontSize: '22px' }}>✨</span>
            <span style={{ color: '#f0b429', fontSize: '15px', fontWeight: 700, letterSpacing: '0.18em', fontFamily: 'sans-serif' }}>
              {label}
            </span>
          </div>
          <span style={{ color: '#f0b429', fontSize: '20px', fontFamily: "'Noto Naskh Arabic', 'Cairo', sans-serif", direction: 'rtl' }}>
            {arLabel}
          </span>
        </div>

        {/* Arabic text — full harakat, RTL, large */}
        {arabic && (
          <p style={{
            fontFamily: "'Noto Naskh Arabic', 'Amiri', serif",
            direction: 'rtl', textAlign: 'right',
            fontSize: arSize,
            color: '#ffffff', lineHeight: 2.1, fontWeight: 700,
            margin: '0 0 36px 0', padding: 0,
            unicodeBidi: 'embed',
          }}>
            {arabic}
          </p>
        )}

        {/* English */}
        <p style={{
          fontFamily: 'Georgia, serif',
          fontSize: enSize,
          color: 'rgba(255,255,255,0.88)', fontStyle: 'italic',
          lineHeight: 1.7, margin: '0 0 32px 0', padding: 0,
        }}>
          "{english}"
        </p>

        {/* Reference */}
        <p style={{
          fontFamily: 'sans-serif', fontSize: '17px',
          color: '#f0b429', fontWeight: 600, letterSpacing: '0.06em',
          margin: 0, padding: 0,
        }}>
          — {ref}
        </p>
      </div>

      {/* Footer */}
      <div style={{
        position: 'absolute', bottom: '42px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
      }}>
        <span style={{ color: 'rgba(240,180,41,0.75)', fontSize: '13px', letterSpacing: '0.24em', fontWeight: 700, fontFamily: 'sans-serif' }}>
          ✦  NOOR AL-YAQEEN  ✦
        </span>
        <span style={{ color: 'rgba(255,255,255,0.22)', fontSize: '11px', letterSpacing: '0.14em', fontFamily: 'sans-serif' }}>
          {SITE_HOST}
        </span>
      </div>
    </div>
  )
}
