# Ünite 1–2 sahne çizimleri ("Resim listesi 5": Ben · SVG çizim) → img/sahne/*.svg
#  pil-*.svg          Sterni'nin pil göstergesi, 6 seviye (super … schlecht) — ruh hali ölçeği; kare, yazısız (soru resmi)
#  pil-skala.svg      6 seviye yan yana, Almanca etiketli (tahtada öğretme), 8:5
#  zeit-*.svg         günün saatleri: Morgen · Tag · Abend · Nacht; kare, yazısız
#  zeit-streifen.svg  dört saat yan yana + selamlar (Guten Morgen! …), 8:5
#  sortiermaschine.svg Max'in makinesi: der → mavi, die → kırmızı, das → yeşil kutu, 8:5
#  kiste-der/die/das.svg tek kutu, kare
#  sternland-ruecken.svg Sterni'nin sırtı: soluk STERNLAND, altında küçük 12 (02-3-H2, 03-3-H2), 8:5
# Çalıştır: python3 tools/sahne/gen.py
import os, math, random

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'img', 'sahne')
FONT = "system-ui,'Segoe UI',Roboto,Arial,sans-serif"
NAVY = '#1e2b5c'


def svg(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>'


def text(x, y, t, size, col, weight=800, anchor='middle', ex='', font=FONT):
    return f'<text x="{x}" y="{y}" font-family="{font}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{col}"{ex}>{t}</text>'


def star(x, y, r, col, op=1):
    return (f'<path d="M{x} {y - r * 2.3}L{x + r * .55} {y - r * .55}L{x + r * 2.3} {y}L{x + r * .55} {y + r * .55}'
            f'L{x} {y + r * 2.3}L{x - r * .55} {y + r * .55}L{x - r * 2.3} {y}L{x - r * .55} {y - r * .55}Z" fill="{col}" opacity="{op}"/>')


def star5(x, y, r, col, ex=''):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5; rr = r if i % 2 == 0 else r * .45
        pts.append(f'{x + rr * math.cos(a):.1f} {y + rr * math.sin(a):.1f}')
    return f'<path d="M{"L".join(pts)}Z" fill="{col}"{ex}/>'


# ---------- Sterni'nin pili ----------
PIL = [  # ad, dolu bölme, renk, yüz
    ('super', 6, '#22c55e', 'super'), ('sehrgut', 5, '#4ade80', 'sehrgut'), ('gut', 4, '#a3e635', 'gut'),
    ('esgeht', 3, '#facc15', 'esgeht'), ('nichtsogut', 2, '#fb923c', 'nichtsogut'), ('schlecht', 1, '#ef4444', 'schlecht')]
PIL_DE = {'super': 'super', 'sehrgut': 'sehr gut', 'gut': 'gut', 'esgeht': 'es geht', 'nichtsogut': 'nicht so gut', 'schlecht': 'schlecht'}


def battery(n, col, face, ox=0, oy=0, k=1.0):
    """400'lük kare: gövde 30..340 × 60..340, sağda uç. Üstte beyaz ekranda yüz, altta 6 bölmeli dolum çubuğu."""
    g = [f'<g transform="translate({ox} {oy}) scale({k})">']
    g.append(f'<rect x="30" y="60" width="310" height="280" rx="54" fill="#ffffff" stroke="{NAVY}" stroke-width="14"/>')
    g.append(f'<rect x="340" y="155" width="34" height="90" rx="12" fill="{NAVY}"/>')
    g.append(f'<rect x="334" y="140" width="10" height="120" rx="4" fill="#f2c14e"/>')   # Sterni sarısı
    g.append(f'<rect x="54" y="252" width="262" height="66" rx="18" fill="#eef1f7"/>')
    bw, gap, x0 = 37, 7, 62
    for i in range(6):
        g.append(f'<rect x="{x0 + i * (bw + gap)}" y="260" width="{bw}" height="50" rx="9" fill="{col if i < n else "#dde3ee"}"/>')
    cx, cy = 185, 160
    L = []
    def stroke(d, w=11): L.append(f'<path d="{d}" fill="none" stroke="{NAVY}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
    def eye(x, y, r=13): L.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{NAVY}"/><circle cx="{x + 4}" cy="{y - 4}" r="{r * .35}" fill="#ffffff"/>')
    cheek = lambda: L.append(f'<circle cx="{cx - 78}" cy="{cy + 22}" r="14" fill="{col}" opacity=".45"/><circle cx="{cx + 78}" cy="{cy + 22}" r="14" fill="{col}" opacity=".45"/>')
    if face == 'super':
        stroke(f'M{cx - 64} {cy - 14} Q{cx - 46} {cy - 40} {cx - 28} {cy - 14}'); stroke(f'M{cx + 28} {cy - 14} Q{cx + 46} {cy - 40} {cx + 64} {cy - 14}')
        L.append(f'<path d="M{cx - 48} {cy + 8} Q{cx} {cy + 82} {cx + 48} {cy + 8}Z" fill="{NAVY}"/><path d="M{cx - 22} {cy + 48} Q{cx} {cy + 36} {cx + 22} {cy + 48} Q{cx} {cy + 60} {cx - 22} {cy + 48}Z" fill="#f87171"/>'); cheek()
    elif face == 'sehrgut':
        eye(cx - 46, cy - 20); eye(cx + 46, cy - 20)
        L.append(f'<path d="M{cx - 44} {cy + 10} Q{cx} {cy + 66} {cx + 44} {cy + 10}Z" fill="{NAVY}"/>'); cheek()
    elif face == 'gut':
        eye(cx - 46, cy - 20); eye(cx + 46, cy - 20); stroke(f'M{cx - 40} {cy + 18} Q{cx} {cy + 52} {cx + 40} {cy + 18}')
    elif face == 'esgeht':
        eye(cx - 46, cy - 14, 11); eye(cx + 46, cy - 14, 11)
        stroke(f'M{cx - 64} {cy - 40} L{cx - 28} {cy - 40}', 8); stroke(f'M{cx + 28} {cy - 40} L{cx + 64} {cy - 40}', 8)
        stroke(f'M{cx - 36} {cy + 32} L{cx + 36} {cy + 32}')
    elif face == 'nichtsogut':
        eye(cx - 46, cy - 12, 11); eye(cx + 46, cy - 12, 11)
        stroke(f'M{cx - 66} {cy - 32} L{cx - 30} {cy - 44}', 8); stroke(f'M{cx + 30} {cy - 44} L{cx + 66} {cy - 32}', 8)
        stroke(f'M{cx - 36} {cy + 42} Q{cx} {cy + 20} {cx + 36} {cy + 42}')
    elif face == 'schlecht':
        stroke(f'M{cx - 60} {cy - 34} L{cx - 32} {cy - 6} M{cx - 32} {cy - 34} L{cx - 60} {cy - 6}', 9)
        stroke(f'M{cx + 32} {cy - 34} L{cx + 60} {cy - 6} M{cx + 60} {cy - 34} L{cx + 32} {cy - 6}', 9)
        stroke(f'M{cx - 42} {cy + 50} Q{cx} {cy + 16} {cx + 42} {cy + 50}')
        L.append(f'<path d="M{cx + 96} {cy - 50} Q{cx + 114} {cy - 20} {cx + 102} {cy - 8} Q{cx + 84} {cy - 16} {cx + 96} {cy - 50}Z" fill="#7dd3fc"/>')
    g += L
    if face == 'super':   # parıltılar
        for x, y, r in ((22, 40, 10), (372, 52, 12), (380, 330, 8), (20, 360, 7)): g.append(star(x, y, r, '#facc15'))
    if face == 'schlecht':   # yanıp sönen kırmızı uyarı
        g.append(f'<circle cx="362" cy="62" r="18" fill="#ef4444"><animate attributeName="opacity" values="1;.25;1" dur="1.2s" repeatCount="indefinite"/></circle>')
    g.append('</g>')
    return ''.join(g)


def pil_files():
    out = {}
    for name, n, col, face in PIL:
        out[f'pil-{name}.svg'] = svg(400, 400, battery(n, col, face))
    # skala: 6 pil yan yana + Almanca etiket
    body = ['<rect width="1600" height="1000" fill="#eef3ff"/>']
    body.append(text(800, 120, 'Wie geht’s?', 84, NAVY))
    for i, (name, n, col, face) in enumerate(PIL):
        x = 20 + i * 262
        body.append(f'<rect x="{x + 8}" y="220" width="246" height="600" rx="34" fill="#ffffff" stroke="{col}" stroke-width="8"/>')
        body.append(battery(n, col, face, x + 18, 290, .6))
        body.append(text(x + 131, 640, PIL_DE[name], 46 if len(PIL_DE[name]) < 9 else 36, NAVY))
        body.append(f'<rect x="{x + 40}" y="700" width="182" height="20" rx="10" fill="{col}"/>')
    out['pil-skala.svg'] = svg(1600, 1000, ''.join(body))
    return out


# ---------- günün saatleri ----------
ZEIT = [  # ad, gök üst/alt, güneş/ay, saat, selam
    ('morgen', '#9fd4f5', '#ffe2b8', ('sun', 160, 262, '#ffb347'), '07:00', 'Guten Morgen!'),
    ('tag', '#5fb4ee', '#bfe5fb', ('sun', 200, 100, '#ffd43b'), '12:00', 'Guten Tag!'),
    ('abend', '#7b6cc4', '#ff9e6b', ('sun', 240, 268, '#ff7a45'), '19:00', 'Guten Abend!'),
    ('nacht', '#121a46', '#2b3a7a', ('moon', 290, 95, '#fff1b8'), '22:00', 'Gute Nacht!')]


def zeit_panel(name, top, bot, body, clock, ox=0, oy=0, k=1.0, uid=''):
    g = [f'<g transform="translate({ox} {oy}) scale({k})"><defs><linearGradient id="z{name}{uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>'
         f'<clipPath id="c{name}{uid}"><rect x="0" y="0" width="400" height="400" rx="40"/></clipPath></defs><g clip-path="url(#c{name}{uid})">'
         f'<rect width="400" height="400" fill="url(#z{name}{uid})"/>']
    kind, sx, sy, sc = body
    if name == 'nacht':
        rnd = random.Random(5)
        for _ in range(16):
            x, y = rnd.randint(20, 380), rnd.randint(20, 230)
            if abs(x - sx) < 60 and abs(y - sy) < 60: continue
            g.append(star(x, y, rnd.choice([2.2, 3, 3.8]), '#fff6c8', rnd.choice([.6, .85, 1])))
    if kind == 'sun':
        g.append(f'<circle cx="{sx}" cy="{sy}" r="70" fill="{sc}" opacity=".25"/><circle cx="{sx}" cy="{sy}" r="48" fill="{sc}"/>')
        if name == 'tag':
            for i in range(12):
                a = i * math.pi / 6
                g.append(f'<path d="M{sx + 62 * math.cos(a):.1f} {sy + 62 * math.sin(a):.1f} L{sx + 84 * math.cos(a):.1f} {sy + 84 * math.sin(a):.1f}" stroke="{sc}" stroke-width="9" stroke-linecap="round"/>')
    else:
        g.append(f'<circle cx="{sx}" cy="{sy}" r="62" fill="{sc}" opacity=".15"/><circle cx="{sx}" cy="{sy}" r="44" fill="{sc}"/><circle cx="{sx + 22}" cy="{sy - 12}" r="40" fill="{top}"/>')
    # ufuk: tepeler + evler (Rosenstraße); akşam/gece pencereler yanar
    hill = {'morgen': '#8fcf7e', 'tag': '#7cc46b', 'abend': '#6a8f6a', 'nacht': '#1f2d5c'}[name]
    house = {'morgen': '#f3d2ad', 'tag': '#f6d9b6', 'abend': '#c98f84', 'nacht': '#2d3b72'}[name]
    roof = {'morgen': '#d9775f', 'tag': '#e07b62', 'abend': '#8e4f5c', 'nacht': '#1b2552'}[name]
    win = {'morgen': '#dff1fb', 'tag': '#dff1fb', 'abend': '#ffd98a', 'nacht': '#ffd36e'}[name]
    g.append(f'<path d="M0 300 Q100 250 200 285 Q300 250 400 290 L400 400 L0 400Z" fill="{hill}"/>')
    for hx, hw, hh in ((-10, 100, 95), (300, 110, 80)):
        top_y = 330 - hh
        g.append(f'<rect x="{hx}" y="{top_y}" width="{hw}" height="{hh + 80}" fill="{house}"/><path d="M{hx - 10} {top_y + 4} L{hx + hw / 2} {top_y - 38} L{hx + hw + 10} {top_y + 4}Z" fill="{roof}"/>')
        for wx in (hx + 16, hx + hw - 44):
            lit = name in ('abend', 'nacht') and not (name == 'nacht' and wx == hx + 16 and hx == 300)
            g.append(f'<rect x="{wx}" y="{top_y + 22}" width="28" height="30" rx="4" fill="{win if lit or name in ("morgen", "tag") else "#3b4a80"}"/>')
    g.append('</g>')
    # dijital saat
    g.append(f'<rect x="250" y="330" width="130" height="54" rx="14" fill="#1e2b5c" stroke="#ffffff" stroke-width="5"/>')
    g.append(text(315, 370, clock, 34, '#a7f3d0', weight=800, font="ui-monospace,Menlo,Consolas,monospace"))
    g.append('</g>')
    return ''.join(g)


def zeit_files():
    out = {}
    for name, top, bot, body, clock, gr in ZEIT:
        out[f'zeit-{name}.svg'] = svg(400, 400, zeit_panel(name, top, bot, body, clock))
    b = ['<rect width="1600" height="1000" fill="#f4f6fb"/>']
    for i, (name, top, bot, body, clock, gr) in enumerate(ZEIT):
        x = 30 + i * 390
        b.append(zeit_panel(name, top, bot, body, clock, x, 200, .9, uid='s'))
        b.append(text(x + 180, 640, gr, 46, NAVY))
    b.append(f'<path d="M80 760 L1520 760" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/>')
    for i in range(4):
        x = 30 + i * 390 + 180
        b.append(f'<circle cx="{x}" cy="760" r="20" fill="{ZEIT[i][2]}" stroke="#ffffff" stroke-width="6"/>')
    out['zeit-streifen.svg'] = svg(1600, 1000, ''.join(b))
    return out


# ---------- Max'in der/die/das makinesi ----------
ART = {'der': ('#2f6fe0', '#dbe8ff'), 'die': ('#e0413b', '#ffe0de'), 'das': ('#22a052', '#dcf5e4')}


def crate(art, x, y, k=1.0):
    c, l = ART[art]
    return (f'<g transform="translate({x} {y}) scale({k})">'
            f'<path d="M20 90 L380 90 L350 380 Q348 398 330 398 L70 398 Q52 398 50 380Z" fill="{c}"/>'
            f'<rect x="0" y="60" width="400" height="56" rx="18" fill="{c}" stroke="#ffffff" stroke-width="6"/>'
            f'<rect x="100" y="170" width="200" height="140" rx="26" fill="{l}"/>'
            + text(200, 272, art, 92, c) + '</g>')


def stift(x, y, a=0):
    return (f'<g transform="translate({x} {y}) rotate({a})"><rect x="-80" y="-14" width="140" height="28" rx="6" fill="#3b82f6"/>'
            f'<path d="M60 -14 L96 0 L60 14Z" fill="#f5d0a9"/><path d="M84 -5 L96 0 L84 5Z" fill="#1e293b"/><rect x="-92" y="-14" width="16" height="28" rx="4" fill="#94a3b8"/></g>')


def tasche(x, y, a=0):
    return (f'<g transform="translate({x} {y}) rotate({a})"><path d="M-30 -40 Q0 -80 30 -40" fill="none" stroke="#9f1239" stroke-width="12"/>'
            f'<rect x="-62" y="-44" width="124" height="96" rx="18" fill="#f43f5e"/><rect x="-62" y="-44" width="124" height="34" rx="14" fill="#be123c"/>'
            f'<rect x="-10" y="-16" width="20" height="16" rx="3" fill="#fde68a"/></g>')


def buch(x, y, a=0):
    return (f'<g transform="translate({x} {y}) rotate({a})"><rect x="-60" y="-44" width="120" height="88" rx="8" fill="#16a34a"/>'
            f'<rect x="-50" y="-34" width="100" height="68" rx="4" fill="#f0fdf4"/><path d="M0 -34 L0 34" stroke="#16a34a" stroke-width="6"/>'
            f'<path d="M-40 -18 L-12 -18 M-40 0 L-12 0 M12 -18 L40 -18 M12 0 L40 0" stroke="#86efac" stroke-width="5"/></g>')


def maschine():
    b = ['<rect width="1600" height="1000" fill="#fce3cc"/><rect y="880" width="1600" height="120" fill="#e8cdb4"/>']
    # huni + gövde
    b.append('<path d="M620 60 L980 60 L860 210 L740 210Z" fill="#94a3b8" stroke="#475569" stroke-width="10" stroke-linejoin="round"/>')
    b.append('<rect x="560" y="200" width="480" height="300" rx="40" fill="#f2c14e" stroke="#8a5a1f" stroke-width="10"/>')
    for gx, gy, r in ((660, 300, 46), (745, 360, 32)):
        pts = []
        for i in range(24):
            a = math.pi * 2 * i / 24; rr = r if i % 2 == 0 else r * .78
            pts.append(f'{gx + rr * math.cos(a):.1f} {gy + rr * math.sin(a):.1f}')
        b.append(f'<path d="M{"L".join(pts)}Z" fill="#64748b"/><circle cx="{gx}" cy="{gy}" r="{r * .3}" fill="#f2c14e"/>')
    b.append('<circle cx="920" cy="300" r="54" fill="#ffffff" stroke="#475569" stroke-width="8"/>')
    for i, c in enumerate(('#2f6fe0', '#e0413b', '#22a052')):
        a = math.radians(200 + i * 70)
        b.append(f'<path d="M920 300 L{920 + 42 * math.cos(a):.1f} {300 + 42 * math.sin(a):.1f} A42 42 0 0 1 {920 + 42 * math.cos(a + math.radians(70)):.1f} {300 + 42 * math.sin(a + math.radians(70)):.1f}Z" fill="{c}"/>')
    b.append('<path d="M920 300 L948 270" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>')
    b.append(star5(800, 430, 32, '#ffffff', ' opacity=".9"'))
    for i, (x, y) in enumerate(((610, 470), (990, 470))): b.append(f'<circle cx="{x}" cy="{y}" r="14" fill="#8a5a1f"/>')
    # üç kanal → üç kutu
    chutes = [('#2f6fe0', 'M640 500 L640 560 Q640 600 560 640 L330 700'), ('#e0413b', 'M800 500 L800 700'), ('#22a052', 'M960 500 L960 560 Q960 600 1040 640 L1270 700')]
    for c, d in chutes:
        b.append(f'<path d="{d}" fill="none" stroke="#475569" stroke-width="70" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{c}" stroke-width="50" stroke-linecap="round" stroke-linejoin="round"/>')
    b.append(crate('der', 160, 620, .72))
    b.append(crate('die', 656, 620, .72))
    b.append(crate('das', 1152, 620, .72))
    # düşen eşyalar: der Stift → mavi, die Tasche → kırmızı, das Buch → yeşil
    b.append(stift(330, 640, 28)); b.append(tasche(800, 640, -8)); b.append(buch(1270, 640, -24))
    b.append(stift(780, 120, -30)); b.append(buch(820, 110, 12))
    return b


def kiste_files():
    out = {}
    for art in ART:
        out[f'kiste-{art}.svg'] = svg(400, 400, crate(art, 20, -10, .9))
    out['sortiermaschine.svg'] = svg(1600, 1000, ''.join(maschine()))
    return out


# ---------- Sternland ipucu: Sterni'nin sırtı ----------
def ruecken():
    b = ['<rect width="1600" height="1000" fill="#e3eee4"/>']
    b.append('<defs><radialGradient id="g1" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe3ef"/></radialGradient>'
             '<filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.4"/></filter></defs>')
    # sırt plakası (yakın plan)
    b.append('<rect x="330" y="90" width="940" height="820" rx="200" fill="url(#g1)" stroke="#2563eb" stroke-width="22"/>')
    b.append('<rect x="372" y="132" width="856" height="736" rx="170" fill="none" stroke="#c7d2e3" stroke-width="6"/>')
    for x, y in ((470, 230), (1130, 230), (470, 770), (1130, 770)):
        b.append(f'<circle cx="{x}" cy="{y}" r="26" fill="#f2c14e" stroke="#b8862c" stroke-width="5"/><path d="M{x - 14} {y} L{x + 14} {y} M{x} {y - 14} L{x} {y + 14}" stroke="#b8862c" stroke-width="5"/>')
    # pil kapağı
    b.append('<rect x="660" y="620" width="280" height="140" rx="30" fill="#e8edf5" stroke="#94a3b8" stroke-width="6"/>')
    for i in range(4): b.append(f'<rect x="{690 + i * 60}" y="650" width="40" height="80" rx="8" fill="#22c55e" opacity=".7"/>')
    # soluk, aşınmış harfler
    b.append(f'<g filter="url(#soft)" opacity=".42">' + text(800, 440, 'STERNLAND', 128, '#64748b', weight=900, ex=' letter-spacing="10"') + text(800, 540, '12', 72, '#64748b', weight=900) + '</g>')
    for x, y, r in ((520, 360, 9), (1080, 330, 7), (1120, 520, 8)): b.append(star(x, y, r, '#f2c14e', .8))
    return b


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    files = {}
    files.update(pil_files()); files.update(zeit_files()); files.update(kiste_files())
    files['sternland-ruecken.svg'] = svg(1600, 1000, ''.join(ruecken()))
    for k, v in files.items(): open(os.path.join(OUT, k), 'w', encoding='utf-8').write(v)
    print(len(files), 'dosya →', os.path.abspath(OUT))
