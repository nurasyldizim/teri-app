// Teri: a shared product, teri.care/p/12/ (27 Dec 2026; the older links are …/p/?id=12). What stands in the page is of the day
// it was built (_build/products.py): the photo, the name, for which skin; the price, whether it is there and when it can come
// are asked now (product_page, with the app's publishable key). «Узнать, подходит ли мне» opens the product in Teri.
(function () {
  'use strict';
  var URL_ = 'https://czoqtfpljmfhczwvqyfh.supabase.co', KEY = 'sb_publishable_ZJZq3Ja1BYEUalUcIYGS4g_tq31fFUC';
  var PLAY = 'https://play.google.com/store/apps/details?id=kz.teri.app';
  var T = {
    ru: {
      ask: 'Узнать, подходит ли мне', openTeri: 'Открыть Teri', noApp: 'Ещё нет Teri?',
      has: 'Есть в наличии', soon: 'Есть в наличии, по Алматы привезём {when}', today: 'сегодня', tomorrow: 'завтра',
      out: 'Сейчас нет в наличии. Добавьте в избранное в Teri, и мы сообщим, когда появится.',
      some: 'Средство в Teri', goneT: 'Этого средства больше нет', gone: 'Похожее подберём в Teri: бесплатно, по фото или по ответам.', any: 'Любая кожа', sensitive: 'Чувствительная', ml: 'мл',
      skin: { dry: 'Сухая', oily: 'Жирная', combination: 'Комбинированная', normal: 'Нормальная' },
      months: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
      step: { cleanser_oil: 'гидрофильное масло', cleanser: 'для умывания', toner: 'тонер', serum: 'сыворотка', moisturizer: 'крем', eye_care: 'для кожи вокруг глаз', sunscreen: 'солнцезащитный крем', spot_care: 'точечный уход', mask: 'маска' }
    },
    kk: {
      ask: 'Маған сай ма?', openTeri: 'Teri-ді ашу', noApp: 'Teri әлі жоқ па?',
      has: 'Сатылымда бар', soon: 'Сатылымда бар, Алматы бойынша {when} жеткіземіз', today: 'бүгін', tomorrow: 'ертең',
      out: 'Қазір сатылымда жоқ. Teri-де таңдаулыға қосыңыз, келгенде хабарлаймыз.',
      some: 'Teri-дегі өнім', goneT: 'Бұл өнім енді жоқ', gone: 'Ұқсасын Teri-де тегін таңдап береміз: фото немесе жауаптар бойынша.', any: 'Кез келген тері', sensitive: 'Сезімтал', ml: 'мл',
      skin: { dry: 'Құрғақ', oily: 'Майлы', combination: 'Аралас', normal: 'Қалыпты' },
      months: ['қаңтарда', 'ақпанда', 'наурызда', 'сәуірде', 'мамырда', 'маусымда', 'шілдеде', 'тамызда', 'қыркүйекте', 'қазанда', 'қарашада', 'желтоқсанда'],
      step: { cleanser_oil: 'гидрофильді май', cleanser: 'жуынуға арналған', toner: 'тонер', serum: 'сарысу', moisturizer: 'крем', eye_care: 'көз айналасына', sunscreen: 'күннен қорғайтын крем', spot_care: 'нүктелік күтім', mask: 'маска' }
    }
  };
  var $ = function (id) { return document.getElementById(id); };
  var p = window.TERI_PRODUCT || {}, live, lang = 'ru', failed = false, broken = null;   // live: undefined while it is asked, null when the shop has it no longer
  var asked = (new URLSearchParams(location.search).get('id') || '').trim();
  var id = p.id || (/^[1-9]\d{0,8}$/.test(asked) ? Number(asked) : 0);
  var ua = navigator.userAgent, android = /Android/i.test(ua), phone = android || /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

  // the page's own photo stands on its shadow; the shop's one is asked for only when the shop has got another in the meantime
  function photo(path) { return !path ? '' : /^http/.test(path) ? path : URL_ + '/storage/v1/object/public/products/' + path.split('/').map(encodeURIComponent).join('/'); }
  function money(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0') + '\u00A0₸'; }
  function whole(s) { return lang === 'kk' ? s.replace(/-(?=[а-яәғқңөұүһі])/g, '\u2011') : s; }
  /** today in Almaty and the days after it, YYYY-MM-DD */
  function day(plus) { return new Date(Date.now() + 5 * 3600e3 + plus * 864e5).toISOString().slice(0, 10); }
  function when(d) { var t = T[lang]; return d <= day(0) ? t.today : d === day(1) ? t.tomorrow : Number(d.slice(8)) + ' ' + t.months[Number(d.slice(5, 7)) - 1]; }
  function put(el, text) { el.textContent = whole(text || ''); el.hidden = !text; }

  function link() {
    var to = id && live !== null ? 'product/' + id : '';
    // Chrome on Android: Teri when it is there, otherwise its page in Google Play
    if (android && /Chrome\//.test(ua) && !/; wv\)/.test(ua)) return 'intent://' + to + '#Intent;scheme=teri;package=kz.teri.app;S.browser_fallback_url=' + encodeURIComponent(PLAY) + ';end';
    return 'teri://' + to;
  }

  function show() {
    var t = T[lang], x = live || p, gone = live === null || !id;
    document.documentElement.lang = lang;
    document.body.classList.toggle('gone', gone);
    $('noapp').textContent = whole(t.noApp);
    $('open').textContent = whole(gone ? t.openTeri : t.ask);
    $('open').href = link();
    // a computer has no Teri: only where to get it
    $('open').hidden = !phone;
    if ($('back')) $('back').href = (lang === 'kk' ? '/' : '/ru/') + 'catalog/';
    document.querySelectorAll('.langs [data-lang]').forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    var shot = $('shot'), img = shot.querySelector('img'), src = gone ? '' : p.photo && x.image_path === p.image_path ? p.photo : photo(x.image_path);
    if (src === broken) src = '';
    if (src && (!img || img.getAttribute('src') !== src)) { if (!img) { img = document.createElement('img'); shot.appendChild(img); } img.src = src; }
    if (img) {
      img.alt = gone ? '' : [x.brand, lang === 'kk' ? x.name_kk || x.name_ru : x.name_ru].filter(Boolean).join(' ');
      // a photo that does not load leaves no torn picture behind
      img.onerror = function () { broken = img.getAttribute('src'); show(); };
      if (img.complete && !img.naturalWidth) { broken = img.getAttribute('src'); src = ''; }
      if (!src) img.remove();
    }
    shot.classList.toggle('empty', !src);
    var name = gone ? t.goneT : (lang === 'kk' && x.name_kk) || x.name_ru || (failed ? t.some : '');
    $('name').textContent = name;
    $('name').className = 'name' + (name.length > 44 ? ' long' : '');
    document.title = gone ? 'Teri' : [x.brand, name].filter(Boolean).join(' ') + ' · Teri';
    var ml = Number(x.volume_ml) > 0 ? ', ' + Number(x.volume_ml) + '\u00A0' + t.ml : '';
    put($('kind'), gone || !x.brand ? '' : x.brand + ' · ' + (t.step[x.step] || '') + ml);
    var price = $('price'); price.textContent = ''; price.hidden = !live;
    if (live) {
      price.appendChild(document.createTextNode(money(live.price_kzt)));
      price.className = 'price' + (live.full_kzt ? ' sale' : '');
      if (live.full_kzt) { var s = document.createElement('s'); s.textContent = money(live.full_kzt); price.appendChild(s); }
    }
    put($('stock'), gone ? t.gone : !live ? '' : !live.in_stock ? t.out : live.soon ? t.soon.replace('{when}', when(live.soon)) : t.has);
    var chips = $('chips'), list = [];
    if (!gone && x.name_ru) {
      var skins = x.skins || [];
      list = (skins.length >= 4 ? [t.any] : skins.map(function (k) { return t.skin[k]; })).concat(x.sensitive ? [t.sensitive] : [], (x.helps || []).map(function (h) { return h[lang] || h.ru; }).slice(0, 2));
    }
    chips.textContent = ''; chips.hidden = !list.length;
    list.filter(Boolean).forEach(function (w) { var li = document.createElement('li'); li.textContent = whole(w); chips.appendChild(li); });
  }

  var saved = null;
  try { saved = localStorage.getItem('teri.lang'); } catch (e) {}
  lang = saved === 'kk' || saved === 'ru' ? saved : /\/kk\/?$/.test(location.pathname) || /[?&]l=kk\b/.test(location.search) || /^kk/i.test(navigator.language || '') ? 'kk' : 'ru';
  show();
  if (id) {
    fetch(URL_ + '/rest/v1/rpc/product_page', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_id: id }) })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (d) { live = d; show(); })
      .catch(function () { failed = true; show(); });   // without an answer: the product without its price
  }
  document.querySelectorAll('.langs [data-lang]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      lang = a.getAttribute('data-lang'); show();
      try { localStorage.setItem('teri.lang', lang); } catch (x) {}
    });
  });
})();
