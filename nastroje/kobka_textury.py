# Procedurální bezešvé textury pro Kobku: zeď, podlaha, strop
# Spuštění z kořene repozitáře: python3 nastroje/kobka_textury.py  (potřebuje numpy a Pillow)
import numpy as np
from PIL import Image
N = 512
rng = np.random.default_rng(7)

def sum_noise(octaves, persist=0.55, seed=0):
    """Periodická (bezešvá) šumová mapa: bílý šum filtrovaný ve frekvencích."""
    r = np.random.default_rng(seed)
    fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
    f = np.sqrt(fx**2 + fy**2)
    out = np.zeros((N, N)); amp = 1; tot = 0
    for o in range(octaves):
        freq = 2 ** o * 2 / N
        w = np.exp(-(f / freq) ** 2)
        n = np.real(np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * w))
        n = (n - n.mean()) / (n.std() + 1e-9)
        out += n * amp; tot += amp; amp *= persist
    return out / tot

def blur(a, s):
    fy = np.fft.fftfreq(N)[:, None]; fx = np.fft.fftfreq(N)[None, :]
    return np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (fx**2 + fy**2))))

def bloky(rady, sirky, seed, posun_radu=True):
    """Vrátí id bloku pro každý pixel a vzdálenost od spáry (bezešvé)."""
    r = np.random.default_rng(seed)
    ids = np.zeros((N, N), int); vzd = np.zeros((N, N))
    hranice = np.linspace(0, N, rady + 1).astype(int)
    hranice[1:-1] += r.integers(-6, 7, rady - 1)
    bid = 0
    yy, xx = np.mgrid[0:N, 0:N]
    for i in range(rady):
        y0, y1 = hranice[i], hranice[i + 1]
        # řezy v řadě
        x = r.integers(0, N); xs = []
        while len(xs) == 0 or (xs[-1] - xs[0]) < N - sirky[0]:
            xs.append(x); x += r.integers(*sirky)
        xs = np.array(xs) % N
        xs.sort()
        rows = slice(y0, y1)
        xr = xx[rows]
        # index bloku podle pozice
        k = np.searchsorted(xs, xr, side="right") % len(xs)
        ids[rows] = bid + k
        # vzdálenost od svislé spáry
        levy = xs[(k - 1) % len(xs)]; pravy = xs[k % len(xs)]
        dl = (xr - levy) % N; dp = (pravy - xr) % N
        dy = np.minimum(yy[rows] - y0, y1 - 1 - yy[rows])
        vzd[rows] = np.minimum(np.minimum(dl, dp), dy)
        bid += len(xs)
    return ids, vzd

def obarvi(vyska, zakl, var_bloku, ids, seed, sum_barvy):
    r = np.random.default_rng(seed)
    nb = ids.max() + 1
    odst = r.normal(0, 2.5, (nb, 3)) + r.normal(0, var_bloku, (nb, 1))
    barva = np.array(zakl)[None, None, :] + odst[ids]
    barva *= (1 + sum_barvy[..., None])
    return barva

def svetlo(vyska, sila=1.0):
    # normála z výškové mapy, světlo zleva shora
    gy, gx = np.gradient(vyska)
    nx, ny, nz = -gx * sila, -gy * sila, np.ones_like(vyska)
    l = np.sqrt(nx**2 + ny**2 + nz**2); nx, ny, nz = nx / l, ny / l, nz / l
    L = np.array([-0.45, -0.6, 0.66]); L /= np.linalg.norm(L)
    return np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)

def uloz(img, jmeno):
    a = np.clip(img, 0, 255).astype(np.uint8)
    Image.fromarray(a).save(f"img/kobka/{jmeno}.jpg", quality=86)

# ---------- ZEĎ: kamenné kvádry ----------
ids, vzd = bloky(6, (90, 190), 11)
jemny = sum_noise(7, 0.6, 1); hruby = sum_noise(3, 0.5, 2)
nepr = sum_noise(6, 0.6, 4)
ve = vzd + nepr * 3.5 + sum_noise(4, 0.5, 5) * 2
okraj = np.clip(ve / 12, 0, 1); okraj = okraj * okraj * (3 - 2 * okraj)
r = np.random.default_rng(3)
vyklenuti = r.normal(0, 1, ids.max() + 1)[ids] * 1.5
dulky = np.clip(-sum_noise(7, 0.7, 6) - 1.3, 0, 3)
vyska = okraj * 10 + jemny * 2.6 + hruby * 1.6 + vyklenuti * okraj - dulky * 2.5
# praskliny
for _ in range(6):
    x, y = r.integers(0, N, 2); a = r.uniform(0, np.pi)
    for t in range(r.integers(20, 70)):
        a += r.normal(0, 0.35); x = (x + np.cos(a) * 1.5) % N; y = (y + np.sin(a) * 1.5) % N
        vyska[int(y), int(x)] -= 3
vyska = blur(vyska, 0.7)
stin = svetlo(vyska, 1.4)
barva = obarvi(vyska, (100, 92, 84), 12, ids, 5, hruby * 0.1 + jemny * 0.08)
malta = np.array([46, 40, 38])
barva = barva * okraj[..., None] + malta * (1 - okraj[..., None])
# mech a vlhkost dole, šmouhy
yy = np.mgrid[0:N, 0:N][0] / N
mech = np.clip((yy - 0.72) * 4 + sum_noise(5, 0.6, 9) * 0.9, 0, 1) * (1 - okraj * 0.5)
barva = barva * (1 - mech[..., None] * 0.55) + np.array([52, 70, 38]) * mech[..., None] * 0.55
vlhko = np.clip(sum_noise(4, 0.5, 12) * 0.8 - 0.2, 0, 1)
barva *= (1 - vlhko[..., None] * 0.3)
ao = np.clip(blur(okraj, 3) * 0.6 + 0.45, 0, 1)
uloz(barva * (0.35 + 0.9 * stin)[..., None] * ao[..., None], "zed")

# ---------- PODLAHA: kamenné desky ----------
ids, vzd = bloky(4, (110, 210), 21)
jemny = sum_noise(7, 0.62, 21); hruby = sum_noise(3, 0.5, 22)
ve = vzd + sum_noise(6, 0.6, 23) * 3
okraj = np.clip(ve / 9, 0, 1); okraj = okraj * okraj * (3 - 2 * okraj)
dulky = np.clip(-sum_noise(7, 0.7, 24) - 1.2, 0, 3)
vyska = okraj * 7 + jemny * 2.2 + hruby * 1.4 - dulky * 2
vyska = blur(vyska, 0.6)
stin = svetlo(vyska, 1.2)
barva = obarvi(vyska, (88, 82, 76), 10, ids, 25, hruby * 0.12 + jemny * 0.09)
barva = barva * okraj[..., None] + np.array([30, 26, 24]) * (1 - okraj[..., None])
spina = np.clip(sum_noise(5, 0.55, 26) * 0.7, 0, 1)
barva *= (1 - spina[..., None] * 0.35)
uloz(barva * (0.4 + 0.8 * stin)[..., None], "podlaha")

# ---------- STROP: dřevěná prkna s trámem ----------
yy, xx = np.mgrid[0:N, 0:N]
prkno = (xx // 64)
spara = np.minimum(xx % 64, 63 - xx % 64)
vlakna = sum_noise(6, 0.6, 31)
# podélná vlákna: šum natažený ve směru y
vl = np.real(np.fft.ifft2(np.fft.fft2(np.random.default_rng(32).standard_normal((N, N))) *
     np.exp(-(np.fft.fftfreq(N)[:, None] / 0.004) ** 2 - (np.fft.fftfreq(N)[None, :] / 0.08) ** 2)))
vl = vl / vl.std()
tram = (yy % N) < 70
okraj = np.clip(spara / 3, 0, 1)
r = np.random.default_rng(33)
odst = r.normal(0, 10, (8, 1))[prkno]
barva = np.stack([70 + odst[..., 0] + vl * 9, 48 + odst[..., 0] * 0.8 + vl * 7, 32 + odst[..., 0] * 0.6 + vl * 5], -1)
barva *= okraj[..., None] * 0.7 + 0.3
tramb = np.stack([58 + vl * 6, 38 + vl * 5, 24 + vl * 4], -1)
hrana = np.clip(np.minimum(yy, 69 - yy) / 6, 0, 1)
barva = np.where(tram[..., None], tramb * (0.5 + 0.5 * hrana[..., None]), barva * 0.85)
# hřeby
for x in range(32, N, 64):
    for y in (20, 50):
        barva[y - 2:y + 2, x - 2:x + 2] = [120, 110, 100]
uloz(barva * (0.85 + 0.15 * vlakna[..., None]), "strop")
print("ok")
