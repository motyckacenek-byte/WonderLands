#!/usr/bin/env python3
"""
KOBKA – vyříznutí pravé ruky se zbraní z obrázku z Google FX / Flow (kompozice 16:9, obě ruce na černém pozadí).

Použití:
    python3 nastroje/kobka_vyrez_ruky.py obrazek.webp <zbraň> <relikvie|prazdna> [cílová složka]
    např. python3 nastroje/kobka_vyrez_ruky.py flow.webp savle krvavy-koral img/kobka/ruce

Výsledek: <cíl>/prava/<zbraň>/<relikvie>.webp. Pak doplňte relikvii do HOTOVO v js/kobka/kombinace.js.
Obrázek se zmenší na šířku 1546 px (měřítko kompozice ve hře), rozřízne mezi rukama,
černé pozadí se odstraní (záře zůstane průsvitná) a vnitřek rukavice se vyplní.
Potřebuje: pip install opencv-python-headless numpy scipy pillow
"""
import os, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage

def vyrizni(bgr):
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32)
    lum = rgb.max(axis=2)
    okraj = np.concatenate([lum[:3].ravel(), lum[-3:].ravel(), lum[:, :3].ravel(), lum[:, -3:].ravel()])
    bg = float(np.percentile(okraj, 60))
    # pevná část: výrazně světlejší než pozadí, zacelit díry a mezery
    mn = rgb.min(axis=2)
    syt = (lum - mn) / np.maximum(lum, 1)
    # pevné: šedé tmavé části (rukavice, stíny) i světlé; sytě barevná tmavá záře zůstane průsvitná
    pevne = (((lum > bg + 11) & (syt < 0.4)) | (lum > bg + 42)).astype(np.uint8)
    pevne = cv2.morphologyEx(pevne, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
    # zacelit jen malé díry (stíny uvnitř rukavice), ne mezery mezi zbraní a rukou
    diry, nd = ndimage.label(ndimage.binary_fill_holes(pevne) & ~pevne)
    if nd:
        vd = ndimage.sum(np.ones_like(diry), diry, range(1, nd + 1))
        pevne |= np.isin(diry, [i + 1 for i, v in enumerate(vd) if v < 120])
    lab, n = ndimage.label(pevne)
    if n:
        vel = ndimage.sum(pevne, lab, range(1, n + 1))
        pevne = np.isin(lab, [i + 1 for i, v in enumerate(vel) if v > max(60, vel.max() * 0.02)])
    pevne = cv2.erode(pevne.astype(np.uint8), np.ones((2, 2), np.uint8)).astype(np.float32)
    pevne = cv2.GaussianBlur(pevne, (3, 3), 0)
    # záře mimo pevnou část: průhlednost podle jasu nad pozadím
    zare = np.clip((lum - bg - 5) / 70, 0, 1) ** 1.3
    a = np.maximum(pevne, zare)
    # barva bez příměsi pozadí
    barva = np.where(a[..., None] > 0.02, (rgb - bg * (1 - a[..., None])) / np.maximum(a[..., None], 0.02), 0)
    barva = np.clip(barva, 0, 255)
    a[a < 0.04] = 0
    return np.dstack([barva, a * 255]).astype(np.uint8)


def vyrez(f, zbran, relikvie, cil):
    im = cv2.imread(f)
    H0, W0 = im.shape[:2]
    s = 1546 / W0
    im = cv2.resize(im, (1546, round(H0 * s)), interpolation=cv2.INTER_AREA)
    H, W = im.shape[:2]
    lum = im.max(axis=2)
    prof = (lum > 28).sum(axis=0).astype(float)
    prof = np.convolve(prof, np.ones(15) / 15, mode="same")
    a0, a1 = int(W * 0.25), int(W * 0.62)
    k = int(np.argmin(prof[a0:a1]) + a0)
    kus = im[:, k:]
    rgba = vyrizni(kus)
    a = rgba[:, :, 3]
    lab, n = ndimage.label(cv2.dilate((a > 40).astype(np.uint8), np.ones((7, 7), np.uint8)))
    if n:
        vel = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        drz = np.isin(lab, [i + 1 for i, v in enumerate(vel) if v >= vel.max() * 0.05])
        drz = cv2.dilate(drz.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
        rgba[:, :, 3] = np.where(drz, a, 0)
        # vnitřek siluety je plný (tmavá kůže a stíny nesmí prosvítat), měkké zůstanou jen okraje
        m = cv2.morphologyEx((rgba[:, :, 3] > 60).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
        # spodní okraj (předloktí jde mimo obraz) ber jako uzavřený, ať se vyplní i tmavé zápěstí
        mp = np.pad(m, ((0, 1), (0, 0)), constant_values=0)
        radek = m[-1].astype(bool)
        mp[-1] = radek
        xs_ = np.where(radek)[0]
        if len(xs_): mp[-1, xs_.min():xs_.max() + 1] = 1
        plna = ndimage.binary_fill_holes(mp)[:-1]
        plna = cv2.erode(plna.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        rgba[:, :, 3] = np.where(plna, 255, rgba[:, :, 3])
        # barvu uvnitř vezmi z původního obrázku (vyrizni ji u průhledných míst „rozjasnila“)
        rgba[:, :, :3] = np.where(plna[..., None], kus[:, :, ::-1], rgba[:, :, :3])
    # malé oddělené kousky (okraj levé rukavice u řezu) pryč
    lab2, n2 = ndimage.label(rgba[:, :, 3] > 30)
    if n2 > 1:
        vel2 = ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))
        nech = np.isin(lab2, [i + 1 for i, v in enumerate(vel2) if v >= vel2.max() * 0.04])
        rgba[:, :, 3] = np.where(nech, rgba[:, :, 3], 0)
    ys, xs = np.where(rgba[:, :, 3] > 30)
    rgba = rgba[max(0, ys.min() - 2):, max(0, xs.min() - 2):xs.max() + 3]   # dole a vpravo až k okraji
    d = os.path.join(cil, "prava", zbran); os.makedirs(d, exist_ok=True)
    Image.fromarray(rgba).save(os.path.join(d, f"{relikvie}.webp"), quality=88, method=6)
    print(f"{zbran} + {relikvie}: řez na x={k}, výsledek {rgba.shape[1]}×{rgba.shape[0]} px → {d}/{relikvie}.webp")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    vyrez(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else "img/kobka/ruce")
