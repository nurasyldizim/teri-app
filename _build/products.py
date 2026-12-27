#!/usr/bin/env python3
"""The pages of the shop's products for shared links (27 Dec 2026): python3 _build/products.py [--all]

  p/index.html           the older links …/p/?id=12 (the page asks for the product itself)
  p/<id>/index.html      the link the apps send since then: the same page, and WhatsApp, Telegram and the rest show the
  p/<id>/kk/index.html   product's photo and name in the link's preview, in Russian or in Kazakh
  p/<id>/og.jpg          that preview: the product in the window's light

What it knows comes from the catalogue with the app's publishable key (what anybody may read); the price is asked by the page
when it is opened, so nothing here gets old. Only what changed is written; a product the shop has no longer loses its folder
(404.html leads its link to p/?id=…, which says so). Every night .github/workflows/products.yml runs it by itself.
Folders starting with «_» are not published by GitHub Pages."""
import hashlib, html, io, json, pathlib, re, shutil, sys, urllib.parse, urllib.request

from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://teri.care'
BASE, KEY = 'https://czoqtfpljmfhczwvqyfh.supabase.co', 'sb_publishable_ZJZq3Ja1BYEUalUcIYGS4g_tq31fFUC'
STATE = ROOT / '_build/products.json'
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


def get(url, **headers):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'teri.care products', **headers}), timeout=60) as r:
        return r.read()


def catalogue():
    q = urllib.parse.urlencode({
        'select': 'id,name_ru,name_kk,step,volume_ml,image_path,irritation_level,fragrance_free,brands(name),product_skin_types(skin),product_concerns(strength,concerns(code,name_ru,name_kk))',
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
    return out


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
    now, n, pics, missing = {}, 0, 0, []

    def page(file, v):
        t = tpl
        # what is a tag or a script already goes in as it is
        raw = {'PHOTO', 'JSON'}
        for k, val in {**v, 'VERSION': version}.items():
            t = t.replace('{{%s}}' % k, str(val) if k in raw else html.escape(str(val)))
        assert not re.search(r'\{\{[A-Z]+\}\}', t), f'a placeholder is left in {file}'
        return write(ROOT / file, t)

    n += page('p/index.html', dict(LANG='ru', TITLE=ANY['title'], DESC=ANY['desc'], IMAGE=f'{SITE}/m/og-ru.jpg', URL=f'{SITE}/p/', ARG='', PHOTO='', KIND='', NAME='', JSON='null'))
    items = catalogue()
    assert len(items) > 20, 'the catalogue is suspiciously short: nothing is changed'
    for p in items:
        d = ROOT / 'p' / str(p['id'])
        og = d / 'og.jpg'
        src = was.get(str(p['id']), {})
        if p['image_path'] and (every or not og.exists() or src.get('path') != p['image_path']):
            try:
                pics += write(og, preview(Image.open(io.BytesIO(get(photo(p['image_path']))))))
            except Exception as e:  # a photo that does not load: the page without it, tried again the next night
                missing.append(f"{p['id']}: {e}")
        mark = hashlib.sha1(og.read_bytes()).hexdigest()[:8] if og.exists() else None
        now[str(p['id'])] = {'path': p['image_path'] if mark else None}
        ml = f", {float(p['volume_ml']):g}\u00a0" if p['volume_ml'] else ''
        data = json.dumps(p, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
        for lang in ('ru', 'kk'):
            name = p['name_kk'] if lang == 'kk' else p['name_ru']
            tail = '' if lang == 'ru' else 'kk/'
            pic = f'<img src="{html.escape(photo(p["image_path"]))}" alt="{html.escape(p["brand"] + " " + name)}" fetchpriority="high">' if p['image_path'] else ''
            n += page(f"p/{p['id']}/{tail}index.html", dict(
                LANG=lang, TITLE=f"{p['brand']} {name}", DESC=DESC[lang], URL=f"{SITE}/p/{p['id']}/{tail}", ARG=f", app-argument=teri://product/{p['id']}",
                IMAGE=f"{SITE}/p/{p['id']}/og.jpg?v={mark}" if mark else f'{SITE}/m/og-{lang}.jpg',
                PHOTO=pic, KIND=f"{p['brand']} · {STEP[lang].get(p['step'], '')}{ml + ML[lang] if ml else ''}", NAME=name, JSON=data))
    gone = [d for d in (ROOT / 'p').iterdir() if d.is_dir() and d.name.isdigit() and d.name not in now]
    for d in gone:
        shutil.rmtree(d)
    write(STATE, json.dumps(now, ensure_ascii=False, indent=0) + '\n')
    print(f'products {len(items)}, pages written {n}, previews {pics}, gone {len(gone)}, version {version}')
    if missing:
        print('photos that did not load:', *missing, sep='\n  ')


main()
