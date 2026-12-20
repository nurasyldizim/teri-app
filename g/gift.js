/* Teri: a gift card (27 Nov 2026, redesign of Step 53's page; Teri v15 since 21 Dec 2026). …/g/<lang>/<design>/?t=<token>
   (the older …/g/?t=<token> works the same). The card comes from the database (gift_card_view, with
   the app's publishable key, as in the app): the occasion, to whom, from whom, the wishes, the amount,
   and the code while the certificate can still be activated.
   The app's first screen first: the sky, the coral silk and the glass tile with the occasion's drop; a tap on the drop
   opens the gift: the greeting comes under the tile and the certificate on a white card. The code stays
   hidden until she taps it, is hidden again when she leaves the page, and is never on the picture
   for stories (no amount there either, and no link to this page). «Активировать в Teri» opens
   teri://gift/<token>: the app shows the gift and activates it. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://czoqtfpljmfhczwvqyfh.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_ZJZq3Ja1BYEUalUcIYGS4g_tq31fFUC';
  var PLAY_LIVE = true;  // Google Play: set to true when Teri is public there (also in ../go, ../i, ../p)
  var APPSTORE = 'https://apps.apple.com/kz/app/id6825749281';
  var PLAY = 'https://play.google.com/store/apps/details?id=kz.teri.app';
  var GO = 'https://teri.care/go/?c=gift';
  var LOGO = '/img/logo.svg';
  var HERO = '/g/hero.jpg';
  var DESIGNS = ['birthday', 'newyear', 'march8', 'thanks', 'any'];
  // the occasion's drop, the same picture as in the app's card (assets/images/story/drop-*.png, its 150 × 226 box)
  function DROP(d) { return '/g/drops/' + d + '.png'; }


  var T = {
    ru: {
      loading: 'Открываем открытку…',
      over: 'Открытка',
      titleName: ['{name},', 'вам подарок'], title: ['Вам', 'подарок'],
      from: '{name} присылает открытку',
      tap: 'Нажмите на каплю', open: 'Открыть подарок', seal: 'Открыть подарок',
      greet: { birthday: 'С днём рождения!', newyear: 'С Новым годом!', march8: 'С 8 Марта!', thanks: 'Спасибо!', any: 'Это вам!' },
      greetAfter: { birthday: 'с днём рождения!', newyear: 'с Новым годом!', march8: 'с 8 Марта!', thanks: 'спасибо!', any: 'это вам!' },
      wish: {
        birthday: 'Пусть кожа сияет, а каждое утро начинается с любимого ухода.',
        newyear: 'Пусть новый год будет полон заботы о себе и радостных моментов.',
        march8: 'Пусть весна дарит радость, а уход — сияние.',
        thanks: 'Это маленький знак большой благодарности.',
        any: 'Просто так — чтобы порадовать. Пусть уход будет в удовольствие.'
      },
      certificate: 'Подарочный сертификат',
      codeLabel: 'Код сертификата', reveal: 'Показать код', hide: 'Скрыть', copy: 'Скопировать', copied: 'Скопировано',
      lock: 'Код видите только вы. Не показывайте его в сторис и не пересылайте эту ссылку.',
      lockPhone: 'Активировать можно только с номера, который заканчивается на {hint}.',
      activate: 'Активировать в Teri', openApp: 'Открыть Teri', share: 'Поделиться в сторис',
      noApp: 'Ещё нет Teri?', playSoon: 'Google Play — скоро',
      howTitle: 'Как получить подарок',
      step1: 'Скачайте Teri в App Store.', step1Play: 'Скачайте Teri в App Store или Google Play.',
      step1Android: 'Teri для Android скоро появится в Google Play — сохраните эту ссылку, подарок вас дождётся. На iPhone Teri уже в App Store.',
      noAppYet: 'Если Teri не открылся, сначала скачайте его, а потом вернитесь к этой открытке.',
      step2: 'Вернитесь к этой открытке и нажмите «Активировать в Teri». Войдите по email, через Apple или Google.',
      step3Name: '{name} подтвердит активацию — и сумма появится на вашем счёте в Teri.',
      step3Anon: 'Отправитель подтвердит активацию — и сумма появится на вашем счёте в Teri.',
      step3Now: 'Сумма сразу появится на вашем счёте в Teri.',
      step4: 'Сделайте селфи: Teri подберёт уход под вашу кожу, а сертификат оплатит заказ.',
      note: 'Сертификат не сгорает, сумму можно тратить частями.',
      again: 'Открыть заново',
      redeemed: 'Подарок уже активирован', redeemedText: 'Сумма на счёте в Teri — откройте приложение, чтобы выбрать уход.',
      cancelled: 'Этот сертификат больше не действует. Напишите тому, кто его подарил.',
      notFound: 'Открытка не найдена. Проверьте ссылку или попросите прислать её ещё раз.',
      error: 'Не удалось загрузить открытку. Проверьте интернет и попробуйте ещё раз.',
      retry: 'Обновить',
      shareTitle: 'Поделитесь радостью', shareSub: 'На картинке нет кода и суммы — делитесь спокойно.',
      shareWish: 'Пожелание на картинке', shareNow: 'Поделиться', save: 'Сохранить картинку', close: 'Закрыть',
      holdHint: 'Если кнопка не сработала, нажмите на картинку и удерживайте, чтобы сохранить.',
      shareText: 'Мне подарили открытку Teri. Корейский уход, подобранный по селфи:',
      storyGift: 'Подарочный сертификат Teri', storyTag: 'Корейский уход по селфи',
      picture: 'Картинка для сторис'
    },
    kk: {
      loading: 'Ашықхатты ашып жатырмыз…',
      over: 'Ашықхат',
      titleName: ['{name},', 'сізге сыйлық'], title: ['Сізге', 'сыйлық'],
      from: '{name} сізге ашықхат жолдады',
      tap: 'Тамшыны басыңыз', open: 'Сыйлықты ашу', seal: 'Сыйлықты ашу',
      greet: { birthday: 'Туған күніңізбен!', newyear: 'Жаңа жылыңызбен!', march8: '8 наурыз мерекесімен!', thanks: 'Рахмет!', any: 'Бұл — сізге!' },
      greetAfter: { birthday: 'туған күніңізбен!', newyear: 'Жаңа жылыңызбен!', march8: '8 наурыз мерекесімен!', thanks: 'рахмет!', any: 'бұл — сізге!' },
      wish: {
        birthday: 'Теріңіз жарқырап, әр таңыңыз сүйікті күтімнен басталсын.',
        newyear: 'Жаңа жыл өзіңізге деген қамқорлық пен қуанышқа толы болсын.',
        march8: 'Көктем қуаныш, ал күтім жарқырау сыйласын.',
        thanks: 'Бұл — үлкен алғысымның кішкентай белгісі.',
        any: 'Жай ғана — сізді қуантқым келді. Күтім ләззат сыйласын.'
      },
      certificate: 'Сыйлық сертификаты',
      codeLabel: 'Сертификат коды', reveal: 'Кодты көрсету', hide: 'Жасыру', copy: 'Көшіру', copied: 'Көшірілді',
      lock: 'Кодты тек сіз көресіз. Оны стористе көрсетпеңіз және бұл сілтемені ешкімге жібермеңіз.',
      lockPhone: 'Тек соңы {hint} болатын нөмірден іске қосуға болады.',
      activate: 'Teri-де іске қосу', openApp: 'Teri-ді ашу', share: 'Стористе бөлісу',
      noApp: 'Teri әлі жоқ па?', playSoon: 'Google Play — жақында',
      howTitle: 'Сыйлықты қалай алуға болады',
      step1: 'Teri-ді App Store-дан жүктеңіз.', step1Play: 'Teri-ді App Store-дан не Google Play-ден жүктеңіз.',
      step1Android: 'Android-қа арналған Teri жақында Google Play-де болады — осы сілтемені сақтап қойыңыз, сыйлық сізді күтеді. iPhone-да Teri App Store-да бар.',
      noAppYet: 'Teri ашылмаса, алдымен оны жүктеп алыңыз, сосын осы ашықхатқа оралыңыз.',
      step2: 'Осы ашықхатқа оралып, «Teri-де іске қосу» батырмасын басыңыз. Электрондық пошта, Apple не Google арқылы кіріңіз.',
      step3Name: '{name} іске қосуды растайды — сосын сома Teri-дегі шотыңызға түседі.',
      step3Anon: 'Жіберуші іске қосуды растайды — сосын сома Teri-дегі шотыңызға түседі.',
      step3Now: 'Сома бірден Teri-дегі шотыңызға түседі.',
      step4: 'Селфи жасаңыз: Teri теріңізге сай күтімді таңдайды, ал сертификат тапсырысты төлейді.',
      note: 'Сертификат күймейді, соманы бөліп жұмсауға болады.',
      again: 'Қайта ашу',
      redeemed: 'Сыйлық іске қосылған', redeemedText: 'Сома Teri-дегі шотта — күтімді таңдау үшін қосымшаны ашыңыз.',
      cancelled: 'Бұл сертификат енді жарамсыз. Оны сыйлаған адамға жазыңыз.',
      notFound: 'Ашықхат табылмады. Сілтемені тексеріңіз немесе оны қайта жіберуді сұраңыз.',
      error: 'Ашықхатты жүктеу мүмкін болмады. Интернетті тексеріп, қайталап көріңіз.',
      retry: 'Жаңарту',
      shareTitle: 'Қуанышыңызбен бөлісіңіз', shareSub: 'Суретте код та, сома да жоқ — алаңсыз бөлісе беріңіз.',
      shareWish: 'Тілек суретте көрінсін', shareNow: 'Бөлісу', save: 'Суретті сақтау', close: 'Жабу',
      holdHint: 'Батырма жұмыс істемесе, суретті басып тұрып сақтаңыз.',
      shareText: 'Маған Teri ашықхатын сыйлады. Селфи бойынша таңдалған корей күтімі:',
      storyGift: 'Teri сыйлық сертификаты', storyTag: 'Селфи бойынша корей күтімі',
      picture: 'Сторис үшін сурет'
    }
  };

  // drawn icons, one style (the app's icons.tsx)
  function icon(d, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  }
  var I = {
    up: icon('<path d="M12 19V6"/><path d="M6.5 11.5L12 6l5.5 5.5"/>'),
    share: icon('<path d="M12 3.5v11"/><path d="M8 7.5l4-4 4 4"/><path d="M6.5 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5"/>'),
    copy: icon('<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 9V6.4A2.4 2.4 0 0 0 12.6 4H6.4A2.4 2.4 0 0 0 4 6.4v6.2A2.4 2.4 0 0 0 6.4 15H9"/>'),
    eye: icon('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff: icon('<path d="M4 4l16 16"/><path d="M9.6 5.9A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-2.7 3.4M6.4 7.6A15 15 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9.3 9.3 0 0 0 4.2-1"/><path d="M10 10.2a2.8 2.8 0 0 0 3.8 3.8"/>'),
    lock: icon('<rect x="5" y="11" width="14" height="10" rx="2.4"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    check: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.7 2.7L16.2 9.6"/>'),
    down: icon('<path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 20h14"/>'),
    again: icon('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2c2.7 3.7 5.8 7.1 5.8 11a5.8 5.8 0 0 1-11.6 0c0-3.9 3.1-7.3 5.8-11z" fill="currentColor"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };
  var q = new URLSearchParams(location.search);
  var token = (q.get('t') || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  var demo = (q.get('demo') || '').toLowerCase();
  if (DESIGNS.indexOf(demo) < 0) demo = '';
  var card = null, lang = 'ru', design = document.body.getAttribute('data-design') || 'any', state = 'loading', problem = null;
  var ANDROID = /Android/i.test(navigator.userAgent || '');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (DESIGNS.indexOf(design) < 0) design = 'any';

  function fill(s, name) { return String(s).split('{name}').join(name); }
  function money(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸'; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function anim(el, frames, opts) {
    if (!el || !el.animate) return Promise.resolve();
    var a = el.animate(frames, Object.assign({ fill: 'forwards' }, opts));
    return a.finished ? a.finished.catch(function () {}) : wait(opts.duration + (opts.delay || 0));
  }
  function t() { return T[lang]; }

  // a soft tap on the phone: Android vibrates; on an iPhone (iOS 18+) a switch toggled from a tap ticks
  function haptic() {
    try { if (navigator.vibrate) navigator.vibrate([10, 30, 14]); } catch (e) {}
    try {
      if (!/iPhone|iPad/.test(navigator.userAgent)) return;
      var label = document.createElement('label'), input = document.createElement('input');
      label.setAttribute('aria-hidden', 'true'); label.style.display = 'none';
      input.type = 'checkbox'; input.setAttribute('switch', '');
      label.appendChild(input); document.head.appendChild(label); label.click(); document.head.removeChild(label);
    } catch (e) {}
  }

  /* ---------- the tile: the occasion's drop in the app's glass tile ---------- */
  function buildTile() {
    var img = $('dropImg');
    if (img.getAttribute('src') !== DROP(design)) img.src = DROP(design);
  }

  /* ---------- particles: a few drifting in the sky, and a burst when the gift opens (Teri v15: coral, blush, white) ---------- */
  var KINDS = {
    birthday: { drift: 'up', shapes: ['drop', 'conf', 'dot', 'conf'], colors: ['#EB6A80', '#F2A7BA', '#D85367', '#F9D5DC', '#FFFFFF'] },
    newyear: { drift: 'down', shapes: ['snow', 'snow', 'spark', 'snow'], colors: ['#FFFFFF', '#FFFFFF', '#F9D5DC', '#F2A7BA'] },
    march8: { drift: 'down', shapes: ['petal', 'petal', 'drop', 'dot'], colors: ['#F2A7BA', '#EB6A80', '#F9D5DC', '#FFFFFF'] },
    thanks: { drift: 'up', shapes: ['heart', 'drop', 'dot', 'heart'], colors: ['#EB6A80', '#F2A7BA', '#F9D5DC', '#FFFFFF'] },
    any: { drift: 'up', shapes: ['drop', 'spark', 'heart', 'dot'], colors: ['#EB6A80', '#F2A7BA', '#D85367', '#FFFFFF'] }
  };
  function drawShape(ctx, shape, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    if (shape === 'conf') { ctx.rect(-s, -s * 0.45, s * 2, s * 0.9); }
    else if (shape === 'dot') { ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2); }
    else if (shape === 'snow') { ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2); }
    else if (shape === 'petal') { ctx.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2); }
    else if (shape === 'leaf') {
      ctx.moveTo(-s * 1.1, 0); ctx.quadraticCurveTo(0, -s * 0.9, s * 1.1, 0); ctx.quadraticCurveTo(0, s * 0.9, -s * 1.1, 0);
    } else if (shape === 'heart') {
      var h = s * 1.1;
      ctx.moveTo(0, h * 0.35);
      ctx.bezierCurveTo(-h * 1.1, -h * 0.35, -h * 0.45, -h * 1.05, 0, -h * 0.45);
      ctx.bezierCurveTo(h * 0.45, -h * 1.05, h * 1.1, -h * 0.35, 0, h * 0.35);
    } else if (shape === 'drop') {
      var d = s * 1.25;
      ctx.moveTo(0, -d);
      ctx.bezierCurveTo(d * 0.5, -d * 0.35, d * 0.72, d * 0.1, d * 0.72, d * 0.38);
      ctx.arc(0, d * 0.38, d * 0.72, 0, Math.PI, false);
      ctx.bezierCurveTo(-d * 0.72, d * 0.1, -d * 0.5, -d * 0.35, 0, -d);
    } else if (shape === 'spark') {
      var r = s * 1.2, k = r * 0.2;
      ctx.moveTo(0, -r); ctx.quadraticCurveTo(k, -k, r, 0); ctx.quadraticCurveTo(k, k, 0, r);
      ctx.quadraticCurveTo(-k, k, -r, 0); ctx.quadraticCurveTo(-k, -k, 0, -r);
    }
    ctx.fill();
  }
  function fitCanvas(c) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    var ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }
  var ambient = { run: false, parts: [], raf: 0 };
  function ambientStart() {
    var c = $('ambient');
    if (reduce || !c.getContext) { c.hidden = true; return; }
    var k = KINDS[design], f = fitCanvas(c);
    var n = innerWidth > 700 ? 18 : 10;
    ambient.parts = [];
    for (var i = 0; i < n; i++) ambient.parts.push(newDrift(k, f, true));
    ambient.f = f; ambient.k = k;
    if (!ambient.run) { ambient.run = true; ambient.last = 0; ambient.raf = requestAnimationFrame(ambientFrame); }
  }
  function newDrift(k, f, anywhere) {
    var up = k.drift === 'up';
    var shape = k.shapes[Math.floor(Math.random() * k.shapes.length)], upright = shape === 'drop' || shape === 'heart';
    return {
      x: Math.random() * f.w,
      y: anywhere ? Math.random() * f.h : (up ? f.h + 20 : -20),
      s: 2.6 + Math.random() * 3.6, rot: upright ? (Math.random() - 0.5) * 0.5 : Math.random() * 6.28, vr: upright ? 0 : (Math.random() - 0.5) * 0.02,
      vy: (up ? -1 : 1) * (0.16 + Math.random() * 0.28), sway: 0.6 + Math.random() * 1.2, ph: Math.random() * 6.28,
      a: 0.28 + Math.random() * 0.36,
      shape: shape, color: k.colors[Math.floor(Math.random() * k.colors.length)]
    };
  }
  function ambientFrame(now) {
    if (!ambient.run) return;
    var dt = ambient.last ? Math.min(3, (now - ambient.last) / 16.7) : 1; ambient.last = now;
    var f = ambient.f, ctx = f.ctx;
    ctx.clearRect(0, 0, f.w, f.h);
    for (var i = 0; i < ambient.parts.length; i++) {
      var p = ambient.parts[i];
      p.ph += 0.012 * dt; p.y += p.vy * dt; p.x += Math.sin(p.ph) * 0.25 * p.sway * dt; p.rot += p.vr * dt;
      if (p.y > f.h + 30 || p.y < -30) ambient.parts[i] = newDrift(ambient.k, f, false);
      ctx.save(); ctx.globalAlpha = p.a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); drawShape(ctx, p.shape, p.s, p.color); ctx.restore();
    }
    ambient.raf = requestAnimationFrame(ambientFrame);
  }
  function ambientStop() { ambient.run = false; cancelAnimationFrame(ambient.raf); }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { ambientStop(); hideCode(); } else if (state !== 'loading' && state !== 'problem') ambientStart();
  });
  window.addEventListener('resize', function () { if (ambient.run) { ambient.f = fitCanvas($('ambient')); } });

  function burst(ox, oy) {
    var c = $('burst');
    if (reduce || !c.getContext) return;
    var f = fitCanvas(c), ctx = f.ctx, k = KINDS[design], parts = [];
    c.hidden = false;
    for (var i = 0; i < 110; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * 2.1, v = 5 + Math.random() * 9;
      var shape = k.shapes[i % k.shapes.length], upright = shape === 'drop' || shape === 'heart';
      parts.push({ x: ox + (Math.random() - 0.5) * 50, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 3 + Math.random() * 4,
        rot: upright ? (Math.random() - 0.5) * 0.6 : Math.random() * 6.28, vr: upright ? 0 : (Math.random() - 0.5) * 0.35, ph: Math.random() * 6.28,
        shape: shape, color: k.colors[i % k.colors.length] });
    }
    var t0 = 0, last = 0;
    (function frame(now) {
      if (!t0) t0 = now;
      var dt = last ? Math.min(3, (now - last) / 16.7) : 1; last = now;
      var age = now - t0;
      ctx.clearRect(0, 0, f.w, f.h);
      ctx.globalAlpha = age > 2200 ? Math.max(0, 1 - (age - 2200) / 900) : 1;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.vy += 0.22 * dt; p.vx *= Math.pow(0.985, dt); p.vy *= Math.pow(0.985, dt);
        p.ph += 0.08 * dt; p.x += (p.vx + Math.sin(p.ph) * 0.6) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.shape !== 'drop' && p.shape !== 'heart') ctx.scale(1, 0.55 + Math.abs(Math.sin(p.ph)) * 0.45);
        drawShape(ctx, p.shape, p.s, p.color); ctx.restore();
      }
      if (age < 3100) requestAnimationFrame(frame); else { ctx.clearRect(0, 0, f.w, f.h); c.hidden = true; }
    })(performance.now());
  }

  /* ---------- the hidden code: shimmering dust until she taps it ---------- */
  var dust = { on: false, parts: [], raf: 0, out: false };
  function dustStart() {
    var c = $('dust'), box = $('codeBox');
    if (!c || !c.getContext || !box) return;
    var r = box.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!r.width) return;
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    var ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dust.ctx = ctx; dust.w = r.width; dust.h = r.height; dust.out = false; dust.parts = [];
    var n = Math.round(r.width * r.height / 38);
    var ink = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#2B2140';
    dust.color = ink;
    for (var i = 0; i < n; i++) {
      dust.parts.push({ x: Math.random() * r.width, y: 6 + Math.random() * (r.height - 12), vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        s: 0.9 + Math.random() * 1.0, a: 0.3 + Math.random() * 0.6, ph: Math.random() * 6.28 });
    }
    if (reduce) { dustDraw(1); return; }
    if (!dust.on) { dust.on = true; dust.last = 0; dust.raf = requestAnimationFrame(dustFrame); }
  }
  function dustDraw(dt) {
    var ctx = dust.ctx; if (!ctx) return;
    ctx.clearRect(0, 0, dust.w, dust.h);
    ctx.fillStyle = dust.color;
    var alive = 0;
    for (var i = 0; i < dust.parts.length; i++) {
      var p = dust.parts[i];
      if (dust.out) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1.02; p.vy *= 1.02; p.a -= 0.022 * dt; }
      else {
        p.ph += 0.05 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < 0) p.x += dust.w; if (p.x > dust.w) p.x -= dust.w;
        if (p.y < 4 || p.y > dust.h - 4) p.vy = -p.vy;
      }
      if (p.a <= 0) continue;
      alive++;
      ctx.globalAlpha = Math.max(0, dust.out ? p.a : p.a * (0.55 + 0.45 * Math.sin(p.ph)));
      ctx.fillRect(p.x, p.y, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    return alive;
  }
  function dustFrame(now) {
    if (!dust.on) return;
    var dt = dust.last ? Math.min(3, (now - dust.last) / 16.7) : 1; dust.last = now;
    var alive = dustDraw(dt);
    if (dust.out && !alive) { dust.on = false; dust.ctx.clearRect(0, 0, dust.w, dust.h); return; }
    dust.raf = requestAnimationFrame(dustFrame);
  }
  function dustScatter(x, y) {
    dust.out = true;
    for (var i = 0; i < dust.parts.length; i++) {
      var p = dust.parts[i], dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1, v = 2.2 + Math.random() * 3.2;
      p.vx = dx / d * v; p.vy = dy / d * v * 0.7;
    }
    if (reduce) { dust.ctx && dust.ctx.clearRect(0, 0, dust.w, dust.h); dust.on = false; return; }
    if (!dust.on) { dust.on = true; dust.last = 0; dust.raf = requestAnimationFrame(dustFrame); }
  }
  var codeShown = false;
  function showCode(ev) {
    if (!card || !card.code || codeShown) return;
    var box = $('codeBox'), r = box.getBoundingClientRect();
    var x = ev && ev.clientX ? ev.clientX - r.left : r.width / 2, y = ev && ev.clientY ? ev.clientY - r.top : r.height / 2;
    $('codeValue').textContent = card.code;   // the code is put on the page only now
    codeShown = true;
    $('code').classList.add('shown');
    box.setAttribute('aria-label', card.code);
    dustScatter(x, y);
    $('toggleCode').innerHTML = I.eyeOff + '<span>' + esc(t().hide) + '</span>';
  }
  function hideCode() {
    if (!codeShown) return;
    codeShown = false;
    $('code').classList.remove('shown');
    $('codeBox').setAttribute('aria-label', t().reveal);
    setTimeout(function () { if (!codeShown) $('codeValue').textContent = ''; }, 520);
    $('toggleCode').innerHTML = I.eye + '<span>' + esc(t().reveal) + '</span>';
    dustStart();
  }

  /* ---------- the page ---------- */
  function setTexts() {
    var w = t();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { var v = w[el.getAttribute('data-t')]; if (typeof v === 'string') el.textContent = v; });
    $('preview').alt = w.picture;
    document.querySelectorAll('.langs [data-lang]').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-lang') === lang ? 'true' : 'false'); });
  }

  function renderCard() {
    var w = t(), c = card;
    design = DESIGNS.indexOf(c.design) >= 0 ? c.design : 'any';
    document.body.setAttribute('data-design', design);
    buildTile();
    // the gift, closed
    var to = (c.to_name || '').trim(), from = (c.from_name || '').trim();
    var tt = to ? w.titleName : w.title;
    $('titleA').textContent = fill(tt[0], to);
    $('titleB').textContent = tt[1];
    $('from').hidden = !from;
    $('from').textContent = fill(w.from, from);
    $('seal').setAttribute('aria-label', w.seal);
    // the gift, open
    $('to').hidden = !to;
    $('to').textContent = to + ',';
    $('greet').textContent = to ? w.greetAfter[design] : w.greet[design];
    var wish = (c.message || '').trim() || w.wish[design];
    var wishEl = $('wish');
    wishEl.className = 'wish' + (wish.length > 120 ? ' long' : '');
    wishEl.innerHTML = wish.split(/(\s+)/).map(function (part) {
      if (!part) return '';
      if (/^\s+$/.test(part)) return part.indexOf('\n') >= 0 ? '<br>' : ' ';
      return '<span class="w">' + esc(part) + '</span>';
    }).join('');
    $('sign').hidden = !from;
    $('sign').textContent = '— ' + from;
    $('amount').textContent = money(c.amount);
    var unused = c.status === 'paid' && !!c.code;
    $('code').hidden = !unused;
    $('done').hidden = c.status !== 'redeemed';
    $('lockText').textContent = !c.confirm && c.phone_hint ? w.lockPhone.replace('{hint}', c.phone_hint) : w.lock;
    $('codeValue').textContent = codeShown ? c.code || '' : '';
    $('codeBox').setAttribute('aria-label', codeShown ? c.code : w.reveal);
    $('revealText').textContent = w.reveal;
    $('toggleCode').innerHTML = (codeShown ? I.eyeOff : I.eye) + '<span>' + esc(codeShown ? w.hide : w.reveal) + '</span>';
    $('copy').innerHTML = I.copy + '<span>' + esc(w.copy) + '</span>';
    // what to do next
    var act = $('activate');
    act.querySelector('span').textContent = unused ? w.activate : w.openApp;
    act.href = unused && !demo ? 'teri://gift/' + encodeURIComponent(token) : 'teri://gift-cards';
    $('shareBtn').querySelector('span').textContent = w.share;
    $('how').hidden = !unused;
    $('step1').textContent = PLAY_LIVE ? w.step1Play : ANDROID ? w.step1Android : w.step1;
    $('noAppText').textContent = w.noAppYet;
    $('step3').textContent = c.confirm ? (from ? fill(w.step3Name, from) : w.step3Anon) : w.step3Now;
    $('playLink').hidden = !PLAY_LIVE; $('playSoon').hidden = PLAY_LIVE;
    $('again').querySelector('span').textContent = w.again;
  }

  function show(next) {
    state = next;
    $('loading').hidden = next !== 'loading';
    $('problem').hidden = next !== 'problem';
    $('sceneAll').hidden = !(next === 'closed' || next === 'open' || next === 'opening');
    $('scene').hidden = !(next === 'closed' || next === 'open' || next === 'opening');
    document.body.classList.toggle('is-closed', next === 'closed');
    $('closed').hidden = !(next === 'closed' || next === 'opening');
    $('open').hidden = !(next === 'open' || next === 'opening');
    if (next === 'problem') {
      $('problemText').textContent = t()[problem];
      $('retry').hidden = problem !== 'error';
    }
  }

  function render() {
    setTexts();
    if (card) renderCard();
    show(state);
    if (state === 'open') placePerf();
  }

  // the perforation's notches sit exactly on the dashed line
  function placePerf() {
    var cardEl = $('card'), perf = $('perf');
    if (!cardEl || !perf || cardEl.offsetParent === null) return;
    cardEl.style.setProperty('--py', (perf.offsetTop + 1) + 'px');
  }
  window.addEventListener('resize', placePerf);

  // the parts of the card arrive one after another
  function stagger(instant) {
    var list = ['to', 'greet'].map($);
    var words = $('wish').querySelectorAll('.w');
    var rest = ['sign', 'certLabel', 'amount', 'perf', 'codeLabel', 'codeBox', 'codeTools', 'lock', 'done', 'activate', 'shareBtn', 'storeRow', 'how', 'again'].map($);
    var all = [], d = 0;
    list.forEach(function (el) { if (el && !el.hidden) { all.push([el, d]); d += 70; } });
    var step = Math.max(14, Math.min(40, 900 / Math.max(1, words.length)));
    for (var i = 0; i < words.length; i++) { all.push([words[i], d]); d += step; }
    d += 60;
    rest.forEach(function (el) { if (el && !el.hidden) { all.push([el, d]); d += 55; } });
    all.forEach(function (x) {
      x[0].classList.add('in');
      x[0].classList.remove('on');
      x[0].style.setProperty('--d', (instant ? 0 : x[1]) + 'ms');
    });
    // one frame so the start is painted, then everything moves to its place
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      all.forEach(function (x) { x[0].classList.add('on'); });
    }); });
    setTimeout(function () {
      var a = $('amount'); a.classList.remove('shine'); void a.offsetWidth; a.classList.add('shine');
    }, instant ? 200 : Math.min(d, 1600));
    var gl = $('gloss'); gl.classList.remove('go');
    if (!instant) setTimeout(function () { void gl.offsetWidth; gl.classList.add('go'); }, 700);
    setTimeout(dustStart, instant ? 50 : 400);
  }

  function enterOpen(animated) {
    show('open');
    placePerf();
    if (!animated || reduce) { stagger(reduce); return; }
    anim($('cardWrap'), [{ opacity: 0, transform: 'translateY(26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 720, easing: 'cubic-bezier(.23,1,.32,1)' });
    stagger(false);
  }

  var opening = false;
  // the drop gives a little squeeze, a soft coral light spreads from the tile, a few drops fly out; the words of the
  // closed gift leave and the greeting comes under the tile, then the certificate
  function openGift() {
    if (state !== 'closed' || opening) return;
    opening = true;
    if (!demo) store('teri.gift.' + token, 'opened');
    haptic();
    if (reduce) {
      anim($('closed'), [{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease' }).then(function () {
        $('closed').style.opacity = ''; enterOpen(false); opening = false;
      });
      return;
    }
    state = 'opening';
    document.body.classList.remove('is-closed');
    var drop = $('dropImg');
    anim(drop, [
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(3%) scale(.9, .93)', offset: 0.22 },
      { transform: 'translateY(-6%) scale(1.1)', offset: 0.56 },
      { transform: 'translateY(0) scale(1)' }
    ], { duration: 780, easing: 'cubic-bezier(.34,1.2,.5,1)', fill: 'none' });
    anim($('halo'), [{ opacity: 0, transform: 'scale(.45)' }, { opacity: 1, transform: 'scale(1)', offset: 0.35 }, { opacity: 0, transform: 'scale(1.7)' }],
      { duration: 1300, delay: 120, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'none' });
    setTimeout(function () {
      var r = $('seal').getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.42);
    }, 230);
    anim($('closedText'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(14px)' }], { duration: 380, delay: 90, easing: 'cubic-bezier(.23,1,.32,1)' });
    anim($('tap'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease' });
    anim($('closedFoot'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(12px)' }], { duration: 340, delay: 40, easing: 'cubic-bezier(.23,1,.32,1)' });
    wait(470).then(function () {
      show('opening');
      placePerf();
      stagger(false);
      anim($('cardWrap'), [{ opacity: 0, transform: 'translateY(28px) scale(.985)' }, { opacity: 1, transform: 'none' }],
        { duration: 820, delay: 420, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
      return wait(700);
    }).then(function () {
      show('open');
      resetTile();
      opening = false;
    });
  }

  function resetTile() {
    ['seal', 'dropImg', 'halo', 'closed', 'closedText', 'closedFoot', 'tap'].forEach(function (id) {
      var el = $(id); if (!el) return;
      if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); });
      el.style.opacity = '';
    });
  }

  function replay() {
    hideCode();
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    resetTile();
    show('closed');
  }

  /* ---------- the picture for stories: the card without the code and the amount ---------- */
  function loadImg(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; });
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapLines(ctx, text, max) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      words.forEach(function (wd) {
        var tryLine = line ? line + ' ' + wd : wd;
        if (ctx.measureText(tryLine).width <= max || !line) line = tryLine;
        else { out.push(line); line = wd; }
      });
      out.push(line);
    });
    return out;
  }
  function seeded(seed) { var s = seed >>> 0; return function () { s += 0x6D2B79F5; var r = Math.imul(s ^ (s >>> 15), 1 | s); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

  // the picture for stories in Teri v15 (21 Dec 2026): the app's sky with the silk and the glass tile, the occasion's
  // drop in it, the greeting and her wishes under it, the certificate's name, and Teri at the bottom. No code, no amount.
  function drawStory(withWish) {
    var W = 1080, H = 1920, w = t(), c = card;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var fonts = ['300 86px "Inter Display"', '400 40px Inter', '500 38px Inter', '600 30px Inter'];
    var ready = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f, 'АӘҒҚҢӨҰҮҺІ аәғқңөұүһі ₸'); })).catch(function () {}) : Promise.resolve();
    return ready.then(function () {
      return Promise.all([loadImg(HERO), loadImg(DROP(design)), loadImg(LOGO).catch(function () { return null; })]);
    }).then(function (imgs) {
      var ink = '#192B3A', ink2 = '#4B5866', coral = '#B33A4F', display = '"Inter Display", Inter, system-ui, sans-serif', text = 'Inter, system-ui, sans-serif';
      // the sky: the hero picture, and its calm lower sky stretched to the bottom (as the app's v15-ground.jpg)
      ctx.fillStyle = '#D6E0EB'; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(imgs[0], 0, 0, 1080, 860);
      ctx.drawImage(imgs[0], 0, 740, 1080, 120, 0, 740, 1080, H - 740);
      // the drop in the tile (444 × 444 at 318, 225), as the app's TileDrop: 236 tall
      var k = 236 / 222, bw = 150 * k, bh = 226 * k;
      ctx.drawImage(imgs[1], 540 - bw / 2, 225 + (444 - bh) / 2 + 6, bw, bh);
      // the words under the tile
      var to = (c.to_name || '').trim(), from = (c.from_name || '').trim();
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      var y = 225 + 444 + 118;
      ctx.font = '300 86px ' + display;
      var head = [];
      if (to) wrapLines(ctx, to + ',', 920).forEach(function (l) { head.push([l, ink]); });
      wrapLines(ctx, to ? w.greetAfter[design] : w.greet[design], 920).forEach(function (l) { head.push([l, coral]); });
      head.forEach(function (l, i) { ctx.fillStyle = l[1]; ctx.fillText(l[0], W / 2, y + i * 94); });
      y += (head.length - 1) * 94;
      if (withWish) {
        var wishText = (c.message || '').trim() || w.wish[design], size = 40, lines = [];
        for (; size >= 32; size -= 2) {
          ctx.font = '400 ' + size + 'px ' + text;
          lines = wrapLines(ctx, wishText, 860);
          if (lines.length <= 6) break;
        }
        if (lines.length > 6) { lines = lines.slice(0, 6); lines[5] = lines[5].replace(/[\s,;:]*\S*$/, '') + '…'; }
        ctx.fillStyle = ink2;
        y += 96;
        lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y + i * size * 1.45); });
        y += (lines.length - 1) * size * 1.45;
      }
      if (from) {
        y += 76; ctx.font = '500 38px ' + text; ctx.fillStyle = ink;
        ctx.fillText('— ' + from, W / 2, y);
      }
      // Teri on a white sheet at the bottom, as the app's share pictures: the logo, the certificate, what Teri is
      var sx = 60, sw = 960, sh = 330, sy = 1860 - sh;
      ctx.save(); ctx.shadowColor = 'rgba(25, 43, 58, .16)'; ctx.shadowBlur = 70; ctx.shadowOffsetY = 26;
      rr(ctx, sx, sy, sw, sh, 60); ctx.fillStyle = 'rgba(255, 255, 255, .92)'; ctx.fill(); ctx.restore();
      rr(ctx, sx, sy, sw, sh, 60); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
      if (imgs[2]) ctx.drawImage(imgs[2], W / 2 - 76, sy + 58, 152, 152 * 154.5 / 284.5);
      ctx.font = '600 34px ' + text; ctx.fillStyle = coral;
      ctx.fillText(w.storyGift, W / 2, sy + 210);
      ctx.font = '400 30px ' + text; ctx.fillStyle = ink2;
      ctx.fillText(w.storyTag, W / 2, sy + 262);
      return new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/png'); });
    });
  }

  var story = { blob: null, url: null, busy: null };
  function makeStory() {
    var withWish = $('withWish').checked;
    $('preview').removeAttribute('src');
    story.blob = null;
    $('shareNow').disabled = true; $('save').setAttribute('aria-disabled', 'true');
    var job = drawStory(withWish).then(function (b) {
      if (story.busy !== job) return;
      story.blob = b;
      if (story.url) URL.revokeObjectURL(story.url);
      story.url = URL.createObjectURL(b);
      $('preview').src = story.url;
      $('save').href = story.url;
      $('shareNow').disabled = false; $('save').removeAttribute('aria-disabled');
    }).catch(function () {});
    story.busy = job;
    return job;
  }
  function openSheet() {
    var sh = $('sheet');
    hideCode();
    sh.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('on'); }); });
    var file = new File([new Blob([''], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    var canFiles = !!(navigator.canShare && navigator.share && (function () { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })());
    $('shareNow').hidden = !canFiles;
    $('holdHint').hidden = canFiles;
    makeStory();
    setTimeout(function () { $('sheetClose').focus(); }, 60);
  }
  function closeSheet() {
    var sh = $('sheet');
    sh.classList.remove('on');
    setTimeout(function () { sh.hidden = true; }, reduce ? 0 : 420);
    $('shareBtn').focus();
  }
  function shareStory() {
    if (!story.blob) return;
    var w = t();
    var file = new File([story.blob], 'teri-gift.png', { type: 'image/png' });
    navigator.share({ files: [file], text: w.shareText + ' ' + GO }).catch(function () {});
  }

  /* ---------- loading ---------- */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var need = ['300 44px "Inter Display"', '400 17px Inter', '500 16px Inter', '600 17px Inter'];
    return Promise.race([Promise.all(need.map(function (f) { return document.fonts.load(f, 'Аа Әә Ққ Ңң Өө Ұұ Үү Іі ₸'); })), wait(1500)]).catch(function () {});
  }

  function begin(c) {
    card = c;
    var saved = store('teri.lang');
    if (saved !== 'ru' && saved !== 'kk') lang = c.lang === 'kk' ? 'kk' : 'ru';
    if (c.status === 'cancelled') { problem = 'cancelled'; state = 'problem'; render(); return; }
    var opened = c.status === 'redeemed' || (!demo && store('teri.gift.' + token) === 'opened');
    state = opened ? 'open' : 'closed';
    render();
    ambientStart();
    if (opened) enterOpen(true);
  }

  function load() {
    state = 'loading'; problem = null; render();
    if (demo) {
      var s = q.get('s');
      token = 'demo';
      fontsReady().then(function () {
        begin({ status: s === 'redeemed' ? 'redeemed' : 'paid', amount: 20000, design: demo,
          to_name: q.get('to') === '' ? '' : 'Айгерим', from_name: q.get('from') === '' ? '' : 'Бота', message: q.get('m') || null,
          lang: lang, code: 'K7QM-4TZX-9HWP', phone_hint: null, confirm: true });
      });
      return;
    }
    if (!/^[a-z0-9]{16,40}$/.test(token)) { problem = 'notFound'; state = 'problem'; render(); return; }
    Promise.all([
      fetch(SUPABASE_URL + '/rest/v1/rpc/gift_card_view', {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_token: token })
      }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }),
      fontsReady()
    ]).then(function (res) {
      var c = res[0];
      if (!c || !c.status) { problem = 'notFound'; state = 'problem'; render(); return; }
      begin(c);
    }).catch(function () { problem = 'error'; state = 'problem'; render(); });
  }

  /* ---------- wiring ---------- */
  // the link-preview pictures are drawn from the same drops, words and particles (_build/og.html)
  if (document.body.hasAttribute('data-og')) {
    window.TeriGift = { DROP: DROP, T: T, KINDS: KINDS, drawShape: drawShape, seeded: seeded };
    return;
  }
  $('seal').addEventListener('click', openGift);
  $('openBtn').addEventListener('click', openGift);
  $('retry').addEventListener('click', load);
  $('again').addEventListener('click', replay);
  $('codeBox').addEventListener('click', function (e) { if (codeShown) return; showCode(e); });
  $('toggleCode').addEventListener('click', function (e) { if (codeShown) hideCode(); else showCode(null); });
  $('copy').addEventListener('click', function () {
    var b = this, code = card && card.code;
    if (!code) return;
    var done = function () {
      b.innerHTML = I.check + '<span>' + esc(t().copied) + '</span>';
      setTimeout(function () { b.innerHTML = I.copy + '<span>' + esc(t().copy) + '</span>'; }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, function () { showCode(null); });
    else showCode(null);
  });
  $('activate').addEventListener('click', function () {
    var started = Date.now();
    setTimeout(function () {
      if (!document.hidden && Date.now() - started < 5000 && state === 'open') {
        $('noApp').hidden = false;
        anim($('noApp'), [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.23,1,.32,1)' });
      }
    }, 1600);
  });
  $('shareBtn').addEventListener('click', openSheet);
  $('sheetClose').addEventListener('click', closeSheet);
  $('sheetBg').addEventListener('click', closeSheet);
  $('withWish').addEventListener('change', makeStory);
  $('shareNow').addEventListener('click', shareStory);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('sheet').hidden) closeSheet(); });
  document.querySelectorAll('.langs [data-lang]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (state === 'opening') return;
      lang = a.getAttribute('data-lang'); store('teri.lang', lang); render();
      if (state === 'open') { placePerf(); }
    });
  });

  // icons into the static buttons
  $('tapIcon').innerHTML = I.up;
  $('preview').alt = '';
  $('shareBtn').insertAdjacentHTML('afterbegin', I.share);
  $('activate').insertAdjacentHTML('afterbegin', I.drop);
  $('lockIcon').innerHTML = I.lock;
  $('doneIcon').innerHTML = I.check;
  $('revealIcon').innerHTML = I.eye;
  $('again').insertAdjacentHTML('afterbegin', I.again);
  $('subIcon').innerHTML = I.lock;
  $('save').insertAdjacentHTML('afterbegin', I.down);
  $('shareNow').insertAdjacentHTML('afterbegin', I.share);
  $('appstore').href = APPSTORE; $('playLink').href = PLAY; $('noAppStore').href = PLAY_LIVE && ANDROID ? PLAY : APPSTORE;

  var saved = store('teri.lang'), askLang = (q.get('l') || '').toLowerCase(), pageLang = document.body.getAttribute('data-page-lang');
  lang = demo && (askLang === 'kk' || askLang === 'ru') ? askLang
    : saved === 'kk' || saved === 'ru' ? saved
    : pageLang === 'kk' || pageLang === 'ru' ? pageLang
    : /^kk/i.test(navigator.language || '') ? 'kk' : 'ru';
  document.body.setAttribute('data-design', demo || design);
  if (demo) design = demo;
  load();
})();
