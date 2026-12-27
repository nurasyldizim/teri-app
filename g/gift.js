/* Teri: a gift card (27 Nov 2026, redesign of Step 53's page; «Свет» since 26 Dec 2026). …/g/<lang>/<design>/?t=<token>
   (the older …/g/?t=<token> works the same). The card comes from the database (gift_card_view, with
   the app's publishable key, as in the app): the occasion, to whom, from whom, the wishes, the amount,
   and the code while the certificate can still be activated.
   As in the app (teri/src/app/gift/[token].tsx): the envelope with a wax seal in the window's light; a tap: the seal
   melts, the flap turns, the card rises out of it, the envelope goes away. The code stays hidden until she taps it, is
   hidden again when she leaves the page, and is never on the picture for stories (no amount there either, and no link to
   this page). «Активировать в Teri» opens teri://gift/<token>: the app shows the gift and activates it. */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://czoqtfpljmfhczwvqyfh.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_ZJZq3Ja1BYEUalUcIYGS4g_tq31fFUC';
  var PLAY_LIVE = true;  // Google Play: set to true when Teri is public there (also in ../go, ../i, ../p)
  var APPSTORE = 'https://apps.apple.com/kz/app/id6825749281';
  var PLAY = 'https://play.google.com/store/apps/details?id=kz.teri.app';
  var GO = 'https://teri.care/go/?c=gift';
  var LOGO = '/img/logo.svg';
  var SHOW = '"Teri Show", "Times New Roman", Georgia, serif', TEXT = 'Inter, system-ui, sans-serif';
  var DESIGNS = ['birthday', 'newyear', 'march8', 'thanks', 'any'];

  var T = {
    ru: {
      loading: 'Открываем открытку…',
      titleFrom: ['{name}', 'шлёт вам подарок'], title: ['Вам прислали', 'подарок'],
      tap: 'Нажмите на печать', seal: 'Открыть подарок',
      greet: { birthday: 'С днём рождения!', newyear: 'С Новым годом!', march8: 'С 8 Марта!', thanks: 'Спасибо!', any: 'Это вам!' },
      greetAfter: { birthday: 'с днём рождения!', newyear: 'с Новым годом!', march8: 'с 8 Марта!', thanks: 'спасибо!', any: 'это вам!' },
      wish: {
        birthday: 'Пусть кожа сияет, а каждое утро начинается с любимого ухода.',
        newyear: 'Пусть новый год будет полон заботы о себе и радостных моментов.',
        march8: 'Пусть весна дарит радость, а уход — сияние.',
        thanks: 'Это маленький знак большой благодарности.',
        any: 'Просто так — чтобы порадовать. Пусть уход будет в удовольствие.'
      },
      voiceFrom: 'Послушайте, что говорит {name}', voice: 'Вам оставили голос', play: 'Послушать', pause: 'Пауза',
      certificate: 'Подарочный сертификат Teri',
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
      storyTag: 'Корейский уход по селфи',
      picture: 'Картинка для сторис'
    },
    kk: {
      loading: 'Ашықхатты ашып жатырмыз…',
      titleFrom: ['{name}', 'сізге сыйлық жіберді'], title: ['Сізге сыйлық', 'келді'],
      tap: 'Ашу үшін мөрді түртіңіз', seal: 'Сыйлықты ашу',
      greet: { birthday: 'Туған күніңізбен!', newyear: 'Жаңа жылыңызбен!', march8: '8 наурыз мерекесімен!', thanks: 'Рахмет!', any: 'Бұл — сізге!' },
      greetAfter: { birthday: 'туған күніңізбен!', newyear: 'Жаңа жылыңызбен!', march8: '8 наурыз мерекесімен!', thanks: 'рахмет!', any: 'бұл — сізге!' },
      wish: {
        birthday: 'Теріңіз жарқырап, әр таңыңыз сүйікті күтімнен басталсын.',
        newyear: 'Жаңа жыл өзіңізге деген қамқорлық пен қуанышқа толы болсын.',
        march8: 'Көктем қуаныш, ал күтім жарқырау сыйласын.',
        thanks: 'Бұл — үлкен алғысымның кішкентай белгісі.',
        any: 'Жай ғана — сізді қуантқым келді. Күтім ләззат сыйласын.'
      },
      voiceFrom: '{name} не айтқанын тыңдаңыз', voice: 'Сізге арнап дауысын қалдырды', play: 'Тыңдау', pause: 'Кідірту',
      certificate: 'Teri сыйлық сертификаты',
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
      storyTag: 'Селфи бойынша корей күтімі',
      picture: 'Сторис үшін сурет'
    }
  };

  // «Teri-де», «App Store-дан» do not break at their hyphen
  (function bind(o) {
    for (var k in o) if (typeof o[k] === 'string') o[k] = o[k].replace(/-(?=[а-яәғқңөұүһі])/g, '\u2011'); else bind(o[k]);
  })(T.kk);

  // drawn icons, one style (the app's icons.tsx)
  function icon(d, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + d + '</svg>';
  }
  var I = {
    go: icon('<path d="M4.5 12h15"/><path d="M13.5 6l6 6-6 6"/>'),
    share: icon('<path d="M12 3.5v11"/><path d="M8 7.5l4-4 4 4"/><path d="M6.5 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5"/>'),
    copy: icon('<rect x="9" y="9" width="11" height="11" rx="2.4"/><path d="M15 9V6.4A2.4 2.4 0 0 0 12.6 4H6.4A2.4 2.4 0 0 0 4 6.4v6.2A2.4 2.4 0 0 0 6.4 15H9"/>'),
    eye: icon('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff: icon('<path d="M4 4l16 16"/><path d="M9.6 5.9A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-2.7 3.4M6.4 7.6A15 15 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9.3 9.3 0 0 0 4.2-1"/><path d="M10 10.2a2.8 2.8 0 0 0 3.8 3.8"/>'),
    lock: icon('<rect x="5" y="11" width="14" height="10" rx="2.4"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    check: icon('<circle cx="12" cy="12" r="9"/><path d="M8 12.4l2.7 2.7L16.2 9.6"/>'),
    down: icon('<path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 20h14"/>'),
    again: icon('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'),
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.4" y="5" width="4" height="14" rx="1.4"/><rect x="13.6" y="5" width="4" height="14" rx="1.4"/></svg>',
    busy: icon('<path d="M12 3a9 9 0 0 1 9 9"/>')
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

  /* ---------- the giver's voice, up to 15 seconds: played only by a tap ---------- */
  var voice = { sound: null, raf: 0 };
  function clock(ms) { var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  /** how loud it was, as little columns with round ends (each in 6 points of 237, 44 high) */
  function wave(peaks) {
    var d = '', n = 40, list = peaks && peaks.length ? peaks : [];
    for (var i = 0; i < n; i++) {
      var p = list.length ? Number(list[Math.min(list.length - 1, Math.floor(i * list.length / n))]) || 0 : 26 + 16 * Math.sin(i * 1.7);
      var h = 5 + Math.min(100, Math.max(0, p)) / 100 * 34, x = i * 6 + 1.5;
      d += 'M' + x + ' ' + ((44 - h) / 2).toFixed(1) + 'V' + ((44 + h) / 2).toFixed(1);
    }
    var one = '<svg viewBox="0 0 237 44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="' + d + '"/></svg>';
    return one + one;
  }
  function voiceNow() {
    var a = voice.sound, ms = card.voice.ms, on = !!a && !a.paused && !a.ended, w = t(), b = $('vplay');
    b.innerHTML = !a ? I.busy : on ? I.pause : I.play;
    b.setAttribute('aria-busy', a ? 'false' : 'true');
    b.setAttribute('aria-label', on ? w.pause : w.play);
    $('vtime').textContent = clock(on || (a && a.currentTime > 0) ? a.currentTime * 1000 : ms);
    $('vwave').style.setProperty('--at', (a ? Math.min(100, a.currentTime * 100000 / ms) : 0) + '%');
    cancelAnimationFrame(voice.raf);
    if (on) voice.raf = requestAnimationFrame(function step() {
      $('vwave').style.setProperty('--at', Math.min(100, a.currentTime * 100000 / ms) + '%');
      $('vtime').textContent = clock(a.currentTime * 1000);
      voice.raf = requestAnimationFrame(step);
    });
  }
  function renderVoice(from) {
    var v = card.voice, w = t();
    $('voice').hidden = !v;
    if (!v) return;
    if (!$('vwave').firstChild) $('vwave').innerHTML = wave(v.peaks);
    $('vtext').textContent = from ? fill(w.voiceFrom, from) : w.voice;
    voiceNow();
  }
  /** fetched with the card, so that the tap itself starts it (a phone's browser plays nothing later than the tap) */
  function loadVoice() {
    if (!card.voice || voice.sound || demo) return;
    fetch(SUPABASE_URL + '/rest/v1/rpc/gift_voice', {
      method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_token: token })
    }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(function (r) {
      if (!r || !r.audio) throw new Error('none');
      var raw = atob(r.audio), bytes = new Uint8Array(raw.length);
      for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
      var a = new Audio(URL.createObjectURL(new Blob([bytes], { type: r.mime })));
      a.preload = 'auto';
      ['play', 'pause'].forEach(function (e) { a.addEventListener(e, voiceNow); });
      a.addEventListener('ended', function () { a.currentTime = 0; voiceNow(); });
      voice.sound = a;
      voiceNow();
    }).catch(function () { card.voice = null; $('voice').hidden = true; });
  }
  function voiceTap() {
    var a = voice.sound;
    if (!a) return;
    if (!a.paused) { a.pause(); return; }
    var p = a.play();
    if (p && p.catch) p.catch(voiceNow);
  }
  function hush() { if (voice.sound && !voice.sound.paused) voice.sound.pause(); }

  /* ---------- big words: as large as their row allows ---------- */
  var ruler = document.createElement('canvas').getContext('2d');
  /** the width of a line of Teri Display at size 1 */
  function showWidth(line) { ruler.font = '300 100px ' + SHOW; return ruler.measureText(line).width / 100 - 0.01 * line.length; }
  function showSize(lines, room, max) {
    var w = Math.max.apply(null, lines.map(showWidth).concat(0.1));
    return Math.min(max, room / w);
  }
  function setLines(el, lines) {
    el.textContent = '';
    lines.forEach(function (l) { var sp = document.createElement('span'); sp.textContent = l; el.appendChild(sp); });
  }
  /** the greeting in one or two lines (the app's gift-card-view.tsx): «Айгерим, / с днём рождения!», «С днём / рождения!» */
  function greeting(w, to) {
    if (to) return [to + ',', w.greetAfter[design]];
    var g = w.greet[design], at = g.split(' '), best = null;
    if (showWidth(g) <= 4.2) return [g];
    for (var i = 1; i < at.length; i++) {
      if (at[i - 1].length <= 2 || /^[—–-]/.test(at[i])) continue;
      var pair = [at.slice(0, i).join(' '), at.slice(i).join(' ')], wide = Math.max(showWidth(pair[0]), showWidth(pair[1]));
      if (!best || wide < best.wide) best = { wide: wide, lines: pair };
    }
    return best ? best.lines : [g];
  }

  /* ---------- the envelope (the app's components/light/envelope.tsx), its layers on a 1000 × 640 grid ---------- */
  var OPEN_MS = 2500;
  function span(p, from, to) {
    var x = Math.min(1, Math.max(0, (p - from) / (to - from)));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  // the seal lights up and melts, the flap turns, the card rises, the envelope goes away, the card takes its place
  function film(p) {
    return {
      wax: p < 0.09 ? 1 + 0.4 * (p / 0.09) : 1.4 * (1 - span(p, 0.09, 0.24)),
      flap: span(p, 0.18, 0.42), card: span(p, 0.36, 0.8), away: span(p, 0.68, 1), grow: span(p, 0.6, 1)
    };
  }
  function lerp(x, x0, x1, y0, y1) { return y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0))); }
  var geo = null, seen = null;

  // the card's width in the page, then where the envelope lies under the title on this screen
  function place() {
    var stage = $('stage'), col = Math.round(stage.clientWidth);
    if (!col) return;
    seen = { w: window.innerWidth, h: window.innerHeight };
    var room = window.innerHeight - stage.getBoundingClientRect().top - window.scrollY;
    // the open card and the button under it fit the screen where they can
    var W = Math.round(Math.max(Math.min(col, 380, (room - 96) / 1.389), Math.min(col, 310)));
    $('card').style.setProperty('--u', (W / 1080) + 'px');
    $('cut').style.width = W + 'px';
    var greet = $('greet'), lines = [].map.call(greet.children, function (x) { return x.textContent; });
    greet.style.setProperty('--s', Math.floor(W / 1080 * showSize(lines, 930, 148) * 10) / 10 + 'px');
    if (state !== 'closed') return;
    var w = Math.min(col, 380), h = w * 0.64, title = $('title');
    var tl = [].map.call(title.children, function (x) { return x.textContent; });
    title.style.fontSize = Math.floor(showSize(tl, col - 20, Math.min(66, room * 0.115)) * 10) / 10 + 'px';
    var th = title.offsetHeight, top = Math.max(th + 22, Math.min(room - h - 104, th + 190));
    geo = { W: W, H: $('card').offsetHeight, w: w, h: h, top: top, small: Math.min(1, 0.9 * w / W) };
    stage.style.setProperty('--w', w + 'px');
    title.style.top = Math.max(6, (top - th) * 0.46) + 'px';
    $('seal').style.top = top + 'px';
    $('tap').style.top = top + h + 24 + 'px';
    stage.style.minHeight = top + h + 84 + 'px';
    pose(film(0));
  }

  // every layer where the film has it
  function pose(f) {
    var g = geo, k = g.w / 1000, inside = g.H * g.small;
    var rise = Math.max(0, inside - g.h * 0.42);
    // the card rises to its place at the top of the stage: where the envelope lies too high, it sinks under the card
    var sink = Math.max(0, rise - 26 * k - g.top);
    var down = sink * f.card, gone = 260 * f.away;
    var under = $('envUnder').style, over = $('envOver').style;
    under.transform = over.transform = 'translateY(' + (g.top + down + gone) + 'px)';
    under.opacity = over.opacity = lerp(f.away, 0.35, 1, 1, 0);
    var y = g.top + down + 26 * k - f.card * rise, scale = g.small + (1 - g.small) * f.grow;
    $('card').style.transform = 'translateY(' + y * (1 - f.grow) + 'px) scale(' + scale + ')';
    var cut = $('cut').style;
    cut.visibility = f.flap > 0.02 ? 'visible' : 'hidden';
    cut.clipPath = f.away >= 1 ? 'none' : 'inset(-400px -80px ' + (g.H - (g.top + down + gone + g.h - 6 * k)) + 'px -80px)';
    var turn = f.flap * 180;
    $('flap').style.transform = 'perspective(900px) rotateX(' + turn + 'deg)';
    $('flap').style.opacity = turn < 90 ? 1 : 0;
    $('flapIn').style.transform = 'perspective(900px) rotateX(' + (turn - 180) + 'deg)';
    $('flapIn').style.opacity = turn < 90 ? 0 : 1;
    $('wax').style.opacity = lerp(f.wax, 0, 0.35, 0, 1);
    $('wax').style.transform = 'scale(' + lerp(f.wax, 0, 1.4, 0.5, 1.16) + ')';
    $('glow').style.opacity = f.wax > 1 ? lerp(f.wax, 1, 1.4, 0, 0.9) : lerp(f.wax, 0.4, 1, 0.9, 0) * Math.min(1, f.wax / 0.4);
  }

  function lie() {
    ['cut', 'card'].forEach(function (id) { var st = $(id).style; st.transform = ''; st.clipPath = ''; st.visibility = ''; });
    $('stage').style.minHeight = '';
  }

  /* ---------- the page ---------- */
  function setTexts() {
    var w = t();
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { var v = w[el.getAttribute('data-t')]; if (typeof v === 'string') el.textContent = v; });
    $('preview').alt = w.picture;
    $('sheetClose').setAttribute('aria-label', w.close);
    document.querySelectorAll('.langs [data-lang]').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-lang') === lang ? 'true' : 'false'); });
  }

  function renderCard() {
    var w = t(), c = card;
    design = DESIGNS.indexOf(c.design) >= 0 ? c.design : 'any';
    document.body.setAttribute('data-design', design);
    var to = (c.to_name || '').trim(), from = (c.from_name || '').trim();
    // the envelope: who sends it, and to whom on its pocket
    setLines($('title'), from ? [fill(w.titleFrom[0], from), w.titleFrom[1]] : w.title);
    $('name').hidden = !to;
    $('name').textContent = to;
    $('seal').setAttribute('aria-label', w.seal);
    // the card
    var greet = greeting(w, to);
    setLines($('greet'), greet);
    $('greet').classList.toggle('one', greet.length === 1);
    var wish = (c.message || '').trim() || w.wish[design];
    $('wish').classList.toggle('long', wish.length > 120);
    $('wish').textContent = wish;
    $('sign').hidden = !from;
    $('sign').textContent = '— ' + from;
    $('amount').innerHTML = esc(money(c.amount).replace(/\s*₸$/, '')) + '<small>\u00A0₸</small>';
    var unused = c.status === 'paid' && !!c.code;
    $('code').hidden = !unused;
    $('done').hidden = c.status !== 'redeemed';
    renderVoice(from);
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
    var there = next === 'closed' || next === 'opening' || next === 'open', lying = next === 'open';
    $('loading').hidden = next !== 'loading';
    $('problem').hidden = next !== 'problem';
    $('stage').hidden = !there;
    document.body.classList.toggle('is-closed', next === 'closed');
    $('cut').setAttribute('aria-hidden', lying ? 'false' : 'true');
    $('cut').classList.toggle('out', lying);
    ['title', 'envUnder', 'envOver', 'tap'].forEach(function (id) { $(id).hidden = lying; });
    $('seal').hidden = next !== 'closed';
    $('under').hidden = !lying;
    if (lying) lie();
    if (next === 'problem') {
      $('problemText').textContent = t()[problem];
      $('retry').hidden = problem !== 'error';
    }
  }

  function render() {
    setTexts();
    if (card) renderCard();
    show(state);
    if (card) place();
  }
  // a phone's bar that slides away while she scrolls is not a new screen
  window.addEventListener('resize', function () {
    if (!card || state === 'opening' || !seen) return;
    if (window.innerWidth === seen.w && (state === 'open' || Math.abs(window.innerHeight - seen.h) < 130)) return;
    place();
  });

  function enterOpen(come) {
    show('open');
    place();
    $('under').classList.toggle('come', !!come && !reduce);
    setTimeout(dustStart, 60);
  }

  function openGift() {
    if (state !== 'closed' || !geo) return;
    if (!demo) store('teri.gift.' + token, 'opened');
    haptic();
    if (reduce) { enterOpen(false); return; }
    show('opening');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    [['title', -14], ['tap', 10]].forEach(function (x) {
      anim($(x[0]), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(' + x[1] + 'px)' }], { duration: 300, easing: 'cubic-bezier(.23,1,.32,1)' });
    });
    var t0 = 0;
    requestAnimationFrame(function frame(now) {
      if (!t0) t0 = now;
      var p = Math.min(1, (now - t0) / OPEN_MS);
      if (state !== 'opening') return;
      pose(film(p));
      if (p < 1) { requestAnimationFrame(frame); return; }
      still(['title', 'tap']);
      enterOpen(true);
    });
  }
  function still(ids) {
    ids.forEach(function (id) { var el = $(id); if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); });
  }

  function replay() {
    hideCode();
    hush();
    window.scrollTo({ top: 0, behavior: 'auto' });
    show('closed');
    place();
  }

  /* ---------- the picture for stories: the card's picture whole, the words, and Teri; no code, no amount ---------- */
  function loadImg(src) {
    return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; });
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
  /** the logo in the picture's own ink */
  function inked(im, w, h, color) {
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d');
    ctx.drawImage(im, 0, 0, w, h); ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    return cv;
  }
  function artOf(name) { return getComputedStyle(document.body).getPropertyValue('--art' + name).trim(); }
  function drawStory(withWish) {
    var W = 1080, H = 1920, w = t(), c = card;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var fonts = ['300 86px "Teri Show"', '400 40px Inter', '500 38px Inter', '600 30px Inter'];
    var ready = document.fonts && document.fonts.load ? Promise.all(fonts.map(function (f) { return document.fonts.load(f, 'АӘҒҚҢӨҰҮҺІ аәғқңөұүһі ₸'); })).catch(function () {}) : Promise.resolve();
    var src = (artOf('').match(/url\(["']?([^"')]+)/) || [])[1];
    return ready.then(function () {
      return Promise.all([loadImg(src), loadImg(LOGO).catch(function () { return null; })]);
    }).then(function (imgs) {
      var ink = artOf('-ink'), soft = artOf('-soft');
      // as the app's 9 : 16 picture: the art a little up, the words from 1010 down
      ctx.fillStyle = artOf('-ground'); ctx.fillRect(0, 0, W, H);
      ctx.drawImage(imgs[0], (W - 1980 * 9 / 16) / 2, -60, 1980 * 9 / 16, 1980);
      var to = (c.to_name || '').trim(), from = (c.from_name || '').trim();
      var lines = greeting(w, to), size = showSize(lines, 930, 144), lead = size * 0.98;
      ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
      if ('letterSpacing' in ctx) ctx.letterSpacing = (-0.01 * size) + 'px';
      ctx.font = '300 ' + size + 'px ' + SHOW; ctx.fillStyle = ink;
      var y = 1034 + (lines.length === 1 ? 70 : 0);
      lines.forEach(function (l, i) { ctx.fillText(l, W / 2, y + i * lead); });
      y += (lines.length - 1) * lead;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      if (withWish) {
        var wishText = (c.message || '').trim() || w.wish[design], ws = 40, rows = [];
        for (; ws >= 32; ws -= 2) {
          ctx.font = '400 ' + ws + 'px ' + TEXT;
          rows = wrapLines(ctx, wishText, 830);
          if (rows.length <= 6) break;
        }
        if (rows.length > 6) { rows = rows.slice(0, 6); rows[5] = rows[5].replace(/[\s,;:]*\S*$/, '') + '…'; }
        ctx.fillStyle = soft;
        y += 86;
        rows.forEach(function (l, i) { ctx.fillText(l, W / 2, y + i * ws * 1.4); });
        y += (rows.length - 1) * ws * 1.4;
      }
      if (from) {
        y += 68; ctx.font = '500 38px ' + TEXT; ctx.fillStyle = ink;
        ctx.fillText('— ' + from, W / 2, y);
      }
      // what it is, at the foot
      if (imgs[1]) ctx.drawImage(inked(imgs[1], 456, Math.round(456 * 154.5 / 284.5), ink), W / 2 - 76, 1640, 152, 152 * 154.5 / 284.5);
      ctx.font = '600 34px ' + TEXT; ctx.fillStyle = ink;
      ctx.fillText(w.certificate, W / 2, 1784);
      ctx.font = '400 30px ' + TEXT; ctx.fillStyle = soft;
      ctx.fillText(w.storyTag, W / 2, 1832);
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
    var head = $('sheetTitle');
    head.style.fontSize = Math.floor(showSize([head.textContent], head.clientWidth, 38) * 10) / 10 + 'px';
    requestAnimationFrame(function () { requestAnimationFrame(function () { sh.classList.add('on'); }); });
    var file = new File([new Blob([''], { type: 'image/png' })], 'x.png', { type: 'image/png' });
    var canFiles = !!(navigator.canShare && navigator.share && (function () { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })());
    $('shareNow').hidden = !canFiles;
    $('holdHint').hidden = canFiles;
    makeStory();
    setTimeout(function () { $('sheetClose').focus({ preventScroll: true }); }, 60);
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
    var need = ['300 60px "Teri Show"', '400 17px Inter', '500 16px Inter', '600 17px Inter'];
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
    loadVoice();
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
  // the link-preview pictures are made of the same words and layers (_build/og.html)
  if (document.body.hasAttribute('data-og')) {
    window.TeriGift = { T: T, showSize: showSize, setLines: setLines };
    return;
  }
  // the seal is the button; a tap beside it opens the gift too
  $('stage').addEventListener('click', openGift);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { hideCode(); hush(); } });
  $('vplay').addEventListener('click', voiceTap);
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
      if (state === 'open') dustStart();
    });
  });

  // icons into the static buttons
  $('goIcon').innerHTML = I.go;
  $('preview').alt = '';
  $('shareBtn').insertAdjacentHTML('afterbegin', I.share);
  $('lockIcon').innerHTML = I.lock;
  $('doneIcon').innerHTML = I.check;
  $('revealIcon').innerHTML = I.eye;
  $('again').insertAdjacentHTML('afterbegin', I.again);
  $('subIcon').innerHTML = I.lock;
  $('sheetClose').innerHTML = I.close;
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
