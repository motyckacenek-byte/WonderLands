// ==========================================
// KOBKA – scéna z první osoby
// Chodba v perspektivě s pochodněmi, nepřátelé před hráčem,
// dole ruce: v pravé zbraň, v levé relikvie (nebo lucerna).
// Chodbu kreslí 3D svět (scena3d.js); 2D chodba níže je záloha bez WebGL.
// ==========================================

import { obrazek, BARVY_KAMENU } from "./sprity.js";
import { obrazekVeci, obrazekZbraneHD } from "./vzhled.js";
import { nasvit } from "./material.js";
import { RADY, VYCHOZI_RAD } from "./data.js";
import { PRISERY, obrazekPrisery, pohybPrisery, nactiPrisery } from "./prisery.js";
import { obrazekLeve, pravaRuka, kresliLevouRuku, kresliPravouRuku } from "./ruce.js";

export const W = 400, H = 225;
// Plátno má 3× vyšší rozlišení než logické souřadnice – textury jsou ostré, postavy zůstávají pixelové.
export const SK = 3;
const CX = 200, CY = 98, F = 172;   // musí odpovídat scena3d.js
const SIRKA = 1.05, STROP = 0.95, PODLAHA = 0.78;
const SEGMENT = 0.6, DALKA = 10;

const xL = z => CX - SIRKA * F / z;
const xR = z => CX + SIRKA * F / z;
const yT = z => CY - STROP * F / z;
const yB = z => CY + PODLAHA * F / z;

function svetlo(z, cas) {
    const plamen = 0.92 + Math.sin(cas / 110) * 0.05 + Math.sin(cas / 47) * 0.03;
    return (0.1 + 0.9 * Math.exp(-z * 0.33)) * plamen;
}
const barva = (r, g, b, k) => `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;

function quad(g, body, fill) {
    g.fillStyle = fill;
    g.beginPath();
    g.moveTo(body[0][0], body[0][1]);
    for (let i = 1; i < body.length; i++) g.lineTo(body[i][0], body[i][1]);
    g.closePath();
    g.fill();
}


// ---------- TEXTURY ----------
// Bezešvé textury v img/kobka (vygenerované skriptem, bez cizích licencí).
// Pro vzdálená místa se používají zmenšené verze (mipmapy), aby se textura nemihotala.
// Sady textur se mění každých 20 pater: 1 hradní kobka, 2 jeskyně, 3 krypta, 4 kovárny, 5 ledové hlubiny, 6 obsidiánový chrám
export const SADY = [
    null,
    { nazev: "Hradní kobka", ton: "rgb(255,212,168)", pochoden: [255, 150, 60] },
    { nazev: "Mechová jeskyně", ton: "rgb(214,232,190)", pochoden: [255, 160, 70] },
    { nazev: "Krypta", ton: "rgb(196,206,226)", pochoden: [230, 200, 150] },
    { nazev: "Pekelné kovárny", ton: "rgb(255,170,140)", pochoden: [255, 110, 40] },
    { nazev: "Ledové hlubiny", ton: "rgb(176,210,255)", pochoden: [150, 200, 255] },
    { nazev: "Obsidiánový chrám", ton: "rgb(230,200,255)", pochoden: [200, 140, 255] }
];
export const sadaPatra = patro => Math.min(6, Math.floor(((patro || 1) - 1) / 20) + 1);

// ---------- 3D SVĚT (Three.js) ----------
// Skutečné 3D bludiště se kreslí na vlastní WebGL plátno pod tímto 2D plátnem (scena3d.js).
// 2D plátno je pak průhledné a kreslí se na něj jen postavy, ruce, texty a efekty.
// Když WebGL nebo Three.js nejde načíst, zůstává původní 2D chodba.
let svet3D = null, stav3D = "zadny", posledni3D = false, volno3D = 99;
export function pripoj3D(platno3d) {
    nactiPrisery();
    if (stav3D !== "zadny" || !platno3d) return;
    stav3D = "nacita";
    import("./scena3d.js")
        .then(m => { svet3D = m.vytvorSvet3D(platno3d); stav3D = svet3D ? "bezi" : "chyba"; })
        .catch(e => { console.warn("Kobka: 3D se nepodařilo spustit, kreslím 2D.", e); stav3D = "chyba"; });
}
/** Kreslil se poslední snímek ve 3D? (hra.js podle toho vynechá 2D animaci otočení) */
export const je3D = () => posledni3D;
const TEXY = {};          // sada → { zed, podlaha, strop }
let TEX = {};
let texturyHotove = false;
let nacitani = false;
let dvereTex = null;
function nactiSadu(sada) {
    if (TEXY[sada]) return;
    TEXY[sada] = { hotovo: false };
    const jmena = ["zed", "podlaha", "strop"];
    let zbyva = jmena.length;
    for (const j of jmena) {
        const img = new Image();
        img.onload = () => {
            TEXY[sada][j] = pripravTexturu(img);
            if (--zbyva === 0) TEXY[sada].hotovo = true;
        };
        img.src = new URL(`../../img/kobka/${sada === 1 ? "" : `sada${sada}/`}${j}.jpg`, import.meta.url).href;
    }
}
function nactiTextury() {
    nactiSadu(1);
    const img = new Image();
    img.onload = () => { dvereTex = img; };
    img.src = new URL("../../img/kobka/dvere.jpg", import.meta.url).href;
}
let aktSada = 1;
function zvolSadu(sada) {
    nactiSadu(sada);
    const t = TEXY[sada]?.hotovo ? TEXY[sada] : TEXY[1];
    if (t?.hotovo) { TEX = t; texturyHotove = true; aktSada = t === TEXY[sada] ? sada : 1; }
}
function pripravTexturu(img) {
    // úrovně: 512, 256, 128, 64, 32; každá i v 4× vodorovně opakované verzi
    const urovne = [];
    let zdroj = img, v = img.width;
    while (v >= 32) {
        const c = document.createElement("canvas");
        c.width = v; c.height = v;
        const cg = c.getContext("2d");
        cg.imageSmoothingQuality = "high";
        cg.drawImage(zdroj, 0, 0, v, v);
        const pas = document.createElement("canvas");
        pas.width = v * 4; pas.height = v;
        const pg = pas.getContext("2d");
        for (let i = 0; i < 4; i++) pg.drawImage(c, i * v, 0);
        urovne.push({ v, c, pas });
        zdroj = c; v /= 2;
    }
    return urovne;
}
const uroven = (tex, texelu) => {
    // texelu = kolik texelů plné textury připadá na jeden proužek
    let i = 0;
    while (i < tex.length - 1 && texelu / (2 ** i) > 1.6) i++;
    return tex[i];
};
const mod = (a, n) => ((a % n) + n) % n;

const DELKA_ZDI = STROP + PODLAHA;          // jedna textura zdi = celá výška zdi
const DELKA_PODLAHY = (2 * SIRKA) / 3;      // přes šířku chodby 3 desky
const DELKA_STROPU = 1.4;

// Tma podle vzdálenosti – předpočítaná mapa (pro každé konecZ jen jednou)
// tma: 0 = první patro, 1 = nejhlubší – světlo slábí rychleji a okolí je temnější
const mapyTmy = {};
let tmaPatra = 0;
const svetloZ = (zz, tma = tmaPatra) => 0.05 * (1 - tma * 0.7) + (0.95 - tma * 0.15) * Math.exp(-Math.max(0, zz - 0.8) * (0.42 + tma * 0.4));
function mapaTmy(konecZ) {
    const klic = `${konecZ}|${Math.round(tmaPatra * 10)}`;
    if (mapyTmy[klic]) return mapyTmy[klic];
    for (const k of Object.keys(mapyTmy)) if (!k.endsWith(`|${Math.round(tmaPatra * 10)}`)) delete mapyTmy[k];
    const c = document.createElement("canvas");
    c.width = W * SK; c.height = H * SK;
    const cg = c.getContext("2d");
    const data = cg.createImageData(c.width, c.height);
    const d = data.data;
    for (let py = 0; py < c.height; py++) {
        const y = (py + 0.5) / SK;
        for (let px = 0; px < c.width; px++) {
            const x = (px + 0.5) / SK;
            const dx = Math.abs(x - CX);
            // vzdálenost bodu na zdi / podlaze / stropě
            let z = dx > 0.01 ? SIRKA * F / dx : 99;
            if (y > CY) z = Math.min(z, PODLAHA * F / (y - CY));
            else if (y < CY) z = Math.min(z, STROP * F / (CY - y));
            let a;
            const sv = zz => svetloZ(zz);
            if (z >= konecZ) a = konecZ < DALKA ? 1 - sv(konecZ) : 1;
            else a = 1 - sv(z);
            const i = (py * c.width + px) * 4;
            d[i] = 6; d[i + 1] = 4; d[i + 2] = 9;
            d[i + 3] = Math.round(Math.min(1, a) * 255);
        }
    }
    cg.putImageData(data, 0, 0);
    return (mapyTmy[klic] = c);
}

function kresliChodbuTextury(g, posun, cas, konecZ, pohledBunky = null) {
    g.fillStyle = "#050407";
    g.fillRect(0, 0, W, H);
    g.imageSmoothingEnabled = true;
    const krok = 2 / SK;   // šířka proužku v logických pixelech
    // --- stěny: svislé proužky ---
    const zed = TEX.zed;
    for (const strana of [-1, 1]) {
        const odX = strana < 0 ? 0 : xR(konecZ);
        const doX = strana < 0 ? xL(konecZ) : W;
        for (let x = odX; x < doX; x += krok) {
            const dx = Math.abs(x + krok / 2 - CX);
            const z = SIRKA * F / dx;
            const z2 = SIRKA * F / Math.max(0.01, dx - krok);
            const u = (z + posun) / DELKA_ZDI;
            const texelu = Math.abs(z2 - z) / DELKA_ZDI * 512;
            const t = uroven(zed, texelu);
            const sx = Math.floor(mod(u, 1) * t.v);
            const y0 = yT(z), y1 = yB(z);
            g.drawImage(t.c, sx, 0, 1, t.v, x, y0, krok + 0.02, y1 - y0);
        }
    }
    // --- podlaha a strop: vodorovné proužky ---
    for (const [tex, delka, od, po, vyska] of [
        [TEX.podlaha, DELKA_PODLAHY, yB(konecZ), H, PODLAHA],
        [TEX.strop, DELKA_STROPU, 0, yT(konecZ), STROP]
    ]) {
        const dole = vyska === PODLAHA;
        for (let y = od; y < po; y += krok) {
            const dy = Math.abs(y + krok / 2 - CY);
            const z = vyska * F / dy;
            const z2 = vyska * F / Math.max(0.01, dy - krok);
            const texelu = Math.abs(z2 - z) / delka * 512;
            const t = uroven(tex, texelu);
            const vv = Math.floor(mod((z + posun) / delka, 1) * t.v);
            const sw = (2 * SIRKA / delka) * t.v;
            g.drawImage(t.pas, 0, vv, sw, 1, xL(z), y, xR(z) - xL(z), krok + 0.02);
        }
        void dole;
    }
    // --- zeď na konci (křižovatka) ---
    if (konecZ < DALKA) {
        const t = zed[0];
        const sw = (2 * SIRKA / DELKA_ZDI) * t.v;
        const u0 = mod(konecZ + posun, DELKA_ZDI) / DELKA_ZDI * t.v;
        g.drawImage(t.pas, u0, 0, sw, t.v, xL(konecZ), yT(konecZ), xR(konecZ) - xL(konecZ), yB(konecZ) - yT(konecZ));
    }
    // teplé světlo pochodní (barevný nádech)
    g.save();
    g.globalCompositeOperation = "multiply";
    g.fillStyle = SADY[aktSada].ton;
    g.fillRect(0, 0, W, H);
    g.restore();
    // tma podle vzdálenosti + mihotání (koncová zeď má vlastní rovnoměrnou tmu)
    const mihotani = 0.93 + Math.sin(cas / 110) * 0.04 + Math.sin(cas / 47) * 0.02;
    g.save();
    g.globalAlpha = mihotani;
    if (pohledBunky && konecZ < DALKA) {
        g.beginPath();
        g.rect(0, 0, W, H);
        g.rect(xL(konecZ), yT(konecZ), xR(konecZ) - xL(konecZ), yB(konecZ) - yT(konecZ));
        g.clip("evenodd");
        g.drawImage(mapaTmy(DALKA), 0, 0, W, H);
        g.restore();
        g.save();
        g.globalAlpha = mihotani;
        g.fillStyle = `rgba(6,4,9,${Math.min(1, 1 - svetloZ(konecZ))})`;
        g.fillRect(xL(konecZ), yT(konecZ), xR(konecZ) - xL(konecZ), yB(konecZ) - yT(konecZ));
    } else {
        g.drawImage(mapaTmy(pohledBunky ? DALKA : konecZ), 0, 0, W, H);
    }
    g.restore();
    if (pohledBunky) return;
    // pochodně
    const pochodne = [];
    const kk = Math.floor(posun / SEGMENT), zb = posun - kk * SEGMENT;
    for (let k = 0; k <= Math.ceil(DALKA / SEGMENT); k++) {
        const za = k * SEGMENT - zb;
        if (za < 0.7 || za >= konecZ) continue;
        for (const strana of [-1, 1]) if ((k + kk + (strana > 0 ? 2 : 0)) % 4 === 0) pochodne.push({ z: za + 0.05, strana });
    }
    kresliPochodne(g, pochodne.sort((a, b) => b.z - a.z), cas);
}

function kresliPochodne(g, pochodne, cas) {
    for (const p of pochodne) {
        if (p.z < 0.45) continue;
        const [pr, pg, pb] = p.modra ? [80, 160, 255] : SADY[aktSada].pochoden;
        const x = p.strana < 0 ? xL(p.z) + 4 / p.z : xR(p.z) - 4 / p.z;
        const y = CY - 0.25 * F / p.z;
        const m = 1.6 / p.z;
        const mihot = 1 + Math.sin(cas / 80 + p.z * 5) * 0.2 + Math.sin(cas / 33 + p.z) * 0.08;
        // světlo na zdi a podlaze
        g.save();
        g.globalCompositeOperation = "lighter";
        const sila = 0.42 * Math.exp(-p.z * 0.14) * mihot;
        const zare = g.createRadialGradient(x, y, 0, x, y, 75 * m);
        zare.addColorStop(0, `rgba(${pr},${pg},${pb},${sila})`);
        zare.addColorStop(0.4, `rgba(${pr},${Math.round(pg * 0.75)},${pb},${sila * 0.35})`);
        zare.addColorStop(1, `rgba(${pr},${pg},${pb},0)`);
        g.fillStyle = zare;
        g.fillRect(x - 75 * m, y - 75 * m, 150 * m, 150 * m);
        g.restore();
        // železný držák a pochodeň
        g.fillStyle = "#15120f";
        g.beginPath();
        g.moveTo(x - 2.6 * m, y + 1.2 * m); g.lineTo(x + 2.6 * m, y + 1.2 * m); g.lineTo(x + 0.7 * m, y + 3 * m);
        g.lineTo(x + 0.6 * m, y + 11 * m); g.lineTo(x - 0.6 * m, y + 11 * m); g.lineTo(x - 0.7 * m, y + 3 * m);
        g.closePath(); g.fill();
        g.fillStyle = "rgba(160,150,140,0.35)";
        g.fillRect(x - 2.6 * m, y + 1.2 * m, 5.2 * m, 0.4 * m);
        g.imageSmoothingEnabled = true;
        g.drawImage(nasadaPochodne(), x - 1.6 * m, y - 3 * m, 3.2 * m, 10 * m);
        plamen(g, x, y - 2.6 * m, 2.2 * m * plamenK(cas, p.z), cas, p.z * 3, p.modra);
        // znak VONDRLANDS u modré pochodně
        if (p.modra) {
            const zx = x + (p.strana < 0 ? 7 : -7) * m, zy = y + 3 * m, zr = 2.4 * m;
            g.save();
            g.strokeStyle = "#7dd3fc";
            g.shadowColor = "#7dd3fc";
            g.shadowBlur = 4;
            g.lineWidth = Math.max(0.6, 0.5 * m);
            g.beginPath();
            g.moveTo(zx, zy - zr); g.lineTo(zx + zr, zy); g.lineTo(zx, zy + zr); g.lineTo(zx - zr, zy); g.closePath();
            g.moveTo(zx - zr * 0.45, zy - zr * 0.35); g.lineTo(zx, zy + zr * 0.45); g.lineTo(zx + zr * 0.45, zy - zr * 0.35);
            g.stroke();
            g.restore();
        }
    }
}
const plamenK = (cas, z) => 1 + Math.sin(cas / 80 + z * 5) * 0.12;


// ---------- CHODBA (záložní kreslení, než se načtou textury) ----------
function kresliChodbu(g, posun, cas, konecZ) {
    if (texturyHotove) return kresliChodbuTextury(g, posun, cas, konecZ);
    g.fillStyle = "#000";
    g.fillRect(0, 0, W, H);
    const krok = Math.floor(posun / SEGMENT);
    const zbytek = posun - krok * SEGMENT;
    const pochodne = [];
    // od nejvzdálenějšího k nejbližšímu
    for (let k = Math.ceil(DALKA / SEGMENT); k >= 0; k--) {
        const za = Math.max(0.35, k * SEGMENT - zbytek);
        const zb = (k + 1) * SEGMENT - zbytek;
        if (za >= konecZ) continue;
        const zbb = Math.min(zb, konecZ);
        const idx = k + krok;
        const s = svetlo((za + zbb) / 2, cas);
        // strop
        quad(g, [[xL(za), yT(za)], [xL(zbb), yT(zbb)], [xR(zbb), yT(zbb)], [xR(za), yT(za)]], barva(26, 22, 30, s));
        if (idx % 4 === 0) quad(g, [[xL(za), yT(za)], [xL(Math.min(za + 0.12, zbb)), yT(Math.min(za + 0.12, zbb))], [xR(Math.min(za + 0.12, zbb)), yT(Math.min(za + 0.12, zbb))], [xR(za), yT(za)]], barva(52, 36, 24, s));
        // podlaha (dlaždice)
        quad(g, [[xL(za), yB(za)], [xL(zbb), yB(zbb)], [xR(zbb), yB(zbb)], [xR(za), yB(za)]], barva(46, 40, 50, s * (idx % 2 ? 0.85 : 1)));
        g.strokeStyle = barva(20, 16, 22, s);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(xL(za), yB(za)); g.lineTo(xR(za), yB(za));
        g.moveTo(CX, yB(za)); g.lineTo(CX, yB(zbb));
        g.stroke();
        // stěny
        for (const strana of [-1, 1]) {
            const x = strana < 0 ? xL : xR;
            const odstin = strana < 0 ? 1 : 0.85;
            quad(g, [[x(za), yT(za)], [x(zbb), yT(zbb)], [x(zbb), yB(zbb)], [x(za), yB(za)]], barva(58, 52, 66, s * odstin));
            // cihly: vodorovné spáry a svislé spáry na střídačku
            g.strokeStyle = barva(22, 18, 26, s);
            g.beginPath();
            const radky = 7;
            for (let i = 1; i < radky; i++) {
                const t = i / radky;
                const ya = yT(za) + (yB(za) - yT(za)) * t, yb2 = yT(zbb) + (yB(zbb) - yT(zbb)) * t;
                g.moveTo(x(za), ya); g.lineTo(x(zbb), yb2);
            }
            for (let i = 0; i < radky; i++) {
                if ((i + idx) % 2) continue;
                const t1 = i / radky, t2 = (i + 1) / radky;
                g.moveTo(x(za), yT(za) + (yB(za) - yT(za)) * t1);
                g.lineTo(x(za), yT(za) + (yB(za) - yT(za)) * t2);
            }
            g.stroke();
            // mech a skvrny
            if ((idx * 7 + (strana > 0 ? 3 : 0)) % 9 === 0) {
                g.fillStyle = barva(40, 60, 36, s);
                const yy = yB(za) - (yB(za) - yT(za)) * 0.18;
                g.fillRect(Math.min(x(za), x(zbb)), yy, Math.abs(x(zbb) - x(za)) * 0.6, (yB(za) - yT(za)) * 0.06);
            }
            if ((idx + (strana > 0 ? 2 : 0)) % 4 === 0 && za > 0.7) pochodne.push({ z: za + 0.05, strana });
        }
    }
    // pochodně a jejich záře
    for (const p of pochodne) {
        const x = p.strana < 0 ? xL(p.z) + 4 / p.z : xR(p.z) - 4 / p.z;
        const y = CY - 0.25 * F / p.z;
        const m = 1.6 / p.z;
        g.save();
        g.globalCompositeOperation = "lighter";
        const zare = g.createRadialGradient(x, y, 0, x, y, 60 * m);
        zare.addColorStop(0, `rgba(255,150,60,${0.35 * Math.exp(-p.z * 0.15)})`);
        zare.addColorStop(1, "rgba(255,150,60,0)");
        g.fillStyle = zare;
        g.fillRect(x - 60 * m, y - 60 * m, 120 * m, 120 * m);
        g.restore();
        g.fillStyle = "#4a3020";
        g.fillRect(x - 1.5 * m, y, 3 * m, 10 * m);
        const plamen = 1 + Math.sin(cas / 80 + p.z * 5) * 0.25;
        g.fillStyle = "#ff9a30";
        g.fillRect(x - 2.5 * m, y - 7 * m * plamen, 5 * m, 7 * m * plamen);
        g.fillStyle = "#ffe08a";
        g.fillRect(x - 1.2 * m, y - 4.5 * m * plamen, 2.4 * m, 4 * m * plamen);
    }
}

// Zeď na konci chodby (křižovatka) s průchody
function kresliKonec(g, z, volby, cas) {
    const s = svetlo(z, cas);
    if (!texturyHotove) {
        g.fillStyle = barva(52, 46, 60, s);
        g.fillRect(xL(z), yT(z), xR(z) - xL(z), yB(z) - yT(z));
        g.strokeStyle = barva(22, 18, 26, s);
        g.beginPath();
        for (let i = 1; i < 7; i++) { const y = yT(z) + (yB(z) - yT(z)) * i / 7; g.moveTo(xL(z), y); g.lineTo(xR(z), y); }
        g.stroke();
    }
    const n = volby.length;
    const sirka = (xR(z) - xL(z)) / (n + 0.6);
    volby.forEach((v, i) => {
        const x = xL(z) + sirka * (i + 0.8);
        const w = sirka * 0.62, h = (yB(z) - yT(z)) * 0.72;
        const y = yB(z) - h;
        const hloubka = g.createLinearGradient(0, y, 0, y + h);
        const tint = v.druh === "boss" ? [70, 10, 14] : v.druh === "dvere" ? [40, 18, 70] : [8, 6, 10];
        hloubka.addColorStop(0, `rgb(${tint.join(",")})`);
        hloubka.addColorStop(1, "#000");
        g.fillStyle = hloubka;
        g.beginPath();
        g.moveTo(x - w / 2, y + h);
        g.lineTo(x - w / 2, y + w / 2);
        g.arc(x, y + w / 2, w / 2, Math.PI, 0);
        g.lineTo(x + w / 2, y + h);
        g.fill();
        g.strokeStyle = barva(90, 80, 96, s);
        g.lineWidth = 2;
        g.stroke();
        g.lineWidth = 1;
        if (v.druh === "znacka" || v.druh === "zasla" || v.druh === "klam") {
            // znak VONDRLANDS nad průchodem (kosočtverec s V), u jasné značky modré pochodně
            const sila = v.druh === "znacka" ? 1 : v.druh === "zasla" ? 0.35 : 0.22;
            g.save();
            g.globalAlpha = sila;
            g.strokeStyle = v.druh === "znacka" ? "#7dd3fc" : "#c8bfa8";
            g.lineWidth = 1.2;
            const zy = y - 6, zr = Math.max(3, w * 0.16);
            if (v.druh === "klam") {
                g.beginPath();
                g.moveTo(x - zr, zy - zr * 0.6); g.lineTo(x + zr * 0.3, zy + zr * 0.5);
                g.moveTo(x - zr * 0.2, zy - zr); g.lineTo(x + zr, zy + zr * 0.2);
                g.stroke();
            } else {
                g.beginPath();
                g.moveTo(x, zy - zr); g.lineTo(x + zr, zy); g.lineTo(x, zy + zr); g.lineTo(x - zr, zy); g.closePath();
                g.moveTo(x - zr * 0.45, zy - zr * 0.35); g.lineTo(x, zy + zr * 0.45); g.lineTo(x + zr * 0.45, zy - zr * 0.35);
                g.stroke();
            }
            g.restore();
            if (v.druh === "znacka") {
                for (const strana of [-1, 1]) {
                    const tx = x + strana * (w / 2 + 3), ty = y + h * 0.25;
                    g.fillStyle = "#1a1612";
                    g.fillRect(tx - 0.6, ty, 1.2, 6);
                    g.save();
                    g.globalCompositeOperation = "lighter";
                    const pl = g.createRadialGradient(tx, ty - 2, 0, tx, ty - 2, 9);
                    pl.addColorStop(0, "rgba(200,240,255,0.95)");
                    pl.addColorStop(0.35, "rgba(80,170,255,0.7)");
                    pl.addColorStop(1, "rgba(40,90,255,0)");
                    g.fillStyle = pl;
                    g.beginPath(); g.ellipse(tx, ty - 3 - Math.sin(cas / 90 + strana) * 0.6, 2.4, 4.5, 0, 0, Math.PI * 2); g.fill();
                    const halo = g.createRadialGradient(tx, ty - 3, 0, tx, ty - 3, 9);
                    halo.addColorStop(0, `rgba(60,140,255,${0.22 + Math.sin(cas / 200) * 0.04})`);
                    halo.addColorStop(1, "rgba(60,140,255,0)");
                    g.fillStyle = halo;
                    g.beginPath(); g.arc(tx, ty - 3, 9, 0, Math.PI * 2); g.fill();
                    g.restore();
                }
            }
        }
        if (v.druh === "boss" || v.druh === "dvere") {
            const puls = 0.5 + Math.sin(cas / 300) * 0.25;
            g.save();
            g.globalCompositeOperation = "lighter";
            g.fillStyle = v.druh === "boss" ? `rgba(220,40,40,${0.25 * puls})` : `rgba(168,85,247,${0.3 * puls})`;
            g.fillRect(x - w / 2, y, w, h);
            g.restore();
        }
        // číslo průchodu
        g.fillStyle = "rgba(255,255,255,0.55)";
        g.font = "bold 10px monospace";
        g.textAlign = "center";
        g.fillText(String(i + 1), x, y - 4);
    });
}

// ---------- ODBOČKY V BOČNÍCH STĚNÁCH ----------
// o: { strana: -1 vlevo / 1 vpravo, z: vzdálenost začátku průchodu, cislo, druh: cesta / znacka / zasla / klam / dvere, hotovo }
function kresliOdbocku(g, o, cas) {
    const z0 = Math.max(0.3, o.z), z1 = o.z1 ?? z0 + 0.55;
    if (z1 <= z0 + 0.05) return;
    if (z0 >= DALKA - 1) return;
    const x = o.strana < 0 ? xL : xR;
    const vyskaPruchodu = 0.82;
    const horni = z => yB(z) - (yB(z) - yT(z)) * vyskaPruchodu;
    const s = svetlo((z0 + z1) / 2, cas);
    // tmavý otvor s náznakem chodby za ním
    const gr = g.createLinearGradient(x(z0), 0, x(z1), 0);
    const tint = o.druh === "dvere" ? "40,18,70" : o.druh === "znacka" ? "10,24,40" : "14,11,9";
    gr.addColorStop(0, `rgba(${tint},${o.hotovo ? 0.75 : 0.98})`);
    gr.addColorStop(1, "rgba(0,0,0,0.98)");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(x(z0), horni(z0)); g.lineTo(x(z1), horni(z1)); g.lineTo(x(z1), yB(z1)); g.lineTo(x(z0), yB(z0));
    g.closePath();
    g.fill();
    // podlaha boční chodby (světlejší pruh u spodku)
    g.fillStyle = `rgba(70,55,40,${0.35 * s})`;
    g.beginPath();
    g.moveTo(x(z0), yB(z0)); g.lineTo(x(z1), yB(z1));
    g.lineTo(x(z1) + (o.strana < 0 ? -1 : 1) * 4 / z1, yB(z1) - 3 / z1); g.lineTo(x(z0) + (o.strana < 0 ? -1 : 1) * 10 / z0, yB(z0) - 8 / z0);
    g.closePath(); g.fill();
    // kamenné ostění: svislé sloupky a nadpraží
    g.strokeStyle = barva(120, 104, 88, s);
    g.lineWidth = 3 / z0;
    g.beginPath();
    g.moveTo(x(z0), yB(z0)); g.lineTo(x(z0), horni(z0)); g.lineTo(x(z1), horni(z1)); g.lineTo(x(z1), yB(z1));
    g.stroke();
    g.strokeStyle = "rgba(0,0,0,0.5)";
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x(z0), horni(z0) + 2 / z0); g.lineTo(x(z1), horni(z1) + 2 / z1); g.stroke();
    // zavřené dřevěné dveře v bočním průchodu
    if (o.druh === "drevo" && dvereTex) {
        const kroky = 10;
        for (let i = 0; i < kroky; i++) {
            const za = z0 + (z1 - z0) * i / kroky, zb = z0 + (z1 - z0) * (i + 1) / kroky;
            const xa = x(za), xb = x(zb);
            g.drawImage(dvereTex, dvereTex.width * i / kroky, 0, dvereTex.width / kroky, dvereTex.height,
                Math.min(xa, xb), horni(za), Math.abs(xb - xa) + 0.3, yB(za) - horni(za));
            g.fillStyle = `rgba(6,4,9,${1 - svetloZ((za + zb) / 2)})`;
            g.fillRect(Math.min(xa, xb), horni(za), Math.abs(xb - xa) + 0.3, yB(za) - horni(za));
        }
    }
    // číslo volby nad průchodem
    const cx = (x(z0) + x(z1)) / 2, cy = (horni(z0) + horni(z1)) / 2;
    g.fillStyle = o.hotovo ? "rgba(255,255,255,0.3)" : "rgba(255,240,200,0.85)";
    g.font = `bold ${Math.round(Math.max(8, 14 / z0))}px monospace`;
    g.textAlign = "center";
    g.fillText(String(o.cislo), cx, cy - 4 / z0);
    // značky hlavní cesty
    if (o.druh === "znacka" || o.druh === "zasla" || o.druh === "klam") {
        const zr = Math.max(2.5, 5 / z0);
        const zy = cy + 8 / z0;
        g.save();
        g.globalAlpha = o.druh === "znacka" ? 1 : o.druh === "zasla" ? 0.35 : 0.22;
        g.strokeStyle = o.druh === "znacka" ? "#7dd3fc" : "#c8bfa8";
        g.lineWidth = 1.2;
        g.beginPath();
        if (o.druh === "klam") {
            g.moveTo(cx - zr, zy - zr * 0.6); g.lineTo(cx + zr * 0.3, zy + zr * 0.5);
            g.moveTo(cx - zr * 0.2, zy - zr); g.lineTo(cx + zr, zy + zr * 0.2);
        } else {
            g.moveTo(cx, zy - zr); g.lineTo(cx + zr, zy); g.lineTo(cx, zy + zr); g.lineTo(cx - zr, zy); g.closePath();
            g.moveTo(cx - zr * 0.45, zy - zr * 0.35); g.lineTo(cx, zy + zr * 0.45); g.lineTo(cx + zr * 0.45, zy - zr * 0.35);
        }
        g.stroke();
        g.restore();
        if (o.druh === "znacka") {
            for (const [zz, xx] of [[z0, x(z0)], [z1, x(z1)]]) {
                const ty = CY - 0.2 * F / zz;
                g.save();
                g.globalCompositeOperation = "lighter";
                const pl = g.createRadialGradient(xx, ty, 0, xx, ty, 10 / zz);
                pl.addColorStop(0, "rgba(200,240,255,0.95)");
                pl.addColorStop(0.35, "rgba(80,170,255,0.7)");
                pl.addColorStop(1, "rgba(40,90,255,0)");
                g.fillStyle = pl;
                g.beginPath(); g.ellipse(xx, ty - Math.sin(cas / 90 + zz) * 0.6, 3 / zz, 6 / zz, 0, 0, Math.PI * 2); g.fill();
                g.restore();
            }
        }
    }
    if (o.druh === "dvere") {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.fillStyle = `rgba(168,85,247,${0.18 + Math.sin(cas / 300) * 0.08})`;
        g.beginPath();
        g.moveTo(x(z0), horni(z0)); g.lineTo(x(z1), horni(z1)); g.lineTo(x(z1), yB(z1)); g.lineTo(x(z0), yB(z0));
        g.closePath(); g.fill();
        g.restore();
    }
}
// ---------- POHLED DO BLUDIŠTĚ ----------
const project = (X, Y, z) => [CX + X * F / z, CY - Y * F / z];
function kresliPohled(g, pv, cas, skrytBliskeDvere) {
    const bunky = pv.bunky;
    // průchody v bočních stěnách (od nejvzdálenějšího)
    for (let k = bunky.length - 1; k >= 0; k--) {
        const b = bunky[k];
        for (const [strana, typ] of [[-1, b.levo], [1, b.pravo]]) {
            if (typ === "zed") continue;
            const z0 = b.z0 + 0.32, z1 = b.z1 - 0.32;
            if (z1 < 0.35) continue;
            kresliOdbocku(g, { strana, z: z0, z1, cislo: "", druh: typ === "dvere" ? "drevo" : "cesta" }, cas);
        }
        // schody dolů v podlaze posledního políčka patra
        if (b.schody) kresliSchody(g, b, cas);
    }
    // pochodně na stěnách
    const pochodne = [];
    for (const b of bunky) {
        const zc = (b.z0 + b.z1) / 2;
        if (zc < 0.5 || zc > DALKA) continue;
        if (b.znacka) {
            const strana = b.levo === "zed" ? -1 : b.pravo === "zed" ? 1 : 0;
            if (strana) pochodne.push({ z: zc, strana, modra: true });
        } else if (b.pochoden) {
            const strana = b.pravo === "zed" ? 1 : b.levo === "zed" ? -1 : 0;
            if (strana) pochodne.push({ z: zc, strana });
        }
    }
    kresliPochodne(g, pochodne.sort((a, b) => b.z - a.z), cas);
    // tajné dveře ve slepé uličce: fialově zářící zámek na koncové zdi
    if (pv.tajneVpred && pv.konecZ < DALKA) {
        const z = pv.konecZ, [x, y] = project(0, -0.1, z);
        g.save();
        g.globalCompositeOperation = "lighter";
        const zr = g.createRadialGradient(x, y, 0, x, y, 40 / z);
        zr.addColorStop(0, `rgba(168,85,247,${0.5 + Math.sin(cas / 300) * 0.15})`);
        zr.addColorStop(1, "rgba(168,85,247,0)");
        g.fillStyle = zr;
        g.fillRect(x - 40 / z, y - 40 / z, 80 / z, 80 / z);
        g.restore();
        g.fillStyle = "#1a0f24";
        g.beginPath(); g.arc(x, y, 4 / z, 0, Math.PI * 2); g.fill();
        g.fillRect(x - 1.5 / z, y, 3 / z, 8 / z);
    }
    // dveře napříč chodbou (od nejvzdálenějších)
    for (const d of [...pv.dvere].sort((a, b) => b.z - a.z)) {
        if (d.z < 0.32 || d.z > DALKA) continue;
        if (skrytBliskeDvere && d.z < 3) continue;
        kresliDvere(g, d, cas);
    }
}
function kresliSchody(g, b, cas) {
    const z0 = Math.max(0.5, b.z0 + 0.5), z1 = b.z1 - 0.3;
    if (z1 <= z0) return;
    const sirka = 0.55;
    g.fillStyle = "rgba(0,0,0,0.85)";
    const [ax, ay] = project(-sirka, -PODLAHA, z0), [bx] = project(sirka, -PODLAHA, z0);
    const [cx, cy] = project(sirka, -PODLAHA, z1), [dx] = project(-sirka, -PODLAHA, z1);
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, ay); g.lineTo(cx, cy); g.lineTo(dx, cy); g.closePath(); g.fill();
    // schody
    for (let i = 1; i < 6; i++) {
        const z = z0 + (z1 - z0) * i / 6;
        const [l, y] = project(-sirka, -PODLAHA - 0.05 * i, z), [p2] = project(sirka, -PODLAHA, z);
        g.fillStyle = `rgba(120,100,80,${0.35 * (1 - i / 7) * svetloZ(z)})`;
        g.fillRect(l, y, p2 - l, Math.max(1, 3 / z));
    }
    g.fillStyle = `rgba(255,120,60,${0.08 + Math.sin(cas / 400) * 0.03})`;
    g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, ay); g.lineTo(cx, cy); g.lineTo(dx, cy); g.closePath(); g.fill();
}
// Dřevěné dveře v kamenném rámu napříč chodbou. otevreni 0 = zavřené, 1 = dokořán (křídla se otvírají dovnitř)
function kresliDvere(g, d, cas) {
    const z = d.z;
    const pul = 0.62, dole = -PODLAHA, rovne = 0.2, oblouk = pul;   // otvor: šířka 1.24, oblouk nahoře
    const [lx, ty] = project(-SIRKA, STROP, z), [rx, by] = project(SIRKA, -PODLAHA, z);
    // kamenný rám = zeď s otvorem
    const cesta = new Path2D();
    cesta.rect(lx, ty, rx - lx, by - ty);
    const [ox0, oy0] = project(-pul, dole, z), [ox1] = project(pul, dole, z);
    const [, oyR] = project(0, rovne, z);
    const polomer = (ox1 - ox0) / 2;
    const otvor = new Path2D();
    otvor.moveTo(ox0, oy0); otvor.lineTo(ox0, oyR); otvor.arc((ox0 + ox1) / 2, oyR, polomer, Math.PI, 0); otvor.lineTo(ox1, oy0); otvor.closePath();
    cesta.addPath(otvor);
    g.save();
    g.clip(cesta, "evenodd");
    const t = TEX.zed?.[0];
    if (t) {
        const sw = (2 * SIRKA / DELKA_ZDI) * t.v;
        g.drawImage(t.pas, mod(z * 37, 1) * t.v, 0, sw, t.v, lx, ty, rx - lx, by - ty);
    } else { g.fillStyle = "#3a332c"; g.fillRect(lx, ty, rx - lx, by - ty); }
    g.fillStyle = SADY[aktSada].ton;
    g.globalCompositeOperation = "multiply";
    g.fillRect(lx, ty, rx - lx, by - ty);
    g.globalCompositeOperation = "source-over";
    g.fillStyle = `rgba(6,4,9,${1 - svetloZ(z)})`;
    g.fillRect(lx, ty, rx - lx, by - ty);
    g.restore();
    // ostění kolem otvoru
    g.strokeStyle = `rgba(150,130,105,${svetloZ(z)})`;
    g.lineWidth = 4 / z;
    g.stroke(otvor);
    // křídla dveří
    const uhel = (d.otevreni || 0) * Math.PI * 0.55;
    for (const strana of [-1, 1]) {
        const pant = strana * pul;
        const kroky = 8;
        for (let i = 0; i < kroky; i++) {
            const u0 = i / kroky, u1 = (i + 1) / kroky;
            // bod na křídle: od pantu ke středu, otáčí se do hloubky
            const bod = u => [pant - strana * pul * u * Math.cos(uhel), z + pul * u * Math.sin(uhel)];
            const [X0, Z0] = bod(u0), [X1, Z1] = bod(u1);
            const [sx0, sy0] = project(X0, dole, Z0), [sx1, sy1] = project(X1, dole, Z1);
            const vys = Zz => {
                // výška křídla kopíruje oblouk otvoru
                return rovne;
            };
            const [, st0] = project(X0, vys(Z0) + oblouk * Math.sqrt(Math.max(0, 1 - (X0 / pul) ** 2)) * (d.otevreni ? 1 : 1), Z0);
            const [, st1] = project(X1, vys(Z1) + oblouk * Math.sqrt(Math.max(0, 1 - (X1 / pul) ** 2)), Z1);
            const x0 = Math.min(sx0, sx1), sirka = Math.abs(sx1 - sx0) + 0.4;
            const top = Math.min(st0, st1), bottom = Math.max(sy0, sy1);
            if (sirka < 0.05) continue;
            // textura: levé křídlo = levá půlka obrázku
            if (dvereTex) {
                const tw = dvereTex.width / 2;
                const tu = strana < 0 ? u0 : 1 - u1;
                g.drawImage(dvereTex, (strana < 0 ? 0 : tw) + tw * (strana < 0 ? u0 : 1 - u1), 0, tw / kroky, dvereTex.height, x0, top, sirka, bottom - top);
            } else {
                g.fillStyle = "#4a3020";
                g.fillRect(x0, top, sirka, bottom - top);
            }
            const zz = (Z0 + Z1) / 2;
            g.fillStyle = `rgba(6,4,9,${Math.min(0.95, 1 - svetloZ(zz) + (d.otevreni ? 0.15 : 0))})`;
            g.fillRect(x0, top, sirka, bottom - top);
        }
    }
    // číslo dveří nad obloukem
    const [nx, ny] = project(0, rovne + oblouk + 0.08, z);
    g.fillStyle = `rgba(233,220,192,${0.35 + 0.5 * svetloZ(z)})`;
    g.font = `bold ${Math.round(Math.max(6, 10 / z))}px monospace`;
    g.textAlign = "center";
    if (d.cislo) g.fillText(`${d.cislo}/10`, nx, ny);
}

// Číslo pro cestu rovně (hlavní chodba pokračuje dál)
function kresliRovne(g, o, cas) {
    const y = CY - 6 + Math.sin(cas / 400) * 1.5;
    g.fillStyle = "rgba(255,240,200,0.85)";
    g.font = "bold 11px monospace";
    g.textAlign = "center";
    g.fillText(`${o.cislo} ⬆`, CX, y);
    if (o.znacka === "znacka") {
        g.save();
        g.globalCompositeOperation = "lighter";
        const pl = g.createRadialGradient(CX, CY + 4, 0, CX, CY + 4, 14);
        pl.addColorStop(0, "rgba(120,190,255,0.55)");
        pl.addColorStop(1, "rgba(40,90,255,0)");
        g.fillStyle = pl;
        g.fillRect(CX - 14, CY - 10, 28, 28);
        g.restore();
    }
}

// ---------- POSTAVY A PŘEDMĚTY V CHODBĚ ----------
// Jméno a ukazatel životů nad nepřítelem (v logických pixelech, plátno je 3× ostřejší)
// jmenovky v jednom snímku (aby se nepřekrývaly – překrývající se posunou výš)
let jmenovky = [];
function ukazatelZivotu(g, n, p) {
    const bw = Math.max(34, Math.min(62, p.w * 0.75)), bx = p.x - bw / 2;
    let by = Math.max(14, p.vrsek - 9);
    for (let pokus = 0; pokus < 4; pokus++) {
        const koliduje = jmenovky.find(j => Math.abs(j.x - p.x) < (j.w + bw) / 2 + 3 && Math.abs(j.y - by) < 14);
        if (!koliduje) break;
        by = Math.max(14, koliduje.y - 15);
        if (by === 14 && pokus) break;
    }
    jmenovky.push({ x: p.x, y: by, w: bw });
    const podil = Math.max(0, Math.min(1, n.hp / n.maxhp));
    g.save();
    g.textAlign = "center";
    g.font = "bold 6.2px Arial, sans-serif";
    const stavy = `${n.omracen ? " 💫" : ""}${n.dot?.krvaceni ? " 🩸" : ""}`;
    g.fillStyle = "rgba(0,0,0,0.85)";
    g.fillText(n.nazev + stavy, p.x + 0.4, by - 2.6);
    g.fillStyle = n.vybrany ? "#ffb0a4" : "#f0e2c4";
    g.fillText(n.nazev + stavy, p.x, by - 3);
    g.fillStyle = "rgba(0,0,0,0.7)";
    g.fillRect(bx - 0.8, by - 0.8, bw + 1.6, 6.1);
    const gr = g.createLinearGradient(0, by, 0, by + 4.5);
    gr.addColorStop(0, "#e85a4c"); gr.addColorStop(0.6, "#a3191d"); gr.addColorStop(1, "#6d0b10");
    g.fillStyle = gr;
    g.fillRect(bx, by, bw * podil, 4.5);
    g.strokeStyle = n.vybrany ? "rgba(255,90,70,0.9)" : "rgba(120,90,50,0.9)";
    g.lineWidth = 0.5;
    g.strokeRect(bx - 0.5, by - 0.5, bw + 1, 5.5);
    g.font = "bold 3.9px Arial, sans-serif";
    g.fillStyle = "#fff";
    g.fillText(`${Math.ceil(n.hp)} / ${n.maxhp}`, p.x, by + 3.5);
    g.restore();
}
// Kreslená příšera (obrázek z img/kobka/prisery) s animací; vrací stejné údaje jako pixelová postava
function kresliPriseru(g, id, wx, z, vyskaSveta, { obrys, alfa = 1, bily = 0, posunY = 0, cas = 0, seme = 0, utok = 0, smrt = 1, aura = null, svetly = false }) {
    const img = obrazekPrisery(id);
    if (!img) return null;
    const info = PRISERY[id];
    const k = info.pevna ? 1 : vyskaSveta >= 1.2 ? 1.3 : vyskaSveta / 0.85;       // bossové jsou větší
    const vyska = info.vyska * k * F / z;
    const sirka = vyska * img.width / img.height;
    const a = pohybPrisery(info.pohyb, cas, seme, utok, bily, smrt);
    const x = CX + wx * F / z + a.dx * vyska;
    const zem = yB(z);
    const spodek = zem - a.nadZemi * vyska + a.dy * vyska + posunY;
    // stín na podlaze (u létajících menší a slabší)
    const vznasi = Math.min(1, a.nadZemi);
    const sw = sirka * 0.36 * (1 - vznasi * 0.45);
    g.fillStyle = `rgba(0,0,0,${0.5 * alfa * (1 - vznasi * 0.6)})`;
    g.beginPath();
    g.ellipse(x, zem - 1, sw, Math.max(1, sw * 0.2), 0, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.translate(x, spodek);
    g.rotate(a.rot);
    g.scale(a.sx, a.sy);
    g.globalAlpha = Math.max(0, Math.min(1, alfa * a.alfa));
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    // nasvícení: dál od lucerny a hlouběji v kobce je postava tmavší, teplý nádech světla
    // nepřátelé v dálce jsou dobře vidět (aby šlo zaútočit první), jen trochu ztmavlí
    const jas = Math.max(svetly ? 0.72 : 0.45, Math.min(1.05, 1.2 - z * (svetly ? 0.08 : 0.17))) * (1 - tmaPatra * 0.25) + (info.pohyb === "duch" ? 0.15 : 0);
    if ("filter" in g) g.filter = `brightness(${jas.toFixed(2)}) sepia(0.14) saturate(0.92)`;
    if (aura) {
        // aura kolem vybraného cíle (červená) nebo postavy pod myší (světlá) – pulzuje
        const puls = 1 + Math.sin(cas / 170) * 0.25;
        g.shadowColor = `rgba(${aura},0.95)`;
        g.shadowBlur = Math.max(10, vyska * 0.14 * puls);
        g.drawImage(img, -sirka / 2, -vyska, sirka, vyska);
        g.shadowBlur = Math.max(6, vyska * 0.06 * puls);
    } else if (obrys || info.zare) {
        g.shadowColor = obrys || info.zare;
        g.shadowBlur = info.zare ? Math.max(10, vyska * (0.25 + Math.sin(cas / 300) * 0.08)) : Math.max(8, vyska * 0.07);
    } else if (info.pohyb === "stin") {
        g.shadowColor = "rgba(20,10,40,0.9)";
        g.shadowBlur = Math.max(10, vyska * 0.1);
    }
    g.drawImage(img, -sirka / 2, -vyska, sirka, vyska);
    g.shadowBlur = 0;
    if ("filter" in g) g.filter = "none";
    if (bily > 0) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = bily * alfa * 0.75;
        g.drawImage(img, -sirka / 2, -vyska, sirka, vyska);
    }
    g.restore();
    return { x, y: spodek - vyska * 0.55, w: sirka, h: vyska, m: vyska / 12, vrsek: spodek - vyska, hd: true };
}

function kresliPostavu(g, jmeno, wx, z, vyskaSveta, { obrys, alfa = 1, bily = 0, posunY = 0, prebarvit = null, zalozni = null, cas = 0, seme = 0, utok = 0, smrt = 1, aura = null, svetly = false } = {}) {
    // kreslená příšera (boss podle ID, jinak podle druhu); dokud se obrázek načítá, pixelová postava
    for (const id of [jmeno, zalozni]) {
        if (id && PRISERY[id]) {
            const p = kresliPriseru(g, id, wx, z, vyskaSveta, { obrys, alfa, bily, posunY, cas, seme, utok, smrt, aura, svetly });
            if (p) return p;
        }
    }
    if (aura) obrys = `rgb(${aura})`;
    const img = obrazek(jmeno, null, prebarvit) || (zalozni && obrazek(zalozni, null, prebarvit));
    if (!img) return null;
    const vyska = vyskaSveta * F / z;
    const m = vyska / 12;
    const x = CX + wx * F / z;
    const spodek = yB(z) + posunY;
    // stín
    g.fillStyle = "rgba(0,0,0,0.45)";
    g.beginPath();
    g.ellipse(x, yB(z) - 2, 6 * m, 1.6 * m, 0, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.globalAlpha = alfa;
    g.imageSmoothingEnabled = false;
    const w = img.width * m, h = img.height * m;
    if (obrys) {
        // jemná barevná záře kolem bosse / silnějšího nepřítele
        g.shadowColor = obrys;
        g.shadowBlur = Math.max(6, m * 1.6);
        g.drawImage(img, x - w / 2, spodek - h + m, w, h);
        g.drawImage(img, x - w / 2, spodek - h + m, w, h);
        g.shadowBlur = 0;
    } else g.drawImage(img, x - w / 2, spodek - h + m, w, h);
    if (bily > 0) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = bily * alfa;
        g.drawImage(img, x - w / 2, spodek - h + m, w, h);
    }
    g.restore();
    return { x, y: spodek - h * 0.55, w, h, m, vrsek: spodek - h + m };
}

function korunaNa(g, x, y, m) {
    g.fillStyle = "#e0b040";
    g.fillRect(x - 3 * m, y, 6 * m, m);
    for (const dx of [-3, -1, 1]) g.fillRect(x + dx * m, y - m, m, m);
    g.fillRect(x + 2 * m, y - m, m, m);
}
function rohyNa(g, x, y, m) {
    g.fillStyle = "#c02040";
    g.fillRect(x - 4 * m, y, m, 2 * m);
    g.fillRect(x + 3 * m, y, m, 2 * m);
    g.fillRect(x - 5 * m, y - m, m, m);
    g.fillRect(x + 4 * m, y - m, m, m);
}

// ---------- RUCE ----------
function kresliRukaviciNa(g, x, y, m, zrcadlit, K) {
    // Kovová rukavice zezadu: předloktí rozšiřující se k okraji obrazovky, manžeta, sevřená pěst s palcem.
    // K = vzhled podle řádu (barvy plátů, manžety, řemínku a znak na pěsti)
    const s = zrcadlit ? -1 : 1;
    const X = dx => x + s * dx * m, Y = dy => y + dy * m;
    const tvar = (body, barva) => {
        g.fillStyle = barva;
        g.beginPath();
        body.forEach(([dx, dy], i) => (i ? g.lineTo : g.moveTo).call(g, X(dx), Y(dy)));
        g.closePath();
        g.fill();
    };
    // předloktí (kroužková košile pod plátem)
    tvar([[-7, 4], [7, 4], [11, 40], [-11, 40]], K.retez);
    const plat = g.createLinearGradient(X(-9), 0, X(9), 0);
    plat.addColorStop(0, K.plat[0]); plat.addColorStop(0.35, K.plat[1]); plat.addColorStop(1, K.plat[2]);
    tvar([[-6, 6], [6, 6], [9, 40], [-9, 40]], plat);
    tvar([[-5, 6], [-3.5, 6], [-5, 40], [-7.5, 40]], "rgba(230,236,244,0.3)");
    // krvavé žilkování (krvavé vrány)
    if (K.zilky) {
        g.strokeStyle = K.zilky;
        g.globalAlpha = 0.55;
        g.lineWidth = 0.35 * m;
        for (let i = 0; i < 6; i++) {
            g.beginPath();
            let px = -5 + i * 2, py = 8;
            g.moveTo(X(px), Y(py));
            for (let k = 0; k < 6; k++) { px += Math.sin(i * 3.1 + k * 1.7) * 1.2; py += 5; g.lineTo(X(px), Y(py)); }
            g.stroke();
        }
        g.globalAlpha = 1;
    }
    // překrývající se pláty předloktí (lamely)
    for (const [dy, w] of [[14, 8.4], [24, 9.2], [33, 10]]) {
        g.fillStyle = "rgba(0,0,0,0.38)";
        g.beginPath();
        g.moveTo(X(-w), Y(dy)); g.quadraticCurveTo(X(0), Y(dy - 2.2), X(w), Y(dy));
        g.lineTo(X(w), Y(dy + 0.9)); g.quadraticCurveTo(X(0), Y(dy - 1.3), X(-w), Y(dy + 0.9));
        g.closePath(); g.fill();
        g.fillStyle = "rgba(255,255,255,0.18)";
        g.beginPath();
        g.moveTo(X(-w), Y(dy + 1)); g.quadraticCurveTo(X(0), Y(dy - 1.2), X(w), Y(dy + 1));
        g.lineTo(X(w), Y(dy + 1.5)); g.quadraticCurveTo(X(0), Y(dy - 0.7), X(-w), Y(dy + 1.5));
        g.closePath(); g.fill();
    }
    g.fillStyle = K.nyty;
    for (const dx of [-5.5, 5.5]) for (const dy of [10, 20]) { g.beginPath(); g.arc(X(dx), Y(dy), 0.75 * m, 0, Math.PI * 2); g.fill(); }
    // manžeta (zvonovitá)
    g.fillStyle = K.manzeta[0];
    g.beginPath();
    g.moveTo(X(-8.5), Y(8)); g.quadraticCurveTo(X(-11), Y(4), X(-10), Y(1.5)); g.quadraticCurveTo(X(0), Y(-0.5), X(10), Y(1.5));
    g.quadraticCurveTo(X(11), Y(4), X(8.5), Y(8)); g.closePath(); g.fill();
    g.strokeStyle = K.manzeta[1]; g.lineWidth = 0.9 * m;
    g.beginPath(); g.moveTo(X(-10), Y(1.8)); g.quadraticCurveTo(X(0), Y(-0.3), X(10), Y(1.8)); g.stroke();
    // hřbet ruky – zaoblený plát
    const pest = g.createLinearGradient(X(-8), Y(-9), X(8), Y(3));
    pest.addColorStop(0, K.pest[0]);
    pest.addColorStop(1, K.pest[1]);
    g.fillStyle = pest;
    g.beginPath();
    g.moveTo(X(-8.5), Y(2)); g.quadraticCurveTo(X(-9.5), Y(-5), X(-7.5), Y(-8.5));
    g.quadraticCurveTo(X(0), Y(-10.5), X(7.5), Y(-8.5)); g.quadraticCurveTo(X(9.5), Y(-5), X(8.5), Y(2));
    g.closePath(); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.5 * m;
    g.beginPath(); g.moveTo(X(-8), Y(-3)); g.quadraticCurveTo(X(0), Y(-5), X(8), Y(-3)); g.stroke();
    // prsty: každý ze dvou článků, sevřené přes rukojeť
    for (let i = 0; i < 4; i++) {
        const fx = -6.3 + i * 4.2;
        for (const [dy, v2] of [[-12.4, 2.6], [-9.6, 2.4]]) {
            const gr = g.createLinearGradient(X(fx - 2), Y(dy), X(fx + 2), Y(dy + v2));
            gr.addColorStop(0, K.klouby); gr.addColorStop(1, K.pest[1]);
            g.fillStyle = gr;
            g.beginPath();
            g.roundRect(Math.min(X(fx - 1.95), X(fx + 1.95)), Y(dy), 3.9 * m, v2 * m, 1.2 * m);
            g.fill();
            g.fillStyle = "rgba(0,0,0,0.4)";
            g.fillRect(Math.min(X(fx - 1.9), X(fx + 1.9)), Y(dy + v2 - 0.35), 3.8 * m, 0.35 * m);
        }
    }
    // palec přes rukojeť
    const palec = g.createLinearGradient(X(-9), Y(-6), X(-1), Y(0));
    palec.addColorStop(0, K.klouby); palec.addColorStop(1, K.pest[1]);
    g.fillStyle = palec;
    g.beginPath();
    g.moveTo(X(-9), Y(-3)); g.quadraticCurveTo(X(-6), Y(-8.5), X(-1.5), Y(-6.5));
    g.quadraticCurveTo(X(0), Y(-5), X(-1.5), Y(-3.8)); g.quadraticCurveTo(X(-5), Y(-3), X(-6.5), Y(0)); g.closePath(); g.fill();
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.fillRect(Math.min(X(-8), X(8)), Y(2), 16 * m, m);
    // řádový znak na hřbetu předloktí
    if (K.znak) kresliZnakRadu(g, X(0), Y(22), m * 3.2, K.znak, K.barvaZnaku);
}

// Znaky řádů: zkřížené meče, černá růže, vrána, vševidoucí oko, věž
function kresliZnakRadu(g, x, y, r, znak, barva) {
    g.save();
    g.translate(x, y);
    g.fillStyle = barva;
    g.strokeStyle = barva;
    g.lineCap = "round";
    if (znak === "mece") {
        g.lineWidth = r * 0.16;
        for (const u of [-1, 1]) {
            g.save(); g.rotate(u * 0.7);
            g.beginPath(); g.moveTo(0, -r); g.lineTo(0, r * 0.8); g.stroke();
            g.beginPath(); g.moveTo(-r * 0.35, r * 0.45); g.lineTo(r * 0.35, r * 0.45); g.stroke();
            g.restore();
        }
    } else if (znak === "ruze") {
        for (let i = 0; i < 5; i++) {
            const a = i / 5 * Math.PI * 2;
            g.beginPath(); g.ellipse(Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35 - r * 0.2, r * 0.32, r * 0.22, a, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = "#0a0a0c";
        g.beginPath(); g.arc(0, -r * 0.2, r * 0.18, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#1a3a1a"; g.lineWidth = r * 0.1;
        g.beginPath(); g.moveTo(0, r * 0.15); g.lineTo(0, r); g.stroke();
    } else if (znak === "vrana") {
        g.beginPath();
        g.moveTo(-r, -r * 0.1); g.quadraticCurveTo(-r * 0.4, -r * 0.6, 0, -r * 0.15);
        g.quadraticCurveTo(r * 0.4, -r * 0.6, r, -r * 0.1);
        g.quadraticCurveTo(r * 0.3, r * 0.1, r * 0.12, r * 0.7);
        g.lineTo(-r * 0.12, r * 0.7);
        g.quadraticCurveTo(-r * 0.3, r * 0.1, -r, -r * 0.1);
        g.fill();
        g.fillStyle = "#c0392b";
        g.beginPath(); g.arc(r * 0.05, -r * 0.05, r * 0.07, 0, Math.PI * 2); g.fill();
    } else if (znak === "oko") {
        g.lineWidth = r * 0.12;
        g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.8, r, 0); g.quadraticCurveTo(0, r * 0.8, -r, 0); g.stroke();
        g.beginPath(); g.arc(0, 0, r * 0.28, 0, Math.PI * 2); g.fill();
    } else if (znak === "vez") {
        g.fillRect(-r * 0.4, -r * 0.5, r * 0.8, r * 1.3);
        for (const dx of [-0.4, -0.05, 0.3]) g.fillRect(dx * r, -r * 0.8, r * 0.18, r * 0.32);
    }
    g.restore();
}

// Rukavice ve vysokém rozlišení (nasvícený kov a kožené řemínky), kreslí se jen jednou pro každý řád
const rukaviceHD = {};
function skinRadu(rad) { return (RADY[rad] || RADY[VYCHOZI_RAD]).skin; }
function vytvorRukavici(m, zrcadlit, rad) {
    const K = skinRadu(rad);
    const S = SK * 1.5;
    const c = document.createElement("canvas");
    c.width = Math.ceil(28 * m * S); c.height = Math.ceil(56 * m * S);
    const og = c.getContext("2d", { willReadFrequently: true });
    const ox = 14 * m, oy = 13 * m;
    kresliRukaviciNa(og, ox * S, oy * S, m * S, zrcadlit, K);
    // kožený řemínek přes zápěstí
    og.fillStyle = K.remen;
    og.fillRect(ox * S - 9.5 * m * S, oy * S + 11 * m * S, 19 * m * S, 2.4 * m * S);
    og.fillStyle = K.prezka;
    og.fillRect(ox * S + (zrcadlit ? -6 : 4) * m * S, oy * S + 10.6 * m * S, 2.4 * m * S, 3.2 * m * S);
    const kuze = new Set([K.remen].map(x => x.toLowerCase()));
    const hex = (r, g, b) => "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
    nasvit(c, (r, gg, b) => kuze.has(hex(r, gg, b)) ? "kuze" : "kov", { zaobleni: 2, relief: 9, smerVlaken: "svisle", seed: zrcadlit ? 3 : 4, brouseni: 0.08, lesklost: 0.55 });
    // zářící runy (Vševidoucí meče) se kreslí až po nasvícení
    if (K.runy) {
        og.save();
        og.globalCompositeOperation = "lighter";
        og.strokeStyle = K.runy;
        og.shadowColor = K.runy;
        og.shadowBlur = 6 * S;
        og.lineWidth = 0.4 * m * S;
        const sx = zrcadlit ? -1 : 1;
        for (let i = 0; i < 4; i++) {
            const yy = (oy + 16 + i * 6) * S, xx = (ox + sx * (-3 + (i % 2) * 2)) * S;
            og.beginPath();
            og.moveTo(xx, yy); og.lineTo(xx + sx * 2 * m * S, yy - 1.5 * m * S); og.lineTo(xx + sx * 3 * m * S, yy + 1 * m * S);
            og.stroke();
        }
        og.restore();
    }
    return { c, ox, oy, w: c.width / S, h: c.height / S };
}
function rukavice(g, x, y, m, zrcadlit, rad) {
    const klic = `${zrcadlit}|${m}|${rad}`;
    rukaviceHD[klic] ||= vytvorRukavici(m, zrcadlit, rad);
    const r = rukaviceHD[klic];
    g.imageSmoothingEnabled = true;
    g.drawImage(r.c, x - r.ox, y - r.oy, r.w, r.h);
}
// Náhled rukavice řádu pro výběr řádu a lore (data URL)
const nahledy = {};
export function obrazekRukavice(rad) {
    if (nahledy[rad]) return nahledy[rad];
    const r = vytvorRukavici(2.2, false, rad);
    const c = document.createElement("canvas");
    c.width = 96; c.height = 96;
    const g = c.getContext("2d");
    const meritko = 96 / r.c.height * 1.6;
    g.drawImage(r.c, 48 - r.c.width * meritko / 2, 4, r.c.width * meritko, r.c.height * meritko);
    return (nahledy[rad] = c.toDataURL());
}

// Násada pochodně (dřevo s ovinutím), kreslí se jen jednou
let nasadaHD = null;
function nasadaPochodne() {
    if (nasadaHD) return nasadaHD;
    const S = SK * 2;
    const c = document.createElement("canvas");
    c.width = 14 * S; c.height = 44 * S;
    const og = c.getContext("2d", { willReadFrequently: true });
    og.fillStyle = "#6a4528";
    og.beginPath();
    og.moveTo(4 * S, 8 * S); og.lineTo(10 * S, 8 * S); og.lineTo(9 * S, 44 * S); og.lineTo(5 * S, 44 * S);
    og.fill();
    // ovinutí hadrem nasáklým smolou
    og.fillStyle = "#3a2616";
    og.beginPath(); og.roundRect(1.5 * S, 0, 11 * S, 10 * S, 3 * S); og.fill();
    og.fillStyle = "#1a120c";
    for (let i = 0; i < 4; i++) og.fillRect(1.5 * S, (1.5 + i * 2.2) * S, 11 * S, 0.7 * S);
    // železný kroužek
    og.fillStyle = "#8a8f98";
    og.fillRect(3.5 * S, 10 * S, 7 * S, 2 * S);
    nasvit(c, (r, g, b) => (Math.abs(r - b) < 20 && r > 100 ? "kov" : r < 70 ? "kuze" : "drevo"), { zaobleni: 2, relief: 6, smerVlaken: "svisle", seed: 9 });
    return (nasadaHD = c);
}

// Plamen: několik mihotavých jazyků, žhavé jádro a jiskry
function plamen(g, x, y, vel, cas, seme = 0, modra = false) {
    g.save();
    g.globalCompositeOperation = "lighter";
    const t = cas / 1000 + seme * 7.13;
    const jazyky = [[0, 1], [-0.35, 0.7], [0.35, 0.75], [0.1, 0.55]];
    for (const [k, [dx, vyska]] of jazyky.entries()) {
        const kmit = Math.sin(t * (9 + k * 2.3) + k) * 0.18 + Math.sin(t * 23 + k * 3) * 0.08;
        const h = vel * 2.3 * vyska * (1 + kmit);
        const cx = x + (dx + Math.sin(t * 7 + k) * 0.12) * vel;
        const gr = g.createRadialGradient(cx, y - h * 0.25, 0, cx, y - h * 0.3, h * 0.7);
        if (modra) {
            gr.addColorStop(0, "rgba(220,245,255,0.9)"); gr.addColorStop(0.3, "rgba(90,180,255,0.75)");
            gr.addColorStop(0.7, "rgba(40,90,230,0.35)"); gr.addColorStop(1, "rgba(20,40,200,0)");
        } else {
            gr.addColorStop(0, "rgba(255,240,190,0.9)");
            gr.addColorStop(0.3, "rgba(255,170,60,0.75)");
            gr.addColorStop(0.7, "rgba(230,70,15,0.35)");
            gr.addColorStop(1, "rgba(200,40,10,0)");
        }
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(cx - vel * 0.55, y);
        g.quadraticCurveTo(cx - vel * 0.6, y - h * 0.55, cx + Math.sin(t * 5 + k) * vel * 0.2, y - h);
        g.quadraticCurveTo(cx + vel * 0.6, y - h * 0.55, cx + vel * 0.55, y);
        g.closePath();
        g.fill();
    }
    // jádro
    const j = g.createRadialGradient(x, y - vel * 0.4, 0, x, y - vel * 0.4, vel * 0.7);
    j.addColorStop(0, "rgba(255,255,235,0.95)");
    j.addColorStop(1, "rgba(255,200,90,0)");
    g.fillStyle = j;
    g.beginPath(); g.ellipse(x, y - vel * 0.35, vel * 0.45, vel * 0.7, 0, 0, Math.PI * 2); g.fill();
    // jiskry
    for (let i = 0; i < 5; i++) {
        const f = (t * 0.9 + i * 0.37 + seme * 0.21) % 1;
        const sx = x + Math.sin(i * 12.9 + f * 6 + seme) * vel * 0.9 * f;
        const sy = y - vel * 0.8 - f * vel * 4.5;
        g.fillStyle = `rgba(255,${180 - f * 100},60,${(1 - f) * 0.9})`;
        g.fillRect(sx, sy, Math.max(0.6, vel * 0.09), Math.max(0.6, vel * 0.09));
    }
    g.restore();
}

// Lucerna v levé ruce: dřevěná rukojeť v pěsti, železný koš se sklem a plamínkem uvnitř
let lucernaHD = null;
function kostraLucerny() {
    if (lucernaHD) return lucernaHD;
    const S = SK * 2;
    const c = document.createElement("canvas");
    c.width = 30 * S; c.height = 56 * S;
    const og = c.getContext("2d", { willReadFrequently: true });
    const X = v => (v + 15) * S, Y = v => v * S;
    // rukojeť
    og.fillStyle = "#6a4528";
    og.fillRect(X(-2), Y(44), 4 * S, 12 * S);
    // podstava
    og.fillStyle = "#8a8f98";
    og.beginPath(); og.roundRect(X(-10), Y(40), 20 * S, 5 * S, 1.5 * S); og.fill();
    // svislé pruty koše
    for (const dx of [-9, -3.2, 3.2, 9]) og.fillRect(X(dx - 0.9), Y(14), 1.8 * S, 27 * S);
    // horní a dolní obruč
    og.fillRect(X(-10), Y(13), 20 * S, 2.4 * S);
    og.fillRect(X(-10), Y(37.5), 20 * S, 2.4 * S);
    // stříška a kroužek
    og.beginPath(); og.moveTo(X(-11), Y(14)); og.lineTo(X(11), Y(14)); og.lineTo(X(4), Y(5)); og.lineTo(X(-4), Y(5)); og.closePath(); og.fill();
    og.fillRect(X(-2.5), Y(2.5), 5 * S, 3 * S);
    og.lineWidth = 1.4 * S; og.strokeStyle = "#8a8f98";
    og.beginPath(); og.arc(X(0), Y(1.6), 2.2 * S, Math.PI, 0); og.stroke();
    nasvit(c, (r, g, b) => (Math.abs(r - b) < 20 && r > 100 ? "kov" : "drevo"), { zaobleni: 2, relief: 6, smerVlaken: "svisle", seed: 11, lesklost: 0.5 });
    return (lucernaHD = c);
}
function kresliLucernu(g, lx, ly, cas) {
    const mih = 1 + Math.sin(cas / 70) * 0.1 + Math.sin(cas / 31) * 0.05;
    const top = ly - 60;          // horní okraj lucerny (logické px), výška 56
    const sklo = { x: lx - 9, y: top + 15, w: 18, h: 23 };
    // záře kolem lucerny
    g.save();
    g.globalCompositeOperation = "lighter";
    const zare = g.createRadialGradient(lx, top + 28, 0, lx, top + 28, 95);
    zare.addColorStop(0, `rgba(255,170,80,${0.3 * mih})`);
    zare.addColorStop(1, "rgba(255,160,70,0)");
    g.fillStyle = zare;
    g.fillRect(lx - 95, top - 67, 190, 190);
    // rozžhavené sklo
    const sv = g.createRadialGradient(lx, top + 30, 1, lx, top + 28, 14);
    sv.addColorStop(0, `rgba(255,236,180,${0.85 * mih})`);
    sv.addColorStop(0.5, `rgba(255,170,70,${0.45 * mih})`);
    sv.addColorStop(1, "rgba(200,90,30,0.15)");
    g.fillStyle = sv;
    g.fillRect(sklo.x, sklo.y, sklo.w, sklo.h);
    g.restore();
    plamen(g, lx, top + 34, 3.2, cas, 2);
    // odlesk na skle
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.fillRect(sklo.x + 2, sklo.y + 2, 2, sklo.h - 5);
    g.imageSmoothingEnabled = true;
    g.drawImage(kostraLucerny(), lx - 15, top, 30, 56);
}

function kresliRuce(g, stav, cas) {
    // kreslené ruce (img/kobka/ruce): levá s relikvií, pravá se zbraní; jinak původní kreslené ruce
    const jdeSe = stav.faze === "chuze" || stav.pohled?.svet?.anim?.typ === "krok";
    const levaObr = obrazekLeve(stav.relikvie?.typ, stav.zbran?.typ);
    const pravaObr = pravaRuka(stav.zbran?.typ, stav.relikvie?.typ);
    const jde = stav.faze === "chuze";
    const kyv = jde ? Math.sin(cas / 140) * 3 : Math.sin(cas / 600) * 1.2;
    const kyv2 = jde ? Math.cos(cas / 140) * 2 : 0;
    const m = 2.2;
    // --- levá ruka: relikvie nebo pochodeň ---
    const lx = 78, ly = H - 34 + kyv2;
    if (levaObr) kresliLevouRuku(g, levaObr, stav, cas, H, jdeSe, W);
    else if (stav.relikvie) {
        const img = obrazekVeci(stav.relikvie);
        const puls = 0.6 + Math.sin(cas / 250) * 0.25 + (stav.animRelikvie > 0 ? 0.8 : 0);
        g.save();
        g.globalCompositeOperation = "lighter";
        const zare = g.createRadialGradient(lx, ly - 22, 0, lx, ly - 22, 40);
        zare.addColorStop(0, `rgba(240,120,255,${0.35 * puls})`);
        zare.addColorStop(1, "rgba(240,120,255,0)");
        g.fillStyle = zare;
        g.fillRect(lx - 40, ly - 62, 80, 80);
        g.restore();
        g.imageSmoothingEnabled = false;
        g.drawImage(img, lx - 16, ly - 40 - (stav.animRelikvie > 0 ? 8 : 0), 32, 32);
    } else {
        kresliLucernu(g, lx, ly, cas);
    }
    if (!levaObr) rukavice(g, lx, ly - 4, m, true, stav.rad);

    // --- pravá ruka: zbraň ---
    if (pravaObr) return kresliPravouRuku(g, pravaObr, stav, cas, W, H, jdeSe);
    const rx = W - 82, ry = H - 30 + kyv;
    const utok = stav.animUtok || 0;          // 0 → 1 (průběh seknutí)
    const svih = utok > 0 ? Math.sin(utok * Math.PI) : 0;
    const uhel = -0.38 - svih * 1.3;
    g.save();
    g.translate(rx - svih * 60, ry - svih * 30);
    g.rotate(uhel);
    if (stav.zbran) {
        const img = obrazekZbraneHD(stav.zbran);
        const mm = 2.6;
        if (stav.zbran.uroven >= 4) {
            g.shadowColor = ["", "", "", "", "#c084fc", "#fbbf24", "#f87171"][stav.zbran.uroven];
            g.shadowBlur = 10;
        }
        g.imageSmoothingEnabled = true;
        // držíme zbraň za rukojeť (spodek obrázku)
        g.drawImage(img, -12 * mm, -56 * mm, 24 * mm, 64 * mm);
        g.shadowBlur = 0;
    }
    g.restore();
    rukavice(g, rx - svih * 60, ry - svih * 30 + 4, m, false, stav.rad);
}

// ---------- CELÁ SCÉNA ----------
/**
 * stav: { faze, posun, volby, objekt, nepratele[], zbran, relikvie, animUtok, animRelikvie,
 *         zasahHrac (červený záblesk), leceni (zelený), texty[] }
 * Vrací polohy nepřátel na obrazovce (pro klikání a slabá místa).
 */
export function kresliScenu(g, stav, cas) {
    if (!nacitani) { nacitani = true; nactiTextury(); }
    g.setTransform(SK, 0, 0, SK, 0, 0);
    const pv = stav.pohled;
    // 3D bludiště (když běží); 2D plátno je pak průhledná vrstva nad ním
    const vysledek3D = svet3D && pv?.svet ? svet3D.kresli(pv, stav, cas) : false;
    posledni3D = !!vysledek3D;
    // ve 3D je před hráčem jen tolik místa, kolik je volno do zdi – postavy se posunou blíž
    volno3D = vysledek3D ? vysledek3D.volno : 99;
    if (!posledni3D) svet3D?.skryj();
    if (posledni3D) g.clearRect(0, 0, W, H);
    g.save();
    if (stav.otres > 0) g.translate((Math.random() - 0.5) * 6 * stav.otres, (Math.random() - 0.5) * 6 * stav.otres);
    tmaPatra = Math.min(1, ((pv?.patro || 1) - 1) / 110);
    if (!posledni3D) {
        zvolSadu(sadaPatra(pv?.patro || 1));
        // zeď na konci jen když jsou průchody na konci chodby (brána bosse, schody); odbočky jsou v bočních stěnách
        const konecZ = pv ? Math.min(pv.konecZ, DALKA) : stav.faze === "krizovatka" && stav.volby?.length ? 3 : DALKA;
        if (pv && texturyHotove) {
            kresliChodbuTextury(g, stav.posun, cas, konecZ, pv.bunky);
            kresliPohled(g, pv, cas, ["souboj", "udalost", "obchod", "odmena"].includes(stav.faze));
        } else kresliChodbu(g, stav.posun, cas, konecZ);
        if (stav.faze === "krizovatka" && stav.volby?.length) kresliKonec(g, 3, stav.volby, cas);
        for (const o of stav.odbocky || []) kresliOdbocku(g, o, cas);
        if (stav.rovne) kresliRovne(g, stav.rovne, cas);
    }
    // při otáčení ve 3D postava / předmět před hráčem na chvíli zmizí (otáčí se celý svět)
    const otaciSe = posledni3D && pv.svet.anim && pv.svet.anim.typ !== "krok";

    // v průzkumu: skupiny nepřátel a předměty v chodbě před hráčem (od nejvzdálenějších)
    if (!stav.nepratele?.length && pv?.vzdalene?.length && !otaciSe) {
        for (const o of [...pv.vzdalene].sort((a, b) => b.z - a.z)) {
            if (o.z < 0.9) continue;
            if (o.predmet) {
                kresliPostavu(g, o.typ, 0.15, o.z, o.typ === "truhla" ? 0.7 : 0.6, { zalozni: o.typ, cas, svetly: true,
                    posunY: o.typ === "klic" || o.typ.startsWith("kamen") ? Math.sin(cas / 300) * 3 - 4 : 0 });
                continue;
            }
            const n = o.druhy.length;
            o.druhy.forEach((druh, i) => {
                // skupina stojí v řadě napříč chodbou, prostřední o kousek dál
                const wx = (i - (n - 1) / 2) * (n > 2 ? 0.5 : 0.62);
                const z = o.z + (n > 2 && (i === 1 || i === 2) ? 0.35 : 0);
                kresliPostavu(g, druh, wx, z, 0.85, { zalozni: druh, cas, seme: i + o.c, svetly: true,
                    posunY: Math.sin(cas / 380 + i) * 0.6, obrys: "rgba(255,90,50,0.55)" });
            });
        }
    }

    const polohy = [];
    jmenovky = [];
    if (stav.nepratele?.length) {
        // rozmístění jen pro viditelné (živé a právě umírající); polohy se vrací podle pořadí v souboji
        const vsichni = stav.nepratele;
        const viditelni = vsichni.map((n, idx) => idx).filter(idx => vsichni[idx].hp > 0 || (vsichni[idx].animSmrt ?? 0) > 0);
        const zivi = viditelni.map(idx => vsichni[idx]);
        for (let idx = 0; idx < vsichni.length; idx++) polohy[idx] = null;
        const poradiKresleni = zivi.length >= 4 ? [1, 2, 0, 3].filter(i => i < zivi.length).concat(zivi.map((_, i) => i).slice(4)) : zivi.map((_, i) => i);
        poradiKresleni.forEach(i => {
            const n = zivi[i];
            const puvodni = viditelni[i];
            const pocet = Math.min(4, zivi.length);
            // 1–3 nepřátelé v řadě, 4 do oblouku (prostřední dva o krok dál)
            const dveRady = pocet >= 4;
            const rozestup = zivi.some(x => x.boss) ? 1.25 : pocet === 3 ? 0.74 : 0.95;
            const wx = dveRady ? [-0.8, -0.3, 0.3, 0.8, 0][Math.min(i, 4)] : (i - (pocet - 1) / 2) * rozestup;
            const boss = !!n.boss;
            const dech = Math.sin(cas / 380 + i) * 0.6;
            const utok = n.animUtok > 0 ? Math.sin(n.animUtok * Math.PI) : 0;
            const hloubkaK = Math.min(1, Math.max(0.45, (volno3D - 0.35) / 3.4));
            const z = ((dveRady ? [2.2, 2.85, 2.85, 2.2, 3.3][Math.min(i, 4)] : (boss ? 2.05 : 1.85) + (pocet - 1) * 0.25) - utok * 0.7) * hloubkaK;
            // obrys podle varianty (červená je vyhrazená pro auru vybraného cíle)
            const obrys = boss ? (n.faze >= 2 ? "#ff4a14" : "#e0b040") : n.varianta === "killer" ? "#a8551a" : n.varianta === "demon" ? "#8b2fc9" : null;
            const alfa = n.hp <= 0 ? Math.max(0, n.animSmrt ?? 0) : n.klon ? 0.7 : 1;
            if (alfa <= 0) { polohy[puvodni] = null; return; }
            // červená aura = cíl útoku, světlá = nepřítel pod myší
            // boss nabíjející drtivý úder svítí zlatě (varování), jinak červená = cíl, světlá = pod myší
            const aura = n.hp > 0 && n.nabiti ? "255,190,40" : n.hp > 0 && n.vybrany ? "255,40,30" : n.hp > 0 && stav.najeto === puvodni ? "255,225,170" : null;
            const p = kresliPostavu(g, n.sprite, wx, z, boss ? (n.faze >= 2 ? 1.3 : 1.25) : 0.85, {
                obrys, alfa, aura, bily: n.animZasah > 0 ? n.animZasah : 0, posunY: dech + (n.hp <= 0 ? (1 - alfa) * 20 : 0),
                zalozni: n.druh, cas, seme: i + (n.id ? String(n.id).length : 0), utok: n.animUtok || 0, smrt: n.hp <= 0 ? alfa : 1
            });
            if (p) {
                // koruna a rohy jen u pixelových postav (kreslené příšery je mají v obrázku / svítí)
                if (!p.hd && boss) korunaNa(g, p.x, p.vrsek + p.m, p.m * 0.8);
                else if (!p.hd && n.varianta === "demon") rohyNa(g, p.x, p.vrsek + p.m, p.m * 0.6);
                if (n.hp > 0 && alfa > 0.5) ukazatelZivotu(g, n, p);
                if (n.naTahu) {
                    g.fillStyle = "#e0b040";
                    g.beginPath();
                    g.moveTo(p.x - 4, p.vrsek - 26); g.lineTo(p.x + 4, p.vrsek - 26); g.lineTo(p.x, p.vrsek - 20);
                    g.fill();
                }
            }
            polohy[puvodni] = p;
        });
    } else if (stav.objekt && !otaciSe) {
        const o = stav.objekt;
        if (o.typ === "obchodnik") {
            const p = kresliPostavu(g, "obchodnik", 0.15, Math.min(2.2, Math.max(1.7, volno3D - 0.2)), 0.9);
            // lucerna
            g.save();
            g.globalCompositeOperation = "lighter";
            const zare = g.createRadialGradient(p.x - 30, p.y, 0, p.x - 30, p.y, 70);
            zare.addColorStop(0, "rgba(255,200,100,0.35)");
            zare.addColorStop(1, "rgba(255,200,100,0)");
            g.fillStyle = zare;
            g.fillRect(p.x - 100, p.y - 70, 140, 140);
            g.restore();
            g.fillStyle = "#e0b040";
            g.fillRect(p.x - 34, p.y - 4, 7, 9);
            // pult se zbožím
            const z = Math.min(1.8, Math.max(1.5, volno3D - 0.35));
            g.fillStyle = "#5a3a22";
            g.fillRect(xL(z) + 40, yB(z) - 18, 70, 18);
            g.fillStyle = "#3a2414";
            g.fillRect(xL(z) + 40, yB(z) - 18, 70, 3);
            for (let i = 0; i < 4; i++) {
                g.fillStyle = Object.values(BARVY_KAMENU)[i];
                g.fillRect(xL(z) + 48 + i * 15, yB(z) - 24, 7, 7);
            }
        } else {
            const idObjektu = o.typ === "kamen" && o.druh ? `kamen-${o.druh}` : o.typ;
            kresliPostavu(g, idObjektu, 0, Math.min(1.9, Math.max(1.35, volno3D - 0.2)), o.typ === "dvere" ? 1.3 : o.typ.startsWith("rytir") || o.typ === "cerny-rytir" ? 1.1 : o.typ === "oltar" || o.typ === "studna" ? 1 : o.typ === "truhla" || o.typ === "kniha" ? 0.7 : 0.6, { prebarvit: o.barva || null, zalozni: o.typ, cas, posunY: o.typ === "klic" || o.typ === "kamen" ? Math.sin(cas / 300) * 3 - 4 : 0 });
        }
    }

    kresliRuce(g, stav, cas);

    // záblesky: zásah, léčení
    if (stav.zasahHrac > 0) { g.fillStyle = `rgba(200,20,20,${stav.zasahHrac * 0.45})`; g.fillRect(0, 0, W, H); }
    if (stav.leceni > 0) { g.fillStyle = `rgba(40,200,90,${stav.leceni * 0.3})`; g.fillRect(0, 0, W, H); }
    // vinětace
    const vin = g.createRadialGradient(CX, CY + 10, 60, CX, CY + 10, 260);
    vin.addColorStop(0, "rgba(0,0,0,0)");
    vin.addColorStop(1, "rgba(0,0,0,0.75)");
    g.fillStyle = vin;
    g.fillRect(0, 0, W, H);
    // prach ve vzduchu
    g.fillStyle = "rgba(255,220,180,0.25)";
    for (let i = 0; i < 14; i++) {
        const x = (i * 97 + cas * 0.006 * (1 + (i % 3))) % W;
        const y = (i * 53 + Math.sin(cas / 900 + i) * 12) % H;
        g.fillRect(x, y, 1, 1);
    }
    // plovoucí texty
    g.textAlign = "center";
    for (const t of stav.texty) {
        g.globalAlpha = Math.max(0, Math.min(1, t.zivot * 1.6));
        g.font = `bold ${t.velky ? 14 : 11}px monospace`;
        g.fillStyle = "#000";
        g.fillText(t.t, t.x + 1, t.y + 1);
        g.fillStyle = t.barva;
        g.fillText(t.t, t.x, t.y);
    }
    g.globalAlpha = 1;
    // drtivý úder bosse: červený záblesk po okrajích obrazu
    if ((stav.cervena || 0) > 0) {
        const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
        vg.addColorStop(0, "rgba(160,0,0,0)");
        vg.addColorStop(1, `rgba(170,10,10,${0.6 * stav.cervena})`);
        g.fillStyle = vg;
        g.fillRect(0, 0, W, H);
    }
    // hlášky souboje: lišta vlevo nahoře, nejnovější dole
    (stav.hlasky || []).forEach((h, i) => {
        const a = Math.max(0, Math.min(1, h.zivot * 2, (2.6 - h.zivot) * 6));
        const y = 22 + i * 15;
        g.globalAlpha = a;
        g.font = "bold 9px Georgia, serif";
        const w = g.measureText(h.t).width + 16;
        const x = 8 - (1 - Math.min(1, (2.6 - h.zivot) * 5)) * 20;
        const gr = g.createLinearGradient(x, 0, x + w + 20, 0);
        gr.addColorStop(0, "rgba(10,6,4,0.85)"); gr.addColorStop(0.75, "rgba(10,6,4,0.6)"); gr.addColorStop(1, "rgba(10,6,4,0)");
        g.fillStyle = gr;
        g.fillRect(x, y - 9, w + 20, 13);
        g.fillStyle = h.barva;
        g.fillRect(x, y - 9, 2, 13);
        g.textAlign = "left";
        g.fillText(h.t, x + 8, y + 0.5);
    });
    g.globalAlpha = 1;
    g.textAlign = "center";
    g.restore();
    if (stav.oznameni) kresliOznameni(g, stav.oznameni, cas);
    return polohy;
}

// Oznámení nového prostředí (každých 10 pater): velký nápis, který se rozsvítí a zase zmizí
function kresliOznameni(g, o, cas) {
    if (o.od == null) o.od = cas;
    const t = (cas - o.od) / 1000;      // cas je v milisekundách
    if (t > 4.2) return;
    const a = Math.min(1, t / 0.6, (4.2 - t) / 1.2);
    g.save();
    g.globalAlpha = a;
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(0,0,0,0)"); grad.addColorStop(0.5, "rgba(0,0,0,0.65)"); grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 44, W, 50);
    g.textAlign = "center";
    g.fillStyle = "#c9b48a";
    g.font = "600 7px Georgia, serif";
    g.fillText(o.horni || "", W / 2, 58);
    g.fillStyle = "#f3e2b8";
    g.shadowColor = "rgba(255,180,90,0.8)"; g.shadowBlur = 8;
    g.font = "700 17px Georgia, serif";
    g.fillText(o.text, W / 2, 80);
    g.restore();
}
