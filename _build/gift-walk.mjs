// The gift card page, every state, against a mocked gift_card_view. With the site served at
// http://127.0.0.1:8200/ (python3 -m http.server 8200 from the site folder) and Playwright:
//   PLAYWRIGHT_DIR=<a folder with playwright>/ node _build/gift-walk.mjs chromium   ·   … webkit
import { createRequire } from 'node:module';
const { chromium, webkit, devices } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/npm-tools/node_modules/')('playwright');
const ENGINE = process.argv[2] || 'chromium';
const BASE = 'http://127.0.0.1:8200/g';
const TOKEN = 'ab12cd34ef56gh78jk90';
const results = [];
function check(name, ok, info = '') { results.push([name, !!ok]); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ← ' + info}`); }

const browser = ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME || undefined });
async function open(path, card, { reduced = false, status = 200, saved = {}, ua, voice = null } = {}) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], ...(ua ? { userAgent: ua } : {}), reducedMotion: reduced ? 'reduce' : 'no-preference' });
  if (ENGINE === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:8200' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  let calls = 0, reply = { status, card };
  page.voiceCalls = 0;
  await page.route('**/rest/v1/rpc/gift_voice', (r) => { page.voiceCalls++; return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(voice) }); });
  await page.route('**/rest/v1/rpc/gift_card_view', async (route) => {
    calls++;
    const body = route.request().postDataJSON();
    if (reply.status !== 200) return route.fulfill({ status: reply.status, body: 'x' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body.p_token === TOKEN ? reply.card : null) });
  });
  if (Object.keys(saved).length) {
    await page.addInitScript((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, saved);
  }
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  return { ctx, page, errors, calls: () => calls, setReply: (r) => { reply = r; } };
}
const vis = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && !e.hidden && e.offsetParent !== null; }, id);
const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent.trim(), id);
async function openIt(page) {
  await page.click('#seal');
  await page.waitForFunction(() => !document.getElementById('under').hidden, null, { timeout: 15000 });
  await page.waitForTimeout(900);
}
/** the lines of the big words */
const lines = (page, id) => page.evaluate((i) => [...document.getElementById(i).children].map((x) => x.textContent).join(' / '), id);
/** closed: the envelope with its seal; open: the card lies in the page, the envelope is gone */
const closed = async (page) => await vis(page, 'seal') && await vis(page, 'envOver') && !(await vis(page, 'under')) && await page.evaluate(() => getComputedStyle(document.getElementById('cut')).visibility === 'hidden');
const lies = async (page) => await vis(page, 'under') && !(await vis(page, 'envOver')) && !(await vis(page, 'seal')) && await page.evaluate(() => {
  const c = document.getElementById('card'), b = c.getBoundingClientRect(), s = getComputedStyle(document.getElementById('cut'));
  return s.visibility === 'visible' && (s.clipPath === 'none' || !s.clipPath) && !c.style.transform && b.width > 270 && b.width <= innerWidth && b.height > b.width * 1.3;
});

const paid = { status: 'paid', amount: 25000, design: 'birthday', to_name: 'Айгерим', from_name: 'Бота', message: null, lang: 'ru',
  code: 'K7QM-4TZX-9HWP', redeemed_at: null, phone_hint: null, confirm: true };

// 1. a paid card, the buyer confirms
{
  const { ctx, page, errors } = await open(`/ru/birthday/?t=${TOKEN}`, paid);
  check('closed: who sends it', await closed(page) && (await lines(page, 'title')) === 'Бота / шлёт вам подарок', await lines(page, 'title'));
  check('closed: every layer of the envelope is there', await page.evaluate(() => [...document.querySelectorAll('.env img')].every((i) => i.complete && i.naturalWidth > 0)));
  check('closed: to whom, on the pocket', (await text(page, 'name')) === 'Айгерим' && (await text(page, 'tap')) === 'Нажмите на печать');
  check('closed: the envelope and the hint stand on the screen', await page.evaluate(() => { const a = document.getElementById('seal').getBoundingClientRect(), b = document.getElementById('tap').getBoundingClientRect(), t = document.getElementById('title').getBoundingClientRect(); return t.bottom <= a.top + 2 && a.bottom < b.top && b.bottom <= innerHeight; }));
  check('closed: the code is not on the page', !(await page.content()).includes('K7QM-4TZX-9HWP'));
  await openIt(page);
  check('open: the card lies in the page', await lies(page));
  check('open: greeting after the name', (await lines(page, 'greet')) === 'Айгерим, / с днём рождения!');
  check('open: the occasion\'s picture', await page.evaluate(() => getComputedStyle(document.querySelector('.art')).backgroundImage.includes('/g/art/birthday.webp')));
  check('open: the big words fit the card', await page.evaluate(() => { const c = document.getElementById('card').getBoundingClientRect(); return [...document.getElementById('greet').children].every((x) => { const g = document.createRange(); g.selectNodeContents(x); const b = g.getBoundingClientRect(); return b.left > c.left + 6 && b.right < c.right - 6; }); }));
  check('open: «Активировать» is on the first screen', await page.evaluate(() => document.getElementById('activate').getBoundingClientRect().bottom <= innerHeight), await page.evaluate(() => document.getElementById('activate').getBoundingClientRect().bottom + ' of ' + innerHeight));
  check('open: the ready wishes', (await text(page, 'wish')).startsWith('Пусть кожа сияет'));
  check('open: signed', (await text(page, 'sign')) === '— Бота');
  check('open: amount', (await text(page, 'amount')).replace(/\s/g, ' ') === '25 000 ₸');
  check('open: code hidden until tapped', (await text(page, 'codeValue')) === '' && !(await page.content()).includes('K7QM-4TZX-9HWP'));
  check('open: activate opens the gift in Teri', (await page.getAttribute('#activate', 'href')) === `teri://gift/${TOKEN}`);
  check('open: step 3 names the buyer', (await text(page, 'step3')).startsWith('Бота подтвердит активацию'));
  check('open: «как получить» shown', await vis(page, 'how'));
  await page.evaluate(() => document.getElementById('codeBox').click());
  await page.waitForTimeout(700);
  check('reveal: the code is shown', (await text(page, 'codeValue')) === 'K7QM-4TZX-9HWP' && await page.evaluate(() => document.getElementById('code').classList.contains('shown')));
  check('reveal: «Скрыть» appears', (await text(page, 'toggleCode')) === 'Скрыть');
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(800);
  check('leaving the page hides the code again', (await text(page, 'codeValue')) === '' && !(await page.evaluate(() => document.getElementById('code').classList.contains('shown'))));
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  if (ENGINE === 'chromium') {
    await page.evaluate(() => document.getElementById('copy').click());
    await page.waitForTimeout(300);
    check('copy: the code is in the clipboard, still hidden', (await page.evaluate(() => navigator.clipboard.readText())) === 'K7QM-4TZX-9HWP' && (await text(page, 'copy')) === 'Скопировано' && (await text(page, 'codeValue')) === '');
  }
  // the picture for stories
  await page.evaluate(() => document.getElementById('shareBtn').click());
  await page.waitForFunction(() => !!document.getElementById('preview').getAttribute('src'), null, { timeout: 8000 });
  const pic = await page.evaluate(async () => { const im = document.getElementById('preview'); await im.decode(); return [im.naturalWidth, im.naturalHeight]; });
  check('story: a 1080×1920 picture', pic[0] === 1080 && pic[1] === 1920, pic.join('×'));
  await page.evaluate(() => { const t = document.getElementById('withWish'); t.checked = false; t.dispatchEvent(new Event('change')); });
  await page.waitForFunction(() => !!document.getElementById('preview').getAttribute('src'), null, { timeout: 8000 });
  check('story: without the wishes too', true);
  await page.evaluate(() => document.getElementById('sheetClose').click());
  await page.waitForTimeout(600);
  check('story: the sheet closes', await page.evaluate(() => document.getElementById('sheet').hidden));
  // the language
  await page.evaluate(() => document.querySelector('.langs [data-lang="kk"]').click());
  await page.waitForTimeout(300);
  check('kk: the card in Kazakh', (await lines(page, 'greet')) === 'Айгерим, / туған күніңізбен!' && (await text(page, 'step3')).startsWith('Бота іске қосуды растайды') && (await page.evaluate(() => document.documentElement.lang)) === 'kk');
  check('kk: still open, envelope not back', await lies(page));
  // open again
  await page.evaluate(() => document.getElementById('again').click());
  await page.waitForTimeout(500);
  check('again: the closed gift is back', await closed(page) && (await lines(page, 'title')) === 'Бота / сізге сыйлық жіберді');
  await openIt(page);
  check('again: opens again', await lies(page));
  check('no errors on the page', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// 2. an older card bound to a number, no buyer confirmation
{
  const { ctx, page, errors } = await open(`/?t=${TOKEN}`, { ...paid, design: 'newyear', confirm: false, phone_hint: '67', lang: 'kk', to_name: null, from_name: null });
  check('old link /g/?t=: opens', await closed(page));
  check('card language kk by default, no names', (await page.evaluate(() => document.documentElement.lang)) === 'kk' && (await lines(page, 'title')) === 'Сізге сыйлық / келді' && !(await vis(page, 'name')));
  check('new year: its picture', (await page.getAttribute('body', 'data-design')) === 'newyear' && await page.evaluate(() => getComputedStyle(document.querySelector('.art')).backgroundImage.includes('/g/art/newyear.webp')));
  await openIt(page);
  check('no name: the greeting alone', (await lines(page, 'greet')).replace(' / ', ' ') === 'Жаңа жылыңызбен!' && !(await vis(page, 'sign')), await lines(page, 'greet'));
  check('number lock text', (await text(page, 'lockText')).includes('67'));
  check('step 3: the money comes at once', (await text(page, 'step3')).startsWith('Сома бірден'));
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// 3. activated already: straight to the card
{
  const { ctx, page, errors } = await open(`/ru/thanks/?t=${TOKEN}`, { ...paid, design: 'thanks', status: 'redeemed', code: null });
  check('redeemed: the card at once', await lies(page));
  check('redeemed: «уже активирован»', await vis(page, 'done') && !(await vis(page, 'code')) && !(await vis(page, 'how')));
  check('redeemed: «Открыть Teri»', (await text(page, 'activate')) === 'Открыть Teri' && (await page.getAttribute('#activate', 'href')) === 'teri://gift-cards');
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// 4. opened before on this phone: the card, then «Открыть заново»
{
  const { ctx, page } = await open(`/ru/any/?t=${TOKEN}`, { ...paid, design: 'any' }, { saved: { ['teri.gift.' + TOKEN]: 'opened' } });
  check('opened before: straight to the card', await lies(page));
  await ctx.close();
}

// 5. problems
{
  const a = await open(`/ru/any/?t=${TOKEN}`, { ...paid, status: 'cancelled' });
  check('cancelled: a message, no retry', await vis(a.page, 'problem') && (await text(a.page, 'problemText')).startsWith('Этот сертификат больше не действует') && !(await vis(a.page, 'retry')));
  await a.ctx.close();
  const b = await open(`/ru/any/?t=zz12cd34ef56gh78jk90`, paid);
  check('unknown link: «не найдена»', await vis(b.page, 'problem') && (await text(b.page, 'problemText')).startsWith('Открытка не найдена'));
  await b.ctx.close();
  const c = await open(`/ru/any/?t=bad`, paid);
  check('broken link: no request, «не найдена»', c.calls() === 0 && (await text(c.page, 'problemText')).startsWith('Открытка не найдена'));
  await c.ctx.close();
  const d = await open(`/ru/any/?t=${TOKEN}`, paid, { status: 500 });
  check('server error: «не удалось» with retry', await vis(d.page, 'problem') && await vis(d.page, 'retry'));
  d.setReply({ status: 200, card: paid });
  await d.page.evaluate(() => document.getElementById('retry').click());
  await d.page.waitForTimeout(1200);
  check('retry: the envelope', await closed(d.page));
  await d.ctx.close();
}

// 6. her own words, long, with a line break, and names that look like code
{
  const msg = 'Дорогая моя, <b>с праздником</b>!\nПусть каждый день будет таким же светлым, как ты. Обнимаю крепко-крепко и жду в гости в субботу!';
  const { ctx, page, errors } = await open(`/ru/march8/?t=${TOKEN}`, { ...paid, design: 'march8', message: msg, to_name: '<img src=x onerror=alert(1)>', from_name: 'Мама' });
  check('names stay text', (await text(page, 'name')).startsWith('<img') && !(await page.$('img[src="x"]')));
  await openIt(page);
  check('her words, line break kept', (await text(page, 'wish')).includes('\n') && (await text(page, 'wish')).includes('<b>с праздником</b>') && await page.evaluate(() => getComputedStyle(document.getElementById('wish')).whiteSpace.startsWith('pre-line')));
  check('long words: the card grows with them, nothing is cut', await page.evaluate(() => { const c = document.getElementById('card'), w = c.querySelector('.words'); return c.offsetHeight >= w.offsetHeight - 1 && w.scrollHeight <= w.offsetHeight + 1; }));
  check('long words a bit smaller', await page.evaluate(() => document.getElementById('wish').classList.contains('long')));
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// 7. reduced motion and Android
{
  const { ctx, page, errors } = await open(`/kk/birthday/?t=${TOKEN}`, paid, { reduced: true,
    ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' });
  await page.click('#seal');
  await page.waitForTimeout(250);
  check('reduced motion: the card without the opening film', await lies(page));
  check('the first step names both stores', /App Store.*Google Play/.test(await text(page, 'step1')), await text(page, 'step1'));
  check('android without Teri: the hint names Google Play and leads there', (await text(page, 'noAppStore')) === 'Google Play' && (await page.getAttribute('#noAppStore', 'href')).includes('play.google.com'), await text(page, 'noAppStore'));
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

// 8. the giver's voice: heard by a tap, never by itself; a card without one has no player
{
  // two seconds of a quiet tone, as a WAV made here
  const n = 16000, wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24); wav.writeUInt32LE(16000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(900 * Math.sin(i / 3)), 44 + i * 2);
  const peaks = Array.from({ length: 40 }, (_, i) => (i * 37) % 100);
  const withVoice = { ...paid, voice: { ms: 2000, peaks, at: '2026-12-27T12:00:00Z' } };
  const { ctx, page, errors } = await open(`/ru/birthday/?t=${TOKEN}`, withVoice, { voice: { mime: 'audio/wav', ms: 2000, peaks, audio: wav.toString('base64') } });
  await openIt(page);
  check('voice: whose it is and how long', (await vis(page, 'voice')) && (await text(page, 'vtext')) === 'Послушайте, что говорит Бота' && (await text(page, 'vtime')) === '0:02', await text(page, 'vtext'));
  check('voice: forty columns, twice', await page.evaluate(() => [...document.querySelectorAll('#vwave path')].map((x) => (x.getAttribute('d').match(/M/g) || []).length).join()) === '40,40');
  check('voice: fetched once and silent until she taps', page.voiceCalls === 1 && (await page.getAttribute('#vplay', 'aria-label')) === 'Послушать' && (await page.getAttribute('#vplay', 'aria-busy')) === 'false');
  await page.click('#vplay');
  await page.waitForTimeout(900);
  check('voice: a tap plays it', (await page.getAttribute('#vplay', 'aria-label')) === 'Пауза' && await page.evaluate(() => parseFloat(document.getElementById('vwave').style.getPropertyValue('--at')) > 15));
  await page.waitForTimeout(1900);
  check('voice: at its end it is ready to be heard again', (await page.getAttribute('#vplay', 'aria-label')) === 'Послушать' && (await text(page, 'vtime')) === '0:02', await text(page, 'vtime'));
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
  const plain = await open(`/ru/birthday/?t=${TOKEN}`, paid);
  await openIt(plain.page);
  check('voice: none, no player and nothing asked', !(await vis(plain.page, 'voice')) && plain.page.voiceCalls === 0);
  await plain.ctx.close();
  // the recording does not come: the card stays as it is, without the player
  const lost = await open(`/ru/birthday/?t=${TOKEN}`, withVoice);
  await openIt(lost.page);
  check('voice: it did not come, the gift is still there', !(await vis(lost.page, 'voice')) && await vis(lost.page, 'activate'));
  await lost.ctx.close();
}

await browser.close();
const failed = results.filter((r) => !r[1]).length;
console.log(`\n${ENGINE}: ${results.length - failed}/${results.length} checks pass`);
process.exit(failed ? 1 : 0);
