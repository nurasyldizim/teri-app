// The site after the shop's server has moved to Kazakhstan: the new address and public key on every page that asks the server and
// in what builds them, and the privacy policy that names the server in Kazakhstan, ru, kk and en.
//   node _build/kazakhstan.mjs https://api.example.kz <public key>
//   python3 _build/products.py        the pages of the products again, from the catalogue of the new server
// Run it only after scripts/kz/after-move.sh of the app's repository has said «ГОТОВО»: before that the policy would say what is
// not so yet. Then look at the pages, commit and push. A second run changes nothing; another address replaces the former one.
// The former address is looked for in every text file, whatever its form, so a home page built later (its sources are elsewhere)
// is found too: when it brings the former address back, run this step once more.
// Back to the former server, with the policy that names it:
//   node _build/kazakhstan.mjs back https://<project>.supabase.co <its public key>
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.SITE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const back = args[0] === 'back' && !!args.shift();
const [address = '', key = ''] = args;
const stop = (why) => { console.error(`Остановлено: ${why} Ничего не изменено.`); process.exit(1); };
if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/.test(address)) stop('нужен адрес сервера вида https://api.example.kz.');
if (/\.supabase\.co$/.test(address) !== back) stop(back ? 'для возврата нужен прежний адрес вида https://проект.supabase.co.' : 'это прежний сервер, а нужен адрес нового.');
if (!/^(sb_publishable_[\w-]{10,}|eyJ[\w.-]{40,})$/.test(key)) stop('нужен открытый (publishable или anon) ключ этого сервера.');
if (/service_role/.test(Buffer.from(key.split('.')[1] ?? '', 'base64').toString())) stop('это служебный ключ, ему не место на сайте.');

const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty' }).format(new Date()).split('-').map(Number);
const RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const KK = ['қаңтарда', 'ақпанда', 'наурызда', 'сәуірде', 'мамырда', 'маусымда', 'шілдеде', 'тамызда', 'қыркүйекте', 'қазанда', 'қарашада', 'желтоқсанда'];
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, m, d] = now;

// what the policy says of the server: before the move, after it
const POLICY = [
  ['через наш сервер (Supabase, Франкфурт, Германия) сервису ИИ', 'через наш сервер в Казахстане сервису ИИ'],
  ['<li><b>Supabase</b> — база данных, вход в аккаунт, хранение файлов; серверы в Евросоюзе (Франкфурт, Германия);</li>',
    '<li><b>Хостинг-провайдер</b> (Казахстан) — сервер Teri: база данных, вход в аккаунт, хранение файлов;</li>'],
  ['<p>Передача данных в Германию и США — трансграничная; она осуществляется с вашего согласия (ст. 16 Закона РК «О персональных данных и их защите»).',
    '<p>Основная база персональных данных Teri размещена на территории Республики Казахстан (п. 2 ст. 12 Закона РК «О персональных данных и их защите»). Передача данных в Германию и США — трансграничная; она осуществляется с вашего согласия (ст. 16 того же Закона).'],
  ['біздің сервер (Supabase, Франкфурт, Германия) арқылы', 'біздің Қазақстандағы серверіміз арқылы'],
  ['<li><b>Supabase</b> — деректер базасы, аккаунтқа кіру, файлдарды сақтау; серверлер Еуропалық Одақта (Франкфурт, Германия);</li>',
    '<li><b>Хостинг-провайдер</b> (Қазақстан) — Teri сервері: деректер базасы, аккаунтқа кіру, файлдарды сақтау;</li>'],
  ['<p>Деректерді Германия мен АҚШ-қа беру — трансшекаралық беру; ол сіздің келісіміңізбен жүзеге асырылады («Дербес деректер және оларды қорғау туралы» ҚР Заңының 16-бабы).',
    '<p>Teri пайдаланушыларының дербес деректері сақталатын негізгі дерекқор Қазақстан Республикасының аумағында орналасқан («Дербес деректер және оларды қорғау туралы» ҚР Заңының 12-бабының 2-тармағы). Деректерді Германия мен АҚШ-қа беру — трансшекаралық беру; ол сіздің келісіміңізбен жүзеге асырылады (осы Заңның 16-бабы).'],
  ['through our server (Supabase, Frankfurt, Germany) to the AI service', 'through our server in Kazakhstan to the AI service'],
  ['<li><b>Supabase</b> — database, sign-in, file storage; servers in the European Union (Frankfurt, Germany);</li>',
    '<li><b>Hosting provider</b> (Kazakhstan) — Teri’s server: database, sign-in, file storage;</li>'],
  ['<p>Sending data to Germany and the USA is a cross-border transfer; it is made with your consent (Article 16 of the Law “On Personal Data and Their Protection”).',
    '<p>The main database with the personal data of Teri’s users is located in the Republic of Kazakhstan (Article 12(2) of the Law “On Personal Data and Their Protection”). Sending data to Germany and the USA is a cross-border transfer; it is made with your consent (Article 16 of the same Law).'],
].map(([before, after]) => (back ? [after, before] : [before, after]));

// everything is worked out first, written only when nothing is wrong
const read = (f) => fs.readFileSync(f, 'utf8');
const out = new Map();
const policy = path.join(ROOT, 'privacy.html');
let text = read(policy);
let places = 0;
for (const [old, next] of POLICY) {
  if (text.includes(next)) continue;
  if (text.split(old).length !== 2) stop(`в privacy.html место «${old.slice(0, 60)}» найдено не один раз.`);
  text = text.replace(old, () => next);
  places++;
}
if (places) {
  text = text
    .replace(/Обновлена \d{1,2} [а-я]+ \d{4} года\./, `Обновлена ${d} ${RU[m - 1]} ${y} года.`)
    .replace(/(күшінде\. )\d{4} жылғы \d{1,2} \p{L}+ жаңартылды\./u, `$1${y} жылғы ${d} ${KK[m - 1]} жаңартылды.`)
    .replace(/Updated \d{1,2} [A-Z][a-z]+ \d{4}\./, `Updated ${d} ${EN[m - 1]} ${y}.`);
  out.set(policy, text);
}

// the address and the key, wherever they stand: the ones in use (p/product.js) and any of Supabase
const used = /URL_ = 'https:\/\/([^']+)', KEY = '([^']+)'/.exec(read(path.join(ROOT, 'p/product.js')));
if (!used) stop('в p/product.js не найдены адрес и ключ, которые стоят сейчас.');
const exact = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const host = address.slice('https://'.length);
const HOSTS = new RegExp(`(?<![\\w.-])(?:${exact(used[1])}|[a-z0-9]{20}\\.supabase\\.co)(?![\\w-]|\\.\\w|:\\d)`, 'g');
const KEYS = new RegExp(`(?<![\\w.-])(?:${exact(used[2])}|sb_publishable_[\\w-]{10,}|eyJ[\\w-]{10,}\\.eyJ[\\w-]{10,}\\.[\\w-]{20,})(?![\\w-])`, 'g');
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const files = walk(ROOT).filter((x) => /\.(html|js|mjs|css|json|py|xml|txt|webmanifest)$/.test(x) && path.basename(x) !== 'kazakhstan.mjs');
let links = 0;
for (const f of files) {
  const was = out.get(f) ?? read(f);
  const next = was.replace(HOSTS, () => host).replace(KEYS, () => key);
  if (next !== was) { out.set(f, next); links++; }
  // nothing may be left of another server
  const left = next.match(/https?:\/\/[a-z0-9.-]+(?::\d+)?(?=\/(?:rest|storage|auth|functions)\/v1\/)|[a-z0-9]{20}\.supabase\.co/gi)?.find((x) => x !== address && x !== host);
  if (left) stop(`в ${path.relative(ROOT, f)} остался другой адрес: ${left}.`);
}
for (const [f, t] of out) fs.writeFileSync(f, t);

// the browser takes the changed scripts at once: their version in the pages is new
execFileSync(process.execPath, [path.join(ROOT, '_build/build-gift.mjs')], { stdio: 'ignore' });
const version = crypto.createHash('sha1');
for (const f of ['g/gift.css', 'p/product.css', 'p/product.js']) version.update(fs.readFileSync(path.join(ROOT, f)));
const v = version.digest('hex').slice(0, 8);
for (const f of files.filter((x) => path.relative(ROOT, x).startsWith(`p${path.sep}`) && x.endsWith('.html'))) {
  const was = read(f);
  const next = was.replace(/((?:\/g\/gift\.css|\/p\/product\.(?:css|js))\?v=)[0-9a-f]{8}/g, (_, a) => a + v);
  if (next !== was) fs.writeFileSync(f, next);
}
console.log(`Политика: ${places ? `изменено мест ${places}, дата ${d}.${m}.${y}` : back ? 'уже прежняя' : 'уже для Казахстана'}. Файлов с новым адресом: ${links}.
Дальше: python3 _build/products.py (страницы товаров заново, из каталога этого сервера), посмотрите страницы и отправьте в GitHub.`);
