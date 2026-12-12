// ==========================================
// KOBKA – bludiště patra (čistá logika, bez kreslení)
//
// Patro je mřížka políček. Každé políčko má otevřené / zavřené stěny (bity).
// Hlavní trasa vede ze startu ke schodům (ke strážci patra) a je na ní 10 dveří.
// Slepé uličky skrývají zvláštní místa. Hráč chodí sám: krok vpřed, otočení vlevo,
// vpravo a čelem vzad – a může zabloudit.
// ==========================================

// směry: 0 sever, 1 východ, 2 jih, 3 západ
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
const BIT = [1, 2, 4, 8];

export const idx = (p, x, y) => y * p.w + x;
export const otevreno = (p, x, y, smer) => x >= 0 && y >= 0 && x < p.w && y < p.h && (p.steny[idx(p, x, y)] & BIT[smer]) !== 0;
export const klicHrany = (p, a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);

function nahodaSeminkem(seme) {
    let x = (seme >>> 0) || 7;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
}

function bfs(p, start) {
    const vzd = new Array(p.w * p.h).fill(-1), odkud = new Array(p.w * p.h).fill(-1);
    const fronta = [start];
    vzd[start] = 0;
    while (fronta.length) {
        const c = fronta.shift();
        const x = c % p.w, y = Math.floor(c / p.w);
        for (let s = 0; s < 4; s++) {
            if (!otevreno(p, x, y, s)) continue;
            const n = idx(p, x + DX[s], y + DY[s]);
            if (vzd[n] >= 0) continue;
            vzd[n] = vzd[c] + 1;
            odkud[n] = c;
            fronta.push(n);
        }
    }
    return { vzd, odkud };
}

/**
 * Vytvoří bludiště patra.
 * mista: funkce (r) → druh zvláštního místa pro slepou uličku (nebo null)
 */
export function vytvorPatro(patro, { mista = () => null, seme = Math.floor(Math.random() * 1e9) } = {}) {
    const r = nahodaSeminkem(seme);
    const velikost = Math.min(13, 6 + Math.floor(patro / 6));
    const p = { w: velikost, h: velikost, steny: new Array(velikost * velikost).fill(0), seme };
    // náhodné prohledávání do hloubky = dokonalé bludiště
    const navst = new Array(p.w * p.h).fill(false);
    const zasobnik = [idx(p, Math.floor(r() * p.w), Math.floor(r() * p.h))];
    navst[zasobnik[0]] = true;
    while (zasobnik.length) {
        const c = zasobnik[zasobnik.length - 1];
        const x = c % p.w, y = Math.floor(c / p.w);
        const moznosti = [0, 1, 2, 3].filter(s => {
            const nx = x + DX[s], ny = y + DY[s];
            return nx >= 0 && ny >= 0 && nx < p.w && ny < p.h && !navst[idx(p, nx, ny)];
        });
        if (!moznosti.length) { zasobnik.pop(); continue; }
        const s = moznosti[Math.floor(r() * moznosti.length)];
        const n = idx(p, x + DX[s], y + DY[s]);
        p.steny[c] |= BIT[s];
        p.steny[n] |= BIT[(s + 2) % 4];
        navst[n] = true;
        zasobnik.push(n);
    }
    // pár smyček navíc, ať se dá zabloudit dokola
    for (let i = 0; i < p.w * p.h * 0.07; i++) {
        const x = Math.floor(r() * (p.w - 1)), y = Math.floor(r() * (p.h - 1));
        const s = r() < 0.5 ? 1 : 2;
        p.steny[idx(p, x, y)] |= BIT[s];
        p.steny[idx(p, x + DX[s], y + DY[s])] |= BIT[(s + 2) % 4];
    }
    // start v rohu, konec = nejvzdálenější políčko
    const start = idx(p, 0, p.h - 1);
    const { vzd, odkud } = bfs(p, start);
    let konec = start;
    for (let i = 0; i < vzd.length; i++) if (vzd[i] > vzd[konec]) konec = i;
    const trasa = [];
    for (let c = konec; c !== -1; c = odkud[c]) trasa.unshift(c);
    p.start = start;
    p.konec = konec;
    p.trasa = trasa;
    // 10 dveří rovnoměrně po hlavní trase (poslední těsně před strážcem)
    p.dvere = {};
    const n = trasa.length - 1;
    for (let i = 1; i <= 10; i++) {
        const hrana = Math.max(0, Math.min(n - 1, Math.round(i * n / 10) - 1));
        p.dvere[klicHrany(p, trasa[hrana], trasa[hrana + 1])] = i;
    }
    // modré značení hlavní trasy – část značek je zašlá (nevidět), aby se dalo zabloudit
    p.znacky = trasa.filter((_, i) => i === 0 || r() < 0.72);
    // slepé uličky: zvláštní místa
    p.mista = {};
    const naTrase = new Set(trasa);
    for (let c = 0; c < p.w * p.h; c++) {
        if (c === start || c === konec || naTrase.has(c)) continue;
        const otevrenych = [0, 1, 2, 3].filter(s => p.steny[c] & BIT[s]).length;
        if (otevrenych === 1) p.mista[c] = mista(r) || "slepa";
    }
    return p;
}

/** Sousední políčko ve směru (nebo -1, když je tam zeď) */
export function soused(p, c, smer) {
    const x = c % p.w, y = Math.floor(c / p.w);
    return otevreno(p, x, y, smer) ? idx(p, x + DX[smer], y + DY[smer]) : -1;
}

/** Číslo dveří na hraně mezi dvěma políčky (nebo 0) */
export const dvereMezi = (p, a, b) => (a < 0 || b < 0 ? 0 : p.dvere[klicHrany(p, a, b)] || 0);

/**
 * Co hráč vidí: políčka před sebou do vzdálenosti „dohled“.
 * Vrací [{ c, levo, pravo, vpred, dvereVpred, dvereVlevo, dvereVpravo }] až po první zeď vpředu.
 */
export function pohled(p, c, smer, dohled = 7) {
    const vysledek = [];
    let akt = c;
    for (let k = 0; k < dohled && akt >= 0; k++) {
        const x = akt % p.w, y = Math.floor(akt / p.w);
        const l = (smer + 3) % 4, pr = (smer + 1) % 4;
        const dal = otevreno(p, x, y, smer) ? idx(p, x + DX[smer], y + DY[smer]) : -1;
        const vl = otevreno(p, x, y, l) ? idx(p, x + DX[l], y + DY[l]) : -1;
        const vp = otevreno(p, x, y, pr) ? idx(p, x + DX[pr], y + DY[pr]) : -1;
        vysledek.push({
            c: akt, levo: vl >= 0, pravo: vp >= 0, vpred: dal >= 0,
            dvereVpred: dvereMezi(p, akt, dal), dvereVlevo: dvereMezi(p, akt, vl), dvereVpravo: dvereMezi(p, akt, vp)
        });
        akt = dal;
    }
    return vysledek;
}
