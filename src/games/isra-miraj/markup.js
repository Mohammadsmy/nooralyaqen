// Static page markup (Arabic, RTL). Dynamic parts are filled by game.js.
export const PAGE = `
<canvas class="isra-sky" aria-hidden="true"></canvas>
<header class="wrap hero">
  <div>
    <p class="t">الإسراء والمعراج</p>
    <h1>رحلة في ست محطات</h1>
    <p>سِر مع محطات رحلة الإسراء والمعراج، من المسجد الحرام إلى المسجد الأقصى ثم إلى السماوات العلا. في كل محطة لعبة تختبر فهمك، وتجمع فيها النقاط والنجوم، وتضيء طريق الرحلة محطةً بعد محطة. أكمل الست لتنال شهادة الرحلة!</p>
    <form class="player" id="pform" novalidate>
      <label for="pname" class="sr">اسمك</label>
      <input id="pname" maxlength="20" placeholder="اكتب اسمك" autocomplete="nickname" enterkeyhint="go">
      <button class="btn" id="go">ابدأ الرحلة</button>
    </form>
    <div class="total"><span>نقاط الرحلة</span><b id="tot">0</b><span id="done" style="color:var(--mute)">0 من 6 محطات</span><span id="rank" class="rank"></span></div>
  </div>
  <div class="art">
    <svg viewBox="0 0 600 440" role="img" aria-label="طريق من نور يمتد من الكعبة في مكة إلى القبة الذهبية في بيت المقدس، ثم يصعد عبر سبع دوائر ترمز إلى السماوات السبع">
      <defs>
        <linearGradient id="isra-lg" x1="0" x2="1"><stop offset="0" stop-color="#f2c14e" stop-opacity=".1"/><stop offset="1" stop-color="#fff6cf"/></linearGradient>
        <radialGradient id="isra-glow"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#f2c14e" stop-opacity="0"/></radialGradient>
      </defs>
      <g fill="none" stroke="#f2c14e" stroke-opacity=".35">
        <circle cx="430" cy="70" r="22"/><circle cx="430" cy="70" r="36"/><circle cx="430" cy="70" r="50"/><circle cx="430" cy="70" r="64"/><circle cx="430" cy="70" r="78"/><circle cx="430" cy="70" r="92"/><circle cx="430" cy="70" r="106"/>
      </g>
      <circle cx="430" cy="70" r="26" fill="url(#isra-glow)"/>
      <path class="isra-path" d="M118 360 C 220 230, 330 250, 430 300 C 470 250, 445 170, 430 76" fill="none" stroke="url(#isra-lg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="10 9"/>
      <g class="nodes"><circle class="node" cx="178" cy="303" r="9"/><circle class="node" cx="262" cy="262" r="9"/><circle class="node" cx="352" cy="270" r="9"/><circle class="node" cx="452" cy="248" r="9"/><circle class="node" cx="449" cy="168" r="9"/><circle class="node" cx="433" cy="100" r="9"/></g>
      <path d="M520 40 a34 34 0 1 0 22 62 a28 28 0 1 1 -22 -62z" fill="#f6f0df"/>
      <path d="M0 400 Q 150 360 300 392 T 600 384 V440 H0z" fill="#121a46"/>
      <g transform="translate(88 318)"><rect width="60" height="62" fill="#0b0b10" stroke="#2a2a35"/><rect y="14" width="60" height="7" fill="#f2c14e"/></g>
      <text x="118" y="422" fill="#c9c6dc" font-size="17" text-anchor="middle" font-family="Readex Pro">مكة المكرمة</text>
      <g transform="translate(388 300)"><rect x="0" y="40" width="86" height="44" fill="#2b4fa8"/><rect x="10" y="26" width="66" height="16" fill="#3463c9"/><path d="M14 27 Q43 -22 72 27z" fill="#f2c14e"/><rect x="41" y="-6" width="4" height="10" fill="#f2c14e"/></g>
      <text x="431" y="422" fill="#c9c6dc" font-size="17" text-anchor="middle" font-family="Readex Pro">بيت المقدس</text>
      <text x="430" y="198" fill="#f2c14e" font-size="16" text-anchor="middle" font-family="Readex Pro">السماوات السبع</text>
    </svg>
  </div>
</header>

<section class="wrap sec" aria-labelledby="isra-st-h">
  <h2 id="isra-st-h">المحطات الست</h2>
  <p class="sub">العب بالترتيب أو اختر أي محطة. أفضل نتيجة لك في كل محطة تُحسب في مجموع نقاطك.</p>
  <ul class="map" id="map"></ul>
</section>

<section class="wrap sec" id="isra-board" aria-labelledby="isra-lb-h">
  <div class="boards">
    <div class="panel">
      <h2 id="isra-lb-h">أعلى النتائج</h2>
      <div class="tabs" role="group" aria-label="اختر اللوحة">
        <button type="button" id="tabG" aria-pressed="true">الجميع</button>
        <button type="button" id="tabL" aria-pressed="false">هذا الجهاز</button>
      </div>
      <ol class="lb" id="lb" aria-live="polite"></ol>
      <p class="note" id="lbnote">جارٍ تحميل اللوحة المشتركة…</p>
    </div>
    <div class="panel">
      <h2>الرحلة باختصار</h2>
      <ul class="facts">
        <li><b>الإسراء</b>: رحلة النبي ﷺ ليلًا من المسجد الحرام بمكة إلى المسجد الأقصى ببيت المقدس (سورة الإسراء: 1).</li>
        <li><b>المعراج</b>: صعوده ﷺ من المسجد الأقصى إلى السماوات السبع حتى سدرة المنتهى (سورة النجم: 13–18).</li>
        <li>جاءت الرحلة بعد <b>عام الحزن</b>، تسليةً للنبي ﷺ وتكريمًا له بعد الشدة.</li>
        <li>أعظم هدايا تلك الليلة: <b>الصلوات الخمس</b>، خمسٌ في العدد وخمسون في الأجر.</li>
        <li>احترامًا للرحلة المباركة، لا تصوّر هذه اللعبة النبي ﷺ ولا البُراق.</li>
      </ul>
      <p class="note">التفاصيل مأخوذة من صحيحي البخاري ومسلم. ويُحتفى بذكرى الرحلة عادةً في السابع والعشرين من رجب، وفي تحديد تاريخها خلاف بين العلماء.</p>
    </div>
  </div>
</section>

<footer class="wrap foot"><span class="q" style="font-size:20px;color:var(--gold)">﴿سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا﴾</span> — لعبة من نور اليقين، صُمّمت للتعلّم والتذكّر.</footer>
`

export const MODAL = `
<div class="mbox">
  <div class="mhead">
    <h2 id="mt" tabindex="-1">المحطة</h2>
    <span class="pill g">النقاط <span id="ms">0</span></span>
    <span class="pill" id="mx" style="display:none"></span>
    <span class="sp"></span>
    <button type="button" class="btn2" id="snd" aria-pressed="true">الصوت</button>
    <button type="button" class="btn2" id="close">خروج</button>
  </div>
  <div class="stage" id="stage"></div>
  <p class="sr" id="live" aria-live="polite"></p>
</div>
`
