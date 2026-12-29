// The site after the shop's server has moved to Kazakhstan (30 Dec 2026): the new address and public key on the pages that ask the
// server (products, the shared care, the documents), and the privacy policy that names the server in Kazakhstan, ru, kk and en.
//   node _build/kazakhstan.mjs https://api.example.kz <public key>
// Run it only after scripts/kz/after-move.sh of the app's repository has said «ГОТОВО»: before that the policy would say what is
// not so yet. Then look at the pages, commit and push. A second run changes nothing; another address replaces the former one.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.env.SITE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [address = '', key = ''] = process.argv.slice(2);
const stop = (why) => { console.error(`Остановлено: ${why} Ничего не изменено.`); process.exit(1); };
if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(address) || /supabase\.co/i.test(address)) stop('нужен адрес нового сервера вида https://api.example.kz.');
if (!/^(sb_publishable_[\w-]{10,}|eyJ[\w.-]{40,})$/.test(key)) stop('нужен открытый (publishable или anon) ключ нового сервера.');
if (/service_role/.test(Buffer.from(key.split('.')[1] ?? '', 'base64').toString())) stop('это служебный ключ, ему не место на сайте.');

const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Almaty' }).format(new Date()).split('-').map(Number);
const RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const KK = ['қаңтарда', 'ақпанда', 'наурызда', 'сәуірде', 'мамырда', 'маусымда', 'шілдеде', 'тамызда', 'қыркүйекте', 'қазанда', 'қарашада', 'желтоқсанда'];
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const [y, m, d] = now;

const POLICY = [
  ['через наш сервер (Supabase, Франкфурт, Германия) сервису ИИ', 'через наш сервер в Казахстане сервису ИИ'],
  ['<li><b>Supabase</b> — база данных и вход в аккаунт; серверы в Евросоюзе (Франкфурт, Германия);</li>',
    '<li><b>Хостинг-провайдер</b> (Казахстан) — сервер Teri: база данных, вход в аккаунт, хранение файлов;</li>'],
  ['<p>Передача данных в Германию и США — трансграничная;',
    '<p>Основная база персональных данных Teri размещена на территории Республики Казахстан. Передача данных в Германию и США — трансграничная;'],
  ['біздің сервер (Supabase, Франкфурт, Германия) арқылы', 'біздің Қазақстандағы серверіміз арқылы'],
  ['<li><b>Supabase</b> — дерекқор және аккаунтқа кіру; серверлер Еуропалық Одақта (Франкфурт, Германия);</li>',
    '<li><b>Хостинг-провайдер</b> (Қазақстан) — Teri сервері: деректер базасы, аккаунтқа кіру, файлдарды сақтау;</li>'],
  ['<p>Деректерді Германия мен АҚШ-қа беру — трансшекаралық беру;',
    '<p>Teri пайдаланушыларының дербес деректері сақталатын негізгі дерекқор Қазақстан Республикасының аумағында орналасқан. Деректерді Германия мен АҚШ-қа беру — трансшекаралық беру;'],
  ['through our server (Supabase, Frankfurt, Germany) to the AI service', 'through our server in Kazakhstan to the AI service'],
  ['<li><b>Supabase</b> — database and sign-in; servers in the European Union (Frankfurt, Germany);</li>',
    '<li><b>Hosting provider</b> (Kazakhstan) — Teri’s server: database, sign-in, file storage;</li>'],
  ['<p>Sending data to Germany and the USA is a cross-border transfer;',
    '<p>The main database with the personal data of Teri’s users is located in the Republic of Kazakhstan. Sending data to Germany and the USA is a cross-border transfer;'],
];

// everything is worked out first, written only when nothing is wrong
const out = new Map();
const policy = path.join(ROOT, 'privacy.html');
let text = fs.readFileSync(policy, 'utf8');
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
const ADDRESS = /https:\/\/[a-z0-9.-]+(?::\d+)?(?=\/storage\/v1\/object\/public\/|'(?:, KEY = |;\s*\n\s*var SUPABASE_KEY = ))/gi;
const KEY = /((?:, KEY|var SUPABASE_KEY) = ')[^']+(')/g;
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name.startsWith('.') || e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
let links = 0;
for (const f of walk(ROOT).filter((x) => /\.(html|js|json|py|mjs)$/.test(x) && path.basename(x) !== 'kazakhstan.mjs')) {
  const was = out.get(f) ?? fs.readFileSync(f, 'utf8');
  const next = was.replace(ADDRESS, () => address).replace(KEY, (_, a, b) => a + key + b);
  if (next !== was) { out.set(f, next); links++; }
}
for (const [f, t] of out) fs.writeFileSync(f, t);
console.log(`Политика: ${places ? `изменено мест ${places}, дата ${d}.${m}.${y}` : 'уже для Казахстана'}. Страниц с новым адресом: ${links}.`);
