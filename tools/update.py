#!/usr/bin/env python3
"""更新網站物件：重新抓取兩間店的全部物件，處理照片，產生 photos/ 與 listings.js。

用法（在網站資料夾根目錄執行）：
    pip install opencv-python-headless numpy pillow
    python3 tools/update.py

需要能連到：shop.yungching.com.tw、shop.u-trust.com.tw、yccdn.yungching.com.tw
"""
import glob
import html
import json
import os
import re
import shutil
import sys
import tempfile
import time
import urllib.request

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

STORES = [
    # (代號, 品牌, 店名, 店家物件清單網址, 物件頁網域)
    ('yc', '永慶', '草屯幸福加盟店', 'https://shop.yungching.com.tw/0492307799/list', 'buy.yungching.com.tw'),
    ('ut', '有巢氏', '草屯幸福家加盟店', 'https://shop.u-trust.com.tw/0492357999/list', 'buy.u-trust.com.tw'),
]

TYPE_MAP = {'透天厝': 'villa', '別墅': 'villa', '華廈': 'apt', '電梯大樓': 'apt', '公寓': 'apt', '套房': 'apt',
            '店面': 'shop', '土地': 'land', '農舍': 'land'}

UA = {'User-Agent': 'Mozilla/5.0'}


def get(url, binary=False, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                data = r.read()
                return data if binary else data.decode('utf-8', 'replace')
        except Exception as e:  # noqa: BLE001
            if i == tries - 1:
                raise
            print('  重試', url, e)
            time.sleep(3)


def clean_text(x):
    return html.unescape(re.sub('<[^>]+>', '', x)).strip()


def parse_cards(page):
    out = []
    for c in re.findall(r'<yc-ng-buy-house-card(?:-fr)?[ >].*?</yc-ng-buy-house-card(?:-fr)?>', page, flags=re.S):
        c = re.sub(r' _ngcontent-ng-c\d+=""', '', c)
        h = re.search(r'house/(\d+)', c)
        if not h:
            continue

        def g(pat):
            m = re.search(pat, c, flags=re.S)
            return clean_text(m.group(1)) if m else ''
        ci = re.search(r'class="case-info">(.*?)</div>', c, flags=re.S)
        sp = {}
        for cls, txt in re.findall(r'<span(?: class="([^"]*)")?>([^<]*)</span>', ci.group(1) if ci else ''):
            sp.setdefault(cls or 'age', clean_text(txt))
        img = re.search(r'src="(https://yccdn[^"]+)"', c)
        out.append(dict(
            id=h.group(1), name=g(r'class="caseName">(.*?)</(?:h2|div)>'), addr=g(r'class="address">(.*?)</span>'),
            type=sp.get('caseType', ''), age=sp.get('age', ''), reg=sp.get('regArea', ''), main=sp.get('mainArea', ''),
            land=sp.get('landPin', ''), floor=sp.get('floor', ''), room=sp.get('room', ''), car=sp.get('car', ''),
            note=g(r'class="note">(.*?)</div>'),
            tags=[clean_text(t) for t in re.findall(r'class="tag-item">(.*?)</li>', c)],
            price=g(r'class="price">(.*?)</div>'), orig=g(r'class="origin-price">(.*?)</span>'),
            img=html.unescape(img.group(1)) if img else ''))
    return out


def fetch_store(list_url):
    found = {}
    first = get(f'{list_url}?pg=1')
    last = max([int(n) for n in re.findall(r'[?&]pg=(\d+)', first)] or [1])
    print(f'  共 {last} 頁')
    for pg in range(1, last + 1):
        for attempt in range(3):  # 網站偶爾回傳重複或空白的頁面，重抓幾次
            page = first if (pg == 1 and attempt == 0) else get(f'{list_url}?pg={pg}')
            cards = parse_cards(page)
            new = [c for c in cards if c['id'] not in found]
            if new or (pg == last and cards):
                break
            print(f'  第 {pg} 頁沒有新物件，重抓')
            time.sleep(5)
        for c in new:
            found[c['id']] = c
        print(f'  第 {pg} 頁：{len(cards)} 件（累計 {len(found)}）')
        time.sleep(1)
    return list(found.values())


# ---------- 浮水印處理 ----------
REF = (800, 600)


def build_watermark_model(files):
    arr = []
    for f in files:
        a = cv2.imread(f)
        if a is not None and a.shape[1] == 800 and abs(a.shape[0] - 600) <= 6:
            arr.append(cv2.resize(a, REF).astype(np.float32))
    if len(arr) < 30:
        print('  照片太少，無法估計浮水印，略過去浮水印')
        return None
    S = np.stack(arr)
    mu, sd = S.mean(0), S.std(0) + 1e-3
    g = np.median(S, axis=0).mean(2)
    del S
    hp = np.abs(g - cv2.GaussianBlur(g, (0, 0), 6))
    H, W = 600, 800
    centre = np.zeros((H, W), bool)
    centre[int(H * .25):int(H * .75), int(W * .1):int(W * .9)] = True
    m = ((hp > 2.2) & centre).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] > 25:
            keep[lab == i] = 1
    m = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    big = cv2.dilate(m, np.ones((9, 9), np.uint8))
    muJ = np.stack([cv2.inpaint(mu[..., c], big, 15, cv2.INPAINT_TELEA) for c in range(3)], 2)
    sdJ = np.stack([cv2.inpaint(sd[..., c], big, 15, cv2.INPAINT_TELEA) for c in range(3)], 2)
    A = np.clip(sd / np.maximum(sdJ, 1), 0.08, 1.0)
    C = mu - A * muJ
    feather = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.0)[..., None]
    return 1 - (1 - A) * feather, C * feather


def place(M, h, w, fill):
    s = w / REF[0]
    M = cv2.resize(M, (w, int(round(REF[1] * s))))
    mh = M.shape[0]
    z = np.full((h, w, 3), fill, np.float32)
    oy = (h - mh) // 2
    a, b = max(0, oy), min(h, oy + mh)
    z[a:b] = M[a - oy:b - oy]
    return z


def clean_photo(src, dst, model):
    im = cv2.imread(src)
    if im is None:
        return False
    h, w = im.shape[:2]
    J = im
    if model is not None:
        a, c = place(model[0], h, w, 1.0), place(model[1], h, w, 0.0)
        J = np.clip((im.astype(np.float32) - c) / a, 0, 255).astype(np.uint8)
        strong = (a.min(2) < 0.9).astype(np.uint8)
        edge = cv2.morphologyEx(strong, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
        bad = (((a.min(2) < 0.45) | (edge > 0)).astype(np.uint8)) * 255
        if bad.any():
            J = cv2.inpaint(J, bad, 4, cv2.INPAINT_TELEA)
    J = J[int(round(60 * w / 800)):, :]  # 裁掉右上角「物件外觀圖」等標籤
    J = cv2.cvtColor(J, cv2.COLOR_BGR2RGB)
    img = Image.fromarray(J)
    img.thumbnail((640, 640))
    img.save(dst, quality=80, optimize=True, progressive=True)
    return True


def num(s):
    return float(re.sub(r'[^\d.]', '', s) or 0)


def main():
    work = tempfile.mkdtemp(prefix='listing-update-')
    new_photos = os.path.join(work, 'photos')
    os.makedirs(new_photos)
    rows, seen = [], set()
    for code, brand, shop, url, host in STORES:
        print(f'抓取 {brand}{shop} …')
        items = fetch_store(url)
        if not items:
            sys.exit(f'錯誤：{brand} 沒有抓到任何物件，網站版面可能改了。為避免清空網站，已停止。')
        raw = os.path.join(work, code)
        os.makedirs(raw)
        print(f'  下載 {len(items)} 張照片 …')
        for x in items:
            if x['img']:
                try:
                    open(os.path.join(raw, x['id'] + '.jpg'), 'wb').write(get(x['img'].replace('width=480', 'width=800'), binary=True))
                except Exception as e:  # noqa: BLE001
                    print('  照片下載失敗', x['id'], e)
        print('  處理浮水印 …')
        model = build_watermark_model(glob.glob(raw + '/*.jpg'))
        for x in items:
            if x['id'] in seen:
                continue
            src = os.path.join(raw, x['id'] + '.jpg')
            if not os.path.exists(src) or not clean_photo(src, os.path.join(new_photos, x['id'] + '.jpg'), model):
                continue
            seen.add(x['id'])
            p, o = num(x['price']), num(x['orig'])

            def v(s):
                return '' if (not s or '--' in s) else s
            note = x['note'].strip()
            if len(note) > 400:
                note = note[:400].rstrip() + '…'
            rows.append(dict(
                id=x['id'], b=brand, u=f'https://{host}/house/{x["id"]}', t=TYPE_MAP.get(x['type'], 'other'),
                k=x['type'] if x['type'] not in ('', '不限') else '其他', n=x['name'], a=x['addr'],
                p=p, o=o if o > p else 0, age=v(x['age']), reg=v(x['reg']), main=v(x['main']), land=v(x['land']),
                f=v(x['floor']), l=v(x['room']).replace('(室)', ''), car=x['car'], d=note,
                tags=[t for t in x['tags'] if t not in ('永慶不動產', '有巢氏房屋')]))
    rows.sort(key=lambda r: -int(r['id']))
    dst = os.path.join(ROOT, 'photos')
    shutil.rmtree(dst, ignore_errors=True)
    shutil.move(new_photos, dst)
    with open(os.path.join(ROOT, 'listings.js'), 'w', encoding='utf-8') as f:
        f.write('window.LISTINGS=' + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';\n')
    shutil.rmtree(work, ignore_errors=True)
    from collections import Counter
    print('完成：共', len(rows), '件', dict(Counter(r['b'] for r in rows)))


if __name__ == '__main__':
    main()
