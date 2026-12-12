# Sady textur pro Kobku (každých 20 pater) + textura dveří. Bezešvé, procedurální, bez cizích licencí.
# Spuštění z kořene repozitáře: python3 nastroje/kobka_sady_textur.py img/kobka  (potřebuje numpy a Pillow)
import numpy as np, sys
from PIL import Image
N = 512
OUT = sys.argv[1] if len(sys.argv) > 1 else "img/kobka"
FY = np.fft.fftfreq(N)[:, None]; FX = np.fft.fftfreq(N)[None, :]
def sum_noise(octaves, persist=0.55, seed=0, sx=1, sy=1):
    r = np.random.default_rng(seed); f = np.sqrt((FX*sx)**2 + (FY*sy)**2)
    out = np.zeros((N, N)); amp = 1; tot = 0
    for o in range(octaves):
        freq = 2 ** o * 2 / N
        n = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * np.exp(-(f / freq) ** 2)))
        out += (n - n.mean()) / (n.std() + 1e-9) * amp; tot += amp; amp *= persist
    return out / tot
def blur(a, s):
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (FX**2 + FY**2))))
def svetlo(v, sila=1.0):
    gy, gx = np.gradient(v); nx, ny, nz = -gx*sila, -gy*sila, np.ones_like(v)
    l = np.sqrt(nx**2+ny**2+nz**2); L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    return np.clip((nx*L[0]+ny*L[1]+nz*L[2])/l, 0, 1)
def uloz(img, cesta):
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(cesta, quality=86)
def bloky(rady, sirky, seed):
    r = np.random.default_rng(seed); ids = np.zeros((N, N), int); vzd = np.zeros((N, N))
    hr = np.linspace(0, N, rady + 1).astype(int); hr[1:-1] += r.integers(-5, 6, rady - 1)
    yy, xx = np.mgrid[0:N, 0:N]; bid = 0
    for i in range(rady):
        y0, y1 = hr[i], hr[i+1]; x = r.integers(0, N); xs = []
        while not xs or (xs[-1] - xs[0]) < N - sirky[0]: xs.append(x); x += r.integers(*sirky)
        xs = np.sort(np.array(xs) % N); rows = slice(y0, y1); xr = xx[rows]
        k = np.searchsorted(xs, xr, side="right") % len(xs); ids[rows] = bid + k
        dl = (xr - xs[(k-1) % len(xs)]) % N; dp = (xs[k % len(xs)] - xr) % N
        dy = np.minimum(yy[rows] - y0, y1 - 1 - yy[rows]); vzd[rows] = np.minimum(np.minimum(dl, dp), dy); bid += len(xs)
    return ids, vzd
def voronoi(pocet, seed):
    r = np.random.default_rng(seed); body = r.random((pocet, 2)) * N
    yy, xx = np.mgrid[0:N, 0:N].astype(float)
    d1 = np.full((N, N), 1e9); d2 = np.full((N, N), 1e9); ids = np.zeros((N, N), int)
    for i, (px, py) in enumerate(body):
        dx = np.abs(xx - px); dx = np.minimum(dx, N - dx); dy = np.abs(yy - py); dy = np.minimum(dy, N - dy)
        d = np.sqrt(dx**2 + dy**2)
        m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); ids = np.where(m, i, ids); d1 = np.where(m, d, d1)
    return ids, d2 - d1
def kamenna_zed(ids, vzd, zakl, var, maltaB, seed, okrajS=10, drsnost=2.4, svetlost=1.3):
    r = np.random.default_rng(seed); nb = ids.max() + 1
    jemny = sum_noise(7, 0.62, seed + 1); hruby = sum_noise(3, 0.5, seed + 2)
    ve = vzd + sum_noise(6, 0.6, seed + 3) * 3
    ok = np.clip(ve / okrajS, 0, 1); ok = ok * ok * (3 - 2 * ok)
    dulky = np.clip(-sum_noise(7, 0.7, seed + 4) - 1.3, 0, 3)
    vys = ok * 10 + jemny * drsnost + hruby * 1.5 + r.normal(0, 1, nb)[ids] * ok * 1.5 - dulky * 2.5
    st = svetlo(blur(vys, 0.7), svetlost)
    odst = r.normal(0, 2.5, (nb, 3)) + r.normal(0, var, (nb, 1))
    b = (np.array(zakl)[None, None, :] + odst[ids]) * (1 + (hruby * 0.1 + jemny * 0.08)[..., None])
    b = b * ok[..., None] + np.array(maltaB) * (1 - ok[..., None])
    ao = np.clip(blur(ok, 3) * 0.6 + 0.45, 0, 1)
    return b * (0.35 + 0.9 * st)[..., None] * ao[..., None], ok
yy = np.mgrid[0:N, 0:N][0] / N

def sada2(o):  # Mechová jeskyně
    ids, d = voronoi(46, 201); b, ok = kamenna_zed(ids, d, (92, 88, 74), 14, (30, 34, 24), 202, okrajS=7, drsnost=4, svetlost=1.6)
    mech = np.clip(sum_noise(5, 0.6, 203) * 1.1 + (yy - 0.45) * 2.2, 0, 1) * (1 - ok * 0.4)
    b = b * (1 - mech[..., None] * 0.6) + np.array([46, 78, 34]) * mech[..., None] * 0.6
    uloz(b, f"{o}/zed.jpg")
    ids, d = voronoi(90, 211); f, _ = kamenna_zed(ids, d, (84, 76, 62), 10, (40, 34, 26), 212, okrajS=4, drsnost=3)
    uloz(f * 0.9, f"{o}/podlaha.jpg")
    v = sum_noise(7, 0.65, 221); st = svetlo(v * 12, 1.5)
    c = np.stack([60 + v * 10, 58 + v * 9, 50 + v * 8], -1) * (0.45 + 0.8 * st)[..., None]
    uloz(c, f"{o}/strop.jpg")
def sada3(o):  # Krypta
    ids, d = bloky(4, (140, 260), 301); b, ok = kamenna_zed(ids, d, (128, 132, 140), 10, (40, 42, 48), 302, okrajS=8)
    vlh = np.clip(sum_noise(4, 0.5, 303) * 0.8 - 0.2, 0, 1); b *= (1 - vlh[..., None] * 0.3)
    uloz(b, f"{o}/zed.jpg")
    ids, d = bloky(4, (128, 129), 311); f, _ = kamenna_zed(ids, d, (110, 112, 118), 8, (34, 34, 38), 312, okrajS=6)
    uloz(f, f"{o}/podlaha.jpg")
    ids, d = bloky(5, (90, 170), 321); c, _ = kamenna_zed(ids, d, (70, 72, 80), 6, (24, 24, 28), 322)
    uloz(c * 0.85, f"{o}/strop.jpg")
def sada4(o):  # Pekelné kovárny
    ids, d = bloky(9, (60, 110), 401); b, ok = kamenna_zed(ids, d, (96, 40, 32), 12, (20, 10, 8), 402, okrajS=5)
    saze = np.clip(sum_noise(5, 0.6, 403) * 0.9 + (0.4 - yy), 0, 1)
    b *= (1 - saze[..., None] * 0.6)
    zar = np.clip(1 - ok, 0, 1) * np.clip(sum_noise(4, 0.5, 404) + 0.3, 0, 1)
    b += np.stack([255 * zar, 110 * zar, 20 * zar], -1) * 0.9
    uloz(b, f"{o}/zed.jpg")
    ids, d = bloky(4, (128, 129), 411); f, okf = kamenna_zed(ids, d, (70, 66, 64), 6, (16, 14, 14), 412, okrajS=3, drsnost=1.4)
    yy2, xx2 = np.mgrid[0:N, 0:N]
    for cx in range(16, N, 32):
        for cy in range(16, N, 128):
            m = (xx2 - cx) ** 2 + (yy2 - cy) ** 2 < 16; f[m] = [130, 120, 110]
    rez = np.clip(sum_noise(5, 0.6, 413) * 0.8, 0, 1); f = f * (1 - rez[..., None] * 0.3) + np.array([90, 40, 20]) * rez[..., None] * 0.3
    uloz(f, f"{o}/podlaha.jpg")
    v = sum_noise(6, 0.6, 421); st = svetlo(v * 10, 1.4)
    uloz(np.stack([34 + v * 6, 24 + v * 5, 22 + v * 5], -1) * (0.5 + 0.8 * st)[..., None], f"{o}/strop.jpg")
def sada5(o):  # Ledové hlubiny
    ids, d = bloky(5, (110, 220), 501); b, ok = kamenna_zed(ids, d, (150, 180, 210), 14, (60, 80, 110), 502, okrajS=9, drsnost=1.6)
    mraz = np.clip(sum_noise(6, 0.65, 503) * 1.2, 0, 1)
    b = b * (1 - mraz[..., None] * 0.35) + 245 * mraz[..., None] * 0.35
    uloz(b, f"{o}/zed.jpg")
    ids, d = voronoi(70, 511); f, _ = kamenna_zed(ids, d, (140, 170, 200), 10, (70, 90, 120), 512, okrajS=3, drsnost=1)
    uloz(f, f"{o}/podlaha.jpg")
    v = sum_noise(6, 0.6, 521, sx=0.3, sy=3); st = svetlo(v * 14, 1.4)
    uloz(np.stack([110 + v * 18, 140 + v * 20, 180 + v * 20], -1) * (0.45 + 0.8 * st)[..., None], f"{o}/strop.jpg")
def sada6(o):  # Obsidiánový chrám
    ids, d = bloky(4, (150, 260), 601); b, ok = kamenna_zed(ids, d, (34, 30, 42), 6, (170, 130, 50), 602, okrajS=4, drsnost=1.1, svetlost=2.2)
    lesk = np.clip(sum_noise(4, 0.5, 603), 0, 1) ** 2
    b += np.stack([90 * lesk, 70 * lesk, 130 * lesk], -1) * ok[..., None]
    uloz(b, f"{o}/zed.jpg")
    ids, d = bloky(4, (128, 129), 611); f, okf = kamenna_zed(ids, d, (26, 24, 30), 4, (180, 140, 60), 612, okrajS=3, drsnost=0.8, svetlost=2)
    zilky = np.clip(1 - np.abs(sum_noise(5, 0.55, 613)) * 6, 0, 1) * okf
    f += np.stack([180 * zilky, 140 * zilky, 60 * zilky], -1) * 0.5
    uloz(f, f"{o}/podlaha.jpg")
    ids, d = bloky(6, (80, 140), 621); c, _ = kamenna_zed(ids, d, (40, 30, 54), 6, (12, 10, 16), 622)
    uloz(c, f"{o}/strop.jpg")
def dvere(o):
    W2 = 512; H2 = 768
    xx, yy2 = np.meshgrid(np.arange(W2), np.arange(H2))
    r = np.random.default_rng(9)
    vl = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((H2, W2))) * np.exp(-(np.fft.fftfreq(H2)[:, None] / 0.004) ** 2 - (np.fft.fftfreq(W2)[None, :] / 0.06) ** 2)))
    vl /= vl.std()
    prkno = xx // 64; odst = r.normal(0, 12, 9)[prkno]
    b = np.stack([88 + odst + vl * 14, 58 + odst * 0.8 + vl * 10, 34 + odst * 0.6 + vl * 7], -1)
    spara = np.minimum(xx % 64, 63 - xx % 64); b *= (np.clip(spara / 3, 0, 1) * 0.6 + 0.4)[..., None]
    stred = np.abs(xx - W2 / 2) < 3; b[stred] *= 0.25
    for yb in (120, 380, 640):  # železné pásy s nýty
        pas = np.abs(yy2 - yb) < 18
        b[pas] = [58, 56, 60]
        b[np.abs(yy2 - yb - 15) < 2] *= 0.5
        for xn in range(24, W2, 48):
            m = (xx - xn) ** 2 + (yy2 - yb) ** 2 < 36; b[m] = [140, 136, 132]
    for cx in (W2 / 2 - 40, W2 / 2 + 40):  # kruhy klepadel
        dd = np.sqrt((xx - cx) ** 2 + (yy2 - 470) ** 2); b[np.abs(dd - 22) < 4] = [120, 110, 90]
    vys = blur(np.pad(b.mean(-1), 0)[:N, :N], 0.5) if False else None
    uloz(b, f"{o}/dvere.jpg")
sada2(f"{OUT}/sada2"); sada3(f"{OUT}/sada3"); sada4(f"{OUT}/sada4"); sada5(f"{OUT}/sada5"); sada6(f"{OUT}/sada6"); dvere(OUT)
print("ok")
