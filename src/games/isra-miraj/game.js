import { PAGE, MODAL } from './markup'
import { STATIONS, MAX, VERSE, HEAVENS, OTHERS, ORD, PAIRS, PRAYERS, STORY, QUIZ } from './content'

const N = STATIONS.length
const KEY = 'isra-miraj-ar-v1'
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a }
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('')
const starsFor = (i, s) => s >= MAX[i] * .85 ? 3 : s >= MAX[i] * .6 ? 2 : 1
const starStr = n => '★'.repeat(n) + '☆'.repeat(3 - n)
const RANKS = [[0, 'مسافر صغير'], [300, 'رحّالة الليل'], [600, 'مستكشف النور'], [900, 'صاحب الهمّة'], [1150, 'نجم المعراج']]
const rankOf = t => RANKS.filter(r => t >= r[0]).pop()[1]
const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>"'`&\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20)

// Mounts the game into `root`. `board` is the shared leaderboard (or null). Returns a cleanup function.
export function mountGame(root, board) {
  root.innerHTML = PAGE
  const modal = document.createElement('div')
  modal.className = 'isra isra-modal'
  modal.id = 'isra-modal'
  modal.dir = 'rtl'
  modal.lang = 'ar'
  modal.setAttribute('role', 'dialog')
  modal.setAttribute('aria-modal', 'true')
  modal.setAttribute('aria-labelledby', 'mt')
  modal.innerHTML = MODAL
  document.body.appendChild(modal)

  const $ = id => root.querySelector('#' + id) || modal.querySelector('#' + id)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const disposers = []
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); disposers.push(() => el.removeEventListener(ev, fn, opt)) }
  let alive = true

  /* ── sky: drawn at ~20 fps (battery-friendly on phones), once when motion is reduced ── */
  const sky = root.querySelector('.isra-sky'), sx = sky.getContext('2d')
  let stars = [], raf = 0, last = 0
  function sizeSky() {
    sky.width = root.clientWidth; sky.height = root.clientHeight
    const n = Math.min(160, (sky.width * sky.height) / 9000 | 0)
    stars = Array.from({ length: n }, () => ({ x: Math.random() * sky.width, y: Math.random() * sky.height, r: Math.random() * 1.4 + .2, p: Math.random() * 6 }))
    paint(performance.now())
  }
  function paint(t) {
    const g = sx.createLinearGradient(0, 0, 0, sky.height); g.addColorStop(0, '#060a22'); g.addColorStop(1, '#141c4e')
    sx.fillStyle = g; sx.fillRect(0, 0, sky.width, sky.height)
    sx.fillStyle = '#fff6dc'
    for (const s of stars) { sx.globalAlpha = reduce ? .8 : .4 + .6 * Math.abs(Math.sin(s.p + t / 1400)); sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 7); sx.fill() }
    sx.globalAlpha = 1
  }
  function loop(t) { if (!alive) return; if (t - last > 50 && !document.hidden) { paint(t); last = t } raf = requestAnimationFrame(loop) }
  const ro = new ResizeObserver(() => sizeSky()); ro.observe(root)
  if (!reduce) raf = requestAnimationFrame(loop)

  /* ── sound + haptics ── */
  let ac = null, soundOn = true
  function tone(f, d = .12, type = 'sine', v = .12) {
    if (!soundOn) return
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d) } catch (e) {}
  }
  const buzz = ms => { if (soundOn) try { navigator.vibrate?.(ms) } catch (e) {} }
  const good = () => { tone(660); setTimeout(() => tone(990), 70) }
  const bad = () => { tone(180, .2, 'triangle', .08); buzz(60) }
  const win = () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .25), i * 130))
  on($('snd'), 'click', () => { soundOn = !soundOn; $('snd').setAttribute('aria-pressed', soundOn) })

  /* ── local storage: one record per player name on this device ── */
  let store = { players: {}, last: '' }
  try { store = JSON.parse(localStorage.getItem(KEY)) || store } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)) } catch (e) {} }
  let name = store.last && store.last !== 'ضيف' ? store.last : ''   // no playing as a nameless guest
  $('pname').value = name
  function me() {
    const k = (name || 'ضيف').toLowerCase()
    const p = store.players[k] || (store.players[k] = { name: name || 'ضيف', best: Array(N).fill(0) })
    if (!p.pid) p.pid = rid()                       // stable anonymous id for the shared board
    if (!Array.isArray(p.played)) p.played = p.best.map(Boolean)
    return p
  }
  const total = p => p.best.reduce((a, b) => a + b, 0)
  const doneCount = p => p.played.filter(Boolean).length

  function renderTop() {
    const p = me(), t = total(p)
    $('tot').textContent = t; $('done').textContent = doneCount(p) + ' من ' + N + ' محطات'
    $('rank').textContent = 'لقبك: ' + rankOf(t)
    root.querySelectorAll('.node').forEach((c, i) => c.classList.toggle('lit', !!p.played[i]))
    renderMap()
  }
  function renderMap() {
    const p = me()
    $('map').innerHTML = STATIONS.map((s, i) => `<li><button type="button" class="st${p.played[i] ? ' ok' : ''}" data-i="${i}"><span class="n" aria-hidden="true">${i + 1}</span><h3><span class="sr">المحطة ${i + 1}: </span>${s.t}</h3><p>${s.d}</p><span class="best">${p.played[i] ? `<span class="stars" aria-label="${starsFor(i, p.best[i])} من 3 نجوم">${starStr(starsFor(i, p.best[i]))}</span> أفضل نتيجة: ${p.best[i]}` : 'لم تُلعب بعد'}</span></button></li>`).join('')
  }
  on($('map'), 'click', e => { const b = e.target.closest('.st'); if (b && !needName()) openGame(+b.dataset.i) })
  on($('pform'), 'submit', e => { e.preventDefault(); setName(); if (needName()) return; const p = me(); const i = p.played.findIndex(v => !v); openGame(i < 0 ? 0 : i) })
  on($('pname'), 'change', setName)
  on($('pname'), 'input', () => { if (cleanName($('pname').value)) showNameError(false) })
  // A player must write a name before any station opens.
  function showNameError(on) {
    $('perr').hidden = !on
    $('pname').setAttribute('aria-invalid', on ? 'true' : 'false')
  }
  function needName() {
    if (name) return false
    showNameError(true)
    $('pname').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    $('pname').focus({ preventScroll: true })
    return true
  }
  function setName() {
    const n = cleanName($('pname').value)
    $('pname').value = n
    if (!n) return
    name = n; showNameError(false)
    store.last = name; me().name = name; save()
    renderTop(); renderBoard(); queuePush()
  }

  /* ── leaderboard ── */
  let global = [], tab = 'G', gState = board ? 'loading' : 'off', myRowIds = new Set()
  on($('tabG'), 'click', () => { tab = 'G'; renderBoard() })
  on($('tabL'), 'click', () => { tab = 'L'; renderBoard() })
  function renderBoard() {
    $('tabG').setAttribute('aria-pressed', tab === 'G'); $('tabL').setAttribute('aria-pressed', tab === 'L')
    let rows
    if (tab === 'G' && gState === 'ok') rows = global.map(r => ({ n: r.name, s: r.total, d: r.done, me: myRowIds.has(r.id) }))
    else rows = Object.values(store.players).map(p => ({ n: p.name, s: total(p), d: (p.played || p.best.map(Boolean)).filter(Boolean).length, me: p === me() })).filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 20)
    $('lb').innerHTML = rows.length
      ? rows.map((r, i) => `<li${r.me ? ' class="me"' : ''}><span class="r">${i + 1}</span><span class="nm">${esc(r.n)}${r.me ? ' <small>(أنت)</small>' : ''} <small>· ${Number(r.d) || 0}/${N}</small></span><span class="sc">${Number(r.s) || 0}</span></li>`).join('')
      : '<li><span></span><span class="nm">لا توجد نتائج بعد. كن أول اللاعبين!</span><span></span></li>'
    $('lbnote').textContent = tab === 'L' ? 'نتائج كل من لعب على هذا الجهاز. ليتناوب اللاعبون: غيّر الاسم في الأعلى لكل لاعب.'
      : gState === 'ok' ? 'لوحة مشتركة بين كل من يفتح اللعبة، وتُحفظ أفضل نتيجة لك تلقائيًا.'
      : gState === 'loading' ? 'جارٍ تحميل اللوحة المشتركة…'
      : 'اللوحة المشتركة غير متاحة الآن، لذلك تظهر نتائج هذا الجهاز.'
  }
  async function refresh() {
    if (!board || !alive) return
    try { global = await board.top(20); gState = 'ok' } catch (e) { if (gState !== 'ok') gState = 'off' }
    if (alive) renderBoard()
  }
  // Pushes every local player whose best total is above what was last sent; retries when rate-limited.
  let pushTimer = 0, pushing = false
  function queuePush(delay = 400) { if (!board) return; clearTimeout(pushTimer); pushTimer = setTimeout(push, delay) }
  async function push() {
    if (pushing || !alive) return
    pushing = true
    try {
      for (const p of Object.values(store.players)) {
        const t = total(p)
        if (t <= 0 || p.name === 'ضيف' || (p.sent >= t && p.sentName === p.name)) continue
        try {
          const id = await board.submit({ playerKey: p.pid, name: p.name, total: t, done: doneCount(p) })
          if (id) { p.rowId = id; myRowIds.add(id) }
          p.sent = t; p.sentName = p.name; save()
        } catch (e) {
          if (/too many players/.test(e?.message)) continue    // this player is refused: go on with the next
          queuePush(8000); break    // rate limit or offline: try again shortly
        }
      }
    } finally { pushing = false }
    refresh()
  }
  Object.values(store.players).forEach(p => p.rowId && myRowIds.add(p.rowId))
  let poll = 0
  if (board) { refresh().then(() => queuePush(0)); poll = setInterval(() => { if (!document.hidden) refresh() }, 30000) }

  /* ── game shell ── */
  let cur = -1, cleanup = null, opener = null
  const stage = $('stage'), page = root
  function setScore(v) { $('ms').textContent = Math.max(0, Math.round(v)) }
  function setX(t) { $('mx').textContent = t; $('mx').style.display = t ? '' : 'none' }
  function say(t) { $('live').textContent = t }
  function openGame(i) {
    if (cleanup) cleanup()
    if (!modal.classList.contains('on')) {
      opener = document.activeElement
      modal.classList.add('on'); document.body.style.overflow = 'hidden'
      document.getElementById('root')?.setAttribute('inert', '')
    }
    cur = i
    $('mt').textContent = (i + 1) + '. ' + STATIONS[i].t
    setScore(0); setX(''); stage.innerHTML = ''
    modal.scrollTop = 0
    cleanup = GAMES[i](stage, finish) || null
    if (!stage.contains(document.activeElement)) $('mt').focus()
  }
  function closeGame() {
    if (cleanup) cleanup(); cleanup = null
    modal.classList.remove('on'); document.body.style.overflow = ''
    document.getElementById('root')?.removeAttribute('inert')
    renderTop()
    const back = page.querySelector(`.st[data-i="${cur}"]`) || opener
    back?.focus?.()
  }
  on($('close'), 'click', closeGame)
  on(document, 'keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) closeGame() })
  function finish(final) {
    if (cleanup) { cleanup(); cleanup = null }
    final = Math.min(MAX[cur], Math.max(0, Math.round(final))); setScore(final); setX(''); win()
    const p = me(), prev = p.best[cur], first = !p.played[cur], rec = final > prev
    const wasAll = p.played.every(Boolean)
    if (rec) p.best[cur] = final
    p.played[cur] = true
    const allNow = p.played.every(Boolean)
    confetti()
    save(); renderTop(); renderBoard(); queuePush(0)
    const next = cur < N - 1, c = cur
    const msg = rec ? (prev ? 'أفضل نتيجة جديدة لك!' : 'حُفظت نتيجتك') : first ? 'حُفظت نتيجتك. جرّب مرة أخرى لتحسينها!' : 'أفضل نتيجة لك هنا: ' + prev
    stage.innerHTML = `<div class="result"><div style="color:var(--mute)">أتممت المحطة ${c + 1}</div><div class="bigstars" aria-label="${starsFor(c, final)} من 3 نجوم">${starStr(starsFor(c, final))}</div><div class="big">${final}</div><div style="color:var(--teal);font-weight:700;margin-top:8px">${msg}</div><p>${STATIONS[c].f}</p><p>مجموع نقاط الرحلة: <b style="color:var(--gold)">${total(p)}</b> · لقبك: <b style="color:var(--gold)">${rankOf(total(p))}</b></p><div class="row">${allNow ? '<button type="button" class="btn" id="cert">🏅 شهادة الرحلة</button>' : ''}${next ? '<button type="button" class="btn" id="nx">المحطة التالية</button>' : '<button type="button" class="btn" id="bd">عرض أعلى النتائج</button>'}<button type="button" class="btn2" id="rp">العب مرة أخرى</button><button type="button" class="btn2" id="mp">المحطات</button></div></div>`
    say('أتممت المحطة ' + (c + 1) + '. نتيجتك ' + final + '. ' + msg)
    if (next) $('nx').onclick = () => openGame(c + 1)
    else $('bd').onclick = () => { closeGame(); root.querySelector('#isra-board').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('tabG').focus() }
    $('rp').onclick = () => openGame(c); $('mp').onclick = closeGame
    if (allNow) $('cert').onclick = showCert
    if (allNow && !wasAll) setTimeout(() => { if (alive && stage.querySelector('#cert')) showCert() }, 1800)
    ;($('nx') || $('bd')).focus()
  }
  function confetti() {
    if (reduce) return
    const cv = document.createElement('canvas'); cv.className = 'confetti'; cv.setAttribute('aria-hidden', 'true')
    cv.width = innerWidth; cv.height = innerHeight; modal.appendChild(cv)
    const cx = cv.getContext('2d'), cols = ['#f2c14e', '#fff6cf', '#3fd2c4', '#ff9ec7', '#9ad0ff']
    const ps = Array.from({ length: 90 }, () => ({ x: cv.width / 2, y: cv.height * .35, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, s: Math.random() * 6 + 4, r: Math.random() * 6, c: cols[Math.random() * cols.length | 0], star: Math.random() < .4 }))
    let f = 0
    ;(function step() {
      if (!alive || f++ > 110) { cv.remove(); return }
      cx.clearRect(0, 0, cv.width, cv.height)
      for (const q of ps) {
        q.vy += .25; q.x += q.vx; q.y += q.vy; q.r += .1
        cx.save(); cx.translate(q.x, q.y); cx.rotate(q.r); cx.fillStyle = q.c; cx.globalAlpha = Math.max(0, 1 - f / 110)
        if (q.star) { cx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? q.s / 2.4 : q.s; cx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } cx.fill() }
        else cx.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2)
        cx.restore()
      }
      requestAnimationFrame(step)
    })()
  }
  // Floating "+N" over the button that was tapped.
  function pop(b, text, ok = true) {
    if (!b || reduce) return
    const r = b.getBoundingClientRect(), s = document.createElement('span')
    s.className = 'popup' + (ok ? '' : ' neg'); s.textContent = text; s.setAttribute('aria-hidden', 'true')
    s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top) + 'px'
    modal.appendChild(s); setTimeout(() => s.remove(), 900)
  }
  function showCert() {
    const p = me(), t = total(p), st = STATIONS.reduce((a, _, i) => a + (p.played[i] ? starsFor(i, p.best[i]) : 0), 0)
    const date = new Date().toLocaleDateString('ar', { dateStyle: 'long' })
    $('mt').textContent = 'شهادة الرحلة'; setScore(t); setX('')
    stage.innerHTML = `<div class="cert"><div class="cert-in">
      <div class="cert-moon" aria-hidden="true">☾</div>
      <p class="cert-k">شهادة إتمام</p>
      <h3>رحلة الإسراء والمعراج</h3>
      <p>تمنح «نور اليقين» هذه الشهادة إلى</p>
      <p class="cert-name">${esc(p.name)}</p>
      <p>لإتمام المحطات الست بنجاح، بمجموع <b>${t}</b> نقطة و<b>${st}</b> نجمة من 18، مع لقب</p>
      <p class="cert-rank">${rankOf(t)}</p>
      <p class="q cert-v">﴿سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا﴾</p>
      <p class="cert-d">${date}</p>
    </div></div>
    <p class="intro" style="text-align:center;margin-top:12px">التقط صورة للشاشة واحتفظ بشهادتك، أو العب المحطات من جديد لتجمع نجومًا أكثر!</p>
    <div class="row"><button type="button" class="btn" id="cb">عرض أعلى النتائج</button><button type="button" class="btn2" id="cm">المحطات</button></div>`
    say('شهادة إتمام رحلة الإسراء والمعراج باسم ' + p.name)
    $('cb').onclick = () => { closeGame(); root.querySelector('#isra-board').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); $('tabG').focus() }
    $('cm').onclick = closeGame; $('cb').focus(); win()
  }
  // Countdown: calls tick(left) every second, end() at 0. Returns a stop function (safe to call twice).
  function timer(sec, tick, end) { let left = sec; tick(left); const id = setInterval(() => { left--; tick(left); if (left <= 0) { clearInterval(id); end() } }, 1000); return () => clearInterval(id) }
  function startBtn(el, html, label, go) {
    el.innerHTML = html + `<div class="row"><button type="button" class="btn" id="sb">${label}</button></div>`
    const b = $('sb'); b.focus()
    b.onclick = () => { b.onclick = null; el.innerHTML = ''; go() }
  }
  const secs = n => n + ' ث'
  function shakeIt(b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake') }
  const fbHtml = '<div class="fb" id="fb" role="status"></div>'

  /* 1. verse */
  function g1(el, done) {
    let stop = () => {}, to = 0
    startBtn(el, '<p class="intro">اضغط على أجزاء الآية الأولى من سورة الإسراء بالترتيب الصحيح. لكل جزء صحيح +25، ولكل خطأ −10، ومكافأة سرعة تصل إلى +50 (لديك 60 ثانية).</p>', 'ابدأ', run)
    function run() {
      let n = 0, pts = 0, left = 60, over = false
      el.innerHTML = `<div class="verse" id="vs" aria-live="polite"></div><div class="chips" id="vc"></div>${fbHtml}`
      $('vc').innerHTML = shuf(VERSE.map((v, i) => ({ v, i }))).map(o => `<button type="button" class="chip" data-i="${o.i}">${o.v}</button>`).join('')
      $('vc').querySelector('button').focus()
      $('vc').onclick = e => {
        const b = e.target.closest('.chip'); if (!b || over) return
        if (+b.dataset.i === n) {
          good(); pop(b, '+25'); b.remove(); n++; pts += 25; $('vs').textContent = VERSE.slice(0, n).join(' '); setScore(pts)
          $('vc').querySelector('button')?.focus()
          if (n === VERSE.length) { over = true; stop(); const bonus = Math.round(left * 50 / 60); $('fb').textContent = 'أحسنت! أكملت الآية. مكافأة السرعة +' + bonus; to = setTimeout(() => done(pts + bonus), 2400) }
        } else { bad(); pop(b, '−10', false); pts = Math.max(0, pts - 10); setScore(pts); shakeIt(b) }
      }
      stop = timer(60, l => { left = l; setX(secs(l)) }, () => { over = true; done(pts) })
    }
    return () => { stop(); clearTimeout(to) }
  }

  /* 2. seven heavens */
  function g2(el, done) {
    let stop = () => {}, to = 0
    startBtn(el, '<p class="intro">اصعد السماوات السبع. في كل سماء اختر النبي الذي لقيه النبي ﷺ فيها. لكل إجابة صحيحة +20، ومكافأة سرعة حتى +10. لديك 10 ثوانٍ لكل سماء.</p>', 'اصعد', () => ask(0, 0))
    function ask(h, pts) {
      if (h === 7) { done(pts); return }
      const ans = HEAVENS[h][0], opts = shuf([ans, ...shuf(HEAVENS.map(x => x[0]).filter(x => x !== ans).concat(OTHERS)).slice(0, 3)])
      el.innerHTML = `<div class="tower" aria-hidden="true">${HEAVENS.map((_, i) => `<span class="${i <= h ? 'on' : ''}"></span>`).join('')}</div><h3 style="font-size:24px">السماء ${ORD[h]}: مَن لقي فيها؟</h3><div class="opts" id="op">${opts.map(o => `<button type="button" class="opt" data-a="${esc(o)}">${o}</button>`).join('')}</div>${fbHtml}`
      $('op').querySelector('button').focus()
      let left = 10, answered = false
      stop = timer(10, l => { left = l; setX(secs(l)) }, () => pick(null))
      $('op').onclick = e => { const b = e.target.closest('.opt'); if (b) pick(b) }
      function pick(b) {
        if (answered) return; answered = true; stop()
        const ok = !!b && b.dataset.a === ans
        ;[...$('op').children].forEach(x => { x.disabled = true; if (x.dataset.a === ans) x.classList.add('good'); else if (x === b) x.classList.add('bad') })
        if (ok) { good(); pop(b, '+' + (20 + left)); pts += 20 + left } else bad()
        setScore(pts)
        $('fb').textContent = (ok ? 'إجابة صحيحة! ' : (b ? 'الإجابة: ' : 'انتهى الوقت. الإجابة: ') + ans + '. ') + HEAVENS[h][1]
        to = setTimeout(() => ask(h + 1, pts), 2200)
      }
    }
    return () => { stop(); clearTimeout(to) }
  }

  /* 3. memory */
  function g3(el, done) {
    let stop = () => {}, to = 0
    startBtn(el, '<p class="intro">ستظهر لك كل البطاقات لمدة ثانيتين: احفظ أماكنها! ثم اقلب بطاقتين في كل مرة وطابق كل كلمة بمعناها. كلما قلّت المحاولات والوقت ارتفعت نتيجتك (حتى 200).</p>', 'ابدأ', run)
    function run() {
      const deck = shuf(PAIRS.flatMap((p, i) => [{ t: p[0], i }, { t: p[1], i }]))
      let open = [], moves = 0, found = 0, sec = 0, lock = true
      const hide = (b) => { b.classList.remove('up'); b.textContent = ''; b.setAttribute('aria-label', 'بطاقة مقلوبة رقم ' + (+b.dataset.k + 1)) }
      el.innerHTML = `<div class="cards" id="cs">${deck.map((d, k) => `<button type="button" class="cd up" data-k="${k}">${esc(d.t)}</button>`).join('')}</div>${fbHtml}`
      setX('احفظ البطاقات…')
      to = setTimeout(() => {
        [...$('cs').children].forEach(hide); lock = false; setX('0 ث · 0 محاولات')
        $('cs').firstElementChild.focus()
        const id = setInterval(() => { sec++; setX(sec + ' ث · ' + moves + ' محاولات') }, 1000); stop = () => clearInterval(id)
      }, 2000)
      $('cs').onclick = e => {
        const b = e.target.closest('.cd'); if (!b || lock || b.classList.contains('up') || b.classList.contains('m')) return
        const d = deck[+b.dataset.k]; b.classList.add('up'); b.textContent = d.t; b.removeAttribute('aria-label'); open.push([b, d]); tone(440, .06)
        if (open.length === 2) {
          moves++; const [[b1, d1], [b2, d2]] = open; open = []
          if (d1.i === d2.i) {
            b1.classList.add('m'); b2.classList.add('m'); b1.disabled = b2.disabled = true; found++; good(); pop(b2, '✓'); setScore(found * 20)
            $('fb').textContent = 'تطابق صحيح: ' + PAIRS[d1.i][0] + ' — ' + PAIRS[d1.i][1]
            if (found === PAIRS.length) { lock = true; stop(); to = setTimeout(() => done(Math.max(40, 200 - Math.max(0, moves - 6) * 8 - Math.max(0, sec - 20))), 700) }
          } else { lock = true; to = setTimeout(() => { hide(b1); hide(b2); lock = false }, 900) }
        }
        setX(sec + ' ث · ' + moves + ' محاولات')
      }
    }
    return () => { stop(); clearTimeout(to) }
  }

  /* 4. gift of salah */
  function g4(el, done) {
    let stop = () => {}, to = 0, id = 0
    el.innerHTML = '<p class="intro">فُرضت الصلاة أولًا خمسين صلاة في اليوم والليلة، فأشار موسى عليه السلام على النبي ﷺ أن يرجع ويسأل ربه التخفيف، فما زال يرجع حتى صارت…</p><div class="result"><div class="big" id="cnt" aria-hidden="true">50</div></div>'
    let n = 50
    id = setInterval(() => {
      n -= 5; $('cnt').textContent = n; $('cnt').classList.remove('tick'); void $('cnt').offsetWidth; $('cnt').classList.add('tick'); tone(300 + (50 - n) * 10, .08)
      if (n <= 5) { clearInterval(id); to = setTimeout(() => startBtn(el, '<div class="result"><div class="big">5</div><p>خمس صلوات بأجر خمسين. في الجولة الأولى رتّب الصلوات بحسب أوقاتها خلال اليوم (+20 لكل صلاة صحيحة)، وفي الجولة الثانية اختر عدد ركعات الفرض لكل صلاة (+15). لكل خطأ −10، والوقت المتبقي مكافأة (90 ثانية).</p></div>', 'ابدأ', run), 800) }
    }, reduce ? 120 : 350)
    function run() {
      let pts = 0, left = 90, k = 0, over = false
      stop = timer(90, l => { left = l; setX(secs(l)) }, () => { over = true; done(pts) })
      el.innerHTML = `<h3 style="font-size:22px;margin-bottom:10px">الجولة الأولى: رتّب الصلوات من الفجر إلى الليل</h3><div class="day" id="day">${PRAYERS.map(p => `<div class="slot"><span>${p[1]}</span></div>`).join('')}</div><div class="opts" id="op">${shuf(PRAYERS.map((p, i) => ({ p, i }))).map(o => `<button type="button" class="opt" data-i="${o.i}">صلاة ${o.p[0]}</button>`).join('')}</div>${fbHtml}`
      $('op').querySelector('button').focus()
      $('op').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || over) return
        if (+b.dataset.i === k) {
          good(); pop(b, '+20'); const s = $('day').children[k]; s.classList.add('f'); s.innerHTML = `<b>${PRAYERS[k][0]}</b><span>${PRAYERS[k][1]}</span>`; b.remove(); k++; pts += 20; setScore(pts)
          $('op').querySelector('button')?.focus()
          if (k === 5) { over = true; $('fb').textContent = 'أحسنت! انتقل إلى الجولة الثانية…'; to = setTimeout(round2, 1300) }
        } else { bad(); pop(b, '−10', false); pts = Math.max(0, pts - 10); setScore(pts); shakeIt(b) }
      }
      function round2() {
        const order = shuf([0, 1, 2, 3, 4]); let j = 0; ask()
        function ask() {
          if (j === 5) { stop(); done(pts + left); return }
          const p = PRAYERS[order[j]]; let answered = false
          const label = r => r === 2 ? 'ركعتان' : r === 3 ? 'ثلاث ركعات' : 'أربع ركعات'
          el.innerHTML = `<h3 style="font-size:22px">الجولة الثانية: كم ركعةً فرضُ صلاة ${p[0]}؟</h3><p class="intro">${j + 1} من 5</p><div class="opts" id="op">${[2, 3, 4].map(r => `<button type="button" class="opt" data-r="${r}" style="text-align:center;font-size:20px">${label(r)}</button>`).join('')}</div>${fbHtml}`
          $('op').querySelector('button').focus()
          $('op').onclick = e => {
            const b = e.target.closest('.opt'); if (!b || answered) return; answered = true
            const ok = +b.dataset.r === p[2]
            ;[...$('op').children].forEach(x => { x.disabled = true; if (+x.dataset.r === p[2]) x.classList.add('good'); else if (x === b) x.classList.add('bad') })
            if (ok) { good(); pop(b, '+15'); pts += 15 } else { bad(); pop(b, '−10', false); pts = Math.max(0, pts - 10) }
            setScore(pts)
            $('fb').textContent = ok ? 'إجابة صحيحة!' : 'فرض صلاة ' + p[0] + ': ' + label(p[2]) + '.'
            j++; to = setTimeout(ask, 1400)
          }
        }
      }
    }
    return () => { clearInterval(id); stop(); clearTimeout(to) }
  }

  /* 5. story order */
  function g5(el, done) {
    let stop = () => {}, to = 0
    startBtn(el, '<p class="intro">اضغط على الأحداث بالترتيب الذي وقعت به. لكل خطوة صحيحة +20، ولكل خطأ −10، والوقت المتبقي مكافأة (90 ثانية).</p>', 'ابدأ', run)
    function run() {
      let n = 0, pts = 0, left = 90, over = false
      el.innerHTML = `<ol class="tl" id="tl"></ol><div class="opts" id="op">${shuf(STORY.map((s, i) => ({ s, i }))).map(o => `<button type="button" class="opt" data-i="${o.i}">${o.s}</button>`).join('')}</div>${fbHtml}`
      $('op').querySelector('button').focus()
      $('op').onclick = e => {
        const b = e.target.closest('.opt'); if (!b || over) return
        if (+b.dataset.i === n) {
          good(); pop(b, '+20'); const li = document.createElement('li'); li.textContent = STORY[n]; $('tl').appendChild(li); b.remove(); n++; pts += 20; setScore(pts)
          $('op').querySelector('button')?.focus()
          if (n === STORY.length) { over = true; stop(); $('fb').textContent = 'أحسنت! مكافأة الوقت +' + left; to = setTimeout(() => done(pts + left), 1500) }
        } else { bad(); pop(b, '−10', false); pts = Math.max(0, pts - 10); setScore(pts); shakeIt(b) }
      }
      stop = timer(90, l => { left = l; setX(secs(l)) }, () => { over = true; done(pts) })
    }
    return () => { stop(); clearTimeout(to) }
  }

  /* 6. quiz */
  function g6(el, done) {
    let stop = () => {}, to = 0
    const qs = shuf(QUIZ).slice(0, 10)
    startBtn(el, '<p class="intro">10 أسئلة، ولكل سؤال 12 ثانية. لكل إجابة صحيحة +15، ومكافأة سرعة حتى +12، و+5 إضافية لكل إجابة صحيحة تأتي بعد إجابة صحيحة.</p>', 'ابدأ المسابقة', () => ask(0, 0, 0))
    function ask(i, pts, streak) {
      if (i === qs.length) { done(pts); return }
      const [q, o] = qs[i], ans = o[0]
      el.innerHTML = `<div style="color:var(--mute)">السؤال ${i + 1} من ${qs.length}${streak > 1 ? ' · ' + streak + ' إجابات متتالية' : ''}</div><h3 style="font-size:clamp(20px,3.5vw,28px);margin-top:6px">${q}</h3><div class="opts" id="op">${shuf(o).map(a => `<button type="button" class="opt" data-a="${esc(a)}">${a}</button>`).join('')}</div>${fbHtml}`
      $('op').querySelector('button').focus()
      let left = 12, answered = false
      stop = timer(12, l => { left = l; setX(secs(l)) }, () => pick(null))
      $('op').onclick = e => { const b = e.target.closest('.opt'); if (b) pick(b) }
      function pick(b) {
        if (answered) return; answered = true; stop()
        const ok = !!b && b.dataset.a === ans
        ;[...$('op').children].forEach(x => { x.disabled = true; if (x.dataset.a === ans) x.classList.add('good'); else if (x === b) x.classList.add('bad') })
        if (ok) { streak++; const g = 15 + left + (streak > 1 ? 5 : 0); pts += g; pop(b, '+' + g); good() } else { streak = 0; bad() }
        setScore(pts)
        $('fb').textContent = ok ? 'إجابة صحيحة!' : (b ? '' : 'انتهى الوقت. ') + 'الإجابة الصحيحة: ' + ans
        to = setTimeout(() => ask(i + 1, pts, streak), 1600)
      }
    }
    return () => { stop(); clearTimeout(to) }
  }
  const GAMES = [g1, g2, g3, g4, g5, g6]

  renderTop(); renderBoard()

  return () => {
    alive = false
    if (cleanup) cleanup()
    clearTimeout(pushTimer); clearInterval(poll); cancelAnimationFrame(raf); ro.disconnect()
    disposers.forEach(f => f())
    document.body.style.overflow = ''
    document.getElementById('root')?.removeAttribute('inert')
    modal.remove()
    try { ac?.close() } catch (e) {}
  }
}
