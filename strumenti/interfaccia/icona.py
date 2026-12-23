#!/usr/bin/env python3
# L'icona dell'app (30 novembre 2026): 1024 × 1024, senza trasparenza (la vuole così l'App Store). Un sigillo di
# ceralacca rossa su pergamena, con dentro le torri della città vecchia e la data 1216 in Cinzel (SIL OFL), come i
# sigilli del gioco. Scrive unity/Firenze1216/Assets/Interfaccia/Immagini/icona.png. Disegnata da codice (PIL).
import math, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

QUI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.abspath(os.path.join(QUI, '..', '..', '..', 'unity', 'Firenze1216', 'Assets'))
N = 1024; r = random.Random(1216)

# la pergamena: un fondo caldo con macchie leggere
img = Image.new('RGB', (N, N), (222, 200, 156))
px = img.load()
for y in range(N):
    for x in range(N):
        d = math.hypot(x - N / 2, y - N / 2) / (N * 0.72)
        v = 1.0 - 0.28 * d * d
        px[x, y] = tuple(int(c * v) for c in (226, 204, 160))
macchie = Image.new('L', (N // 8, N // 8))
macchie.putdata([r.randint(0, 255) for _ in range(macchie.width * macchie.height)])
macchie = macchie.resize((N, N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(18))
img = Image.composite(img, Image.new('RGB', (N, N), (196, 168, 120)), macchie.point(lambda v: 255 - int(max(0, v - 150) * 0.9)))

# il sigillo: un disco di ceralacca dal bordo irregolare, con l'ombra
c, R = N / 2, N * 0.37
bordo = [(c + (R + r.uniform(-14, 14) + 10 * math.sin(a * 7)) * math.cos(a), c + (R + r.uniform(-14, 14) + 10 * math.sin(a * 7)) * math.sin(a))
         for a in [i * 2 * math.pi / 90 for i in range(90)]]
ombra = Image.new('L', (N, N), 0); ImageDraw.Draw(ombra).polygon([(x + 14, y + 22) for x, y in bordo], fill=150)
img.paste((70, 40, 20), mask=ombra.filter(ImageFilter.GaussianBlur(20)))
cera = Image.new('RGB', (N, N), (0, 0, 0)); cp = cera.load()
for y in range(N):
    for x in range(N):
        d = math.hypot(x - c + R * 0.25, y - c + R * 0.3) / (R * 1.6)
        cp[x, y] = (int(150 - 70 * d), int(22 - 10 * d), int(18 - 8 * d))
mask = Image.new('L', (N, N), 0); ImageDraw.Draw(mask).polygon(bordo, fill=255)
img.paste(cera, mask=mask.filter(ImageFilter.GaussianBlur(1.5)))

# dentro il sigillo: un anello inciso, le torri, la data
d = ImageDraw.Draw(img)
scuro, chiaro = (92, 12, 10), (214, 96, 80)
for rr, w in ((R * 0.86, 10), (R * 0.82, 4)):
    d.ellipse([c - rr, c - rr, c + rr, c + rr], outline=scuro, width=w)
    d.arc([c - rr + 4, c - rr + 4, c + rr + 4, c + rr + 4], 200, 340, fill=chiaro, width=2)
# le torri: sagome di altezze diverse sopra una linea di case
base = c + R * 0.12
torri = [(-0.52, 0.10, 0.36), (-0.33, 0.09, 0.62), (-0.16, 0.10, 0.44), (0.02, 0.11, 0.74), (0.2, 0.09, 0.5), (0.37, 0.10, 0.66), (0.53, 0.09, 0.32)]
for dx, w, h in torri:
    x0, x1 = c + dx * R - w * R / 2, c + dx * R + w * R / 2
    for k in range(3):                                                              # i merli
        mx = x0 + k * (x1 - x0) / 2.5
        d.rectangle([mx - 4, base - h * R - 20, mx + (x1 - x0) / 5 - 4, base - h * R - 4], fill=chiaro)
        d.rectangle([mx, base - h * R - 16, mx + (x1 - x0) / 5, base - h * R], fill=(70, 8, 7))
    d.rectangle([x0 - 4, base - h * R - 4, x1 - 4, base - 4], fill=chiaro)              # impressa: il bordo chiaro in alto a sinistra
    d.rectangle([x0, base - h * R, x1, base], fill=(70, 8, 7))
d.rectangle([c - R * 0.66 - 4, base - R * 0.16 - 4, c + R * 0.66 - 4, base - 4], fill=chiaro)
d.rectangle([c - R * 0.66, base - R * 0.16, c + R * 0.66, base], fill=(66, 8, 7))
font = ImageFont.truetype(os.path.join(ASSETS, 'Interfaccia', 'Caratteri', 'Cinzel-SemiBold.ttf'), int(R * 0.42))
t = '1216'; bb = d.textbbox((0, 0), t, font=font); tw = bb[2] - bb[0]
d.text((c - tw / 2 + 5, base + R * 0.06 + 5), t, font=font, fill=scuro)
d.text((c - tw / 2, base + R * 0.06), t, font=font, fill=(236, 150, 128))
uscita = os.path.join(ASSETS, 'Interfaccia', 'Immagini', 'icona.png')
img.convert('RGB').save(uscita)
print('icona:', uscita)
