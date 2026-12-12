// ==========================================
// KOBKA – kreslené ruce z první osoby
//
// Levá ruka drží relikvii (vlevo dole), pravá zbraň (vpravo dole), každá zvlášť:
//   img/kobka/ruce/leva/<relikvie>.webp          – levá ruka s relikvií (prazdna = bez relikvie)
//   img/kobka/ruce/prava/<zbraň>/<relikvie>.webp – pravá ruka se zbraní ve variantě k relikvii
// Když obrázek chybí (zbraň bez obrázku), kreslí se původní ruka ze scena.js.
// Animace: dýchání, chůze, útok podle druhu zbraně (bod, sek, drtivý úder),
// použití relikvie (zvednutí a záblesk v její barvě) a otřes při zásahu.
// ==========================================

// druh pohybu při útoku
const BOD = ["dyka", "rapir", "kopi", "halapartna"];
const DRTIVE = ["palcat", "kladivo", "remdih"];
export const druhUtoku = typ => (BOD.includes(typ) ? "bod" : DRTIVE.includes(typ) ? "drtive" : "sek");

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
// Které obrázky existují (nové přidejte sem a do složek img/kobka/ruce/leva a prava/<zbraň>)
const VSECHNY = ["zivot", "rychlost", "ohen", "krvaceni", "otrava", "kyselina", "autokryt", "lifesteal",
    "hrom", "led", "trn", "krev", "stin", "zlato", "lebka", "roh", "cerna-ruze", "krvavy-koral", "mapa", "prazdna"];
const LEVE = VSECHNY;
// zbraň → relikvie, ke kterým má variantu (prazdna = bez relikvie)
const PRAVE = { dyka: VSECHNY, savle: ["krvavy-koral"] };
// levá ruka nakreslená přímo k určité zbrani (leva/<zbraň>/<relikvie>.webp), jinak obecná leva/<relikvie>.webp
const LEVE_KE_ZBRANI = { savle: ["krvavy-koral"] };
// Obrázky vyříznuté z celé kompozice (obě ruce na jednom obrázku 16:9) jsou vyšší než 400 px
// a kreslí se v měřítku kompozice (její šířka 1546 px = šířka scény), zmenšené na 80 %.
const SIRKA_KOMPOZICE = 1546;
const MERITKO_KOMPOZICE = 0.8;   // trochu menší než na obrázku, ať ruce nezakrývají nepřátele
const vyskaRuky = (img, W, vychozi) => (img.height > 400 ? img.height * W / SIRKA_KOMPOZICE * MERITKO_KOMPOZICE : vychozi);
/** Levá ruka s relikvií; bez relikvie prázdná ruka (nebo null, když obrázek není / se načítá) */
export const obrazekLeve = (relikvie, zbran) => {
    const r = relikvie || "prazdna";
    if (LEVE_KE_ZBRANI[zbran]?.includes(r)) return nacti(`leva/${zbran}/${r}`);
    return LEVE.includes(r) ? nacti(`leva/${r}`) : null;
};
/** Pravá ruka se zbraní ve variantě k relikvii v levé ruce (nebo null) */
export const obrazekPrave = (zbran, relikvie) => {
    const r = relikvie || "prazdna";
    return PRAVE[zbran]?.includes(r) ? nacti(`prava/${zbran}/${r}`) : null;
};

const otres = (z, sila) => (z > 0 ? (Math.random() - 0.5) * sila * z : 0);

/** Levá ruka s relikvií – vlevo dole. Pivot = předloktí v levém dolním rohu obrázku. */
export function kresliLevouRuku(g, img, stav, cas, H, jdeSe, W = 400) {
    const vyska = vyskaRuky(img, W, 112), sirka = vyska * img.width / img.height;
    const r = stav.animRelikvie || 0;
    let x = 6, y = H + 6;
    y += jdeSe ? Math.abs(Math.cos(cas / 140)) * 4 : Math.sin(cas / 700) * 1.5;
    x += jdeSe ? Math.sin(cas / 280) * 2 : 0;
    y -= 18 * r; x += 10 * r;
    x += otres(stav.zasahHrac, 8); y += otres(stav.zasahHrac, 8);
    const barva = BARVA_RELIKVIE[stav.relikvie?.typ] || "255,200,120";
    g.save();
    g.translate(x, y);
    g.rotate(Math.sin(cas / 1200) * 0.015 - 0.06 * r);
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
    g.drawImage(img, 0, -vyska, sirka, vyska);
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

/** Pravá ruka se zbraní – vpravo dole. Pivot = předloktí v pravém dolním rohu obrázku. */
export function kresliPravouRuku(g, img, stav, cas, W, H, jdeSe) {
    const vyska = vyskaRuky(img, W, 160), sirka = vyska * img.width / img.height;
    let x = W - 4, y = H + 6, rot = Math.sin(cas / 1100) * 0.012, sk = 1;
    y += jdeSe ? Math.abs(Math.sin(cas / 140)) * 4 : Math.sin(cas / 650) * 1.6;
    x += jdeSe ? Math.sin(cas / 280) * 3 : 0;
    const u = stav.animUtok || 0;
    const druh = druhUtoku(stav.zbran?.typ);
    let stopa = 0;
    if (u > 0) {
        if (druh === "bod") {
            // výpad: ruka vyrazí ke středu obrazovky a čepel se nakloní k cíli
            const v = Math.sin(Math.min(1, u * 1.15) * Math.PI);
            x -= 95 * v; y -= 38 * v; sk += 0.18 * v; rot -= 0.22 * v;
            stopa = u > 0.15 && u < 0.6 ? 1 - Math.abs(u - 0.35) / 0.25 : 0;
        } else if (druh === "drtive") {
            if (u < 0.35) { const v = u / 0.35; y -= 26 * v; rot += 0.3 * v; }
            else if (u < 0.6) {
                const v = (u - 0.35) / 0.25;
                y += -26 + 60 * v; rot += 0.3 - 0.85 * v; x -= 70 * v;
                if (v > 0.8) { x += otres(1, 7); y += otres(1, 7); }
            } else { const w = 1 - (u - 0.6) / 0.4; y += 34 * w; rot -= 0.55 * w; x -= 70 * w; }
            stopa = u > 0.35 && u < 0.65 ? 1 - Math.abs(u - 0.5) / 0.15 : 0;
        } else {
            if (u < 0.25) { const v = u / 0.25; rot += 0.22 * v; x += 8 * v; }
            else {
                const v = Math.sin(Math.min(1, (u - 0.25) / 0.75) * Math.PI);
                rot += 0.22 - 1.0 * v; x -= 90 * v; y -= 14 * v;
            }
            stopa = u > 0.3 && u < 0.7 ? 1 - Math.abs(u - 0.48) / 0.2 : 0;
        }
    }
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
    g.drawImage(img, -sirka, -vyska, sirka, vyska);
    g.restore();
    // stopa úderu v barvě relikvie
    if (stopa > 0) {
        const barva = BARVA_RELIKVIE[stav.relikvie?.typ] || "255,240,210";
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
