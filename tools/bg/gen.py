# Hikâye arka planları (AP01–AP13) — "Almanca 1000 kelime müfredatı" tablosu, Arka planlar sayfası.
# Kural: düz renk zemin + 1–3 ipucu eşya. Karakterler ortada durur, eşyalar kenarlarda ve üstte, soluk renkte.
# Her yerin üç hâli: gündüz (APxx.svg), akşam (APxx-abend.svg), gece (APxx-nacht.svg: koyu ton + ay ve yıldız).
# Çalıştır: python3 tools/bg/gen.py  →  img/bg/*.svg
import os, math, random

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'bg')
W, H, FLOOR = 1600, 900, 700          # karakterlerin ayakları en altta; zemin 700'den başlar
SIDE = .74                            # kenar eşyalarının ölçeği (sol: 0–600, sağ: 1000–1600 alanında çizilir)
FONT = "system-ui,'Segoe UI',Roboto,Arial,sans-serif"


def hx(c):
    c = c.lstrip('#')
    if len(c) == 3: c = ''.join(ch * 2 for ch in c)
    return [int(c[i:i + 2], 16) for i in (0, 2, 4)]


def mix(a, b, t):
    A, B = hx(a), hx(b)
    return '#%02x%02x%02x' % tuple(round(A[i] + (B[i] - A[i]) * t) for i in range(3))


class Sc:
    def __init__(s, base, mode):
        s.base, s.mode = base, mode
        s.lay = {'L': [], 'R': [], 'C': [], 'F': []}
        s.cur, s.tile = 'C', 160
        s.floor_col = None

    # renk: önce zemine doğru yumuşat (eşyalar karakterlerle yarışmasın), sonra akşam/gece tonu
    def c(s, col, soft=.22):
        col = mix(col, s.base, soft)
        if s.mode == 'abend': col = mix(mix(col, '#8a5a8c', .26), '#000000', .10)
        if s.mode == 'nacht': col = mix(col, '#141c44', .72)
        return col

    def F(s, col, soft):   # '!#rrggbb' = olduğu gibi; '#rrggbb' = yumuşat + ton; diğerleri (none) aynen
        return col[1:] if col.startswith('!') else (s.c(col, soft) if col.startswith('#') else col)

    def glass_lit(s, day='#d4e9f7'):   # dışarıdan görünen pencere camı: akşam/gece sarı yanar
        return '!' + (s.c(day) if s.mode == 'day' else ('#ffdc96' if s.mode == 'abend' else '#ffd06a'))

    def add(s, x): s.lay[s.cur].append(x)

    def to(s, k):   # L: sol kenar (0–600) · R: sağ kenar (1000–1600) · C: orta (tam genişlik) · F: zemin karosu (yatay tekrar)
        s.cur = k; return s

    def rect(s, x, y, w, h, col, rx=0, soft=.22, ex=''):
        s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{s.F(col, soft)}"{ex}/>')

    def circ(s, x, y, r, col, soft=.22, ex=''):
        s.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{s.F(col, soft)}"{ex}/>')

    def ell(s, x, y, rx, ry, col, soft=.22, ex=''):
        s.add(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{s.F(col, soft)}"{ex}/>')

    def path(s, d, col, soft=.22, ex=''):
        s.add(f'<path d="{d}" fill="{s.F(col, soft)}"{ex}/>')

    def line(s, d, col, w, soft=.22, ex=''):
        s.add(f'<path d="{d}" fill="none" stroke="{s.c(col, soft)}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{ex}/>')

    def text(s, x, y, t, size, col, weight=800, anchor='middle', soft=.22, ex=''):
        s.add(f'<text x="{x}" y="{y}" font-family="{FONT}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{s.F(col, soft)}"{ex}>{t}</text>')

    def raw(s, x): s.add(x)

    def svg(s, k):
        # kenar katmanları zemin çizgisine (y=FLOOR) göre SIDE oranında küçülür ve sahnenin en dış kenarına yaslanır:
        # karakterler ortada dururken ipucu eşyalar (tabela, tahta, raf) görünür kalır.
        body = ''.join(s.lay[k])
        if k == 'L':
            x0, w = 0, round(600 * SIDE)
            body = f'<g transform="translate(0 {FLOOR}) scale({SIDE}) translate(0 {-FLOOR})">{body}</g>'
        elif k == 'R':
            x0, w = W - round(600 * SIDE), round(600 * SIDE)
            body = f'<g transform="translate({W} {FLOOR}) scale({SIDE}) translate({-W} {-FLOOR})">{body}</g>'
        else:
            x0, w = {'C': (0, W), 'F': (0, s.tile)}[k]
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{H}" viewBox="{x0} 0 {w} {H}">' + body + '</svg>')


# ---------- ortak parçalar ----------
def ground(s, floor_col, tile=160, seams=None, extra=None):
    """F katmanı (yatay tekrar eden karo): duvar/gök rengi + zemin bandı (+ derz çizgileri).
    seams(s, tile): karonun içine derz çizer. Sahne ne kadar geniş olursa olsun zemin kesintisiz sürer."""
    s.tile = tile; s.to('F'); s.floor_col = floor_col
    s.rect(-2, 0, tile + 4, H, s.base, soft=0)
    if s.mode == 'abend':   # ufukta sıcak bir şerit
        s.raw(f'<defs><linearGradient id="ev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#ffb27a" stop-opacity=".35"/></linearGradient></defs><rect x="0" y="0" width="{tile}" height="{FLOOR}" fill="url(#ev)"/>')
    if extra: extra(s, tile)
    s.rect(-2, FLOOR, tile + 4, H - FLOOR, floor_col)
    if seams: seams(s, tile)
    s.rect(-2, FLOOR, tile + 4, 6, mix(floor_col, '#000000', .12))
    s.to('C')


def moon(s, x=800, y=72):
    if s.mode != 'nacht': return
    s.to('C')
    s.raw(f'<circle cx="{x}" cy="{y}" r="60" fill="#fff3c4" opacity=".16"/><circle cx="{x}" cy="{y}" r="42" fill="#fff1b8"/><circle cx="{x + 20}" cy="{y - 11}" r="38" fill="{s.c(s.base, 0)}"/>')


def star(s, x, y, r, col='#fff6c8', op=1):
    s.raw(f'<path d="M{x} {y - r * 2.3}L{x + r * .55} {y - r * .55}L{x + r * 2.3} {y}L{x + r * .55} {y + r * .55}L{x} {y + r * 2.3}L{x - r * .55} {y + r * .55}L{x - r * 2.3} {y}L{x - r * .55} {y - r * .55}Z" fill="{col}" opacity="{op}"/>')


def window_out(s, x, y, w, h, frame='#ffffff', glow=False):
    """İçeriden dışarı bakan pencere: gündüz açık gök, akşam turuncu, gece koyu gök + bir yıldız."""
    s.rect(x - 10, y - 10, w + 20, h + 20, frame, rx=8)
    sky_c = s.c('#cfe7f8') if s.mode == 'day' else ('#e9b08f' if s.mode == 'abend' else '#26306a')
    s.raw(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{sky_c}"/>')
    if s.mode == 'nacht':
        sx, sy = x + w * .7, y + h * .3
        if glow: s.raw(f'<circle cx="{sx}" cy="{sy}" r="24" fill="#fff3a8" opacity=".28"/>')
        star(s, sx, sy, 7, '#fff3a8')
        star(s, x + w * .25, y + h * .7, 3, '#fff3a8', .7)
    s.rect(x + w / 2 - 5, y, 10, h, frame)
    s.rect(x, y + h / 2 - 5, w, 10, frame)


def window_lit(s, x, y, w, h, frame='#ffffff'):
    """Dışarıdan görünen pencere: akşam ve gece içi sarı yanar."""
    s.rect(x - 9, y - 9, w + 18, h + 18, frame, rx=6)
    s.rect(x, y, w, h, s.glass_lit(), rx=3)
    s.rect(x + w / 2 - 4, y, 8, h, frame)
    s.rect(x, y + h * .45 - 4, w, 8, frame)


def pretzel(s, x, y, k=1.0, col='#b8733c'):
    """Laugenbrezel: altta kalın gövde, üstte iki halka, ortada çaprazlanan kollar."""
    P = lambda px, py: f'{x + px * k:.1f} {y + py * k:.1f}'
    s.line(f'M{P(-46, -2)} C{P(-50, 44)} {P(50, 44)} {P(46, -2)}', col, 14 * k)                       # gövde
    s.line(f'M{P(-46, -2)} C{P(-50, -44)} {P(-8, -48)} {P(-3, -18)} C{P(0, 2)} {P(14, 14)} {P(28, 24)}', col, 10 * k)
    s.line(f'M{P(46, -2)} C{P(50, -44)} {P(8, -48)} {P(3, -18)} C{P(0, 2)} {P(-14, 14)} {P(-28, 24)}', col, 10 * k)
    for dx, dy in ((-30, 26), (0, 32), (26, 26), (-40, -22), (38, -26), (-16, -36)):
        s.circ(x + dx * k, y + dy * k, 2.4 * k, '#ffffff', soft=.1)


def gear(s, x, y, r, col, teeth=10):
    pts = []
    for i in range(teeth * 2):
        a = math.pi * 2 * i / (teeth * 2)
        rr = r if i % 2 == 0 else r * .8
        for da in (-.12, .12):
            pts.append((x + rr * math.cos(a + da), y + rr * math.sin(a + da)))
    s.path('M' + 'L'.join(f'{px:.1f} {py:.1f}' for px, py in pts) + 'Z', col)
    s.circ(x, y, r * .32, s.base, soft=0)


def tree(s, x, base_y, k=1.0, trunk='#9a6a44', leaf='#6fbf6a'):
    s.path(f'M{x - 22 * k} {base_y} L{x - 14 * k} {base_y - 230 * k} L{x + 14 * k} {base_y - 230 * k} L{x + 22 * k} {base_y}Z', trunk)
    for dx, dy, r in ((0, -330, 130), (-95, -260, 95), (95, -265, 100), (-40, -410, 90), (55, -405, 95)):
        s.circ(x + dx * k, base_y + dy * k, r * k, leaf)
    for dx, dy, r in ((-30, -360, 40), (60, -300, 34)):
        s.circ(x + dx * k, base_y + dy * k, r * k, mix(leaf, '#ffffff', .25), soft=.3)


def fence(s, x0, x1, top, col='#c8955f'):
    s.rect(x0, top + 40, x1 - x0, 18, col)
    s.rect(x0, top + 120, x1 - x0, 18, col)
    x = x0 + 10
    while x < x1:
        s.path(f'M{x} {FLOOR + 8} L{x} {top + 14} L{x + 14} {top} L{x + 28} {top + 14} L{x + 28} {FLOOR + 8}Z', col)
        x += 62


def vseams(step, col, w=3):   # zemin: dikey derzler (tahta, kaldırım)
    def f(s, tile):
        for x in range(0, tile, step): s.rect(x, FLOOR + 6, w, H - FLOOR, mix(col, '#000000', .09))
    return f


# ---------- sahneler (koordinatlar 1600×900; sol eşyalar 0–600, sağ eşyalar 1000–1600) ----------
def AP01(s):  # Timos Straße (Rosenstraße)
    def curb(s, tile):
        for x in range(0, tile, 140): s.rect(x, FLOOR + 6, 4, H - FLOOR, mix('#c9d0da', '#000000', .08))
        s.rect(0, 850, tile, 50, '#aeb7c4')
    ground(s, '#c9d0da', 140, curb)
    moon(s)
    for x, w, h in ((560, 140, 200), (690, 120, 240), (880, 160, 185), (1030, 120, 225)):   # uzakta soluk ev sırası
        s.path(f'M{x} {FLOOR} L{x} {FLOOR - h} L{x + w / 2} {FLOOR - h - 55} L{x + w} {FLOOR - h} L{x + w} {FLOOR}Z', mix(s.base, '#7f93ad', .16), soft=0)
    s.to('L')   # Timo'nun evi: kapı, pencere, çiçek kutusu
    s.rect(0, 150, 450, FLOOR - 150, '#f2d4b0')
    s.rect(0, 140, 470, 28, '#d9b48c', rx=6)
    window_lit(s, 175, 220, 110, 120)
    s.rect(160, 352, 140, 22, '#9a6b4f', rx=4)
    for i in range(6): s.circ(172 + i * 23, 350, 11, '#e0565e')
    s.path(f'M150 {FLOOR} L150 470 Q225 405 300 470 L300 {FLOOR}Z', '#a8553f')
    s.circ(278, 590, 7, '#f2c14e')
    s.rect(132, FLOOR - 14, 186, 16, '#c9b7a5', rx=3)
    window_lit(s, 360, 470, 70, 120)
    s.to('R')   # sokak lambası + Rosenstraße tabelası + komşu cephe
    s.rect(1505, 210, 95, FLOOR - 210, '#cfe3c8')
    window_lit(s, 1530, 300, 60, 110)
    s.rect(1400, 240, 16, FLOOR - 240, '#5d6b7d')
    s.path('M1368 250 L1448 250 L1432 214 L1384 214Z', '#5d6b7d')
    if s.mode == 'nacht': s.raw('<path d="M1386 252 L1430 252 L1530 700 L1286 700Z" fill="#ffe9a0" opacity=".16"/>')
    s.ell(1408, 256, 30, 12, '#f6f1dc' if s.mode == 'day' else '!#fff2b8')
    s.rect(1330, 400, 156, 46, '#2f62b5', rx=6)
    s.text(1408, 432, 'Rosenstraße', 25, '#ffffff', soft=.05)


def AP02(s):  # Klasse 5b
    ground(s, '#e2cfae', 160, vseams(160, '#e2cfae'))
    s.to('L')   # tahta
    s.rect(40, 110, 540, 360, '#b8895a', rx=12)
    s.rect(60, 130, 500, 320, '#3f6f5a', rx=6)
    s.text(310, 250, 'Klasse 5b', 62, '#f3f6ee', weight=700, soft=.15, ex=' font-style="italic"')
    s.line('M120 300 Q310 320 500 296', '#f3f6ee', 4, soft=.35)
    s.rect(90, 470, 440, 16, '#a27a50', rx=4)
    s.rect(130, 456, 60, 16, '#f6e7b4', rx=3)
    s.to('R')   # saat, sıra, sandalye, kitap
    s.circ(1420, 190, 66, '#ffffff')
    s.circ(1420, 190, 66, 'none', ex=f' stroke="{s.c("#5a6b62")}" stroke-width="9"')
    s.line('M1420 190 L1420 146 M1420 190 L1452 206', '#3a4640', 8)
    s.rect(1150, 540, 400, 26, '#d7aa74', rx=6)
    s.rect(1170, 566, 16, FLOOR - 560, '#8a96a3'); s.rect(1514, 566, 16, FLOOR - 560, '#8a96a3')
    s.rect(1230, 512, 120, 28, '#e26d5a', rx=4)
    s.rect(1250, 506, 120, 8, '#ffffff', rx=2)
    s.rect(1020, 470, 100, 18, '#d7aa74', rx=6)
    s.rect(1100, 360, 16, 340, '#8a96a3'); s.rect(1024, 488, 14, 210, '#8a96a3')
    s.rect(1040, 360, 76, 70, '#d7aa74', rx=8)


def AP03(s):  # Bäckerei Becker
    def tiles(s, tile):
        for x0 in (0, 45):
            for y in ((FLOOR + 6) if x0 == 0 else (FLOOR + 102),):
                pass
        for row, y in enumerate((FLOOR + 6, FLOOR + 102)):
            for x in range(0, tile, 90): s.rect(x + (45 if row else 0), y, 45, 96, mix('#efe0c0', '#c9a874', .35), soft=.1)
    ground(s, '#efe0c0', 90, tiles)
    s.to('L')   # Brezel rafı + ekmekler
    for y in (240, 400, 560):
        s.rect(40, y, 440, 18, '#b07a4a', rx=4)
        s.rect(40, y + 18, 440, 10, mix('#b07a4a', '#000000', .15), rx=2)
    for y in (240, 400):
        for x in (110, 240, 370): pretzel(s, x, y - 44, 1.05)
    for x in (100, 200, 300, 400):
        s.ell(x, 532, 44, 28, '#d9964f'); s.line(f'M{x - 20} 520 L{x - 6} 540 M{x + 4} 516 L{x + 18} 536', '#f4d39a', 4)
    s.to('R')   # tabela + tezgâh
    s.rect(1120, 70, 380, 90, '#c6824a', rx=14)
    s.text(1310, 132, 'Bäckerei Becker', 40, '#fff6e0', soft=.05)
    s.rect(1060, 470, 540, 100, '#eaf4f7', rx=10, ex=' opacity=".9"')
    for x, c in ((1130, '#f2a3b3'), (1250, '#e8c06a'), (1370, '#9b6b4a'), (1490, '#f2a3b3')):
        s.ell(x, 540, 40, 18, c); s.rect(x - 40, 520, 80, 20, c, rx=6)
    s.rect(1040, 566, 560, 22, '#b07a4a', rx=4)
    s.rect(1060, 588, 540, FLOOR - 588, '#d29a63')
    s.rect(1090, 612, 480, 70, mix('#d29a63', '#ffffff', .18), rx=8)


def AP04(s):  # Park
    ground(s, '#a6d68e', 160)
    moon(s)
    s.path(f'M0 {FLOOR} Q300 560 700 640 Q1100 560 1600 650 L1600 {FLOOR}Z', mix(s.base, '#7fbf75', .35), soft=0)
    for x, c in ((620, '#f4a6b8'), (660, '#fbe08a'), (940, '#c9a4ef'), (980, '#f4a6b8')): s.circ(x, 650, 9, c)
    s.path(f'M560 {H} Q760 {FLOOR + 40} 820 {FLOOR + 6} L920 {FLOOR + 6} Q980 {FLOOR + 50} 1080 {H}Z', '#eadcb6')
    s.to('L'); tree(s, 260, FLOOR + 20, 1.05)
    s.to('R')   # bank + küçük ağaç
    tree(s, 1560, FLOOR + 20, .75)
    for i in range(3): s.rect(1150, 480 + i * 34, 330, 22, '#b77a48', rx=6)
    s.rect(1140, 586, 350, 26, '#b77a48', rx=6)
    s.rect(1160, 612, 14, FLOOR - 600, '#5d5f66'); s.rect(1456, 612, 14, FLOOR - 600, '#5d5f66')
    s.rect(1176, 470, 12, 140, '#5d5f66'); s.rect(1442, 470, 12, 140, '#5d5f66')


def AP05(s):  # Max' Werkstatt
    ground(s, '#d8c4b0', 160)
    s.to('L')   # alet duvarı
    s.rect(40, 130, 480, 340, '#d9a874', rx=10)
    for x in range(70, 520, 40):
        for y in range(160, 460, 40): s.circ(x, y, 5, mix('#d9a874', '#000000', .22))
    s.rect(110, 200, 18, 150, '#7b5a3f', rx=6); s.rect(84, 190, 70, 40, '#7d8794', rx=8)
    s.line('M220 220 L220 350', '#7d8794', 16); s.circ(220, 200, 22, 'none', ex=f' stroke="{s.c("#7d8794")}" stroke-width="12"')
    s.rect(300, 190, 14, 110, '#7d8794'); s.rect(292, 300, 30, 70, '#e0574a', rx=8)
    s.path('M380 200 L480 200 L480 230 L400 330 L380 330Z', '#7d8794'); s.rect(470, 196, 30, 44, '#b77a48', rx=6)
    gear(s, 560, 560, 44, '#c99a6a', 11); gear(s, 470, 610, 30, '#c99a6a', 9)
    s.to('R')   # pencere (gece Sterni yıldıza bakar) + tezgâh
    window_out(s, 1210, 110, 200, 180, frame='#f4efe8', glow=True)
    gear(s, 1500, 170, 52, '#c99a6a', 12)
    s.rect(1080, 540, 520, 34, '#a8774c', rx=6)
    s.rect(1100, 574, 22, FLOOR - 570, '#7b5a3f'); s.rect(1560, 574, 22, FLOOR - 570, '#7b5a3f')
    s.rect(1150, 610, 400, 70, '#c99a6a', rx=6)
    gear(s, 1200, 500, 40, '#9aa5b1', 9); gear(s, 1265, 516, 26, '#9aa5b1', 8)
    s.rect(1330, 470, 110, 70, '#e0574a', rx=8); s.rect(1350, 458, 70, 16, '#7d8794', rx=4)
    s.rect(1470, 500, 60, 40, '#f2c14e', rx=6)


def AP06(s):  # Opa Hans' Wohnzimmer
    ground(s, '#c9a27c', 160)
    s.ell(800, FLOOR + 110, 520, 70, '#b85c4f', soft=.35)   # halı (ortada)
    s.to('L')   # kitaplık
    s.rect(40, 110, 400, FLOOR - 110, '#9a6a44', rx=8)
    s.rect(58, 128, 364, FLOOR - 146, mix('#9a6a44', '#000000', .25), rx=4)
    cols = ['#d9634f', '#e8b04a', '#5b8fd1', '#6dbb7a', '#b07ad0', '#e88a5c', '#4d9a9a']
    rnd = random.Random(3)
    for shelf in range(4):
        y0 = 128 + shelf * 140
        s.rect(58, y0 + 126, 364, 14, '#9a6a44')
        x = 66
        while x < 400:
            w = rnd.choice([22, 26, 30, 34]); h = rnd.choice([90, 100, 110, 118])
            if x + w > 414: break
            s.rect(x, y0 + 126 - h, w, h, rnd.choice(cols), rx=3)
            x += w + 3
    s.to('R')   # sehpa + dünya küresi + koltuk
    s.rect(1040, 560, 140, 16, '#9a6a44', rx=4); s.rect(1100, 576, 20, FLOOR - 570, '#7b5a3f')
    s.rect(1076, FLOOR - 12, 68, 12, '#7b5a3f', rx=3)
    s.rect(1103, 520, 14, 40, '#b8913c'); s.circ(1110, 455, 70, '#6fb3e0')
    s.path('M1070 430 Q1095 400 1125 425 Q1140 460 1110 470 Q1080 485 1070 430Z', '#7cc27a')
    s.path('M1120 480 Q1150 470 1160 495 Q1140 515 1120 505Z', '#7cc27a')
    s.circ(1110, 455, 82, 'none', ex=f' stroke="{s.c("#b8913c")}" stroke-width="7" stroke-dasharray="380 200" transform="rotate(-30 1110 455)"')
    s.rect(1240, 400, 300, 220, '#6f9e7f', rx=60)
    s.rect(1210, 500, 80, 170, '#5f8c6f', rx=34); s.rect(1490, 500, 80, 170, '#5f8c6f', rx=34)
    s.rect(1270, 560, 240, 80, '#7fae8e', rx=24)
    s.rect(1250, 660, 18, 40, '#7b5a3f'); s.rect(1512, 660, 18, 40, '#7b5a3f')


def AP07(s, ayna=False):  # Timos Zuhause (ayna=True: banyo)
    if not ayna:
        ground(s, '#d8b48c', 160)
        s.to('L')   # pencere + perdeler
        window_out(s, 110, 150, 300, 300, frame='#ffffff')
        s.path('M80 120 L170 120 Q150 300 180 480 L80 480Z', '#e78f7a'); s.path('M440 120 L350 120 Q370 300 340 480 L440 480Z', '#e78f7a')
        s.rect(70, 108, 380, 16, '#b8865a', rx=6)
        s.to('R')   # aile fotoğrafı + masa + vazo
        s.rect(1230, 160, 220, 170, '#c59a63', rx=8); s.rect(1246, 176, 188, 138, '#f6efe0', rx=3)
        for x, h, c in ((1285, 70, '#e0574a'), (1330, 82, '#5b8fd1'), (1375, 60, '#f2a3b3'), (1410, 38, '#f2c14e')):
            s.circ(x, 300 - h - 12, 14, '#e8b98f'); s.rect(x - 15, 300 - h, 30, h, c, rx=10)
        s.rect(1090, 540, 470, 26, '#c98b55', rx=8)
        s.rect(1120, 566, 18, FLOOR - 560, '#9a6a44'); s.rect(1512, 566, 18, FLOOR - 560, '#9a6a44')
        s.path('M1300 540 L1290 480 Q1310 460 1330 480 L1320 540Z', '#5b8fd1')
        for dx, c in ((-24, '#f2c14e'), (0, '#e0574a'), (24, '#f2a3b3')): s.circ(1310 + dx, 450 - abs(dx) * .4, 15, c)
        s.ell(1440, 530, 60, 14, '#ffffff'); s.circ(1420, 516, 15, '#e0574a'); s.circ(1450, 514, 14, '#f2c14e')
    else:
        def tile_wall(s, tile):   # alt yarı fayans
            s.rect(0, 420, tile, FLOOR - 420, mix(s.base, '#9fd0d6', .45), soft=0)
            s.rect(0, 420, 3, FLOOR - 420, '#ffffff', soft=.4)
            for y in range(500, FLOOR, 80): s.rect(0, y, tile, 3, '#ffffff', soft=.4)
        ground(s, '#d6dde2', 80, extra=tile_wall)
        s.to('L')   # havlu
        s.rect(160, 220, 22, 30, '#9aa5b1', rx=6); s.rect(120, 240, 100, 200, '#6fb0d6', rx=14)
        s.rect(120, 380, 100, 16, '#ffffff', soft=.2)
        s.to('R')   # ayna + lavabo
        s.ell(1300, 290, 150, 190, '#c9a26a'); s.ell(1300, 290, 130, 170, '#dff1f7')
        s.line('M1230 200 L1290 150 M1240 250 L1330 170', '#ffffff', 10, soft=.1)
        s.rect(1170, 470, 260, 50, '#ffffff', rx=20); s.rect(1270, 520, 60, FLOOR - 520, '#ffffff')
        s.rect(1290, 440, 14, 34, '#9aa5b1', rx=4)


def AP08(s):  # Schulweg / Schulhof
    ground(s, '#cfd3d9', 160)
    moon(s)
    s.to('L')   # okul binası + "Schule" tabelası + kapı
    s.rect(0, 150, 580, FLOOR - 150, '#f0d9a6')
    s.rect(0, 136, 600, 26, '#cfa96f', rx=6)
    for x in (40, 450):
        for y in (210, 380): window_lit(s, x, y, 90, 110)
    s.rect(130, 210, 300, 90, '#3e7cc2', rx=12)
    s.text(280, 275, 'Schule', 58, '#ffffff', soft=.05)
    s.rect(170, 400, 220, FLOOR - 400, '#9d6b48', rx=6)
    s.rect(186, 416, 88, FLOOR - 430, s.glass_lit('#cfe3ef'), rx=4)
    s.rect(286, 416, 88, FLOOR - 430, s.glass_lit('#cfe3ef'), rx=4)
    s.rect(150, FLOOR - 16, 260, 18, '#c9c2b8', rx=3)
    s.to('R')   # parmaklık + ağaç
    tree(s, 1520, FLOOR + 20, .7)
    s.rect(1100, 470, 500, 14, '#6b7f95', rx=4); s.rect(1100, 560, 500, 14, '#6b7f95', rx=4)
    for x in range(1110, 1600, 40):
        s.rect(x, 440, 10, FLOOR - 440, '#6b7f95'); s.path(f'M{x - 6} 444 L{x + 5} 420 L{x + 16} 444Z', '#6b7f95')


def AP09(s):  # Köln: Innenstadt
    def cobble(s, tile):
        for r, y in enumerate(range(FLOOR + 8, H, 46)):
            for x in range(-60, tile + 60, 60):
                s.rect(x + (30 if r % 2 else 0), y, 54, 40, mix('#cdd2da', '#9aa2ae', .35), rx=10, soft=.1)
    ground(s, '#cdd2da', 120, cobble)
    moon(s, 760)
    s.to('R')   # Kölner Dom silueti (uzakta, sağda)
    dom = mix(s.base, '#6c7c95', .42)
    for tx in (1150, 1420):
        s.path(f'M{tx} {FLOOR} L{tx} 300 L{tx + 25} 260 L{tx + 65} 70 L{tx + 105} 260 L{tx + 130} 300 L{tx + 130} {FLOOR}Z', dom, soft=0)
        s.raw(f'<path d="M{tx + 65} 70 L{tx + 65} 38" stroke="{s.c(dom, 0)}" stroke-width="6"/>')
        for k in (0, 1, 2): s.path(f'M{tx + 18 + k * 40} 300 L{tx + 32 + k * 40} 240 L{tx + 46 + k * 40} 300Z', dom, soft=0)
        s.path(f'M{tx + 42} {FLOOR} L{tx + 42} 420 Q{tx + 65} 380 {tx + 88} 420 L{tx + 88} {FLOOR}Z', mix(dom, '#000000', .12), soft=0)
    s.path(f'M1280 {FLOOR} L1280 400 L1355 340 L1430 400 L1430 {FLOOR}Z', dom, soft=0)
    s.path('M1325 520 Q1355 470 1385 520 L1385 600 L1325 600Z', mix(dom, '#000000', .12), soft=0)
    s.to('L')   # dükkânlar (tente + vitrin)
    s.rect(0, 190, 520, FLOOR - 190, '#efd2c2')
    s.rect(0, 180, 540, 22, '#cba08c', rx=5)
    for x, c, t in ((20, '#d9534f', 'Café'), (280, '#3e7cc2', 'Laden')):
        s.rect(x, 300, 230, 60, '#ffffff', rx=6); s.text(x + 115, 345, t, 38, c, soft=.08)
        for k in range(6):
            s.path(f'M{x + k * 38.3:.1f} 370 L{x + (k + 1) * 38.3:.1f} 370 L{x + (k + 1) * 38.3 - 4:.1f} 430 Q{x + k * 38.3 + 19:.1f} 448 {x + k * 38.3 + 4:.1f} 430Z', c if k % 2 == 0 else '#ffffff')
        s.rect(x + 14, 460, 202, 170, s.glass_lit('#d6e8f3'), rx=4)
        s.rect(x + 10, 630, 210, 14, '#9d8a7a', rx=3)


def AP10(s):  # Zoo
    ground(s, '#ead6a4', 160)
    moon(s)
    s.to('L')   # giriş kemeri + ZOO tabelası
    s.rect(60, 250, 60, FLOOR - 250, '#9a6a44', rx=6); s.rect(460, 250, 60, FLOOR - 250, '#9a6a44', rx=6)
    s.path('M40 270 Q290 120 540 270 L540 300 Q290 160 40 300Z', '#c98b55')
    s.rect(170, 150, 240, 100, '#3f8c5a', rx=16)
    s.text(290, 225, 'ZOO', 74, '#fff6d6', weight=900, soft=.05)
    for x, y in ((150, 140), (430, 140)): s.circ(x, y, 18, '#f2c14e')
    s.to('R')   # çit + çalı + palmiye
    s.path(f'M1060 {FLOOR} Q1050 520 1095 360 L1112 362 Q1072 520 1084 {FLOOR}Z', '#a8774c')
    for a in (-160, -120, -60, -20, 20):
        r = math.radians(a)
        s.path(f'M1102 360 Q{1102 + 90 * math.cos(r):.1f} {360 + 60 * math.sin(r) - 50:.1f} {1102 + 170 * math.cos(r):.1f} {360 + 120 * math.sin(r) + 40:.1f} Q{1102 + 80 * math.cos(r):.1f} {360 + 50 * math.sin(r):.1f} 1102 360Z', '#6fae5a')
    fence(s, 1140, W, 460)
    s.ell(1560, FLOOR - 30, 90, 60, '#7cbd6a')


def AP11(s):  # Bauernhof
    ground(s, '#b9d98a', 160)
    moon(s)
    s.path(f'M500 {H} Q700 {FLOOR + 50} 760 {FLOOR + 6} L860 {FLOOR + 6} Q930 {FLOOR + 60} 1100 {H}Z', '#d9c08e')
    s.to('L')   # ahır
    s.path(f'M30 {FLOOR} L30 330 L280 170 L530 330 L530 {FLOOR}Z', '#c4584a')
    s.path('M10 340 L280 150 L550 340 L530 352 L280 178 L30 352Z', '#8e3f36')
    s.rect(150, 420, 260, FLOOR - 420, '#f3ece0', rx=4)
    s.rect(166, 436, 228, FLOOR - 452, '#c4584a')
    s.line(f'M166 436 L394 {FLOOR - 16} M394 436 L166 {FLOOR - 16}', '#f3ece0', 14)
    s.circ(280, 290, 36, '#f3ece0'); s.circ(280, 290, 26, s.glass_lit('#e3d6b8'))
    s.to('R')   # çit + saman balyaları
    fence(s, 1060, W, 470, '#b98a5c')
    for x in (1180, 1420):
        s.rect(x, 590, 130, 110, '#e7c25e', rx=14)
        s.line(f'M{x + 10} 625 L{x + 120} 625 M{x + 10} 665 L{x + 120} 665', '#c99f3e', 5)


def AP12(s):  # Bühne (Quizshow, Fest)
    def valance(s, tile):   # üstte dalgalı perde saçağı (yatay tekrar)
        s.path(f'M0 0 L{tile} 0 L{tile} 70 Q{tile / 2} 140 0 70Z', '#7f3c76')
    def planks(s, tile):
        for x in range(0, tile, 110): s.rect(x, FLOOR + 6, 3, H - FLOOR, mix('#c9965f', '#000000', .12))
        s.rect(0, FLOOR, tile, 18, '#b07d49')
    ground(s, '#c9965f', 110, planks, extra=valance)
    op = .26 if s.mode != 'nacht' else .32
    for x0, x1 in ((380, 600), (1000, 1220), (690, 910)):   # ışık konileri
        s.raw(f'<path d="M{(x0 + x1) / 2 - 30} 110 L{(x0 + x1) / 2 + 30} 110 L{x1 + 80} {FLOOR + 60} L{x0 - 80} {FLOOR + 60}Z" fill="#fffbe6" opacity="{op}"/>')
    for x in (400, 800, 1200):
        s.rect(x - 30, 70, 60, 46, '#5a5f6b', rx=10); s.circ(x, 120, 16, '!#fff2b8')
    s.to('L')
    s.path(f'M0 0 L230 0 Q190 300 250 {FLOOR + 10} L0 {FLOOR + 10}Z', '#9b4f8f')
    for x in (60, 130): s.line(f'M{x} 20 Q{x + 12} 360 {x + 30} {FLOOR}', mix('#9b4f8f', '#000000', .2), 8)
    s.to('R')
    s.path(f'M1600 0 L1370 0 Q1410 300 1350 {FLOOR + 10} L1600 {FLOOR + 10}Z', '#9b4f8f')
    for x in (1470, 1540): s.line(f'M{x} 20 Q{x - 12} 360 {x - 30} {FLOOR}', mix('#9b4f8f', '#000000', .2), 8)


def AP13(s):  # Kino
    ground(s, '#6e6a8f', 160)
    s.rect(270, 30, 1060, 300, '#5a5f7a', rx=10)   # perde (ortada, üstte)
    scr = s.c('#f8f9ff', .12) if s.mode == 'day' else ('#d9d3e6' if s.mode == 'abend' else '#b9c4f0')
    s.raw(f'<rect x="290" y="48" width="1020" height="264" rx="6" fill="{scr}"/>')
    s.path('M200 20 L330 20 Q300 190 320 350 L200 350Z', '#b03a4a'); s.path('M1400 20 L1270 20 Q1300 190 1280 350 L1400 350Z', '#b03a4a')
    s.rect(190, 10, 1220, 26, '#8a2c3a', rx=6)
    for side, lay in ((0, 'L'), (1, 'R')):   # koltuk sıraları (yanlarda)
        s.to(lay)
        for row in range(2):
            y = 560 + row * 80
            for k in range(4):
                x = (20 + k * 105) if side == 0 else (1170 + k * 105)
                x += row * 20 * (1 if side == 0 else -1)
                s.rect(x, y, 92, 90, '#b03a4a', rx=22); s.rect(x + 8, y + 70, 76, 30, '#8a2c3a', rx=10)
    s.to('L'); s.rect(40, 70, 110, 44, '#3fa66a', rx=6); s.text(95, 101, 'EXIT', 26, '#ffffff', soft=.05)


SCENES = {'AP01': AP01, 'AP02': AP02, 'AP03': AP03, 'AP04': AP04, 'AP05': AP05, 'AP06': AP06, 'AP07': AP07,
          'AP07-ayna': lambda s: AP07(s, True), 'AP08': AP08, 'AP09': AP09, 'AP10': AP10, 'AP11': AP11,
          'AP12': AP12, 'AP13': AP13}
BASE = {'AP01': '#DCEBFA', 'AP02': '#E3EEE4', 'AP03': '#FFF1C9', 'AP04': '#DDF3D3', 'AP05': '#FCE3CC', 'AP06': '#F1E6D6',
        'AP07': '#FBF3E4', 'AP07-ayna': '#FBF3E4', 'AP08': '#E9EBEE', 'AP09': '#DDE4EE', 'AP10': '#F6E9C8',
        'AP11': '#E6F2CF', 'AP12': '#E9DDF7', 'AP13': '#D9DEF2'}
OUTDOOR = {'AP01', 'AP04', 'AP08', 'AP09', 'AP10', 'AP11'}   # gece gökte yıldız


def stars_svg():
    """Ortak yıldız katmanı (gece, açık hava): 800 genişlikte, yatay tekrar."""
    s = Sc('#000000', 'day'); s.to('C')
    rnd = random.Random(7)
    for _ in range(22):
        star(s, rnd.randint(20, 780), rnd.randint(25, 330), rnd.choice([2.2, 2.8, 3.4, 4.4]), '#fff6c8', rnd.choice([.55, .7, .9]))
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="{H}" viewBox="0 0 800 {H}">' + ''.join(s.lay['C']) + '</svg>'


if __name__ == '__main__':
    import json, re, shutil
    if os.path.isdir(OUT): shutil.rmtree(OUT)
    os.makedirs(OUT)
    man, n = {}, 0
    for k, f in SCENES.items():
        os.makedirs(os.path.join(OUT, k), exist_ok=True)
        for mode, suf in (('day', ''), ('abend', '-abend'), ('nacht', '-nacht')):
            s = Sc(BASE[k].lower(), mode); f(s)
            layers = ''.join(x for x in 'LRC' if s.lay[x]) + 'F'
            for x in layers:
                open(os.path.join(OUT, k, x + suf + '.svg'), 'w', encoding='utf-8').write(s.svg(x)); n += 1
            fl = s.c(s.floor_col)
            man.setdefault(k, {'l': layers + ('S' if k in OUTDOOR else '')})[mode] = [s.c(s.base, 0), fl]
    open(os.path.join(OUT, 'sterne.svg'), 'w', encoding='utf-8').write(stars_svg()); n += 1
    # js/app/09'daki BGL listesini güncelle (katmanlar + yedek renkler: gök / zemin)
    js = os.path.join(os.path.dirname(__file__), '..', '..', 'js', 'app', '09-ders-araclari.js')
    src = open(js, encoding='utf-8').read()
    line = 'const BGL=' + json.dumps(man, separators=(',', ':')) + ';'
    src2 = re.sub(r'// BGL:START\n.*?\n// BGL:END', lambda m: '// BGL:START\n' + line + '\n// BGL:END', src, flags=re.S)
    if src2 != src: open(js, 'w', encoding='utf-8').write(src2); print('BGL güncellendi')
    print(n, 'dosya →', os.path.abspath(OUT))
