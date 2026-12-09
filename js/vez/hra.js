// ==========================================
// VĚŽ VONDRLANDS – tajná skákačka ve stylu Icy Tower
// 2000 pater. Čím rychleji běžíš, tím výš skočíš. Od zdí se dá odrazit.
// Obrazovka se po chvíli sama posouvá nahoru a postupně zrychluje.
// Kdo vyskáče na vrchol, dostane slevový kód (viz odmena.js).
//
// Nastavení obtížnosti je v objektu NASTAVENI níže.
// ==========================================

export const NASTAVENI = {
    pater: 2000,            // kolik pater má věž
    rozestup: 72,           // svislá vzdálenost mezi patry (px)
    gravitace: 0.6,
    maxPad: 20,
    zrychleni: 0.75,        // jak rychle se rozběhneš
    zrychleniVeVzduchu: 0.45,
    maxRychlost: 11,
    treni: 0.82,            // zpomalení na zemi bez držení šipky
    skok: 12,               // základní síla skoku
    skokZaRychlost: 0.85,   // kolik přidá rozběh
    odrazOdZdi: 0.85,       // kolik rychlosti zůstane po odrazu od zdi
    posunOd: 5,             // od kolikátého patra se obrazovka začne sama posouvat
    posunStart: 0.6,        // počáteční rychlost posunu (px za snímek)
    posunMax: 3.2,          // maximální rychlost posunu
    posunPrirustek: 1 / 450 // o kolik se posun zrychlí za každé patro
};

// Barvy úseků věže – každých 100 pater jiný svět VONDRLANDS
const USEKY = [
    { nazev: "Fantasy", pozadi: ["#14061f", "#2a0f45"], plosina: "#a855f7", zed: "#1c1029" },
    { nazev: "Postapo", pozadi: ["#1a0d03", "#3d1f06"], plosina: "#ffae34", zed: "#241507" },
    { nazev: "Cyberpunk", pozadi: ["#001612", "#04302a"], plosina: "#00ffaa", zed: "#03211c" },
    { nazev: "Frostpunk", pozadi: ["#04101d", "#0d2a45"], plosina: "#7dd3fc", zed: "#0b1a2a" },
    { nazev: "Krčma", pozadi: ["#1a1003", "#3a2508"], plosina: "#ffcc00", zed: "#251805" },
    { nazev: "Loupežnický les", pozadi: ["#071205", "#15290d"], plosina: "#a3c95a", zed: "#0e1a09" }
];

const SIRKA = 480;
const VYSKA = 720;
const ZED = 26;
const HRAC_S = 26;
const HRAC_V = 38;

export function vytvorHru(platno, udalosti = {}) {
    const ctx = platno.getContext("2d");
    platno.width = SIRKA;
    platno.height = VYSKA;
    const N = NASTAVENI;

    let stav = "start"; // start | hraje | konec | vyhra
    let plosiny, hrac, kamera, posun, nejvys, snimek, ovladani, pozadiCache;

    ovladani = { vlevo: false, vpravo: false, skok: false };

    function usek(patro) { return USEKY[Math.floor(patro / 100) % USEKY.length]; }

    // --- Plošiny se vyrábějí postupně, jak hráč stoupá ---
    function vyrobPlosinu(i) {
        const y = -i * N.rozestup;
        if (i === 0 || i === N.pater || i % 100 === 0) {
            return { i, x: ZED, y, s: SIRKA - 2 * ZED, cela: true };
        }
        const zakladni = Math.max(70, 230 - i * 0.075);
        const s = Math.max(60, zakladni + (Math.random() * 60 - 30));
        const x = ZED + Math.random() * (SIRKA - 2 * ZED - s);
        return { i, x, y, s };
    }

    function doplnPlosiny() {
        const nejvyssi = plosiny.length ? plosiny[plosiny.length - 1].i : -1;
        const potreba = Math.min(N.pater, Math.floor(-kamera / N.rozestup) + 15);
        for (let i = nejvyssi + 1; i <= potreba; i++) plosiny.push(vyrobPlosinu(i));
        // Plošiny hluboko pod obrazovkou zahodíme
        while (plosiny.length && plosiny[0].y > kamera + VYSKA + 200) plosiny.shift();
    }

    function novaHra() {
        plosiny = [];
        hrac = { x: SIRKA / 2, y: 0, vx: 0, vy: 0, naZemi: true, patro: 0, plosina: null, smer: 1 };
        kamera = -VYSKA + 120; // horní okraj obrazovky ve světových souřadnicích
        posun = 0;
        nejvys = 0;
        snimek = 0;
        doplnPlosiny();
        hrac.plosina = plosiny[0];
    }

    // --- Jeden krok fyziky ---
    function krok() {
        snimek++;
        const h = hrac;

        // Pohyb do stran
        const zrychleni = h.naZemi ? N.zrychleni : N.zrychleniVeVzduchu;
        if (ovladani.vlevo) { h.vx -= zrychleni; h.smer = -1; }
        if (ovladani.vpravo) { h.vx += zrychleni; h.smer = 1; }
        if (!ovladani.vlevo && !ovladani.vpravo && h.naZemi) h.vx *= N.treni;
        h.vx = Math.max(-N.maxRychlost, Math.min(N.maxRychlost, h.vx));

        // Skok – čím větší rozběh, tím výš
        if (ovladani.skok && h.naZemi) {
            h.vy = -(N.skok + Math.abs(h.vx) * N.skokZaRychlost);
            h.naZemi = false;
            h.plosina = null;
        }

        h.vy = Math.min(N.maxPad, h.vy + N.gravitace);
        h.x += h.vx;

        // Odraz od zdí věže
        if (h.x - HRAC_S / 2 < ZED) { h.x = ZED + HRAC_S / 2; h.vx = -h.vx * N.odrazOdZdi; }
        if (h.x + HRAC_S / 2 > SIRKA - ZED) { h.x = SIRKA - ZED - HRAC_S / 2; h.vx = -h.vx * N.odrazOdZdi; }

        // Stojí ještě na plošině?
        if (h.naZemi && h.plosina) {
            const p = h.plosina;
            if (h.x + HRAC_S / 2 - 4 < p.x || h.x - HRAC_S / 2 + 4 > p.x + p.s) { h.naZemi = false; h.plosina = null; }
            else h.vy = 0;
        }

        // Pád a dopad na plošinu (plošiny jsou průchozí zespodu)
        if (!h.naZemi) {
            const predtim = h.y;
            h.y += h.vy;
            if (h.vy >= 0) {
                for (const p of plosiny) {
                    if (predtim <= p.y && h.y >= p.y && h.x + HRAC_S / 2 - 4 > p.x && h.x - HRAC_S / 2 + 4 < p.x + p.s) {
                        h.y = p.y;
                        h.vy = 0;
                        h.naZemi = true;
                        h.plosina = p;
                        if (p.i > h.patro) h.patro = p.i;
                        break;
                    }
                }
            }
        }

        nejvys = Math.max(nejvys, h.patro);

        // Kamera: drží hráče v horní třetině, po chvíli se sama posouvá
        const hracNaObrazovce = h.y - kamera;
        if (hracNaObrazovce < VYSKA * 0.35) kamera = h.y - VYSKA * 0.35;
        if (h.patro >= N.posunOd && stav === "hraje") {
            posun = Math.min(N.posunMax, N.posunStart + h.patro * N.posunPrirustek);
            kamera -= posun;
        }
        doplnPlosiny();

        // Výhra a prohra
        if (h.patro >= N.pater && h.naZemi) {
            stav = "vyhra";
            udalosti.vyhra?.(nejvys);
        } else if (h.y - kamera > VYSKA + 40) {
            stav = "konec";
            udalosti.konec?.(nejvys);
        }
    }

    // --- Kreslení ---
    function kresli() {
        const u = usek(Math.max(0, Math.floor(-kamera / N.rozestup)));
        const g = ctx.createLinearGradient(0, 0, 0, VYSKA);
        g.addColorStop(0, u.pozadi[1]);
        g.addColorStop(1, u.pozadi[0]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, SIRKA, VYSKA);

        // Zdi věže s cihlami (posouvají se s kamerou)
        ctx.fillStyle = u.zed;
        ctx.fillRect(0, 0, ZED, VYSKA);
        ctx.fillRect(SIRKA - ZED, 0, ZED, VYSKA);
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        const posunCihel = ((-kamera) % 24 + 24) % 24;
        for (let y = -24 + posunCihel; y < VYSKA; y += 24) {
            ctx.beginPath();
            ctx.moveTo(0, y); ctx.lineTo(ZED, y);
            ctx.moveTo(SIRKA - ZED, y); ctx.lineTo(SIRKA, y);
            ctx.stroke();
        }

        // Plošiny
        for (const p of plosiny) {
            const y = p.y - kamera;
            if (y < -20 || y > VYSKA + 20) continue;
            const barva = p.i === N.pater ? "#ffd700" : usek(p.i).plosina;
            ctx.fillStyle = barva;
            ctx.shadowColor = barva;
            ctx.shadowBlur = p.cela ? 14 : 6;
            zaoblenyObdelnik(p.x, y, p.s, 12, 4);
            ctx.shadowBlur = 0;
            ctx.fillStyle = "rgba(0,0,0,0.25)";
            ctx.fillRect(p.x + 3, y + 8, p.s - 6, 3);

            // Čísla pater každých 10
            if (p.i % 10 === 0 && p.i > 0) {
                ctx.fillStyle = "#000";
                ctx.font = "bold 10px Arial";
                ctx.textAlign = "center";
                ctx.fillText(p.i === N.pater ? "VRCHOL" : String(p.i), p.x + p.s / 2, y + 10);
            }
        }

        kresliHrace();

        // Horní lišta: patro a úsek
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(0, 0, SIRKA, 40);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 18px Arial";
        ctx.textAlign = "left";
        ctx.fillText(`Patro ${hrac.patro} / ${N.pater}`, 14, 27);
        ctx.textAlign = "right";
        ctx.fillStyle = usek(hrac.patro).plosina;
        ctx.font = "bold 13px Arial";
        ctx.fillText(usek(hrac.patro).nazev.toUpperCase(), SIRKA - 14, 26);

        // Ukazatel rychlosti posunu
        if (posun > 0) {
            ctx.fillStyle = "rgba(255,255,255,0.15)";
            ctx.fillRect(14, 46, 100, 5);
            ctx.fillStyle = posun > 2.4 ? "#ef4444" : "#ffcc00";
            ctx.fillRect(14, 46, 100 * posun / N.posunMax, 5);
        }
    }

    function zaoblenyObdelnik(x, y, s, v, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + s, y, x + s, y + v, r);
        ctx.arcTo(x + s, y + v, x, y + v, r);
        ctx.arcTo(x, y + v, x, y, r);
        ctx.arcTo(x, y, x + s, y, r);
        ctx.fill();
    }

    // Rytíř VONDRLANDS: helma s průzorem, tunika, plášť
    function kresliHrace() {
        const h = hrac;
        const x = h.x;
        const y = h.y - kamera; // chodidla
        const krok = h.naZemi && Math.abs(h.vx) > 1 ? Math.sin(snimek * 0.4) * 3 : 0;

        // Plášť
        ctx.fillStyle = "#7e22ce";
        ctx.beginPath();
        ctx.moveTo(x - h.smer * 4, y - 32);
        ctx.lineTo(x - h.smer * 16, y - 6 + (h.naZemi ? 0 : -6));
        ctx.lineTo(x - h.smer * 2, y - 10);
        ctx.fill();
        // Nohy
        ctx.fillStyle = "#3a3a46";
        ctx.fillRect(x - 8, y - 12, 6, 12 + krok);
        ctx.fillRect(x + 2, y - 12, 6, 12 - krok);
        // Tělo
        ctx.fillStyle = "#c9ccd6";
        ctx.fillRect(x - 10, y - 28, 20, 17);
        ctx.fillStyle = "#a855f7";
        ctx.fillRect(x - 10, y - 20, 20, 4);
        // Helma
        ctx.fillStyle = "#e5e7eb";
        ctx.fillRect(x - 9, y - HRAC_V, 18, 11);
        ctx.fillStyle = "#111";
        ctx.fillRect(x + (h.smer > 0 ? 0 : -8), y - HRAC_V + 4, 8, 3);
        // Chochol
        ctx.fillStyle = "#ffcc00";
        ctx.fillRect(x - 2, y - HRAC_V - 5, 4, 5);
    }

    // --- Smyčka ---
    let posledni = 0;
    let zbytek = 0;
    function smycka(cas) {
        // Fyzika běží 60× za sekundu i na rychlejších monitorech
        if (posledni) zbytek += Math.min(100, cas - posledni);
        posledni = cas;
        while (zbytek >= 1000 / 60) {
            if (stav === "hraje") krok();
            zbytek -= 1000 / 60;
        }
        kresli();
        if (bezi) requestAnimationFrame(smycka);
    }

    let bezi = false;
    novaHra();

    return {
        ovladani,
        start() {
            novaHra();
            stav = "hraje";
            if (!bezi) { bezi = true; posledni = 0; requestAnimationFrame(smycka); }
        },
        zastav() { bezi = false; stav = "start"; },
        get stav() { return stav; },
        get patro() { return hrac.patro; },
        // Jen pro testování na vlastním počítači (localhost) – skok rovnou pod vrchol
        _testPodVrchol() {
            const p = vyrobPlosinu(N.pater - 1);
            plosiny = [p];
            hrac.x = p.x + p.s / 2; hrac.y = p.y; hrac.vy = 0; hrac.naZemi = true; hrac.plosina = p; hrac.patro = N.pater - 1;
            kamera = p.y - VYSKA * 0.6;
            doplnPlosiny();
        }
    };
}
