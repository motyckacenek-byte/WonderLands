#!/usr/bin/env python3
"""
KOBKA – rozřeže texturový list z Google FX / Flow (3 čtverce vedle sebe na černém pozadí:
zeď, podlaha, strop) na navazující dlaždice 1024 px + normálové mapy 512 px.

Použití:
    python3 nastroje/kobka_textury_flow.py list.webp img/kobka/3d/tema01_hrad
Pak v js/kobka/scena3d.js (TEMATA) nastavte u tématu složku (slozka: "tema01_hrad").
Potřebuje: pip install opencv-python-headless numpy
"""
import os, sys
import numpy as np, cv2

def ctverce(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    bg = np.median(np.concatenate([g[:20].ravel(), g[-20:].ravel()]))
    m = (np.abs(g - bg) > 10)
    rows = m.mean(1) > 0.3; cols = m.mean(0) > 0.15
    ys = np.where(rows)[0]; y0, y1 = ys[0], ys[-1]
    # column runs
    runs=[]; start=None
    for x,c in enumerate(cols):
        if c and start is None: start=x
        if not c and start is not None:
            if x-start>100: runs.append((start,x))
            start=None
    if start is not None and len(cols)-start>100: runs.append((start,len(cols)))
    return y0, y1, runs
def bezesvy(t):
    n = t.shape[0]
    t = t.astype(np.float32)
    x = np.abs(np.linspace(-1, 1, n))
    w = np.clip((1 - x) * 1.6, 0, 1)        # 1 v půlce, 0 u okraje
    w = w * w * (3 - 2 * w)
    wx = w[None, :, None]; wy = w[:, None, None]
    h = n // 2
    rx = np.roll(t, h, 1); ry = np.roll(t, h, 0); rxy = np.roll(rx, h, 0)
    r = t*wx*wy + rx*(1-wx)*wy + ry*wx*(1-wy) + rxy*(1-wx)*(1-wy)
    return np.clip(r, 0, 255).astype(np.uint8)
def normala(t):
    g = cv2.cvtColor(t, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    g = cv2.GaussianBlur(g, (0, 0), 1.2)
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3) * 2.5
    gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3) * 2.5
    nz = np.ones_like(g); l = np.sqrt(gx*gx + gy*gy + 1)
    n = np.dstack([nz/l, -gy/l, -gx/l])  # BGR: b=z, g=y, r=x
    return ((n * 0.5 + 0.5) * 255).astype(np.uint8)

def rozrez(soubor, d):
    img = cv2.imread(soubor)
    y0, y1, runs = ctverce(img)
    if len(runs) != 3:
        sys.exit(f"Nenašel jsem 3 čtverce (našel jsem {len(runs)}). Zkontrolujte, že jsou oddělené černou mezerou.")
    os.makedirs(d, exist_ok=True)
    for (x0, x1), j in zip(runs, ["zed", "podlaha", "strop"]):
        s = min(x1 - x0, y1 - y0) - 12
        cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
        t = img[cy - s // 2: cy + s // 2, cx - s // 2: cx + s // 2]
        t = bezesvy(cv2.resize(t, (1024, 1024), interpolation=cv2.INTER_CUBIC))
        cv2.imwrite(os.path.join(d, f"{j}_barva.jpg"), t, [cv2.IMWRITE_JPEG_QUALITY, 82])
        cv2.imwrite(os.path.join(d, f"{j}_normala.jpg"), normala(cv2.resize(t, (512, 512), interpolation=cv2.INTER_AREA)), [cv2.IMWRITE_JPEG_QUALITY, 85])
    print("Hotovo:", d)

if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    rozrez(sys.argv[1], sys.argv[2])
