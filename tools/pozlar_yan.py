# Yan karakterler ve tek pozlar: tek poz kâğıdından (Gemini, beyaz zemin) img/karakter/<id>/<poz>.png
# kullanım: python3 tools/pozlar_yan.py <id> <kâğıt> <poz1,poz2,…> [boy=780]
#   boy: tuvaldeki figür yüksekliği (çocuklar 700; yetişkinler 780 — sahnede çocuklardan uzun görünsün)
# Kâğıttaki pozlar soldan sağa sırayla adlandırılır. Ayaklar tuvalin altından 10 px yukarıda hizalanır (760×940, ana kadroyla aynı).
import sys, os
from PIL import Image, ImageFilter
import numpy as np
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pozlar.py'), encoding='utf-8').read()
exec(src[:src.index('cid=sys.argv[1]')])   # mask() ve pieces() ana araçtan
cid, sheet, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
H = int(sys.argv[4]) if len(sys.argv) > 4 else 780
CW, CH = 760, 940
P = pieces(sheet, names)
os.makedirs(Q + cid, exist_ok=True)
hh = np.median([y1 - y0 for nm, im, m, x0, y0, x1, y1 in P]); k = H / hh
def unshadow(im, m, y0, y1):
    # Gemini'nin ayak altındaki açık gri gölgesi ve bacak arasındaki beyaz zemin: alt %16'da, neredeyse renksiz ve çok açık pikseller
    a = np.asarray(im.convert('RGB')).astype(int); mn, mx = a.min(axis=2), a.max(axis=2)
    band = np.zeros(m.shape, bool); band[int(y1 - .16 * (y1 - y0)):y1 + 1] = True
    m = m & ~(band & (mn > 212) & (mx - mn < 12))
    low = np.zeros(m.shape, bool); low[int(y1 - .55 * (y1 - y0)):y1 + 1] = True   # bacak arasında kalan zemin adacıkları (kâğıdın zemin rengi)
    bgc = np.median(a[:30].reshape(-1, 3), axis=0); d = np.abs(a - bgc).sum(axis=2)
    hl, hn = ndimage.label(m & low & (d < 16))
    if hn:
        hs = ndimage.sum(np.ones(m.shape), hl, range(1, hn + 1)); m &= ~np.isin(hl, 1 + np.where(hs > 60)[0])
    m = ndimage.binary_opening(m, iterations=2)
    l, n = ndimage.label(m); sz = ndimage.sum(m, l, range(1, n + 1)); m = np.isin(l, 1 + np.where(sz > 400)[0])
    ys, xs = np.where(m); return m, xs.min(), ys.min(), xs.max(), ys.max()
P = [(nm, im) + unshadow(im, m, y0, y1) for nm, im, m, x0, y0, x1, y1 in P]
hh = np.median([y1 - y0 for nm, im, m, x0, y0, x1, y1 in P]); k = H / hh
for nm, im, m, x0, y0, x1, y1 in P:
    al = Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.0))
    rgba = im.convert('RGBA'); rgba.putalpha(al); c = rgba.crop((x0, y0, x1 + 1, y1 + 1))
    c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS)
    if c.width > CW: c = c.resize((CW, round(c.height * CW / c.width)), Image.LANCZOS)
    cv = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); cv.paste(c, ((CW - c.width) // 2, CH - 10 - c.height), c)
    cv.save(Q + cid + '/%s.png' % nm); print(cid, nm, c.size)
