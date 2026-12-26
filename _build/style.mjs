// The style of the gift cards and of the friend's invite on the site (26 Dec 2026): the same four sets as in the app
// (teri/src/components/light/arts.ts, chosen in teri/src/lib/look.ts):
//   node _build/style.mjs <photo|paper|foil|dots> [the app's folder]
// copies the five occasions and the invite («two») into g/art, writes their colours into g/gift.css between «art»
// marks; then run build-gift.mjs and, with the site served, og.mjs.
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [style, app = path.resolve(ROOT, '../teri')] = process.argv.slice(2);
const KEYS = ['any', 'birthday', 'newyear', 'march8', 'thanks', 'two'];
const src = fs.readFileSync(path.join(app, 'src/components/light/arts.ts'), 'utf8');
const set = src.split(new RegExp(`^  ${style}: \\{`, 'm'))[1]?.split(/^  \},/m)[0];
if (!set) throw new Error(`no such style: ${style}`);
const css = [];
for (const key of KEYS) {
  const row = set.split('\n').find((l) => l.trim().startsWith(`${key}:`));
  const pick = (name) => row.match(new RegExp(`${name}: '([^']+)'`))[1];
  const dark = /dark: true/.test(row);
  const from = path.join(app, `assets/images/art/${style}-${key}.webp`);
  const to = path.join(ROOT, 'g/art', `${key}.webp`);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  // the web's copy: the same picture, lighter (a phone's page shows the card about 350 points wide)
  const top = execFileSync('python3', ['-c', `
from PIL import Image
import os, shutil
a, b = '${from}', '${to}'
im = Image.open(a).convert('RGB').resize((960, 1707), Image.LANCZOS)
im.save(b, 'WEBP', quality=74, method=6)
if os.path.getsize(b) > os.path.getsize(a): shutil.copyfile(a, b)
print('#%02X%02X%02X' % im.crop((0, 0, 960, 40)).resize((1, 1), Image.BOX).getpixel((0, 0)))
`]).toString().trim();
  const v = crypto.createHash('sha1').update(fs.readFileSync(to)).digest('hex').slice(0, 8);
  css.push(
    `[data-design="${key}"] { --art: url(/g/art/${key}.webp?v=${v}); --art-ink: ${pick('ink')}; --art-soft: ${pick('soft')}; --art-line: ${pick('line')}; --art-ground: ${pick('ground')}; --art-top: ${top}; --art-logo: ${dark ? 'brightness(0) invert(1)' : 'none'}; }`,
  );
  console.log(key, fs.statSync(from).size, '→', fs.statSync(to).size);
}
const file = path.join(ROOT, 'g/gift.css');
const text = fs.readFileSync(file, 'utf8');
const block = `/* art: ${style} (written by _build/style.mjs) */\n${css.join('\n')}\n/* end of art */`;
const next = text.replace(/\/\* art: [\s\S]*?\/\* end of art \*\//, block);
if (!next.includes(block)) throw new Error('gift.css has no «art» marks');
fs.writeFileSync(file, next);
console.log('style', style);
