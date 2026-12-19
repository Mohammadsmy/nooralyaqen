// Hero illustration: the night journey from the Kaaba to al-Aqsa, then up through the seven heavens.
// No person or creature is drawn. The six .node circles sit on the path and light up as stations are played.
const TWINKLE = [
  [40, 140, 1.6, 0], [150, 40, 1.3, 1.2], [230, 110, 1.8, 2.1], [300, 60, 1.2, .6], [520, 150, 1.5, 1.8],
  [575, 60, 1.2, 2.6], [250, 170, 1.1, 3.1], [330, 140, 1.5, 1.5], [560, 230, 1.3, .3], [190, 200, 1.2, 2.4],
  [70, 230, 1.1, 1], [360, 30, 1.6, 2.9],
]
const tw = TWINKLE.map(([x, y, r, d]) => `<circle class="tw" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${d}s"/>`).join('')
const HEAVENS = [24, 42, 60, 78, 96, 114, 132]
  .map((r, i) => `<circle cx="438" cy="58" r="${r}" stroke-opacity="${(.75 - i * .08).toFixed(2)}" stroke-width="${(2.2 - i * .2).toFixed(1)}"/>`).join('')
// Rows of arches on the Dome of the Rock's drum and walls.
const arches = (x0, y, n, w, h) => Array.from({ length: n }, (_, i) => `<path d="M${x0 + i * w + 2} ${y + h}v-${h * .55}a${w / 2 - 2} ${w / 2 - 2} 0 0 1 ${w - 4} 0v${h * .55}z"/>`).join('')

export const ART = `
<svg viewBox="0 0 600 460" role="img" aria-label="لوحة ليلية: هلال ونجوم، وطريق من نور يمتد من الكعبة في مكة إلى قبة الصخرة في بيت المقدس، ثم يصعد عبر سبع سماوات مضيئة. ست نقاط على الطريق تضيء كلما أتممت محطة.">
  <defs>
    <linearGradient id="ia-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#070b2a"/><stop offset=".55" stop-color="#16206b"/><stop offset="1" stop-color="#3a2a6e"/>
    </linearGradient>
    <radialGradient id="ia-heaven" cx="438" cy="58" r="150" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff6cf" stop-opacity=".95"/><stop offset=".18" stop-color="#f2c14e" stop-opacity=".45"/><stop offset=".6" stop-color="#7d6bd6" stop-opacity=".12"/><stop offset="1" stop-color="#7d6bd6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ia-moonglow"><stop offset="0" stop-color="#fff6cf" stop-opacity=".55"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient>
    <linearGradient id="ia-path" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f2c14e" stop-opacity=".35"/><stop offset=".6" stop-color="#ffe6a0"/><stop offset="1" stop-color="#ffffff"/></linearGradient>
    <linearGradient id="ia-dome" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8801f"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#c98d22"/></linearGradient>
    <linearGradient id="ia-tiles" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f7be0"/><stop offset="1" stop-color="#1f3f9e"/></linearGradient>
    <linearGradient id="ia-hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2466"/><stop offset="1" stop-color="#15123d"/></linearGradient>
    <linearGradient id="ia-hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1850"/><stop offset="1" stop-color="#0b0a26"/></linearGradient>
    <pattern id="ia-star8" width="46" height="46" patternUnits="userSpaceOnUse">
      <path d="M23 7l4.6 11.4L39 23l-11.4 4.6L23 39l-4.6-11.4L7 23l11.4-4.6z" fill="none" stroke="#f2c14e" stroke-width=".8"/>
      <rect x="14" y="14" width="18" height="18" transform="rotate(45 23 23)" fill="none" stroke="#f2c14e" stroke-width=".6"/>
    </pattern>
    <filter id="ia-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="ia-soft"><feGaussianBlur stdDeviation="10"/></filter>
    <clipPath id="ia-frame"><rect width="600" height="460" rx="28"/></clipPath>
  </defs>

  <g clip-path="url(#ia-frame)">
    <rect width="600" height="460" fill="url(#ia-sky)"/>
    <rect width="600" height="300" fill="url(#ia-star8)" opacity=".07"/>

    <!-- seven heavens -->
    <circle cx="438" cy="58" r="150" fill="url(#ia-heaven)"/>
    <g fill="none" stroke="#f6dc8e">${HEAVENS}</g>
    <g class="ia-rays" stroke="#fff6cf" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round">
      <path d="M438 20v-14M470 30l9-10M406 30l-9-10M478 58h14M398 58h-14M470 86l9 10M406 86l-9 10"/>
    </g>
    <circle cx="438" cy="58" r="9" fill="#fffbe8" filter="url(#ia-glow)"/>

    <!-- crescent -->
    <circle cx="92" cy="74" r="60" fill="url(#ia-moonglow)"/>
    <path d="M100 34a42 42 0 1 0 30 70a34 34 0 1 1-30-70z" fill="#fff3cc" filter="url(#ia-glow)"/>

    <!-- stars -->
    <g fill="#fff6dc">${tw}</g>

    <!-- soft clouds -->
    <g fill="#8f86e0" opacity=".16" filter="url(#ia-soft)">
      <ellipse cx="200" cy="300" rx="140" ry="22"/><ellipse cx="480" cy="250" rx="110" ry="16"/>
    </g>

    <!-- far hills and the mountains of Makkah -->
    <path d="M0 330 L40 300 L80 318 L120 280 L170 316 L220 296 L270 330 L340 312 L400 330 L470 306 L540 322 L600 300 V460 H0z" fill="url(#ia-hill1)"/>

    <!-- Masjid al-Haram minarets -->
    <g fill="#e9dcc0">
      <rect x="60" y="300" width="6" height="56"/><path d="M58 300h10l-5-14z"/>
      <rect x="184" y="296" width="6" height="60"/><path d="M182 296h10l-5-14z"/>
      <rect x="44" y="330" width="166" height="26" rx="2" fill="#d8cbaa"/>
      <g fill="#b4a37f">${arches(50, 336, 10, 15.6, 18)}</g>
    </g>
    <circle cx="63" cy="283" r="2" fill="#f2c14e"/><circle cx="187" cy="279" r="2" fill="#f2c14e"/>

    <!-- the Kaaba -->
    <g transform="translate(96 312)">
      <ellipse cx="34" cy="52" rx="56" ry="9" fill="#f2c14e" opacity=".22" filter="url(#ia-soft)"/>
      <path d="M0 10 L44 0 L68 10 L24 20z" fill="#2b2b36"/>
      <path d="M0 10 L24 20 V60 L0 50z" fill="#121218"/>
      <path d="M24 20 L68 10 V50 L24 60z" fill="#1b1b24"/>
      <path d="M0 18 L24 28 V33 L0 23z" fill="#e7b745"/>
      <path d="M24 28 L68 18 V23 L24 33z" fill="#f2c14e"/>
      <path d="M44 38 l10 -2.3 v16 l-10 2.3z" fill="#d9a63a"/>
    </g>

    <!-- near ground -->
    <path d="M0 380 Q 150 350 300 376 T 600 368 V460 H0z" fill="url(#ia-hill2)"/>

    <!-- Dome of the Rock -->
    <g transform="translate(372 270)">
      <ellipse cx="68" cy="112" rx="96" ry="12" fill="#f2c14e" opacity=".18" filter="url(#ia-soft)"/>
      <rect x="0" y="58" width="136" height="50" fill="url(#ia-tiles)"/>
      <rect x="0" y="58" width="136" height="6" fill="#e9e2cf"/>
      <g fill="#122a6e">${arches(4, 70, 8, 16, 30)}</g>
      <rect x="0" y="104" width="136" height="6" fill="#e9e2cf"/>
      <rect x="26" y="34" width="84" height="26" fill="url(#ia-tiles)"/>
      <rect x="26" y="34" width="84" height="4" fill="#e9e2cf"/>
      <g fill="#122a6e">${arches(30, 40, 5, 15.2, 18)}</g>
      <path d="M24 36 C 24 -10, 112 -10, 112 36z" fill="url(#ia-dome)" filter="url(#ia-glow)"/>
      <path d="M44 20 C 50 4, 62 -2, 70 -3" stroke="#fff6cf" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>
      <rect x="66" y="-14" width="4" height="12" fill="#f2c14e"/>
      <path d="M68 -26 a6 6 0 1 0 5 9 a4.6 4.6 0 1 1 -5 -9z" fill="#f2c14e"/>
    </g>

    <!-- path of light -->
    <path d="M130 318 C 210 200, 360 200, 440 266 C 480 210, 400 150, 438 58" fill="none" stroke="#f2c14e" stroke-opacity=".25" stroke-width="14" stroke-linecap="round" filter="url(#ia-soft)"/>
    <path class="isra-path" d="M130 318 C 210 200, 360 200, 440 266 C 480 210, 400 150, 438 58" fill="none" stroke="url(#ia-path)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="10 9"/>
    <path class="ia-spark" d="M130 318 C 210 200, 360 200, 440 266 C 480 210, 400 150, 438 58" fill="none" stroke="#fffbe8" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 60"/>

    <!-- station lights -->
    <g class="nodes">
      <circle class="node" cx="185" cy="261" r="9"/><circle class="node" cx="285" cy="223" r="9"/><circle class="node" cx="385" cy="235" r="9"/>
      <circle class="node" cx="451" cy="223" r="9"/><circle class="node" cx="434" cy="155" r="9"/><circle class="node" cx="428" cy="97" r="9"/>
    </g>

    <!-- labels -->
    <g font-family="Readex Pro, sans-serif" font-size="17" text-anchor="middle" fill="#fff6dc">
      <text x="128" y="414">مكة المكرمة</text>
      <text x="440" y="414">بيت المقدس</text>
      <text x="520" y="190" font-size="15" fill="#f6dc8e">السماوات السبع</text>
    </g>
  </g>
  <rect x="1" y="1" width="598" height="458" rx="27" fill="none" stroke="#f2c14e" stroke-opacity=".35" stroke-width="2"/>
</svg>
`
