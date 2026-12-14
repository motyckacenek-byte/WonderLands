// ==========================================
// KOBKA – kreslené ruce z první osoby
//
// Levá ruka drží relikvii (vlevo dole), pravá zbraň (vpravo dole), každá zvlášť:
//   img/kobka/ruce/leva/<relikvie>.webp          – levá ruka s relikvií (prazdna = bez relikvie)
//   img/kobka/ruce/prava/<zbraň>/<relikvie>.webp – pravá ruka se zbraní ve variantě k relikvii
// Když obrázek chybí (zbraň bez obrázku), kreslí se původní ruka ze scena.js.
// Animace: dýchání, chůze, útok podle dovednosti/zbraně (bod, sek, drtivý úder, dvojitý úder),
// silnější výpad při prvním úderu, postoje Kryt / Úskok / Pokřik, použití relikvie a synergie,
// otřes při zásahu, odhození rukou po drtivém úderu bosse a úlek při přepadení.
// Seznam obrázků a 247 kombinací je v kombinace.js.
// ==========================================

import { HOTOVO, LEVA_KE_ZBRANI, RUKAVICE, stavKombinace } from "./kombinace.js";

// druh pohybu při útoku – podle dovednosti, jinak podle zbraně
const BOD = ["dyka", "rapir", "kopi", "halapartna"];
const DRTIVE = ["palcat", "kladivo", "remdih"];
const DOVEDNOST_POHYB = {
    bodnuti: "bod", vypad: "bod", pruraz: "bod", slabina: "bod",
    sek: "sek", "krvavy-rez": "sek", "siroky-sek": "sek", zametani: "sek", rozmach: "sek",
    drtivy: "drtive", omraceni: "drtive", mocny: "drtive", "otres-zeme": "drtive",
    dvojity: "dvojity"
};
export const druhUtoku = (typ, dovednost) => DOVEDNOST_POHYB[dovednost] || (BOD.includes(typ) ? "bod" : DRTIVE.includes(typ) ? "drtive" : "sek");

// barva záře relikvie (světlo, stopa úderu)
export const BARVA_RELIKVIE = {
    zivot: "255,140,60", rychlost: "240,210,130", ohen: "255,110,30", krvaceni: "255,220,120", otrava: "140,210,80",
    kyselina: "180,230,70", autokryt: "100,190,255", lifesteal: "255,50,80", hrom: "150,170,255", led: "160,225,255",
    trn: "200,70,60", krev: "255,40,50", stin: "140,110,200", zlato: "255,210,70", lebka: "100,255,140",
    roh: "240,190,120", "cerna-ruze": "170,100,200", "krvavy-koral": "255,60,70", mapa: "240,190,100"
};

const obrazky = {};
function nacti(cesta) {
    let o = obrazky[cesta];
    if (!o) {
        o = obrazky[cesta] = { img: new Image(), stav: "nacita" };
        o.img.decoding = "async";
        o.img.onload = () => { o.stav = "ok"; };
        o.img.onerror = () => { o.stav = "chyba"; };
        o.img.src = new URL(`../../img/kobka/ruce/${cesta}.webp`, import.meta.url).href;
    }
    return o.stav === "ok" ? o.img : null;
}
// levé ruce: všechny relikvie + prázdná
const LEVE = ["zivot", "rychlost", "ohen", "krvaceni", "otrava", "kyselina", "autokryt", "lifesteal",
    "hrom", "led", "trn", "krev", "stin", "zlato", "lebka", "roh", "cerna-ruze", "krvavy-koral", "mapa", "prazdna"];
// Obrázky vyříznuté z celé kompozice (obě ruce na jednom obrázku 16:9) jsou vyšší než 400 px
// a kreslí se v měřítku kompozice (její šířka 1546 px = šířka scény), zmenšené na 80 %.
const SIRKA_KOMPOZICE = 1546;
const MERITKO_KOMPOZICE = 0.72;  // menší než na obrázku, ať ruce a zbraně nezakrývají nepřátele
const vyskaRuky = (img, W, vychozi) => (img.height > 400 ? img.height * W / SIRKA_KOMPOZICE * MERITKO_KOMPOZICE : vychozi);
/** Levá ruka s relikvií; bez relikvie prázdná ruka (nebo null, když obrázek není / se načítá) */
export const obrazekLeve = (relikvie, zbran) => {
    const r = relikvie || "prazdna";
    if (LEVA_KE_ZBRANI[zbran]?.includes(r)) return nacti(`leva/${zbran}/${r}`);
    return LEVE.includes(r) ? nacti(`leva/${r}`) : null;
};
/**
 * Pravá ruka: vlastní obrázek kombinace (ID 1–247), jinak základní malovaná zbraň
 * (čepel pak dostane záři relikvie), bez zbraně zrcadlená prázdná rukavice.
 * Vrací { img, zaklad, zrcadlit } nebo null (zbraň zatím bez malby → původní ruka ze scena.js).
 */
export function pravaRuka(zbran, relikvie) {
    if (!zbran) {
        const img = nacti("leva/prazdna");
        return img ? { img, zaklad: false, zrcadlit: true } : null;
    }
    const r = relikvie || "prazdna";
    const st = stavKombinace(zbran, r);
    if (st === "hotovo") { const img = nacti(`prava/${zbran}/${r}`); return img ? { img, zaklad: false } : null; }
    if (st === "zaklad") { const img = nacti(`prava/${zbran}/prazdna`); return img ? { img, zaklad: r !== "prazdna" } : null; }
    return null;
}
/** zpětná kompatibilita */
export const obrazekPrave = (zbran, relikvie) => pravaRuka(zbran, relikvie)?.img || null;
const maObrazek = zbran => (HOTOVO[zbran] || []).length > 0;
export { maObrazek };

// rukavice řádu: dokud řád nemá vlastní malby, dostanou malované rukavice nádech jeho barev
const filtrRadu = rad => (RUKAVICE[rad]?.filtr && RUKAVICE[rad].filtr !== "none" ? RUKAVICE[rad].filtr : null);

// Postoje a reakce (hodnoty 0–1 plynule dobíhají v hra.js):
//   pozaKryt – zbraň napříč před tělem, levá ruka zvednutá
//   pozaUskok – úkrok stranou, ruce se nakloní
//   pozaPokrik – zbraň vzhůru (bojový pokřik)
//   drtivyZasah – ruce odhozené dolů po drtivém úderu bosse
//   lekl – úlek při přepadení (ruce cuknou dolů a zase nahoru)
//   synergie – záblesk spojení zbraně a relikvie
const poza = stav => ({
    kryt: stav.pozaKryt || 0, uskok: stav.pozaUskok || 0, pokrik: stav.pozaPokrik || 0,
    drtivy: stav.drtivyZasah || 0, lekl: stav.lekl || 0
});
const hladce = t => t * t * (3 - 2 * t);

const otres = (z, sila) => (z > 0 ? (Math.random() - 0.5) * sila * z : 0);

/** Levá ruka s relikvií – vlevo dole. Pivot = předloktí v levém dolním rohu obrázku. */
export function kresliLevouRuku(g, img, stav, cas, H, jdeSe, W = 400) {
    const vyska = vyskaRuky(img, W, 112), sirka = vyska * img.width / img.height;
    const r = stav.animRelikvie || 0;
    let x = 6, y = H + 6;
    y += jdeSe ? Math.abs(Math.cos(cas / 140)) * 4 : Math.sin(cas / 700) * 1.5;
    x += jdeSe ? Math.sin(cas / 280) * 2 : 0;
    y -= 18 * r; x += 10 * r;
    const pz = poza(stav);
    // kryt: levá ruka se zvedne a přitáhne; úskok: ruce se vychýlí stranou; drtivý zásah: odhozená dolů
    x += 16 * pz.kryt - 40 * pz.uskok; y -= 30 * pz.kryt;
    y += 46 * pz.drtivy + 30 * pz.lekl - 8 * pz.pokrik;
    x += otres(stav.zasahHrac, 8) + otres(pz.drtivy, 14); y += otres(stav.zasahHrac, 8) + otres(pz.drtivy, 10);
    const barva = BARVA_RELIKVIE[stav.relikvie?.typ] || "255,200,120";
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(cas / 1200) * 0.015 - 0.06 * r + 0.12 * pz.kryt - 0.1 * pz.uskok + 0.25 * pz.drtivy);
    g.scale(1 + 0.08 * r, 1 + 0.08 * r);
    // záře relikvie (v horní pravé části ruky)
    const rx = sirka * 0.58, ry = -vyska * 0.66;
    const puls = 0.16 + Math.sin(cas / 260) * 0.05 + r * 0.75;
    g.globalCompositeOperation = "lighter";
    const zr = g.createRadialGradient(rx, ry, 0, rx, ry, 40 + r * 45);
    zr.addColorStop(0, `rgba(${barva},${puls})`);
    zr.addColorStop(1, `rgba(${barva},0)`);
    g.fillStyle = zr;
    g.fillRect(rx - 90, ry - 90, 180, 180);
    g.globalCompositeOperation = "source-over";
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    const filtr = filtrRadu(stav.rad);
    if (filtr) g.filter = filtr;
    g.drawImage(img, 0, -vyska, sirka, vyska);
    g.filter = "none";
    // synergie: krátké rozzáření relikvie
    if ((stav.synergie || 0) > 0) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = stav.synergie * 0.45;
        g.drawImage(img, 0, -vyska, sirka, vyska);
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
    }
    if (r > 0) {
        // záblesk při použití relikvie a jiskry kolem
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = r * 0.5;
        g.drawImage(img, 0, -vyska, sirka, vyska);
        g.globalAlpha = 1;
        for (let i = 0; i < 12; i++) {
            const a = i / 12 * Math.PI * 2 + cas / 300, d = (1 - r) * 75 + 10;
            g.fillStyle = `rgba(${barva},${r})`;
            g.fillRect(rx + Math.cos(a) * d, ry + Math.sin(a) * d, 2.4, 2.4);
        }
        g.globalCompositeOperation = "source-over";
    }
    g.restore();
}

/** Pravá ruka se zbraní – vpravo dole. Pivot = předloktí v pravém dolním rohu obrázku.
 *  ruka = výsledek pravaRuka() (nebo přímo obrázek) */
export function kresliPravouRuku(g, ruka, stav, cas, W, H, jdeSe) {
    if (ruka instanceof Image || ruka?.tagName) ruka = { img: ruka };
    const img = ruka.img;
    const vyska = vyskaRuky(img, W, ruka.zrcadlit ? 112 : 142), sirka = vyska * img.width / img.height;
    let x = W - 4, y = H + 6, rot = Math.sin(cas / 1100) * 0.012, sk = 1;
    y += jdeSe ? Math.abs(Math.sin(cas / 140)) * 4 : Math.sin(cas / 650) * 1.6;
    x += jdeSe ? Math.sin(cas / 280) * 3 : 0;
    // postoje
    const pz = poza(stav);
    // kryt: zbraň se zvedne a nakloní napříč před tělo (čepel míří doleva nahoru)
    x -= 58 * hladce(pz.kryt) + 46 * pz.uskok; y -= 44 * pz.kryt - 4 * pz.uskok; rot -= 0.5 * hladce(pz.kryt) + 0.1 * pz.uskok;
    y -= 34 * pz.pokrik; rot += 0.18 * pz.pokrik;
    y += 54 * pz.drtivy + 34 * pz.lekl; rot += 0.35 * pz.drtivy;
    let u = stav.animUtok || 0;
    let druh = stav.druhUtoku || druhUtoku(stav.zbran?.typ);
    const sila = stav.silaUtoku || 1;        // první úder ze zálohy = mohutnější výpad
    // dvojitý úder: stejný pohyb zbraně dvakrát rychle po sobě
    if (druh === "dvojity") { druh = druhUtoku(stav.zbran?.typ); if (u > 0) u = Math.min(0.999, (u * 2) % 1 || 0.001); }
    let stopa = 0;
    if (u > 0) {
        if (druh === "bod") {
            // výpad: ruka vyrazí ke středu obrazovky a čepel se nakloní k cíli
            const v = Math.sin(Math.min(1, u * 1.15) * Math.PI) * sila;
            x -= 95 * v; y -= 38 * v; sk += 0.18 * v; rot -= 0.22 * v;
            stopa = u > 0.15 && u < 0.6 ? 1 - Math.abs(u - 0.35) / 0.25 : 0;
        } else if (druh === "drtive") {
            if (u < 0.35) { const v = u / 0.35; y -= 26 * v * sila; rot += 0.3 * v; }
            else if (u < 0.6) {
                const v = (u - 0.35) / 0.25;
                y += (-26 + 60 * v) * sila; rot += 0.3 - 0.85 * v; x -= 70 * v * sila;
                if (v > 0.8) { x += otres(1, 7); y += otres(1, 7); }
            } else { const w = 1 - (u - 0.6) / 0.4; y += 34 * w * sila; rot -= 0.55 * w; x -= 70 * w * sila; }
            stopa = u > 0.35 && u < 0.65 ? 1 - Math.abs(u - 0.5) / 0.15 : 0;
        } else {
            if (u < 0.25) { const v = u / 0.25; rot += 0.22 * v; x += 8 * v; }
            else {
                const v = Math.sin(Math.min(1, (u - 0.25) / 0.75) * Math.PI) * sila;
                rot += 0.22 - 1.0 * v; x -= 90 * v; y -= 14 * v;
            }
            stopa = u > 0.3 && u < 0.7 ? 1 - Math.abs(u - 0.48) / 0.2 : 0;
        }
    }
    x += otres(pz.drtivy, 16); y += otres(pz.drtivy, 12);
    x += otres(stav.zasahHrac, 8); y += otres(stav.zasahHrac, 8);
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(sk, sk);
    const uroven = stav.zbran?.uroven || 0;
    if (uroven >= 4) {
        g.shadowColor = ["", "", "", "", "#c084fc", "#fbbf24", "#f87171"][uroven];
        g.shadowBlur = 10;
    }
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    const filtr = filtrRadu(stav.rad);
    if (filtr) g.filter = filtr;
    if (ruka.zrcadlit) { g.scale(-1, 1); g.drawImage(img, 0, -vyska, sirka, vyska); g.scale(-1, 1); }
    else g.drawImage(img, -sirka, -vyska, sirka, vyska);
    g.filter = "none";
    g.shadowBlur = 0;
    // základní zbraň bez vlastní malby kombinace: síla relikvie jako záře kolem čepele
    const barvaRel = BARVA_RELIKVIE[stav.relikvie?.typ];
    if ((ruka.zaklad && barvaRel) || (stav.synergie || 0) > 0) {
        const b = barvaRel || "255,220,150";
        const puls = (ruka.zaklad ? 0.22 + Math.sin(cas / 240) * 0.07 : 0) + (stav.synergie || 0) * 0.6 + (stav.animRelikvie || 0) * 0.3;
        g.globalCompositeOperation = "lighter";
        const cx = -sirka * 0.52, cy = -vyska * 0.72;
        const zr = g.createRadialGradient(cx, cy, 0, cx, cy, vyska * 0.55);
        zr.addColorStop(0, `rgba(${b},${puls})`);
        zr.addColorStop(1, `rgba(${b},0)`);
        g.fillStyle = zr;
        g.fillRect(cx - vyska * 0.6, cy - vyska * 0.6, vyska * 1.2, vyska * 1.2);
        g.globalCompositeOperation = "source-over";
    }
    g.restore();
    // stopa úderu v barvě relikvie
    if (stopa > 0) {
        const barva = (stav.silaUtoku || 1) > 1 ? "255,215,120" : BARVA_RELIKVIE[stav.relikvie?.typ] || "255,240,210";
        const a = Math.max(0, Math.min(1, stopa));
        g.save();
        g.globalCompositeOperation = "lighter";
        g.lineCap = "round";
        if (druh === "bod") {
            const gr = g.createLinearGradient(W - 90, H - 120, W / 2 - 10, H / 2 - 25);
            gr.addColorStop(0, `rgba(${barva},0)`);
            gr.addColorStop(1, `rgba(255,255,255,${0.8 * a})`);
            g.strokeStyle = gr;
            g.lineWidth = 3;
            g.beginPath(); g.moveTo(W - 90, H - 120); g.lineTo(W / 2 - 10, H / 2 - 25); g.stroke();
        } else {
            for (const [s, alfa] of [[10, 0.25], [4, 0.7]]) {
                g.strokeStyle = `rgba(${barva},${alfa * a})`;
                g.lineWidth = s;
                g.beginPath();
                if (druh === "drtive") g.arc(W / 2 + 20, H / 2 - 40, 95, -0.3, 1.2);
                else g.arc(W / 2 + 30, H + 40, 150, -2.6, -1.0);
                g.stroke();
            }
        }
        g.restore();
    }
}
