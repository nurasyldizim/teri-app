// The invite page, every state. With the site served at http://127.0.0.1:8200/ and Playwright:
//   PLAYWRIGHT_DIR=<a folder with playwright>/ node _build/invite-walk.mjs chromium   ·   … webkit
import { createRequire } from 'node:module';
const { chromium, webkit, devices } = createRequire(process.env.PLAYWRIGHT_DIR || '/opt/npm-tools/node_modules/')('playwright');
const ENGINE = process.argv[2] || 'chromium';
const results = [];
function check(name, ok, info = '') { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '  ← ' + info}`); }
const browser = ENGINE === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: process.env.CHROME || undefined });
async function open(path, size = devices['iPhone 13'].viewport, locale = 'ru-RU') {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: size, locale });
  if (ENGINE === 'chromium') await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://127.0.0.1:8200' });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://127.0.0.1:8200/i/' + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  return { ctx, page, errors };
}
const text = (page, id) => page.evaluate((i) => document.getElementById(i).textContent.trim(), id);
const seen = (page, id) => page.evaluate((i) => { const e = document.getElementById(i); return !!e && !e.hidden && e.offsetParent !== null; }, id);
const lines = (page, id) => page.evaluate((i) => [...document.getElementById(i).children].map((x) => x.textContent).join(' / '), id);
/** nothing sticks out of the page to the right */
const inside = (page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('#title span')].every((x) => { const g = document.createRange(); g.selectNodeContents(x); const b = g.getBoundingClientRect(); return b.left >= 8 && b.right <= innerWidth - 8; }));
{
  const { ctx, page, errors } = await open('?c=ab3d9k');
  check('the invite: the title, the code, the button to the app', (await lines(page, 'title')) === 'Подруга дарит / вам скидку' && (await text(page, 'code')) === 'AB3D9K' && (await page.getAttribute('#open', 'href')) === 'teri://invite/AB3D9K');
  check('the button is on the first screen', await page.evaluate(() => document.getElementById('open').getBoundingClientRect().bottom <= innerHeight), await page.evaluate(() => document.getElementById('open').getBoundingClientRect().bottom + ' of ' + innerHeight));
  check('the picture is there', await page.evaluate(() => getComputedStyle(document.querySelector('.pic')).backgroundImage.includes('/g/art/two.webp')));
  check('nothing sticks out', await inside(page));
  if (ENGINE === 'chromium') {
    await page.click('#copy');
    await page.waitForTimeout(200);
    check('the code is copied', (await page.evaluate(() => navigator.clipboard.readText())) === 'AB3D9K' && (await text(page, 'copyText')) === 'Скопировано');
  }
  await page.evaluate(() => document.querySelector('.langs [data-lang="kk"]').click());
  check('kk', (await lines(page, 'title')) === 'Құрбыңыз сізге / жеңілдік сыйлайды' && (await page.evaluate(() => document.documentElement.lang)) === 'kk');
  check('kk: nothing sticks out', await inside(page));
  await page.reload({ waitUntil: 'networkidle' });
  check('the language stays', (await page.evaluate(() => document.documentElement.lang)) === 'kk');
  check('no errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}
{
  const { ctx, page } = await open('?c=<b>x</b>', { width: 320, height: 568 }, 'kk-KZ');
  check('no code or a made-up one: no code box, the app opens', !(await seen(page, 'own')) && !(await seen(page, 'steps')) && (await page.getAttribute('#open', 'href')) === 'teri://');
  check('a Kazakh phone: Kazakh at once', (await page.evaluate(() => document.documentElement.lang)) === 'kk');
  check('320 points: nothing sticks out', await inside(page));
  await ctx.close();
}
await browser.close();
const failed = results.filter((r) => !r).length;
console.log(`\n${ENGINE}: ${results.length - failed}/${results.length} checks pass`);
process.exit(failed ? 1 : 0);
