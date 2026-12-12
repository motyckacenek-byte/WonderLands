// ==========================================
// KOBKA – scéna z první osoby
// Chodba v perspektivě s pochodněmi, nepřátelé před hráčem,
// dole ruce: v pravé zbraň, v levé relikvie (nebo pochodeň).
// ==========================================

import { obrazek, BARVY_KAMENU } from "./sprity.js";
import { obrazekVeci } from "./vzhled.js";

export const W = 400, H = 225;
// Plátno má 3× vyšší rozlišení než logické souřadnice – textury jsou ostré, postavy zůstávají pixelové.
export const SK = 3;
const CX = 200, CY = 98, F = 150;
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
const TEX = {};
let nacitani = false;
let texturyHotove = false;
function nactiTextury() {
    const jmena = ["zed", "podlaha", "strop"];
    let zbyva = jmena.length;
    for (const j of jmena) {
        const img = new Image();
        img.onload = () => {
            TEX[j] = pripravTexturu(img);
            if (--zbyva === 0) texturyHotove = true;
        };
        img.src = new URL(`../../img/kobka/${j}.jpg`, import.meta.url).href;
    }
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
const mapyTmy = {};
function mapaTmy(konecZ) {
    if (mapyTmy[konecZ]) return mapyTmy[konecZ];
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
            const sv = zz => 0.05 + 0.95 * Math.exp(-Math.max(0, zz - 0.8) * 0.42);
            if (z >= konecZ) a = konecZ < DALKA ? 1 - sv(konecZ) : 1;
            else a = 1 - sv(z);
            const i = (py * c.width + px) * 4;
            d[i] = 6; d[i + 1] = 4; d[i + 2] = 9;
            d[i + 3] = Math.round(Math.min(1, a) * 255);
        }
    }
    cg.putImageData(data, 0, 0);
    return (mapyTmy[konecZ] = c);
}

function kresliChodbuTextury(g, posun, cas, konecZ) {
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
    g.fillStyle = "rgb(255,212,168)";
    g.fillRect(0, 0, W, H);
    g.restore();
    // tma podle vzdálenosti + mihotání
    g.save();
    g.globalAlpha = 0.93 + Math.sin(cas / 110) * 0.04 + Math.sin(cas / 47) * 0.02;
    g.drawImage(mapaTmy(konecZ), 0, 0, W, H);
    g.restore();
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
        const x = p.strana < 0 ? xL(p.z) + 4 / p.z : xR(p.z) - 4 / p.z;
        const y = CY - 0.25 * F / p.z;
        const m = 1.6 / p.z;
        const plamen = 1 + Math.sin(cas / 80 + p.z * 5) * 0.2 + Math.sin(cas / 33 + p.z) * 0.08;
        // světlo na zdi a podlaze
        g.save();
        g.globalCompositeOperation = "lighter";
        const sila = 0.42 * Math.exp(-p.z * 0.14) * plamen;
        const zare = g.createRadialGradient(x, y, 0, x, y, 75 * m);
        zare.addColorStop(0, `rgba(255,150,60,${sila})`);
        zare.addColorStop(0.4, `rgba(255,110,40,${sila * 0.35})`);
        zare.addColorStop(1, "rgba(255,100,40,0)");
        g.fillStyle = zare;
        g.fillRect(x - 75 * m, y - 75 * m, 150 * m, 150 * m);
        g.restore();
        // železný držák
        g.fillStyle = "#1c1816";
        g.fillRect(x - 0.6 * m, y + 2 * m, 1.2 * m, 9 * m);
        g.fillRect(x - 2.2 * m, y + 1 * m, 4.4 * m, 1.4 * m);
        g.fillStyle = "#5a3a22";
        g.fillRect(x - 1.3 * m, y - 1 * m, 2.6 * m, 4 * m);
        // plamen
        const pl = g.createRadialGradient(x, y - 3 * m, 0, x, y - 3 * m, 6 * m * plamen);
        pl.addColorStop(0, "rgba(255,250,210,1)");
        pl.addColorStop(0.35, "rgba(255,190,70,0.95)");
        pl.addColorStop(0.7, "rgba(255,90,20,0.6)");
        pl.addColorStop(1, "rgba(255,60,10,0)");
        g.save();
        g.globalCompositeOperation = "lighter";
        g.fillStyle = pl;
        g.beginPath();
        g.ellipse(x, y - 4 * m * plamen, 3 * m, 6 * m * plamen, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
    }
}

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

// ---------- POSTAVY A PŘEDMĚTY V CHODBĚ ----------
function kresliPostavu(g, jmeno, wx, z, vyskaSveta, { obrys, alfa = 1, bily = 0, posunY = 0, prebarvit = null } = {}) {
    const img = obrazek(jmeno, null, prebarvit);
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
function rukavice(g, x, y, m, zrcadlit) {
    // Kovová rukavice zezadu: předloktí rozšiřující se k okraji obrazovky, manžeta, sevřená pěst s palcem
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
    tvar([[-7, 4], [7, 4], [11, 40], [-11, 40]], "#2c2f37");
    const plat = g.createLinearGradient(X(-9), 0, X(9), 0);
    plat.addColorStop(0, "#9aa2ad"); plat.addColorStop(0.35, "#6b727e"); plat.addColorStop(1, "#30343c");
    tvar([[-6, 6], [6, 6], [9, 40], [-9, 40]], plat);
    tvar([[-5, 6], [-3.5, 6], [-5, 40], [-7.5, 40]], "rgba(230,236,244,0.35)");
    // nýty a lem plátů
    g.fillStyle = "rgba(0,0,0,0.35)";
    for (const dy of [16, 28]) g.fillRect(Math.min(X(-8), X(8)), Y(dy), 16 * m, 0.7 * m);
    g.fillStyle = "#c9a24a";
    for (const dx of [-5, 5]) { g.beginPath(); g.arc(X(dx), Y(13), 0.9 * m, 0, Math.PI * 2); g.fill(); }
    // manžeta
    tvar([[-9, 2], [9, 2], [10, 9], [-10, 9]], "#3c414b");
    tvar([[-9, 2], [9, 2], [9, 4], [-9, 4]], "#a9b1bc");
    // pěst
    const pest = g.createLinearGradient(X(-8), Y(-10), X(8), Y(3));
    pest.addColorStop(0, "#b8c0cb");
    pest.addColorStop(1, "#5b626e");
    g.fillStyle = pest;
    g.beginPath();
    g.roundRect(Math.min(X(-8), X(8)), Y(-10), 16 * m, 13 * m, 3 * m);
    g.fill();
    // klouby prstů
    for (let i = 0; i < 4; i++) {
        g.fillStyle = "#d3dae3";
        g.beginPath();
        g.roundRect(Math.min(X(-7 + i * 3.6), X(-7 + i * 3.6 + 3)), Y(-11), 3 * m, 3 * m, m);
        g.fill();
        g.fillStyle = "#3c414b";
        g.fillRect(Math.min(X(-7 + i * 3.6), X(-7 + i * 3.6 + 3)), Y(-6), 3 * m, 0.6 * m);
    }
    // palec přes rukojeť
    tvar([[-8, -4], [-3, -7], [-1, -5], [-6, -1]], "#8e96a2");
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.fillRect(Math.min(X(-8), X(8)), Y(2), 16 * m, m);
}

function kresliRuce(g, stav, cas) {
    const jde = stav.faze === "chuze";
    const kyv = jde ? Math.sin(cas / 140) * 3 : Math.sin(cas / 600) * 1.2;
    const kyv2 = jde ? Math.cos(cas / 140) * 2 : 0;
    const m = 2.2;
    // --- levá ruka: relikvie nebo pochodeň ---
    const lx = 78, ly = H - 34 + kyv2;
    if (stav.relikvie) {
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
        // pochodeň
        g.fillStyle = "#4a3020";
        g.fillRect(lx - 3, ly - 38, 6, 34);
        const plamen = 1 + Math.sin(cas / 70) * 0.2 + Math.sin(cas / 31) * 0.1;
        g.save();
        g.globalCompositeOperation = "lighter";
        const zare = g.createRadialGradient(lx, ly - 46, 0, lx, ly - 46, 90);
        zare.addColorStop(0, "rgba(255,160,70,0.35)");
        zare.addColorStop(1, "rgba(255,160,70,0)");
        g.fillStyle = zare;
        g.fillRect(lx - 90, ly - 136, 180, 180);
        g.restore();
        // ovinutí hlavice pochodně
        g.fillStyle = "#2a1a10";
        g.fillRect(lx - 5, ly - 42, 10, 6);
        g.fillStyle = "#6a4426";
        g.fillRect(lx - 5, ly - 40, 10, 1.2);
        // plamen
        const pl = g.createRadialGradient(lx, ly - 50, 0, lx, ly - 50, 16 * plamen);
        pl.addColorStop(0, "rgba(255,252,220,1)");
        pl.addColorStop(0.3, "rgba(255,200,80,0.95)");
        pl.addColorStop(0.65, "rgba(255,100,20,0.55)");
        pl.addColorStop(1, "rgba(255,60,10,0)");
        g.save();
        g.globalCompositeOperation = "lighter";
        g.fillStyle = pl;
        g.beginPath();
        g.ellipse(lx + Math.sin(cas / 90) * 1.2, ly - 52 * plamen + 6, 8, 16 * plamen, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
    }
    rukavice(g, lx, ly - 4, m, true);

    // --- pravá ruka: zbraň ---
    const rx = W - 82, ry = H - 30 + kyv;
    const utok = stav.animUtok || 0;          // 0 → 1 (průběh seknutí)
    const svih = utok > 0 ? Math.sin(utok * Math.PI) : 0;
    const uhel = -0.38 - svih * 1.3;
    g.save();
    g.translate(rx - svih * 60, ry - svih * 30);
    g.rotate(uhel);
    if (stav.zbran) {
        const img = obrazekVeci(stav.zbran);
        const mm = 2.6;
        if (stav.zbran.uroven >= 4) {
            g.shadowColor = ["", "", "", "", "#c084fc", "#fbbf24", "#f87171"][stav.zbran.uroven];
            g.shadowBlur = 10;
        }
        g.imageSmoothingEnabled = false;
        // držíme zbraň za rukojeť (spodek obrázku)
        g.drawImage(img, -12 * mm, -56 * mm, 24 * mm, 64 * mm);
        g.shadowBlur = 0;
    }
    g.restore();
    rukavice(g, rx - svih * 60, ry - svih * 30 + 4, m, false);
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
    g.save();
    if (stav.otres > 0) g.translate((Math.random() - 0.5) * 6 * stav.otres, (Math.random() - 0.5) * 6 * stav.otres);
    const konecZ = stav.faze === "krizovatka" ? 3 : DALKA;
    kresliChodbu(g, stav.posun, cas, konecZ);
    if (stav.faze === "krizovatka" && stav.volby) kresliKonec(g, 3, stav.volby, cas);

    const polohy = [];
    if (stav.nepratele?.length) {
        const zivi = stav.nepratele;
        zivi.forEach((n, i) => {
            const pocet = zivi.length;
            const rozestup = zivi.some(x => x.boss) ? 1.25 : 0.9;
            const wx = (i - (pocet - 1) / 2) * rozestup;
            const boss = !!n.boss;
            const dech = Math.sin(cas / 380 + i) * 0.6;
            const utok = n.animUtok > 0 ? Math.sin(n.animUtok * Math.PI) : 0;
            const z = (boss ? 2.4 : 2.1) + (pocet - 1) * 0.3 - utok * 0.7;
            const obrys = boss ? "#e0b040" : n.varianta === "killer" ? "#d22" : n.varianta === "demon" ? "#8b2fc9" : null;
            const alfa = n.hp <= 0 ? Math.max(0, n.animSmrt ?? 0) : n.klon ? 0.7 : 1;
            if (alfa <= 0) { polohy.push(null); return; }
            const p = kresliPostavu(g, n.sprite, wx, z, boss ? 1.25 : 0.85, {
                obrys, alfa, bily: n.animZasah > 0 ? n.animZasah : 0, posunY: dech + (n.hp <= 0 ? (1 - alfa) * 20 : 0)
            });
            if (p) {
                if (boss) korunaNa(g, p.x, p.vrsek + p.m, p.m * 0.8);
                else if (n.varianta === "demon") rohyNa(g, p.x, p.vrsek + p.m, p.m * 0.6);
                if (n.naTahu) {
                    g.fillStyle = "#e0b040";
                    g.beginPath();
                    g.moveTo(p.x - 5, p.vrsek - 12); g.lineTo(p.x + 5, p.vrsek - 12); g.lineTo(p.x, p.vrsek - 5);
                    g.fill();
                }
                if (n.vybrany && n.hp > 0) {
                    g.strokeStyle = "rgba(224,176,64,0.8)";
                    g.setLineDash([3, 3]);
                    g.strokeRect(p.x - p.w / 2, p.vrsek - 2, p.w, p.h);
                    g.setLineDash([]);
                }
            }
            polohy.push(p);
        });
    } else if (stav.objekt) {
        const o = stav.objekt;
        if (o.typ === "obchodnik") {
            const p = kresliPostavu(g, "obchodnik", 0.15, 2.2, 0.9);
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
            const z = 1.8;
            g.fillStyle = "#5a3a22";
            g.fillRect(xL(z) + 40, yB(z) - 18, 70, 18);
            g.fillStyle = "#3a2414";
            g.fillRect(xL(z) + 40, yB(z) - 18, 70, 3);
            for (let i = 0; i < 4; i++) {
                g.fillStyle = Object.values(BARVY_KAMENU)[i];
                g.fillRect(xL(z) + 48 + i * 15, yB(z) - 24, 7, 7);
            }
        } else {
            kresliPostavu(g, o.typ, 0, 1.9, o.typ === "dvere" ? 1.3 : o.typ === "truhla" ? 0.7 : 0.6, { prebarvit: o.barva || null, posunY: o.typ === "klic" || o.typ === "kamen" ? Math.sin(cas / 300) * 3 - 4 : 0 });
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
    g.restore();
    return polohy;
}
