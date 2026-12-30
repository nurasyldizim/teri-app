#!/usr/bin/env python3
"""The pages of the shop's products for shared links (27 Dec 2026): python3 _build/products.py [--all]

  p/index.html           the older links …/p/?id=12 (the page asks for the product itself)
  p/<id>/index.html      the link the apps send since then: the same page, and WhatsApp, Telegram and the rest show the
  p/<id>/kk/index.html   product's photo and name in the link's preview, in Russian or in Kazakh
  p/<id>/og.jpg          that preview: the product in the window's light
  p/<id>/s.webp          the product alone, cut to its own edges: it stands on the shelves of the home page and of the catalogue
  p/<id>/photo.webp      the same in full size: the product's page shows it, so it stands on its own shadow and not above it
  p/all.json             what those two pages know of the products and which server to ask for the prices of this minute
                         (teri.care's source: src/data/shop.ts reads it)
  p/wall.webp, wall-m    every product of the shop on a few ledges, by colour from white to blue: for a wide page and for a phone
  p/wall.json            where each of them stands on the wide one; p/wall.jpg is the same wall as the catalogue's preview
  p/sitemap.xml          the products' pages for search engines

_build/photos/<id>.webp is a cleaner photo than the shop's one: it is taken instead while the shop still has the photo that
_build/photos.json names for that product; once the shop gets another photo, the shop's own is shown again by itself.

What it knows comes from the catalogue with the app's publishable key (what anybody may read); the price is asked by the page
when it is opened, so nothing here gets old. Only what changed is written; a product the shop has no longer loses its folder
(404.html leads its link to p/?id=…, which says so). Every night .github/workflows/products.yml runs it by itself.
Folders starting with «_» are not published by GitHub Pages."""
import colorsys, datetime, hashlib, html, io, json, math, pathlib, re, shutil, sys, urllib.parse, urllib.request

from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://teri.care'
# the shop's server and its publishable key stand once, in the script of a product's page (_build/kazakhstan.mjs changes them there)
BASE, KEY = re.search(r"URL_ = '([^']+)', KEY = '([^']+)'", (ROOT / 'p/product.js').read_text()).groups()
STATE = ROOT / '_build/products.json'
CLEAN = ROOT / '_build/photos'
STEP = {
    'ru': dict(cleanser_oil='гидрофильное масло', cleanser='для умывания', toner='тонер', serum='сыворотка', moisturizer='крем', eye_care='для кожи вокруг глаз', sunscreen='солнцезащитный крем', spot_care='точечный уход', mask='маска'),
    'kk': dict(cleanser_oil='гидрофильді май', cleanser='жуынуға арналған', toner='тонер', serum='сарысу', moisturizer='крем', eye_care='көз айналасына', sunscreen='күннен қорғайтын крем', spot_care='нүктелік күтім', mask='маска'),
}
DESC = {
    'ru': 'Цена, наличие и для какой кожи. Подходит ли вам, скажет Teri: по фото или по ответам, бесплатно.',
    'kk': 'Бағасы, сатылымда бар-жоғы және қандай теріге арналғаны. Сізге сай ма, Teri айтады: фото немесе жауаптар бойынша, тегін.',
}
ANY = {
    'title': 'Средство в Teri · Teri-дегі өнім',
    'desc': 'Корейская косметика и подбор ухода по фото. Корей косметикасы және фото бойынша күтім таңдау.',
}
ML = {'ru': 'мл', 'kk': 'мл'}
MORE = {}


def get(url, **headers):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'teri.care products', **headers}), timeout=60) as r:
        return r.read()


def catalogue():
    q = urllib.parse.urlencode({
        'select': 'id,name_ru,name_kk,step,volume_ml,image_path,irritation_level,fragrance_free,brands(name),product_skin_types(skin,fit),product_concerns(strength,concerns(code,name_ru,name_kk)),'
                  'price_kzt,sale_pct,sale_ends_on,texture,pregnancy_safe,days_supply,use_am,use_pm',
        'is_active': 'eq.true', 'order': 'id', 'limit': '2000',
    })
    out = []
    for p in json.loads(get(f'{BASE}/rest/v1/products?{q}', apikey=KEY)):
        helps = sorted((c for c in p['product_concerns'] if c['strength'] >= 2), key=lambda c: (-c['strength'], c['concerns']['code']))[:3]
        out.append({
            'id': p['id'], 'brand': p['brands']['name'], 'name_ru': p['name_ru'], 'name_kk': p['name_kk'] or p['name_ru'], 'step': p['step'], 'volume_ml': p['volume_ml'], 'image_path': p['image_path'],
            'skins': sorted(k['skin'] for k in p['product_skin_types']), 'sensitive': p['irritation_level'] <= 1 and bool(p['fragrance_free']),
            'helps': [{'ru': c['concerns']['name_ru'], 'kk': c['concerns']['name_kk']} for c in helps],
        })
        # for p/all.json only: the product's own page does not carry it
        MORE[p['id']] = {
            'price': today(p), 'fit': {k['skin']: k['fit'] for k in p['product_skin_types']}, 'works': {c['concerns']['code']: c['strength'] for c in p['product_concerns']},
            'harsh': p['irritation_level'], 'clean': bool(p['fragrance_free']), 'baby': bool(p['pregnancy_safe']), 'texture': p['texture'], 'days': p['days_supply'],
            'am': bool(p['use_am']), 'pm': bool(p['use_pm']),
        }
    return out


def rows(table, **q):
    """all rows of a table, a thousand at a time"""
    out = []
    while True:
        part = json.loads(get(f'{BASE}/rest/v1/{table}?{urllib.parse.urlencode({**q, "limit": "1000", "offset": str(len(out))})}', apikey=KEY))
        out += part
        if len(part) < 1000:
            return out


def almaty():
    return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=5)).date()


def today(p):
    """the price of today, as private.price_now counts it"""
    on = p['sale_pct'] is not None and (p['sale_ends_on'] is None or p['sale_ends_on'] >= almaty().isoformat())
    return max(10, int(p['price_kzt'] * (100 - p['sale_pct']) / 1000 + .5) * 10) if on else p['price_kzt']


def composition(ids):
    """what a skin can react to in each product, and whether its whole list is known (private.whole_list: five names or more, not the key ones only)"""
    names, has, n, whole = {}, {}, {}, set()
    for i in rows('ingredients', select='id,react_groups', order='id'):
        names[i['id']] = i['react_groups'] or []
    for r in rows('product_ingredients', select='product_id,ingredient_id,is_key', product_id=f"in.({','.join(map(str, ids))})", order='product_id,ingredient_id'):
        k = r['product_id']
        n[k] = n.get(k, 0) + 1
        has.setdefault(k, set()).update(names.get(r['ingredient_id'], []))
        if not r['is_key']:
            whole.add(k)
    return {k: (sorted(has.get(k, ())), n.get(k, 0) >= 5 and k in whole) for k in ids}


def photo(path):
    return path if re.match('https?:', path) else f'{BASE}/storage/v1/object/public/products/' + '/'.join(urllib.parse.quote(x) for x in path.split('/'))


def preview(im):
    """1200 x 630: the product stands in the window's light"""
    wall = Image.open(ROOT / 'g/light.webp').convert('RGB').resize((1200, 2133), Image.LANCZOS).crop((0, 170, 1200, 800))
    im = im.convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox() or (0, 0, *im.size))
    k = min(500 / im.height, 640 / im.width)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = (1200 - im.width) // 2, 584 - im.height
    floor = Image.new('L', wall.size, 0)
    ImageDraw.Draw(floor).ellipse((x - 20, 566, x + im.width + 20, 602), fill=105)
    body = Image.new('L', wall.size, 0)
    body.paste(im.getchannel('A').point(lambda a: a * 80 // 255), (x + 10, y + 18))
    ink = Image.new('RGB', wall.size, (25, 43, 58))
    wall.paste(ink, mask=body.filter(ImageFilter.GaussianBlur(22)))
    wall.paste(ink, mask=floor.filter(ImageFilter.GaussianBlur(9)))
    wall.paste(im, (x, y), im)
    b = io.BytesIO()
    wall.save(b, 'JPEG', quality=80, optimize=True, progressive=True)
    return b.getvalue()


def alone(im, most=560, quality=82):
    """the product without the empty space around it, so many pixels at most: (webp, how wide it is for its height)"""
    im = im.convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 12 else 0).getbbox() or (0, 0, *im.size))
    k = min(1, most / im.height, most / im.width)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=quality, alpha_quality=92, method=6)
    return b.getvalue(), round(im.width / im.height, 3)


# how tall a product stands next to the oil's bottle (1), as in the app and on the site (src/data/stand.ts)
TALL = dict(cleanser_oil=1, cleanser=.92, toner=.96, serum=.8, spot_care=.62, eye_care=.66, moisturizer=.82, sunscreen=.78, mask=.72)


def tall(p):
    h = TALL.get(p['step'], .8)
    return min(h, .6 / p['wide']) if p['wide'] > .72 else h


def colour(im):
    """its place in the row: white first, then pink, red, orange, yellow, green, blue, violet, the dark ones last"""
    x = y = c = light = n = 0
    for r, g, b, a in zip(*[iter(im.resize((24, 24), Image.BOX).tobytes())] * 4):
        if a < 200:
            continue
        hue, l, _ = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        k = (max(r, g, b) - min(r, g, b)) / 255
        x, y, c, light, n = x + math.cos(hue * math.tau) * k, y + math.sin(hue * math.tau) * k, c + k, light + l, n + 1
    n = n or 1
    if c / n < .075:
        return (0, -light / n) if light / n > .62 else (9, -light / n)
    return (1, (math.atan2(y, x) / math.tau + .09) % 1)


def wall(products, width, rows, edge):
    """all of them on so many ledges: the picture with clear air and where each one stands"""
    lines = [products[i::rows] for i in range(rows)]
    size = min((width - 2 * edge) / (sum(tall(p) * p['wide'] for p, _ in l) + .14 * (len(l) - 1)) for l in lines)
    row, foot = round(size * 1.24), round(size * .1)
    out, shade, stand = Image.new('RGBA', (width, row * rows), (0, 0, 0, 0)), Image.new('L', (width, row * rows), 0), []
    for r, l in enumerate(lines):
        base, x = row * (r + 1) - foot, edge
        gap = (width - 2 * edge - sum(tall(p) * p['wide'] * size for p, _ in l)) / max(1, len(l) - 1)
        for p, im in l:
            h = max(1, round(tall(p) * size))
            w = max(1, round(h * p['wide']))
            stand.append((p, im.resize((w, h), Image.LANCZOS), round(x), base - h))
            x += tall(p) * p['wide'] * size + gap
    # each throws its own outline to the left; the ledge cuts it off
    for _, im, x, y in stand:
        a = im.getchannel('A')
        shade.paste(255, (round(x - size * .095), round(y + size * .035)), a)
    shade = shade.filter(ImageFilter.GaussianBlur(size * .032))
    cut = Image.new('L', shade.size, 0)
    for r in range(rows):
        cut.paste(shade.crop((0, row * r, width, row * (r + 1) - foot)), (0, row * r))
    # the ledges: a lit top, the front, and the shade they throw on the wall below
    under = Image.new('L', shade.size, 0)
    d = ImageDraw.Draw(under)
    for r in range(rows):
        top = row * (r + 1) - foot + round(foot * .52)
        d.rectangle((0, top, width, top + round(foot * .5)), fill=150)
    under = under.filter(ImageFilter.GaussianBlur(foot * .42))
    for mask, k in ((under, .3), (cut, .32)):
        ink = Image.new('RGBA', out.size, (40, 62, 80, 0))
        ink.putalpha(mask.point(lambda v, k=k: round(v * k)))
        out.alpha_composite(ink)
    d = ImageDraw.Draw(out)
    for r in range(rows):
        base = row * (r + 1) - foot
        d.rectangle((0, base, width, base + round(foot * .2)), fill=(255, 255, 255, 255))
        d.rectangle((0, base + round(foot * .2) + 1, width, base + round(foot * .56)), fill=(202, 215, 224, 255))
    for _, im, x, y in stand:
        out.alpha_composite(im, (x, y))
    return out, [[p['id'], x, y, im.width, im.height] for p, im, x, y in stand]


def webp(im, quality):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=quality, alpha_quality=88, method=6)
    return b.getvalue()


def write(path, data):
    data = data.encode() if isinstance(data, str) else data
    if path.exists() and path.read_bytes() == data:
        return 0
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return 1


def main():
    every = '--all' in sys.argv
    tpl = (ROOT / '_build/product.html').read_text()
    version = hashlib.sha1(b''.join((ROOT / f).read_bytes() for f in ('g/gift.css', 'p/product.css', 'p/product.js'))).hexdigest()[:8]
    was = json.loads(STATE.read_text()) if STATE.exists() else {}
    clean = json.loads((ROOT / '_build/photos.json').read_text()) if (ROOT / '_build/photos.json').exists() else {}
    now, n, pics, missing = {}, 0, 0, []
    # the way back to the shelves, while the site has its catalogue page
    back = '<a class="link back" id="back" href="/ru/catalog/">Каталог</a>\n  ' if (ROOT / 'catalog/index.html').exists() else ''

    def page(file, v):
        t = tpl
        # what is a tag or a script already goes in as it is
        raw = {'PHOTO', 'JSON', 'SAME', 'BACK'}
        for k, val in {'SAME': '', 'BACK': back, **v, 'VERSION': version}.items():
            t = t.replace('{{%s}}' % k, str(val) if k in raw else html.escape(str(val)))
        assert not re.search(r'\{\{[A-Z]+\}\}', t), f'a placeholder is left in {file}'
        return write(ROOT / file, t)

    n += page('p/index.html', dict(LANG='ru', TITLE=ANY['title'], DESC=ANY['desc'], IMAGE=f'{SITE}/m/og-ru.jpg', URL=f'{SITE}/p/', ARG='', PHOTO='', KIND='', NAME='', JSON='null'))
    items = catalogue()
    assert len(items) > 20, 'the catalogue is suspiciously short: nothing is changed'
    for p in items:
        d = ROOT / 'p' / str(p['id'])
        og, own, full = d / 'og.jpg', d / 's.webp', d / 'photo.webp'
        src = was.get(str(p['id']), {})
        wide = src.get('wide')
        # which photo it is: the shop's own path, or that path and the mark of the cleaner one that stands in for it
        path, ours = p['image_path'], CLEAN / f"{p['id']}.webp"
        ours = ours if path and clean.get(str(p['id'])) == path and ours.exists() else None
        if ours:
            path += '#' + hashlib.sha1(ours.read_bytes()).hexdigest()[:8]
        done = src.get('path')
        if path and (every or not wide or done != path or not (og.exists() and own.exists() and full.exists())):
            try:
                im = Image.open(ours or io.BytesIO(get(photo(path))))
                if every or not og.exists() or done != path:
                    pics += write(og, preview(im))
                cut, wide = alone(im)
                pics += write(own, cut) + write(full, alone(im, 1200, 90)[0])
                done = path
            except Exception as e:  # a photo that does not load: the page asks the shop for it, tried again the next night
                missing.append(f"{p['id']}: {e}")
        mark = hashlib.sha1(og.read_bytes()).hexdigest()[:8] if og.exists() else None
        now[str(p['id'])] = {'path': done if mark else None, 'wide': wide if own.exists() else None}
        if path and done == path and full.exists():
            p['photo'] = f"/p/{p['id']}/photo.webp?v={hashlib.sha1(full.read_bytes()).hexdigest()[:8]}"
        ml = f", {float(p['volume_ml']):g}\u00a0" if p['volume_ml'] else ''
        data = json.dumps(p, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        for lang in ('ru', 'kk'):
            name = p['name_kk'] if lang == 'kk' else p['name_ru']
            tail = '' if lang == 'ru' else 'kk/'
            # the same page in the other language, for search engines
            same = f'<link rel="canonical" href="{SITE}/p/{p["id"]}/{tail}">\n' + ''.join(f'<link rel="alternate" hreflang="{h}" href="{SITE}/p/{p["id"]}/{t}">\n' for h, t in (('ru', ''), ('kk', 'kk/')))
            pic = f'<img src="{html.escape(p.get("photo") or photo(p["image_path"]))}" alt="{html.escape(p["brand"] + " " + name)}" fetchpriority="high">' if p['image_path'] else ''
            n += page(f"p/{p['id']}/{tail}index.html", dict(
                LANG=lang, TITLE=f"{p['brand']} {name}", DESC=DESC[lang], URL=f"{SITE}/p/{p['id']}/{tail}", ARG=f", app-argument=teri://product/{p['id']}",
                IMAGE=f"{SITE}/p/{p['id']}/og.jpg?v={mark}" if mark else f'{SITE}/m/og-{lang}.jpg',
                PHOTO=pic, SAME=same, KIND=f"{p['brand']} · {STEP[lang].get(p['step'], '')}{ml + ML[lang] if ml else ''}", NAME=name, JSON=data))
    gone = [d for d in (ROOT / 'p').iterdir() if d.is_dir() and d.name.isdigit() and d.name not in now]
    for d in gone:
        shutil.rmtree(d)
    # the shelves of the home page and of the catalogue
    inside = composition([p['id'] for p in items])
    shelf = [{
        'id': p['id'], 'brand': p['brand'], 'ru': p['name_ru'], 'kk': p['name_kk'], 'step': p['step'], 'ml': p['volume_ml'], 'wide': now[str(p['id'])]['wide'],
        'pic': hashlib.sha1((ROOT / f"p/{p['id']}/s.webp").read_bytes()).hexdigest()[:6] if now[str(p['id'])]['wide'] else None,
        **MORE[p['id']], 'reacts': inside[p['id']][0], 'known': inside[p['id']][1],
    } for p in items]
    caps = {}
    for c in rows('tier_price_caps', select='tier,step,max_kzt', order='tier,step'):
        caps.setdefault(c['tier'], {})[c['step']] = c['max_kzt']
    body = json.dumps({'server': {'url': BASE, 'key': KEY}, 'caps': caps, 'items': shelf}, ensure_ascii=False, separators=(',', ':')).replace('},{"id"', '},\n{"id"')
    n += write(ROOT / 'p/all.json', body + '\n')
    # the wall is drawn again only when what stands on it has changed
    photos = [(p, ROOT / f"p/{p['id']}/s.webp") for p in shelf if p['wide']]
    mark = hashlib.sha1(json.dumps([[p['id'], p['pic'], p['step']] for p, _ in photos]).encode() + pathlib.Path(__file__).read_bytes()).hexdigest()[:8]
    old = ROOT / 'p/wall.json'
    if every or not old.exists() or json.loads(old.read_text()).get('mark') != mark:
        standing = sorted(((p, Image.open(f).convert('RGBA')) for p, f in photos), key=lambda x: colour(x[1]))
        wide, at = wall(standing, 2400, max(2, round(len(standing) / 25)), 56)
        pics += write(ROOT / 'p/wall.webp', webp(wide, 80))
        small, _ = wall(standing, 1170, max(4, round(len(standing) / 11)), 28)
        pics += write(ROOT / 'p/wall-m.webp', webp(small, 78))
        # the catalogue's preview for links: the middle of a wall, in the window's light
        card, _ = wall(standing, 1200, max(4, round(len(standing) / 16)), 24)
        back = Image.open(ROOT / 'g/light.webp').convert('RGB').resize((1200, 2133), Image.LANCZOS).crop((0, 170, 1200, 800)).convert('RGBA')
        back.alpha_composite(card.crop((0, 0, 1200, min(630, card.height))))
        b = io.BytesIO()
        back.convert('RGB').save(b, 'JPEG', quality=82, optimize=True, progressive=True)
        pics += write(ROOT / 'p/wall.jpg', b.getvalue())
        n += write(old, json.dumps({'mark': mark, 'size': wide.size, 'small': small.size, 'at': at}, separators=(',', ':')) + '\n')
    alt = lambda i: f'<xhtml:link rel="alternate" hreflang="ru" href="{SITE}/p/{i}/"/><xhtml:link rel="alternate" hreflang="kk" href="{SITE}/p/{i}/kk/"/>'
    urls = '\n'.join(f'<url><loc>{SITE}/p/{p["id"]}/{tail}</loc>{alt(p["id"])}</url>' for p in items for tail in ('', 'kk/'))
    n += write(ROOT / 'p/sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}\n</urlset>\n')
    write(STATE, json.dumps(now, ensure_ascii=False, indent=0) + '\n')
    print(f'products {len(items)}, pages written {n}, previews {pics}, gone {len(gone)}, version {version}')
    if missing:
        print('photos that did not load:', *missing, sep='\n  ')


main()
