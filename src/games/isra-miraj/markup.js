import { ART } from './art'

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
      <input id="pname" maxlength="20" placeholder="اكتب اسمك" autocomplete="nickname" enterkeyhint="go" required aria-describedby="perr">
      <button class="btn" id="go">ابدأ الرحلة</button>
      <p class="perr" id="perr" role="alert" hidden>اكتب اسمك أولًا، ثم تبدأ اللعب.</p>
    </form>
    <div class="total"><span>نقاط الرحلة</span><b id="tot">0</b><span id="done" style="color:var(--mute)">0 من 6 محطات</span><span id="rank" class="rank"></span></div>
  </div>
  <div class="art">
    ${ART}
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
