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
    mapa: { p: { g: "#d4a83a", d: "#7a5a1c", b: "#1e3a5a", l: "#3a6a9a", w: "#f0f6ff", r: "#e04040" }, px: ["................", ".....dddddd.....", "...ddggggggdd...", "..dggbbbbbbggd..", "..dgbblbwbbbgd..", ".dgbbbbbwbblbgd.", ".dgbllbbwbbbbgd.", ".dgbbbbbgbbbbgd.", ".dgbbbbbrbbllgd.", ".dgblbbbrbbbbgd.", "..dgbbbbrbbbgd..", "..dggbbbbbbggd..", "...ddggggggdd...", ".....dddddd.....", "................", "................"] },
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
        // zbraň šikmo přes celou ikonu (kreslená ve vysokém rozlišení)
        g.translate(24, 24);
        g.rotate(Math.PI / 4);
        g.imageSmoothingEnabled = true;
        const m = 0.78;
        g.drawImage(obrazekZbraneHD(vec), -12 * m, -32 * m, 24 * m, 64 * m);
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


// ---------- ZBRAŇ VE VYSOKÉM ROZLIŠENÍ (kreslená tvarem) ----------
// 120 × 320 px, čepel nahoru, rukojeť dole (stejné proporce jako pixelová verze).
// Kreslí se plochými barvami materiálů a pak se nasvítí (kov se leskne, dřevo má léta, kůže zrno).
const KOVY_SET = new Set(UROVNE.flatMap(u => u.kov));
const KAMENY_SET = new Set(KAMENY);
const KUZE = ["#3a2418", "#24160f", "#4a2a2a", "#1e1e2a", "#3a2a4a", "#1e3a2a"];
const hexB = (r, g, b) => "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
const hdZbrane = new Map();
export const HD_MERITKO = 5;
function kresliZbranVektor(vec) {
    const c = platno(120, 320);
    const g = c.getContext("2d", { willReadFrequently: true });
    const r = seminko(vzhledVeci(vec));
    const [kov, stin, odlesk] = UROVNE[vec.uroven].kov;
    const drevo = RUKOJETI[Math.floor(r() * RUKOJETI.length)];
    const kuze = KUZE[Math.floor(r() * KUZE.length)];
    const kamen = KAMENY[Math.floor(r() * KAMENY.length)];
    const zdobeni = vec.uroven >= 4;
    const cx = 60, v = () => r() * 2 - 1;
    const poly = (barva, body) => { g.fillStyle = barva; g.beginPath(); body.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
    const cara = (barva, w, body) => { g.strokeStyle = barva; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); body.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const kruh = (barva, x, y, rr) => { g.fillStyle = barva; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); };

    // rukojeť s koženým omotáním a hlavicí
    function rukojet(od, po, sirka = 9) {
        g.fillStyle = drevo;
        g.fillRect(cx - sirka / 2, od, sirka, po - od);
        for (let y = od + 2; y < po - 2; y += 6) cara(kuze, 3.2, [[cx - sirka / 2, y], [cx + sirka / 2, y + 4]]);
        kruh(zdobeni ? kamen : kov, cx, po + 5, 7.5);
        kruh(stin, cx, po + 5, 3);
        if (zdobeni) kruh(kamen, cx, po + 5, 4);
    }
    function zastita(y, sirka, zahnuta) {
        const z = zahnuta ? 8 : 0;
        poly(kov, [[cx - sirka / 2, y - 4 - z], [cx - sirka / 2 + 6, y - 5], [cx + sirka / 2 - 6, y - 5], [cx + sirka / 2, y - 4 - z], [cx + sirka / 2, y + 4], [cx - sirka / 2, y + 4]]);
        cara(stin, 1.5, [[cx - sirka / 2 + 3, y + 2], [cx + sirka / 2 - 3, y + 2]]);
        kruh(zdobeni ? kamen : stin, cx, y, zdobeni ? 5 : 3.5);
    }
    // čepel: od spodu nahoru, s ostřím (světlý okraj) a žlábkem
    function cepel(spodek, delka, sirka, ohyb = 0, hrot = 0.18) {
        const vrch = spodek - delka;
        const o = t => ohyb * t * t;
        const L = [], P = [];
        for (let i = 0; i <= 20; i++) {
            const t = i / 20, y = spodek - delka * t;
            const w = t > 1 - hrot ? sirka * (1 - t) / hrot : sirka;
            L.push([cx - w / 2 + o(t), y]); P.push([cx + w / 2 + o(t), y]);
        }
        poly(kov, [...L, ...P.reverse()]);
        // ostří (světlé) a hřbet
        cara(odlesk, 2, L.slice(0, 19));
        cara(stin, 1.4, P.slice(1));
        // žlábek
        if (sirka >= 12) cara(stin, Math.max(1.5, sirka * 0.14), Array.from({ length: 13 }, (_, i) => [cx + o(i / 20), spodek - 6 - delka * (i / 20)]));
        if (zdobeni) for (let i = 0; i < 3; i++) kruh(kamen, cx + o(0.15 + i * 0.12), spodek - delka * (0.15 + i * 0.12), 2);
        return vrch;
    }
    function nasada(od, po, sirka = 9) {
        g.fillStyle = drevo;
        g.fillRect(cx - sirka / 2, od, sirka, po - od);
        for (let y = od + 30; y < po - 10; y += 70) { g.fillStyle = kov; g.fillRect(cx - sirka / 2 - 1, y, sirka + 2, 6); }
        g.fillStyle = kuze;
        g.fillRect(cx - sirka / 2 - 0.5, po - 50, sirka + 1, 40);
        kruh(kov, cx, po, 5.5);
    }

    const t = vec.typ;
    if (t === "dyka") {
        rukojet(268, 298, 8); zastita(262, 30 + v() * 6, r() < 0.5); cepel(258, 70 + v() * 6, 14, 0, 0.3);
    } else if (t === "kratky-mec") {
        rukojet(262, 296); zastita(255, 46 + v() * 8, r() < 0.5); cepel(250, 100 + v() * 6, 17);
    } else if (t === "rapir") {
        rukojet(262, 298, 8);
        cara(kov, 3, [[cx - 20, 256], [cx - 26, 268], [cx - 14, 282], [cx, 290]]);
        cara(kov, 3, [[cx + 18, 258], [cx + 22, 270], [cx + 10, 280]]);
        zastita(255, 52, true); cepel(250, 160 + v() * 8, 6, 0, 0.12);
    } else if (t === "savle") {
        rukojet(262, 298); cara(kov, 3, [[cx + 22, 254], [cx + 26, 280], [cx + 4, 296]]);
        zastita(255, 42, true); cepel(250, 118 + v() * 6, 18, 14 + v() * 4, 0.22);
    } else if (t === "dlouhy-mec") {
        rukojet(250, 300); zastita(242, 64 + v() * 10, r() < 0.6); cepel(236, 150 + v() * 8, 18);
    } else if (t === "obourucni-mec") {
        rukojet(228, 305, 10); zastita(220, 84 + v() * 10, true);
        poly(kov, [[cx - 12, 216], [cx + 12, 216], [cx + 12, 196], [cx - 12, 196]]);
        poly(stin, [[cx - 16, 196], [cx - 10, 190], [cx + 10, 190], [cx + 16, 196]]);
        cepel(196, 180 + v() * 6, 22);
    } else if (t === "sekera" || t === "valecna-sekera") {
        const velka = t === "valecna-sekera";
        const vrch = velka ? 50 : 100;
        nasada(vrch, 312, 10);
        const vys = velka ? 70 : 52, sir = velka ? 44 : 36;
        const hlava = (s) => {
            poly(kov, [[cx, vrch + 6], [cx + s * 12, vrch + 4], [cx + s * sir, vrch - 6], [cx + s * (sir + 6), vrch + vys / 2], [cx + s * sir, vrch + vys + 6], [cx + s * 12, vrch + vys - 4], [cx, vrch + vys - 6]]);
            cara(odlesk, 2.5, [[cx + s * sir, vrch - 4], [cx + s * (sir + 5), vrch + vys / 2], [cx + s * sir, vrch + vys + 4]]);
        };
        hlava(1);
        if (velka || r() < 0.25) hlava(-1);
        poly(stin, [[cx - 7, vrch - 4], [cx + 7, vrch - 4], [cx + 7, vrch + vys], [cx - 7, vrch + vys]]);
        if (zdobeni) kruh(kamen, cx, vrch + vys / 2, 4.5);
    } else if (t === "palcat") {
        nasada(140, 312, 10);
        poly(kov, [[cx - 10, 150], [cx + 10, 150], [cx + 12, 92], [cx - 12, 92]]);
        for (let i = 0; i < 6; i++) {
            const s = i < 3 ? -1 : 1, y = 98 + (i % 3) * 16;
            poly(kov, [[cx + s * 10, y], [cx + s * 26, y + 6], [cx + s * 10, y + 14]]);
            cara(odlesk, 1.5, [[cx + s * 10, y + 1], [cx + s * 25, y + 6]]);
        }
        poly(kov, [[cx - 6, 92], [cx, 76], [cx + 6, 92]]);
        if (zdobeni) kruh(kamen, cx, 120, 4.5);
    } else if (t === "kladivo") {
        nasada(100, 312, 10);
        const del = 72 + v() * 8;
        poly(kov, [[cx - del / 2, 78], [cx + del / 2, 78], [cx + del / 2, 116], [cx - del / 2, 116]]);
        cara(odlesk, 2, [[cx - del / 2, 79], [cx + del / 2, 79]]);
        poly(stin, [[cx - del / 2 - 6, 84], [cx - del / 2, 84], [cx - del / 2, 110], [cx - del / 2 - 6, 110]]);
        if (r() < 0.7) poly(kov, [[cx + del / 2, 88], [cx + del / 2 + 22, 97], [cx + del / 2, 106]]);
        poly(kov, [[cx - 6, 78], [cx, 58], [cx + 6, 78]]);
        if (zdobeni) kruh(kamen, cx, 97, 5);
    } else if (t === "remdih") {
        rukojet(232, 304, 10);
        poly(kov, [[cx - 9, 226], [cx + 9, 226], [cx + 9, 236], [cx - 9, 236]]);
        for (let i = 0; i < 8; i++) { g.strokeStyle = stin; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + (i % 2 ? 3 : -3), 218 - i * 10, 4, 6, 0, 0, Math.PI * 2); g.stroke(); }
        const by = 128, rr = 26;
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2;
            poly(kov, [[cx + Math.cos(a - 0.2) * rr, by + Math.sin(a - 0.2) * rr], [cx + Math.cos(a) * (rr + 16), by + Math.sin(a) * (rr + 16)], [cx + Math.cos(a + 0.2) * rr, by + Math.sin(a + 0.2) * rr]]);
        }
        kruh(kov, cx, by, rr);
        kruh(odlesk, cx - 8, by - 8, 5);
        if (zdobeni) kruh(kamen, cx, by, 6);
    } else if (t === "kopi") {
        nasada(70, 314, 9);
        poly(kov, [[cx, 6], [cx + 13, 40], [cx + 8, 70], [cx - 8, 70], [cx - 13, 40]]);
        cara(odlesk, 2, [[cx, 8], [cx - 12, 40], [cx - 8, 68]]);
        cara(stin, 2, [[cx, 12], [cx, 66]]);
        poly(kov, [[cx - 7, 70], [cx + 7, 70], [cx + 6, 86], [cx - 6, 86]]);
        if (r() < 0.6) { g.fillStyle = KAMENY[0]; g.fillRect(cx - 12, 88, 24, 5); }
    } else if (t === "halapartna") {
        nasada(60, 314, 9);
        poly(kov, [[cx, 4], [cx + 6, 30], [cx + 5, 60], [cx - 5, 60], [cx - 6, 30]]);
        poly(kov, [[cx + 5, 40], [cx + 46, 28], [cx + 52, 62], [cx + 44, 96], [cx + 5, 84]]);
        cara(odlesk, 2.5, [[cx + 46, 30], [cx + 51, 62], [cx + 43, 94]]);
        poly(kov, [[cx - 5, 50], [cx - 30, 58], [cx - 22, 66], [cx - 5, 66]]);
        if (zdobeni) kruh(kamen, cx + 20, 62, 4.5);
    } else {
        rukojet(262, 298); cepel(250, 90, 16);
    }
    nasvit(c, (rr, gg, bb) => {
        const h = hexB(rr, gg, bb);
        if (KAMENY_SET.has(h)) return "kamen";
        if (h === kuze || h === drevo) return h === kuze ? "kuze" : "drevo";
        if (KOVY_SET.has(h)) return "kov";
        return rr > gg && rr > bb && Math.abs(rr - gg) > 30 && bb < 80 ? "drevo" : "kov";
    }, { zaobleni: 1, relief: 4, smerVlaken: "svisle", seed: vzhledVeci(vec) % 997, brouseni: 0.22 });
    return c;
}
export function obrazekZbraneHD(vec) {
    const klic = `${vec.typ}|${vec.uroven}|${vzhledVeci(vec)}`;
    if (!hdZbrane.has(klic)) hdZbrane.set(klic, kresliZbranVektor(vec));
    return hdZbrane.get(klic);
}
