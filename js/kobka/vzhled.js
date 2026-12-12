// ==========================================
// KOBKA – vzhled předmětů (pixelové obrázky skládané kódem)
// Každý předmět má číslo „vzhled“, podle kterého se mu náhodně (ale pořád stejně)
// mění délka čepele, záštita, rukojeť, drahokam a zdobení. Barva kovu je podle úrovně.
// ==========================================

import { UROVNE } from "./data.js";
import { nasvit } from "./material.js";

// Jednoduchý generátor náhody se semínkem (stejný předmět = stejný vzhled)
function seminko(n) {
    let x = (n >>> 0) || 1;
    return () => {
        x ^= x << 13; x >>>= 0;
        x ^= x >>> 17;
        x ^= x << 5; x >>>= 0;
        return x / 4294967296;
    };
}
export function vzhledVeci(vec) {
    if (vec.vzhled) return vec.vzhled;
    let h = 7;
    for (const c of String(vec.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
}

const RUKOJETI = ["#5a3a22", "#3a2a1e", "#6a2a2a", "#2a2a3a", "#4a3a5a", "#2e4a3a"];
const KAMENY = ["#e04848", "#4ab0ff", "#5ae07a", "#c070ff", "#ffd040", "#ff8a3c"];

const cache = new Map();

function platno(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
}

// ---------- ZBRANĚ (24 × 64 px, čepel nahoru) ----------
function kresliZbran(vec) {
    const c = platno(24, 64);
    const g = c.getContext("2d");
    const r = seminko(vzhledVeci(vec));
    const [kov, stin, odlesk] = UROVNE[vec.uroven].kov;
    const drevo = RUKOJETI[Math.floor(r() * RUKOJETI.length)];
    const kamen = KAMENY[Math.floor(r() * KAMENY.length)];
    const zdobeni = vec.uroven >= 4;
    const px = (x, y, barva, w = 1, h = 1) => { g.fillStyle = barva; g.fillRect(Math.round(x), Math.round(y), w, h); };
    const cx = 12;

    function rukojet(spodek, delka, sirka = 2) {
        for (let y = spodek - delka; y < spodek; y++) {
            px(cx - sirka / 2, y, (y % 2) ? drevo : stin, sirka, 1);
        }
        // hlavice
        if (r() < 0.5 || zdobeni) px(cx - 1, spodek, kamen, 2, 2);
        else px(cx - 1, spodek, kov, 2, 2);
    }
    function zastita(y, sirka, zahnuta) {
        px(cx - sirka / 2, y, kov, sirka, 2);
        px(cx - sirka / 2, y + 1, stin, sirka, 1);
        if (zahnuta) {
            px(cx - sirka / 2, y - 1, kov);
            px(cx + sirka / 2 - 1, y - 1, kov);
        }
        if (zdobeni) px(cx - 1, y, kamen, 2, 2);
    }
    function cepel(spodek, delka, sirka, zakriveni = 0) {
        for (let i = 0; i < delka; i++) {
            const y = spodek - i;
            const hrot = delka - i;
            const w = hrot <= 2 ? Math.max(1, sirka - (3 - hrot)) : sirka;
            const posun = zakriveni * (i / delka) ** 2;
            const x0 = cx - w / 2 + posun;
            px(x0, y, kov, w, 1);
            px(x0, y, odlesk);
            if (w > 1) px(x0 + w - 1, y, stin);
            if (w >= 3 && i > 2 && hrot > 3) px(cx - 0.5 + posun, y, zdobeni && i % 3 === 0 ? kamen : stin);
        }
    }
    function nasada(spodek, delka) {
        for (let y = spodek - delka; y < spodek; y++) px(cx - 1, y, (y % 5 === 0) ? stin : drevo, 2, 1);
    }

    const t = vec.typ;
    const v = () => Math.floor(r() * 3) - 1; // -1 až 1 – drobné odchylky
    if (t === "dyka") {
        rukojet(60, 6); zastita(52, 6 + v() * 2, r() < 0.5); cepel(51, 12 + v(), 2);
    } else if (t === "kratky-mec") {
        rukojet(60, 7); zastita(51, 8 + v() * 2, r() < 0.5); cepel(50, 18 + v(), 3);
    } else if (t === "rapir") {
        rukojet(60, 7);
        // košová záštita
        for (let i = 0; i < 5; i++) { px(cx - 4 + i, 52 - Math.abs(2 - i), kov); px(cx - 4 + i, 53, stin); }
        zastita(51, 10, true); cepel(50, 30 + v() * 2, 1);
    } else if (t === "savle") {
        rukojet(60, 7); zastita(51, 7, true); cepel(50, 22 + v(), 3, 4 + v());
    } else if (t === "dlouhy-mec") {
        rukojet(60, 9); zastita(49, 12 + v() * 2, r() < 0.6); cepel(48, 28 + v() * 2, 3);
    } else if (t === "obourucni-mec") {
        rukojet(61, 12); zastita(47, 16 + v() * 2, true);
        px(cx - 3, 44, kov, 6, 2); // ricasso
        cepel(43, 36 + v() * 2, 4);
    } else if (t === "sekera" || t === "valecna-sekera") {
        const vys = t === "sekera" ? 40 : 50;
        nasada(62, vys);
        const hlava = 62 - vys;
        const velikost = t === "sekera" ? 9 : 12;
        const oboustranna = t === "valecna-sekera" || r() < 0.2;
        for (let i = 0; i < velikost; i++) {
            const sirka = Math.round(3 + Math.sin((i / velikost) * Math.PI) * (t === "sekera" ? 5 : 7));
            px(cx + 1, hlava + i, kov, sirka, 1);
            px(cx + sirka, hlava + i, odlesk);
            if (oboustranna) { px(cx - sirka - 1, hlava + i, kov, sirka, 1); px(cx - sirka - 1, hlava + i, odlesk); }
        }
        px(cx - 1, hlava - 2, kov, 2, 3);
    } else if (t === "palcat") {
        nasada(62, 34);
        const y = 22;
        px(cx - 3, y, kov, 6, 8);
        for (let i = 0; i < 4; i++) { px(cx - 5, y + 1 + i * 2, stin, 2, 1); px(cx + 3, y + 1 + i * 2, stin, 2, 1); }
        px(cx - 2, y + 1, odlesk, 1, 6);
        px(cx - 1, y - 2, kov, 2, 2);
        if (zdobeni) px(cx - 1, y + 3, kamen, 2, 2);
    } else if (t === "kladivo") {
        nasada(62, 40);
        const y = 18;
        const delka = 12 + v() * 2;
        px(cx - delka / 2, y, kov, delka, 6);
        px(cx - delka / 2, y, odlesk, delka, 1);
        px(cx - delka / 2, y + 5, stin, delka, 1);
        px(cx - delka / 2 - 2, y + 1, stin, 2, 4);
        if (r() < 0.6) px(cx + delka / 2, y + 2, kov, 3, 2); // bodec
        px(cx - 1, y - 3, kov, 2, 3);
    } else if (t === "remdih") {
        rukojet(62, 14);
        px(cx - 2, 47, kov, 4, 2);
        // řetěz
        for (let i = 0; i < 7; i++) px(cx + (i % 2 ? 1 : -1), 45 - i * 2, stin, 1, 2);
        const y = 22;
        px(cx - 4, y, kov, 8, 8);
        px(cx - 3, y + 1, odlesk, 2, 2);
        for (const [dx, dy] of [[-6, 3], [4, 3], [-1, -2], [-1, 8]]) px(cx + dx, y + dy, stin, 2, 2);
    } else if (t === "kopi") {
        nasada(63, 48);
        for (let i = 0; i < 10; i++) { const w = i < 6 ? Math.min(4, 1 + i) : 4 - (i - 6); px(cx - w / 2, 6 + i, kov, w, 1); px(cx - w / 2, 6 + i, odlesk); }
        if (r() < 0.6) px(cx - 2, 16, KAMENY[0], 4, 1);
    } else if (t === "halapartna") {
        nasada(63, 54);
        cepel(14, 8, 2);
        for (let i = 0; i < 9; i++) { const w = Math.round(2 + Math.sin(i / 9 * Math.PI) * 5); px(cx + 1, 12 + i, kov, w, 1); px(cx + w, 12 + i, odlesk); }
        px(cx - 4, 14, kov, 3, 2);
    } else {
        rukojet(60, 7); cepel(52, 14, 3);
    }
    return c;
}

// ---------- ZBROJ (24 × 24 px) ----------
function kresliZbroj(vec) {
    const c = platno(24, 24);
    const g = c.getContext("2d");
    const r = seminko(vzhledVeci(vec));
    const [kov, stin, odlesk] = UROVNE[vec.uroven].kov;
    const kamen = KAMENY[Math.floor(r() * KAMENY.length)];
    const px = (x, y, barva, w = 1, h = 1) => { g.fillStyle = barva; g.fillRect(x, y, w, h); };
    const t = vec.typ;
    const zaklad = t === "lehka" ? "#6b4a2a" : kov;
    // trup
    for (let y = 4; y < 22; y++) {
        const w = y < 7 ? 14 : y > 18 ? 12 : 14;
        px(12 - w / 2, y, zaklad, w, 1);
    }
    // ramena
    const ramena = t === "tezka" ? 5 : 3;
    px(2, 4, t === "lehka" ? kov : odlesk, ramena, 4);
    px(22 - ramena, 4, t === "lehka" ? kov : odlesk, ramena, 4);
    // výstřih
    px(10, 4, "#000", 4, 2);
    if (t === "lehka") {
        for (let i = 0; i < 4; i++) px(8 + i * 2 + (r() < 0.5 ? 1 : 0), 9 + i * 3, kov);
        px(5, 14, stin, 14, 1);
    } else if (t === "stredni") {
        for (let y = 8; y < 20; y += 2) for (let x = 6; x < 18; x += 2) px(x + (y % 4 ? 1 : 0), y, stin);
        px(5, 14, "#4a3020", 14, 2);
    } else {
        px(6, 8, odlesk, 1, 10);
        px(12, 6, stin, 1, 14);
        for (let y = 10; y < 21; y += 4) px(6, y, stin, 12, 1);
    }
    if (vec.uroven >= 4) px(11, 10, kamen, 2, 2);
    return c;
}

// ---------- RELIKVIE (16 × 16 px) ----------
const RELIKVIE_PX = {
    zivot: { p: { o: "#ff7a3c", y: "#ffd040", r: "#c0392b" }, px: ["..........yy....", ".........yoy....", "........yoor....", ".......yoory....", "......yoory.....", ".....yoory......", "....yoory.......", "...yoory........", "...yory.........", "..yory..........", "..yry...........", ".yr.............", ".r..............", "r...............", "................", "................"] },
    rychlost: { p: { g: "#d4a83a", s: "#f0e0a0", b: "#3a2a1e" }, px: ["...bbbbbbbbbb...", "....g......g....", "....gssssssg....", ".....gssssg.....", "......gssg......", ".......gg.......", ".......gg.......", "......g.sg......", ".....g..s.g.....", "....g..sss.g....", "....gssssssg....", "...bbbbbbbbbb...", "................", "................", "................", "................"] },
    ohen: { p: { r: "#e04020", o: "#ff8a30", y: "#ffd040" }, px: ["................", ".......rr.......", "......roor......", ".....rooyor.....", "....rooyyoor....", "....royyyyor....", "....royyyyor....", "....rooyyoor....", ".....rooooor....", "......rrrrr.....", "................", "................", "................", "................", "................", "................"] },
    krvaceni: { p: { w: "#f0ece0", r: "#c03030", g: "#b0a890" }, px: ["................", "..wwwwwwwwwwww..", "..wgwwwwwwwgww..", "..wwwwrrwwwwww..", "..wwwrrrrwwwww..", "..wwwwrrwwwwww..", "..wgwwwwwwwgww..", "..wwwwwwwwwwww..", "................", "................", "................", "................", "................", "................", "................", "................"] },
    otrava: { p: { g: "#6a8a4a", d: "#3a5a2a", l: "#a8d080" }, px: ["................", "................", ".....gggggg.....", "....gllggggg....", "...glggggdggg...", "...gggggggdgg...", "...ggdgggggdg...", "...gggggdgggg...", "....gggggggg....", ".....dddddd.....", "................", "................", "................", "................", "................", "................"] },
    kyselina: { p: { s: "#8a8a96", d: "#4a4a56", c: "#a8e060", k: "#2a2a30" }, px: ["......kkkk......", ".....k....k.....", "......k..k......", ".....ssssss.....", "....ssddddss....", "....sdccccds....", "....sdccccds....", "....sdccccds....", "....ssddddss....", ".....ssssss.....", "................", "................", "................", "................", "................", "................"] },
    autokryt: { p: { g: "#d4a83a", b: "#4ab0ff", d: "#8a6a20" }, px: ["................", "................", "......bbbb......", ".....bbbbbb.....", ".....gggggg.....", "....gg....gg....", "....g......g....", "....g......g....", "....gg....gg....", ".....gggggg.....", "......dddd......", "................", "................", "................", "................", "................"] },
    lifesteal: { p: { w: "#f0ece0", r: "#c03030", g: "#b0a890" }, px: ["................", "......wwww......", ".....wwwwww.....", ".....wwwwww.....", ".....wwwwgw.....", "......wwgw......", "......wwgw......", ".......wwr......", ".......wr.......", ".......r........", "......r.........", "................", "................", "................", "................", "................"] },
    hrom: { p: { y: "#ffe14a", w: "#fffbe0", g: "#6a6878", d: "#3a3846" }, px: ["................", "......gggg......", ".....gddddg.....", "....gdyyyddg....", "....gdywydg.....", "....gddyyddg....", "....gdddyydg....", ".....gddyddg....", "......gdydg.....", ".......gyg......", ".......gg.......", "................", "................", "................", "................", "................"] },
    led: { p: { b: "#7dd3fc", w: "#e0f6ff", d: "#2a6a9a" }, px: ["................", "................", "....bb...bb.....", "...bwwb.bwwb....", "...bwbbbbbbb....", "...bbbbbbbbd....", "....bbbbbbd.....", ".....bbbbbd.....", "......bbbd......", ".......bd.......", "................", "................", "................", "................", "................", "................"] },
    trn: { p: { g: "#6a8a3a", d: "#3a5a1a", r: "#c03030", y: "#d4a83a" }, px: ["................", "................", "..g..g..g..g....", "..gg.gg.gg.gg...", "..gdgdgdgdgdg...", "..dgggggggggd...", "..gyggrggyggg...", "..dgggggggggd...", "...ddddddddd....", "................", "................", "................", "................", "................", "................", "................"] },
    krev: { p: { y: "#d4a83a", d: "#8a6a20", r: "#b01c1c", l: "#ff5a5a" }, px: ["................", "...yyyyyyyy.....", "...yrrrrrry.....", "...yrlrrrry.....", "....yrrrry......", ".....yyyy.......", "......yy........", "......yy........", ".....yyyy.......", "....dyyyyd......", "....dddddd......", "................", "................", "................", "................", "................"] },
    stin: { p: { k: "#1e1a2e", p: "#4a3a6a", s: "#8a7aaa" }, px: ["................", ".....kkkk.......", "....kppppk......", "...kpsppppk.....", "...kpkkkkpk.....", "...kpk..kpk.....", "..kppk..kppk....", "..kppk..kppk....", ".kpppk..kpppk...", ".kpppkkkkpppk...", ".kkkkkkkkkkkk...", "................", "................", "................", "................", "................"] },
    zlato: { p: { y: "#ffd040", d: "#a8761c", w: "#fff2b8" }, px: ["................", "................", ".....yyyyy......", "....ywwyyyy.....", "...ywyyddyyd....", "...yyyd.dyyd....", "...yyyddyyyd....", "...yyyyy.yyd....", "....yyyyyyd.....", ".....ddddd......", "................", "................", "................", "................", "................", "................"] },
    lebka: { p: { w: "#f0ece0", g: "#b0a890", k: "#1a1a1a", z: "#5ae07a" }, px: ["................", ".....wwwww......", "....wwwwwww.....", "...wwwwwwwww....", "...wkkwwwkkw....", "...wkzwwwzkw....", "...wwwwkwwww....", "....wwwwwww.....", ".....wgwgw......", ".....wwwww......", "................", "................", "................", "................", "................", "................"] },
    "cerna-ruze": { p: { k: "#16141c", r: "#3a1020", h: "#6a1a30", g: "#1e3a1e", l: "#2e5a2a" }, px: ["................", ".....kkkk.......", "....krhhrk......", "...krhkkhrk.....", "...khkrrkhk.....", "...krhkkhrk.....", "....krrrrk......", ".....kkkk.......", "......gg........", ".....lggl.......", "......gg..l.....", "......gglll.....", "......gg........", "......gg........", "................", "................"] },
    "krvavy-koral": { p: { r: "#b01c2c", l: "#ff5a6a", d: "#5a0a12", k: "#2a2a30" }, px: ["................", "..r.....r...r...", "..rl...rl..rl...", "...r..r...rr....", "...rr.r..rd.....", "....rrrlrd......", ".....rrrr.......", "......rd........", "......rd........", ".....rrdd.......", "...kkkkkkkk.....", "..kkkkkkkkkk....", "................", "................", "................", "................"] },
    roh: { p: { b: "#e8dcc0", d: "#a89070", g: "#d4a83a", h: "#5a3a22" }, px: ["................", "................", "..bb............", "..bbb...........", "...bbbb.........", "....dbbbb.......", ".....ddbbbb.....", "......gddbbbb...", ".......g.ddbbb..", "..hhhhhhhh.dbb..", "...........db...", "................", "................", "................", "................", "................"] }
};
function kresliRelikvii(vec) {
    const c = platno(16, 16);
    const g = c.getContext("2d");
    const s = RELIKVIE_PX[vec.typ] || RELIKVIE_PX.ohen;
    s.px.forEach((radek, y) => [...radek].forEach((ch, x) => {
        if (!s.p[ch]) return;
        g.fillStyle = s.p[ch];
        g.fillRect(x, y, 1, 1);
    }));
    return c;
}

/** Pixelový obrázek předmětu (plátno) – kreslí se jen jednou */
export function obrazekVeci(vec) {
    const klic = `${vec.druh}|${vec.typ}|${vec.uroven}|${vzhledVeci(vec)}`;
    if (!cache.has(klic)) {
        cache.set(klic, vec.druh === "zbran" ? kresliZbran(vec) : vec.druh === "zbroj" ? kresliZbroj(vec) : kresliRelikvii(vec));
    }
    return cache.get(klic);
}

/** Ikona předmětu do HTML (obrázek jako data URL, zvětšený) */
const ikony = new Map();
export function ikonaVeci(vec) {
    const klic = `${vec.druh}|${vec.typ}|${vec.uroven}|${vzhledVeci(vec)}`;
    if (ikony.has(klic)) return ikony.get(klic);
    const zdroj = obrazekVeci(vec);
    const c = platno(48, 48);
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    if (vec.druh === "zbran") {
        // zbraň šikmo přes celou ikonu
        g.translate(24, 24);
        g.rotate(Math.PI / 4);
        const m = 0.75;
        g.drawImage(zdroj, -12 * m, -32 * m, 24 * m, 64 * m);
    } else {
        const m = vec.druh === "zbroj" ? 2 : 3;
        if (vec.druh === "relikvie") {
            const zare = g.createRadialGradient(24, 24, 2, 24, 24, 24);
            zare.addColorStop(0, (UROVNE[vec.uroven]?.barva || "#c084fc") + "66");
            zare.addColorStop(1, "rgba(0,0,0,0)");
            g.fillStyle = zare;
            g.fillRect(0, 0, 48, 48);
        }
        g.drawImage(zdroj, 24 - zdroj.width * m / 2, 24 - zdroj.height * m / 2, zdroj.width * m, zdroj.height * m);
    }
    const url = c.toDataURL();
    ikony.set(klic, url);
    return url;
}

// ---------- ZBRAŇ V RUCE VE VYSOKÉM ROZLIŠENÍ ----------
// Pixelový tvar zbraně zvětšený 6×, zaoblený a nasvícený jako kov / dřevo / drahokam.
const KOVY = new Set(UROVNE.flatMap(u => u.kov));
const DRAHOKAMY = new Set(KAMENY);
const hex = (r, g, b) => "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
const hd = new Map();
export const HD_MERITKO = 6;
export function obrazekZbraneHD(vec) {
    const klic = `${vec.typ}|${vec.uroven}|${vzhledVeci(vec)}`;
    if (hd.has(klic)) return hd.get(klic);
    const zdroj = obrazekVeci(vec);
    const m = HD_MERITKO;
    const c = platno(zdroj.width * m, zdroj.height * m);
    const g = c.getContext("2d", { willReadFrequently: true });
    g.imageSmoothingEnabled = false;
    g.drawImage(zdroj, 0, 0, c.width, c.height);
    nasvit(c, (r, gg, b) => {
        const h = hex(r, gg, b);
        if (DRAHOKAMY.has(h)) return "kamen";
        if (KOVY.has(h)) return "kov";
        return "drevo";
    }, { zaobleni: 2, relief: 5, smerVlaken: "svisle", seed: vzhledVeci(vec) % 997 });
    hd.set(klic, c);
    return c;
}
