// ==========================================
// KOBKA – „materiálový shader“ pro ruce, zbraně a pochodně
// Vezme jednoduchý obrázek (pixelový nebo kreslený), zaoblí obrys
// a nasvítí ho podle materiálu: kov (broušený lesk), dřevo (léta),
// kůže a drahokam. Počítá se jen jednou a výsledek se uloží do mezipaměti.
// ==========================================

// Hodnotový šum se semínkem (bez knihoven)
function sum2(seed) {
    const hash = (x, y) => {
        let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    return (x, y) => {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
}

// Rozmazání pole (dvojitý box blur, vodorovně a svisle)
function rozmaz(src, w, h, r) {
    if (r < 1) return src.slice();
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let pruchod = 0; pruchod < 2; pruchod++) {
        const a = pruchod ? out : src;
        for (let y = 0; y < h; y++) {
            let s = 0;
            for (let x = -r; x <= r; x++) s += a[y * w + Math.min(w - 1, Math.max(0, x))];
            for (let x = 0; x < w; x++) {
                tmp[y * w + x] = s / (2 * r + 1);
                s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)];
            }
        }
        for (let x = 0; x < w; x++) {
            let s = 0;
            for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
            for (let y = 0; y < h; y++) {
                out[y * w + x] = s / (2 * r + 1);
                s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
            }
        }
    }
    return out;
}

/**
 * Nasvítí plátno podle materiálu.
 * material(r, g, b) → "kov" | "drevo" | "kuze" | "kamen"
 * moznosti: { zaobleni (px), reliéf (px), smerVlaken: "svisle" | "vodorovne", seed }
 */
export function nasvit(platno, material, { zaobleni = 3, relief = 6, smerVlaken = "svisle", seed = 1, brouseni = 0.28, lesklost = 1 } = {}) {
    const w = platno.width, h = platno.height;
    const g = platno.getContext("2d", { willReadFrequently: true });
    const obr = g.getImageData(0, 0, w, h);
    const d = obr.data;
    const n = w * h;
    const A = new Float32Array(n), R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n);
    const M = new Uint8Array(n);            // 0 kov, 1 dřevo, 2 kůže, 3 drahokam
    const KODY = { kov: 0, drevo: 1, kuze: 2, kamen: 3 };
    for (let i = 0; i < n; i++) {
        const a = d[i * 4 + 3] / 255;
        A[i] = a;
        R[i] = d[i * 4] * a; G[i] = d[i * 4 + 1] * a; B[i] = d[i * 4 + 2] * a;
        if (a > 0) M[i] = KODY[material(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])] ?? 0;
    }
    // zaoblený obrys + barvy rozlité do okraje
    const As = rozmaz(A, w, h, zaobleni);
    const Rs = rozmaz(R, w, h, zaobleni), Gs = rozmaz(G, w, h, zaobleni), Bs = rozmaz(B, w, h, zaobleni);
    // materiál do okraje: nejbližší neprůhledný soused (stačí šíření po řádcích a sloupcích)
    const Mm = M.slice();
    for (let pruchod = 0; pruchod < zaobleni + 1; pruchod++) {
        for (let i = 0; i < n; i++) {
            if (A[i] > 0 || Mm[i] !== 0) continue;
            const x = i % w;
            if (x > 0 && A[i - 1] > 0) Mm[i] = M[i - 1];
            else if (x < w - 1 && A[i + 1] > 0) Mm[i] = M[i + 1];
            else if (i >= w && A[i - w] > 0) Mm[i] = M[i - w];
            else if (i < n - w && A[i + w] > 0) Mm[i] = M[i + w];
        }
    }
    // výšková mapa pro normály
    const H = rozmaz(A, w, h, relief);
    const sum = sum2(seed);
    const L = [-0.5, -0.65, 0.58];
    const dl = Math.hypot(...L); L[0] /= dl; L[1] /= dl; L[2] /= dl;
    const Hv = [L[0], L[1], L[2] + 1];
    const hl = Math.hypot(...Hv); Hv[0] /= hl; Hv[1] /= hl; Hv[2] /= hl;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const i = y * w + x;
            const alfa = Math.min(1, Math.max(0, (As[i] - 0.32) / 0.3));
            if (alfa <= 0) { d[i * 4 + 3] = 0; continue; }
            const kryti = Math.max(As[i], 1e-3);
            let r = Rs[i] / kryti, gg = Gs[i] / kryti, b = Bs[i] / kryti;
            const hx = H[y * w + Math.min(w - 1, x + 1)] - H[y * w + Math.max(0, x - 1)];
            const hy = H[Math.min(h - 1, y + 1) * w + x] - H[Math.max(0, y - 1) * w + x];
            let nx = -hx * 5, ny = -hy * 5, nz = 1;
            const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
            const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
            const spec = Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]);
            const ao = 0.7 + 0.3 * Math.min(1, H[i] * 1.6);
            const m = Mm[i];
            let svetlo, lesk;
            if (m === 0) {
                // kov: broušené rýhy podél délky, ostrý lesk
                const ryhy = smerVlaken === "svisle" ? sum(x * 0.9, y * 0.04) : sum(x * 0.04, y * 0.9);
                const skvrny = sum(x * 0.08 + 50, y * 0.08);
                svetlo = (0.42 + 0.78 * dif) * (1 - brouseni / 2 + brouseni * ryhy) * (0.9 + 0.16 * skvrny);
                lesk = (Math.pow(spec, 28) * 230 * (0.7 + 0.6 * ryhy) + Math.pow(spec, 6) * 40) * lesklost;
            } else if (m === 1) {
                // dřevo: léta napříč a drobné vlákno
                // léta běží podél délky předmětu (svislá rukojeť = svislé proužky)
                const t = smerVlaken === "svisle" ? x : y, q = smerVlaken === "svisle" ? y : x;
                const leta = 0.5 + 0.5 * Math.sin(t * 0.55 + sum(t * 0.05, q * 0.03) * 7);
                const vlakno = sum(t * 0.7, q * 0.06);
                svetlo = (0.5 + 0.6 * dif) * (0.72 + 0.22 * leta + 0.16 * vlakno);
                lesk = Math.pow(spec, 12) * 25;
            } else if (m === 2) {
                // kůže: jemná zrnitost
                const zrno = sum(x * 0.6, y * 0.6);
                svetlo = (0.5 + 0.55 * dif) * (0.85 + 0.25 * zrno);
                lesk = Math.pow(spec, 10) * 30;
            } else {
                // drahokam: světlo zevnitř a jiskra
                svetlo = 0.75 + 0.5 * dif;
                lesk = Math.pow(spec, 40) * 255 + Math.pow(spec, 4) * 50;
            }
            svetlo *= ao;
            d[i * 4] = Math.min(255, r * svetlo + lesk);
            d[i * 4 + 1] = Math.min(255, gg * svetlo + lesk * 0.96);
            d[i * 4 + 2] = Math.min(255, b * svetlo + lesk * 0.9);
            d[i * 4 + 3] = alfa * 255;
        }
    }
    g.putImageData(obr, 0, 0);
    return platno;
}
