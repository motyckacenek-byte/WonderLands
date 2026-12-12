// ==========================================
// KOBKA – ruce z první osoby: kreslená kombinace zbraň + relikvie
//
// Pro každou zbraň (13) a relikvii (19) je obrázek obou rukou:
// v levé relikvie, v pravé zbraň – img/kobka/ruce/<zbraň>/<relikvie>.webp
// Obrázek se vybere podle vybavené zbraně a první relikvie (ta je v levé ruce).
// Bez relikvie (lucerna) nebo bez obrázku se kreslí původní ruce ze scena.js.
// Animace: dýchání, chůze, útok podle druhu zbraně (bod, sek, drtivý úder),
// použití relikvie (záblesk v její barvě) a otřes při zásahu.
// ==========================================

// druh pohybu při útoku
const BOD = ["dyka", "rapir", "kopi", "halapartna"];
const DRTIVE = ["palcat", "kladivo", "remdih"];
export const druhUtoku = typ => (BOD.includes(typ) ? "bod" : DRTIVE.includes(typ) ? "drtive" : "sek");

// barva záře relikvie (světlo, stopa úderu)
export const BARVA_RELIKVIE = {
    zivot: "255,140,60", rychlost: "240,210,130", ohen: "255,110,30", krvaceni: "255,80,80", otrava: "140,210,80",
    kyselina: "180,230,70", autokryt: "100,190,255", lifesteal: "255,50,80", hrom: "150,170,255", led: "160,225,255",
    trn: "200,70,60", krev: "255,40,50", stin: "140,110,200", zlato: "255,210,70", lebka: "100,255,140",
    roh: "240,190,120", "cerna-ruze": "170,100,200", "krvavy-koral": "255,60,70", mapa: "240,190,100"
};

const obrazky = {};
/** Obrázek rukou pro danou kombinaci (načítá se až při prvním použití), nebo null */
export function obrazekRuci(zbran, relikvie) {
    if (!zbran || !relikvie) return null;
    const klic = `${zbran}/${relikvie}`;
    let o = obrazky[klic];
    if (!o) {
        o = obrazky[klic] = { img: new Image(), stav: "nacita" };
        o.img.decoding = "async";
        o.img.onload = () => { o.stav = "ok"; };
        o.img.onerror = () => { o.stav = "chyba"; };
        o.img.src = new URL(`../../img/kobka/ruce/${klic}.webp`, import.meta.url).href;
    }
    return o.stav === "ok" ? o.img : null;
}

/**
 * Nakreslí ruce. g = 2D kontext v logických souřadnicích (W × H),
 * stav = stav scény (animUtok 0..1, animRelikvie, zasahHrac, zbran, relikvie), cas v ms, jdeSe = chůze
 */
export function kresliRuceObrazek(g, img, stav, cas, W, H, jdeSe) {
    const vyska = 182;
    const sirka = vyska * img.width / img.height;
    // pivot = zápěstí dole uprostřed obrázku
    let px = W - 62, py = H + 16;
    let rot = Math.sin(cas / 1100) * 0.012, sk = 1;
    py += Math.sin(cas / 650) * 1.6;
    if (jdeSe) {
        py += Math.abs(Math.sin(cas / 140)) * 4;
        px += Math.sin(cas / 280) * 3;
    }
    // útok
    const u = stav.animUtok || 0;
    const druh = druhUtoku(stav.zbran?.typ);
    let stopa = 0;
    if (u > 0) {
        if (druh === "bod") {
            // výpad dopředu: zvětšení a posun ke středu obrazovky
            const v = Math.sin(Math.min(1, u * 1.2) * Math.PI);
            px -= 70 * v; py -= 34 * v; sk += 0.22 * v; rot -= 0.08 * v;
            stopa = u > 0.15 && u < 0.6 ? 1 - Math.abs(u - 0.35) / 0.25 : 0;
        } else if (druh === "drtive") {
            // nápřah nahoru a úder dolů s otřesem
            if (u < 0.35) { const v = u / 0.35; py -= 30 * v; rot += 0.35 * v; px += 6 * v; }
            else if (u < 0.6) {
                const v = (u - 0.35) / 0.25;
                py += -30 + 70 * v; rot += 0.35 - 0.8 * v; px -= 60 * v;
                if (v > 0.8) { px += (Math.random() - 0.5) * 7; py += (Math.random() - 0.5) * 7; }
            } else {
                const w = 1 - (u - 0.6) / 0.4;
                py += 40 * w; rot -= 0.45 * w; px -= 60 * w;
            }
            stopa = u > 0.35 && u < 0.65 ? 1 - Math.abs(u - 0.5) / 0.15 : 0;
        } else {
            // sek: nápřah doprava, švih doleva přes obrazovku
            if (u < 0.25) { const v = u / 0.25; rot += 0.25 * v; px += 10 * v; }
            else {
                const v = Math.sin(Math.min(1, (u - 0.25) / 0.75) * Math.PI);
                rot += 0.25 - 0.95 * v; px -= 80 * v; py -= 12 * v; sk += 0.08 * v;
            }
            stopa = u > 0.3 && u < 0.7 ? 1 - Math.abs(u - 0.48) / 0.2 : 0;
        }
    }
    // použití relikvie: ruka se zvedne a relikvie vzplane
    const r = stav.animRelikvie || 0;
    py -= 10 * r;
    // zásah: otřes
    const z = stav.zasahHrac || 0;
    if (z > 0) { px += (Math.random() - 0.5) * 8 * z; py += (Math.random() - 0.5) * 8 * z; }

    const barva = BARVA_RELIKVIE[stav.relikvie?.typ] || "255,200,120";
    g.save();
    g.translate(px, py);
    g.rotate(rot);
    g.scale(sk, sk);
    // tichá záře relikvie v levé části obrázku
    const rx = -sirka * 0.2, ry = -vyska * 0.32;
    const puls = 0.18 + Math.sin(cas / 260) * 0.06 + r * 0.7;
    g.globalCompositeOperation = "lighter";
    const zr = g.createRadialGradient(rx, ry, 0, rx, ry, 42 + r * 40);
    zr.addColorStop(0, `rgba(${barva},${puls})`);
    zr.addColorStop(1, `rgba(${barva},0)`);
    g.fillStyle = zr;
    g.fillRect(rx - 90, ry - 90, 180, 180);
    g.globalCompositeOperation = "source-over";
    // zbraně vyšší úrovně jemně září
    const uroven = stav.zbran?.uroven || 0;
    if (uroven >= 4) {
        g.shadowColor = ["", "", "", "", "#c084fc", "#fbbf24", "#f87171"][uroven];
        g.shadowBlur = 10;
    }
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(img, -sirka / 2, -vyska, sirka, vyska);
    g.shadowBlur = 0;
    // záblesk relikvie při použití
    if (r > 0) {
        g.globalCompositeOperation = "lighter";
        g.globalAlpha = r * 0.55;
        g.drawImage(img, -sirka / 2, -vyska, sirka, vyska);
        g.globalAlpha = 1;
        for (let i = 0; i < 10; i++) {
            const a = i / 10 * Math.PI * 2 + cas / 300, d = (1 - r) * 70 + 8;
            g.fillStyle = `rgba(${barva},${r})`;
            g.fillRect(rx + Math.cos(a) * d, ry + Math.sin(a) * d, 2.2, 2.2);
        }
        g.globalCompositeOperation = "source-over";
    }
    g.restore();
    // stopa úderu (oblouk / čára) v barvě relikvie
    if (stopa > 0) {
        g.save();
        g.globalCompositeOperation = "lighter";
        g.lineCap = "round";
        const a = Math.max(0, Math.min(1, stopa));
        if (druh === "bod") {
            const gr = g.createLinearGradient(W - 70, H - 90, W / 2 - 10, H / 2 - 20);
            gr.addColorStop(0, `rgba(${barva},0)`);
            gr.addColorStop(1, `rgba(255,255,255,${0.75 * a})`);
            g.strokeStyle = gr;
            g.lineWidth = 3;
            g.beginPath(); g.moveTo(W - 70, H - 90); g.lineTo(W / 2 - 10, H / 2 - 20); g.stroke();
        } else {
            for (const [sirkaCary, alfa] of [[10, 0.25], [4, 0.7]]) {
                g.strokeStyle = `rgba(${barva},${alfa * a})`;
                g.lineWidth = sirkaCary;
                g.beginPath();
                if (druh === "drtive") g.arc(W / 2 + 20, H / 2 - 40, 95, -0.3, 1.2);
                else g.arc(W / 2 + 30, H + 40, 150, -2.6, -1.0);
                g.stroke();
            }
        }
        g.restore();
    }
}
