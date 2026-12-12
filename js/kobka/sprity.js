// ==========================================
// KOBKA – pixelové obrázky (12×12) a kreslení scény
// Každý znak = jeden pixel, "." = průhledný. Barvy jsou v paletě u obrázku.
// ==========================================

const S = {
    hrdina: {
        paleta: { r: "#c0392b", a: "#b8c0cc", v: "#15151c", d: "#5a6270", s: "#e8e8f0", g: "#d4a83a" },
        px: [
            "....rr......",
            "...aaaa.....",
            "..aaaaaa....",
            "..avvvva...s",
            "..aaaaaa..s.",
            "...aaaa..s..",
            "..ddaadd.s..",
            ".dd.aa.dds..",
            "....aa..g...",
            "...a..a.....",
            "...a..a.....",
            "..dd..dd...."
        ]
    },
    netopyri: {
        paleta: { k: "#3a2f45", r: "#e04040", w: "#d8d0e0" },
        px: [
            "............",
            "............",
            "............",
            "..k......k..",
            ".kkk.kk.kkk.",
            "kkkkkkkkkkkk",
            "kk.kkrrkk.kk",
            "k...kwwk...k",
            ".....kk.....",
            "............",
            "............",
            "............"
        ]
    },
    kostlivci: {
        paleta: { w: "#e8e4d8", k: "#1d1d22", g: "#9a968a" },
        px: [
            "....wwww....",
            "...wwwwww...",
            "...wkwwkw...",
            "...wwwwww...",
            "....wkkw....",
            ".....ww.....",
            "...wgwwgw...",
            "..w.wggw.w..",
            "....wwww....",
            ".....ww.....",
            "....w..w....",
            "...ww..ww..."
        ]
    },
    zombie: {
        paleta: { g: "#7aa35a", r: "#d03030", k: "#2a3020", c: "#5a4a6a" },
        px: [
            "....gggg....",
            "...gggggg...",
            "...grggrg...",
            "...gggggg...",
            "....gkkg....",
            "..cccccccc..",
            "gggcccccc...",
            "....cccc....",
            "....cccc....",
            "....c..c....",
            "....g..g....",
            "...gg..gg..."
        ]
    },
    duchove: {
        paleta: { w: "#cfe0f0", k: "#1a2230", m: "#9fb4c8" },
        px: [
            "....wwww....",
            "..wwwwwwww..",
            ".wwwwwwwwww.",
            ".wwkkwwkkww.",
            ".wwwwwwwwww.",
            ".wwwwkkwwww.",
            ".wwwwwwwwww.",
            ".mwwwwwwwwm.",
            ".mwwwwwwwwm.",
            ".m.wm.mw.wm.",
            "............",
            "............"
        ]
    },
    pavouci: {
        paleta: { k: "#2a2a2a", r: "#e04040", l: "#4a4a4a" },
        px: [
            "............",
            "............",
            "............",
            "..l......l..",
            ".l.l....l.l.",
            "l...kkkk...l",
            "...kkkkkk...",
            "l.kkrkkrkk.l",
            ".l.kkkkkk.l.",
            "l..l.kk.l..l",
            "..l......l..",
            ".l........l."
        ]
    },
    skorpioni: {
        paleta: { o: "#c06a2a", d: "#7a3a1a", k: "#1a1a1a" },
        px: [
            "........oo..",
            ".........oo.",
            "..........o.",
            ".........oo.",
            "........oo..",
            "...oooooo...",
            "oo.ooooooo..",
            ".oookoooddo.",
            "oo.ooooooo..",
            "..o.o.o.o...",
            "............",
            "............"
        ]
    },
    goblini: {
        paleta: { g: "#6aa84f", r: "#e04040", k: "#1a1a1a", b: "#6b4a2a", s: "#cfd4dc" },
        px: [
            "............",
            "g..gggggg..g",
            ".gggggggggg.",
            "..grggggrg..",
            "..gggggggg..",
            "...gkkkkg...",
            "....bbbb....",
            "s..bbbbbb...",
            ".s.gbbbbg...",
            "..sbbbbbb...",
            "....b..b....",
            "...gg..gg..."
        ]
    },
    banditi: {
        paleta: { k: "#22222a", s: "#d8a878", e: "#111", m: "#8a2a2a", c: "#5a4030", w: "#cfd4dc" },
        px: [
            "....kkkk....",
            "...kkkkkk...",
            "..kkkkkkkk..",
            "...ssssss...",
            "...sesses...",
            "...mmmmmm...",
            "..cccccccc..",
            "w.cccccccc..",
            ".wcccccccc..",
            "...cccccc...",
            "...cc..cc...",
            "...kk..kk..."
        ]
    },
    kultiste: {
        paleta: { p: "#4a2a6a", k: "#120c18", y: "#e0d040", g: "#b08a3a" },
        px: [
            "....pppp....",
            "...pppppp...",
            "..ppkkkkpp..",
            "..pkykkykp..",
            "..ppkkkkpp..",
            "...pppppp...",
            "..pppppppp..",
            ".gppppppppg.",
            "..ppppgppp..",
            "..pppppppp..",
            ".pppppppppp.",
            ".pppppppppp."
        ]
    },
    "rybi-lide": {
        paleta: { f: "#3a8a8a", e: "#f0f0e0", k: "#0d2020", d: "#256060" },
        px: [
            ".....ff.....",
            "...ffffff...",
            "..ffffffff..",
            ".fekffffff..",
            ".ffffffdff..",
            "kkkffffdff..",
            ".fffffffd...",
            "..dffffff...",
            "f.ffffffff..",
            ".fffdffff...",
            "...ff..ff...",
            "..fff..fff.."
        ]
    },
    "praseci-lide": {
        paleta: { p: "#d88a8a", d: "#8a4a4a", k: "#1a1a1a", b: "#6b4a2a" },
        px: [
            "...p....p...",
            "...pppppp...",
            "..pppppppp..",
            "..pkppppkp..",
            "..ppddddpp..",
            "..ppdkkdpp..",
            "...pppppp...",
            "..bbbbbbbb..",
            "p.bbbbbbbb.p",
            "..bbbbbbbb..",
            "...bb..bb...",
            "...pp..pp..."
        ]
    },
    rytir: {
        paleta: { k: "#24242e", d: "#3c3c4a", r: "#e02020", s: "#9aa0ac" },
        px: [
            "......rr....",
            ".....kkkk...",
            "....kkkkkk..",
            "....krrkkk..",
            "....kkkkkk..",
            ".s...kkkk...",
            "..s.dkkkkd..",
            "...sdkkkkdd.",
            "....kkkkk...",
            ".....k..k...",
            ".....k..k...",
            "....dd..dd.."
        ]
    },
    truhla: {
        paleta: { b: "#7a4e28", g: "#e0b040", k: "#2a1a0a" },
        px: [
            "............",
            "............",
            "............",
            "..bbbbbbbb..",
            ".bbbbbbbbbb.",
            ".gggggggggg.",
            ".bbbbggbbbb.",
            ".bbbbkgbbbb.",
            ".bbbbbbbbbb.",
            ".gbbbbbbbbg.",
            ".kkkkkkkkkk.",
            "............"
        ]
    },
    klic: {
        paleta: { g: "#e0b040", d: "#9a7a20" },
        px: [
            "............",
            "............",
            "............",
            "....ggg.....",
            "...g...g....",
            "...g...g....",
            "....ggg.....",
            ".....g......",
            ".....gg.....",
            ".....g......",
            ".....gg.....",
            "............"
        ]
    },
    kamen: {
        paleta: { c: "#5fd0ff", w: "#e8fbff", d: "#2a7aa0" },
        px: [
            "............",
            "............",
            "............",
            "............",
            ".....cc.....",
            "....cwcc....",
            "...cwcccc...",
            "...ccccdc...",
            "....ccdd....",
            ".....dd.....",
            "............",
            "............"
        ]
    },
    obchodnik: {
        paleta: { h: "#5a3a6a", d: "#3a2448", s: "#e0b090", k: "#1a1010", b: "#7a5030", g: "#e0b040", w: "#d8d0c0" },
        px: [
            "....hhhh....",
            "...hhhhhh...",
            "..hhdddddh..",
            "..hdskksdh..",
            "..hdssssdh..",
            "...dwwwwd...",
            ".bbhhhhhhh..",
            "bbbhhhghhhh.",
            "bbbhhhhhhhs.",
            ".bbhhhhhhh..",
            "...hh..hh...",
            "...kk..kk..."
        ]
    },
    "rytir-lehky": {
        paleta: { a: "#c8d4e0", d: "#6a7a8a", v: "#15151c", p: "#4ab0ff", l: "#7a5030" },
        px: [
            ".....pp.....",
            "....pp......",
            "...aaaa.....",
            "..aaaaaa....",
            "..avvvva....",
            "..aaaaaa....",
            "...daad.....",
            "..llaall....",
            "..l.aa.l....",
            "....aa......",
            "...a..a.....",
            "...d..d....."
        ]
    },
    "rytir-standardni": {
        paleta: { a: "#b8c0cc", d: "#5a6270", v: "#15151c", r: "#c0392b", t: "#8a1c1c" },
        px: [
            ".....rr.....",
            "....aaaa....",
            "...aaaaaa...",
            "...avvvva...",
            "...aaaaaa...",
            "....aaaa....",
            "..ddtttdd...",
            ".dd.tttt.dd.",
            "....tttt....",
            "....d..d....",
            "....a..a....",
            "...dd..dd..."
        ]
    },
    "rytir-silny": {
        paleta: { a: "#8a929e", d: "#3c424c", v: "#0d0d12", g: "#d4a83a", h: "#5a3a22" },
        px: [
            "...g....g...",
            "..aaaaaaaa..",
            "..aaaaaaaa..",
            "..avvvvvva..",
            "..aaaaaaaa..",
            "ddddaaaadddd",
            "dddaaaaaaddd",
            ".dhaaaaaahd.",
            "...aaaaaa...",
            "...aa..aa...",
            "...aa..aa...",
            "..ddd..ddd.."
        ]
    },
    oltar: {
        paleta: { s: "#6a6878", d: "#3a3846", m: "#7dd3fc", c: "#e8e0c8", f: "#ffb040" },
        px: [
            "............",
            ".f........f.",
            ".c..mmmm..c.",
            ".c.mmmmmm.c.",
            ".c..mmmm..c.",
            "ssssssssssss",
            ".dssssssssd.",
            "..dssssssd..",
            "..dssmmssd..",
            "..dssssssd..",
            "..dssssssd..",
            ".dddddddddd."
        ]
    },
    studna: {
        paleta: { s: "#6a6878", d: "#3a3846", w: "#3a8ad8", l: "#8fd3ff", b: "#5a3a22" },
        px: [
            "..b......b..",
            "..bbbbbbbb..",
            "..b......b..",
            "..b......b..",
            "..b......b..",
            ".ssssssssss.",
            "sdwwlwwwwlds",
            "sdwwwwlwwwds",
            "sdddddddddds",
            "ssdssdssdsss",
            "sssssssssss.",
            ".dddddddddd."
        ]
    },
    kniha: {
        paleta: { b: "#7a2a2a", p: "#e8dcc0", g: "#e0b040", d: "#4a3020" },
        px: [
            "............",
            "............",
            "............",
            "............",
            "..pppp.pppp.",
            ".bpppp.ppppb",
            ".bppppgppppb",
            ".bbbbbbbbbbb",
            "...dd...dd..",
            "...dd...dd..",
            "...dd...dd..",
            "..dddddddd.."
        ]
    },
    panos: {
        paleta: { k: "#e8b890", v: "#6a4a2a", h: "#5a3a22", s: "#8a8f98", d: "#3a2a1e" },
        px: [
            "............",
            "....vvvv....",
            "...vvvvvv...",
            "...vkkkkv...",
            "...kdkkdk...",
            "....kkkk....",
            "...hhhhhh...",
            "..khhhhhhk..",
            ".s.hhhhhh.s.",
            "ss..hhhh..ss",
            "....dd.dd...",
            "...ddd.ddd.."
        ]
    },
    dvere: {
        paleta: { s: "#4a4a58", d: "#2a2a34", g: "#e0b040", r: "#a855f7" },
        px: [
            "...ssssss...",
            "..ssddddss..",
            ".ssddddddss.",
            ".sddrddrdds.",
            ".sdddddddds.",
            ".sddddddgds.",
            ".sdddddddds.",
            ".sddrddrdds.",
            ".sdddddddds.",
            ".sdddddddds.",
            ".sdddddddds.",
            "ssssssssssss"
        ]
    }
};

// Barvy kamenů podle druhu
export const BARVY_KAMENU = { zdravi: "#ff5a6e", sila: "#ff9a3c", rychlost: "#5fd0ff", obrana: "#9be15d" };

const cache = new Map();
function predkresli(jmeno, obrys, prebarvit) {
    const klic = `${jmeno}|${obrys}|${prebarvit || ""}`;
    if (cache.has(klic)) return cache.get(klic);
    const sprite = S[jmeno];
    const c = document.createElement("canvas");
    c.width = 14;
    c.height = 14;
    const g = c.getContext("2d");
    const barva = ch => (prebarvit && ch === Object.keys(sprite.paleta)[0] ? prebarvit : sprite.paleta[ch]);
    // obrys (pro varianty a bosse)
    if (obrys) {
        g.fillStyle = obrys;
        sprite.px.forEach((radek, y) => [...radek].forEach((ch, x) => {
            if (ch === ".") return;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.fillRect(x + 1 + dx, y + 1 + dy, 1, 1);
        }));
    }
    sprite.px.forEach((radek, y) => [...radek].forEach((ch, x) => {
        if (ch === ".") return;
        g.fillStyle = barva(ch);
        g.fillRect(x + 1, y + 1, 1, 1);
    }));
    cache.set(klic, c);
    return c;
}

/** Nakreslí obrázek. x,y = střed dole (nohy), meritko = velikost pixelu */
export function kresli(g, jmeno, x, y, meritko, { obrys = null, prebarvit = null, zrcadlit = false, alfa = 1 } = {}) {
    if (!S[jmeno]) return;
    const c = predkresli(jmeno, obrys, prebarvit);
    const w = c.width * meritko, h = c.height * meritko;
    g.save();
    g.globalAlpha = alfa;
    g.imageSmoothingEnabled = false;
    if (zrcadlit) {
        g.translate(x, 0);
        g.scale(-1, 1);
        g.drawImage(c, -w / 2, y - h, w, h);
    } else {
        g.drawImage(c, x - w / 2, y - h, w, h);
    }
    g.restore();
}

// Rohy démona a koruna bosse (přes obrázek)
export function rohy(g, x, vrsek, m) {
    g.fillStyle = "#c02040";
    g.fillRect(x - 4 * m, vrsek - m, m, 2 * m);
    g.fillRect(x + 3 * m, vrsek - m, m, 2 * m);
    g.fillRect(x - 5 * m, vrsek - 2 * m, m, m);
    g.fillRect(x + 4 * m, vrsek - 2 * m, m, m);
}
export function koruna(g, x, vrsek, m) {
    g.fillStyle = "#e0b040";
    g.fillRect(x - 3 * m, vrsek - m, 6 * m, m);
    for (const dx of [-3, -1, 1]) g.fillRect(x + dx * m, vrsek - 2 * m, m, m);
    g.fillRect(x + 2 * m, vrsek - 2 * m, m, m);
}

// ---------- POZADÍ CHODBY ----------
export function kresliChodbu(g, W, H, posun, cas) {
    // zeď
    g.fillStyle = "#17151d";
    g.fillRect(0, 0, W, H);
    const cihla = 24, vyska = 12, podlaha = H - 34;
    for (let y = 0; y < podlaha; y += vyska) {
        const radek = y / vyska;
        const odsazeni = (radek % 2) * (cihla / 2);
        for (let x = -cihla * 2; x < W + cihla; x += cihla) {
            const px = Math.round(x + odsazeni - (posun % cihla));
            const tma = 20 + ((radek * 7 + Math.floor((x + posun) / cihla) * 13) % 9);
            g.fillStyle = `rgb(${tma + 10},${tma + 6},${tma + 18})`;
            g.fillRect(px + 1, y + 1, cihla - 2, vyska - 2);
        }
    }
    // pochodně
    const rozestup = 160;
    for (let x = -((posun * 1) % rozestup) + 60; x < W + 40; x += rozestup) {
        const plamen = 2 + Math.sin(cas / 90 + x) * 1.2;
        const zare = g.createRadialGradient(x, 52, 2, x, 52, 46);
        zare.addColorStop(0, "rgba(255,170,60,0.28)");
        zare.addColorStop(1, "rgba(255,170,60,0)");
        g.fillStyle = zare;
        g.fillRect(x - 50, 4, 100, 100);
        g.fillStyle = "#5a3a20";
        g.fillRect(x - 1, 54, 3, 10);
        g.fillStyle = "#ffb040";
        g.fillRect(x - 2, 48 - plamen, 5, 6 + plamen);
        g.fillStyle = "#fff0a0";
        g.fillRect(x - 1, 51 - plamen / 2, 3, 3);
    }
    // podlaha
    g.fillStyle = "#24202a";
    g.fillRect(0, podlaha, W, H - podlaha);
    g.fillStyle = "#2e2934";
    for (let x = -((posun) % 32); x < W; x += 32) g.fillRect(Math.round(x), podlaha + 2, 30, 3);
    g.fillStyle = "#1b1820";
    for (let x = -((posun * 1.0) % 48) + 10; x < W; x += 48) g.fillRect(Math.round(x), podlaha + 14, 34, 2);
    // ztmavení okrajů
    const vinet = g.createLinearGradient(0, 0, W, 0);
    vinet.addColorStop(0, "rgba(0,0,0,0.55)");
    vinet.addColorStop(0.15, "rgba(0,0,0,0)");
    vinet.addColorStop(0.85, "rgba(0,0,0,0)");
    vinet.addColorStop(1, "rgba(0,0,0,0.55)");
    g.fillStyle = vinet;
    g.fillRect(0, 0, W, H);
    return podlaha;
}

/** Obrázek postavy jako data URL (pro výběr rytíře) */
export function portret(jmeno, meritko = 8) {
    const c = predkresli(jmeno, null, null);
    const v = document.createElement("canvas");
    v.width = c.width * meritko;
    v.height = c.height * meritko;
    const g = v.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(c, 0, 0, v.width, v.height);
    return v.toDataURL();
}

/** Předkreslený obrázek (plátno 14×14) – pro scénu z první osoby */
export function obrazek(jmeno, obrys = null, prebarvit = null) {
    return S[jmeno] ? predkresli(jmeno, obrys, prebarvit) : null;
}
