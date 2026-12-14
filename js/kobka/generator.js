// ==========================================
// KOBKA – tvorba nepřátel, bossů a předmětů (čistá logika)
// ==========================================

import {
    NEPRATELE, VARIANTY, RUST, BOSSOVE, ZAKLADNI, POKROCILE, ZBRANE, ZBROJE, RELIKVIE, UROVNE
} from "./data.js";

export const nahodne = (pole, r = Math.random) => pole[Math.floor(r() * pole.length)];
export function vahy(mapa, r = Math.random) {
    const celkem = Object.values(mapa).reduce((a, b) => a + b, 0);
    let x = r() * celkem;
    for (const [k, v] of Object.entries(mapa)) if ((x -= v) < 0) return k;
    return Object.keys(mapa)[0];
}
export const noveId = () => Math.random().toString(36).slice(2, 10);

// druhVynucen: konkrétní druh (skupiny rozmístěné při tvorbě patra mají druhy předem dané)
export function novyNepritel(hloubka, r = Math.random, druhVynucen = null) {
    const [druh, n] = druhVynucen && NEPRATELE[druhVynucen] ? [druhVynucen, NEPRATELE[druhVynucen]]
        : nahodne(Object.entries(NEPRATELE).filter(([, x]) => x.od <= hloubka), r);
    const varianta = hloubka < 3 ? "basic" : vahy({
        basic: VARIANTY.basic.sance,
        killer: VARIANTY.killer.sance + hloubka * 0.004,
        demon: VARIANTY.demon.sance + hloubka * 0.006
    }, r);
    const va = VARIANTY[varianta];
    const hp = Math.round(n.hp * (1 + hloubka * RUST.hp));
    const silaDmg = (1 + hloubka * RUST.dmg) * va.dmg;
    return {
        druh, sprite: druh, varianta,
        nazev: `${va.nazev ? va.nazev + " " : ""}${n.nazev.toLowerCase()}`.replace(/^./, c => c.toUpperCase()),
        hp, maxhp: hp,
        dmg: [n.dmg[0] * silaDmg, n.dmg[1] * silaDmg],
        iniciativa: n.iniciativa, uhyb: n.uhyb,
        obrana: n.obrana * va.obrana + (varianta === "demon" ? 3 : 0),
        schopnosti: [
            ...(varianta === "killer" ? [n.zakl] : varianta === "demon" ? [n.zakl, n.pokr] : []),
            // od hloubky 3 si silnější nepřátelé občas přivolají pomoc
            ...(varianta !== "basic" && hloubka >= 3 && r() < 0.2 ? ["privolani"] : [])
        ],
        zlato: Math.round((2 + r() * 4 + hloubka * 0.6) * (varianta === "demon" ? 2 : varianta === "killer" ? 1.5 : 1))
    };
}

export function novyBoss(idBosse, hloubka, porazeno, r = Math.random) {
    const b = BOSSOVE.find(x => x.id === idBosse);
    const druh = NEPRATELE[b.druh];
    const schopnosti = [druh?.zakl || nahodne(ZAKLADNI, r)];
    while (schopnosti.length < 2) { const x = nahodne(ZAKLADNI, r); if (!schopnosti.includes(x)) schopnosti.push(x); }
    schopnosti.push(druh?.pokr || nahodne(POKROCILE.filter(x => x !== "kradez"), r));
    // Čím víc poražených bossů, tím víc schopností
    for (let i = 0; i < Math.floor(porazeno / 3); i++) {
        const kandidati = [...ZAKLADNI, ...POKROCILE].filter(x => !schopnosti.includes(x));
        if (kandidati.length) schopnosti.push(nahodne(kandidati, r));
    }
    // statistiky jsou naladěné na hloubku „od“ – přepočítají se na skutečnou hloubku
    // bossové jsou výrazně silnější: víc životů, síly a obrany, fáze souboje (zuřivost, drtivé údery)
    const hpN = (1 + hloubka * RUST.hp) / (1 + b.od * RUST.hp) * BOSS_SILA.hp;
    const dmgN = (1 + hloubka * RUST.dmg) / (1 + b.od * RUST.dmg) * BOSS_SILA.dmg;
    if (!schopnosti.includes("privolani")) schopnosti.push("privolani");
    return {
        druh: b.druh, sprite: b.id, varianta: "boss", boss: b.id,   // sprite = vlastní obrázek bosse (img/kobka/prisery)
        nazev: b.nazev, hp: Math.round(b.hp * hpN), maxhp: Math.round(b.hp * hpN),
        dmg: b.dmg.map(x => x * dmgN), iniciativa: b.iniciativa + 1, uhyb: 6, obrana: b.obrana * BOSS_SILA.obrana * Math.min(1.6, Math.max(0.6, dmgN / BOSS_SILA.dmg)),
        schopnosti, zlato: Math.round((60 + hloubka * 6) * 1.5),
        // fáze: 2 = zuřivost pod 50 % životů, 3 = drtivé údery pod 25 % (bossové od 50. patra a finále)
        faze: 1, fazeMax: (b.patro || 0) >= 50 || b.finale ? 3 : 2
    };
}

// Síla bossů oproti původnímu ladění
export const BOSS_SILA = { hp: 1.7, dmg: 1.3, obrana: 1.15 };

// Strážce patra: zesílený nepřítel, který hlídá schody dolů (bez odměny do obchodu)
const PRIDAVKY_STRAZCU = ["Obří", "Starý", "Krvavý", "Prastarý", "Proklatý", "Železný"];
export function novyStrazce(patro, hloubka, r = Math.random) {
    const [druh, n] = nahodne(Object.entries(NEPRATELE).filter(([, x]) => x.od <= hloubka + 1), r);
    const hp = Math.round(n.hp * (1 + hloubka * RUST.hp) * 2.3);
    const sila = (1 + hloubka * RUST.dmg) * 1.2;
    return {
        druh, sprite: druh, varianta: "boss", boss: "strazce", strazce: true,
        nazev: `${nahodne(PRIDAVKY_STRAZCU, r)} ${n.nazev.toLowerCase()} – strážce patra`,
        hp, maxhp: hp, dmg: [n.dmg[0] * sila, n.dmg[1] * sila],
        iniciativa: n.iniciativa, uhyb: Math.min(15, n.uhyb), obrana: n.obrana + 2 + hloubka * 0.15,
        schopnosti: [n.zakl, ...(patro >= 3 ? ["privolani"] : []), ...(patro >= 15 && r() < 0.5 ? [n.pokr] : [])],
        zlato: Math.round(20 + hloubka * 3)
    };
}

// Slabší pomocník, kterého si nepřítel přivolá
export function novyPrivolany(pan, hloubka, r = Math.random) {
    const druh = NEPRATELE[pan.druh] && !pan.finale ? pan.druh : nahodne(Object.keys(NEPRATELE).filter(k => NEPRATELE[k].od <= hloubka), r);
    const n = NEPRATELE[druh];
    const hp = Math.max(5, Math.round(n.hp * (1 + hloubka * RUST.hp) * 0.45));
    const sila = (1 + hloubka * RUST.dmg) * 0.6;
    return {
        druh, sprite: druh, varianta: "privolany", privolany: true,
        nazev: `Přivolaný ${n.nazev.toLowerCase()}`, hp, maxhp: hp,
        dmg: [n.dmg[0] * sila, n.dmg[1] * sila], iniciativa: n.iniciativa, uhyb: n.uhyb, obrana: n.obrana * 0.5,
        schopnosti: [], zlato: 1
    };
}

// Úroveň předmětu podle hloubky (bonus = lepší šance)
export function nahodnaUroven(hloubka, bonus = 0, r = Math.random) {
    const skore = hloubka * 1.3 + bonus + r() * 12;
    const hranice = [7, 15, 25, 37, 51, 67];
    let i = 0;
    while (i < hranice.length && skore >= hranice[i]) i++;
    return i;
}

export function urovenRelikvie(hloubka, bonus = 0, r = Math.random) {
    const x = r() * 100 - hloubka * 0.6 - bonus * 0.5;
    return x < 4 ? 6 : x < 28 ? 5 : 4;
}

export function novaVec(hloubka, { bonus = 0, druh = null, minUroven = 0 } = {}, r = Math.random) {
    druh ||= vahy({ zbran: 47, zbroj: 40, relikvie: 13 }, r);
    // řádové relikvie (Černá růže, Krvavý korál) se nenacházejí, dostane je jen rytíř řádu; Astroláb jen u obchodníka
    const typ = nahodne(Object.keys(druh === "zbran" ? ZBRANE : druh === "zbroj" ? ZBROJE : RELIKVIE).filter(k => druh !== "relikvie" || (!RELIKVIE[k].radova && !RELIKVIE[k].obchodni)), r);
    return {
        id: noveId(), druh, typ,
        // relikvie jsou vždy Epic (4), Legendary (5) nebo God's (6) – vyšší jsou vzácnější a hlouběji
        uroven: druh === "relikvie" ? urovenRelikvie(hloubka, bonus, r) : Math.max(minUroven, nahodnaUroven(hloubka, bonus, r)),
        vzhled: Math.floor(r() * 1e9)
    };
}

// ---------- NÁZVY PŘEDMĚTŮ ----------
const PRIDOMKY = ["Vraní pařát", "Šepot kobky", "Svit luny", "Pomsta mlynáře", "Zub draka", "Poslední slovo",
    "Stín hvozdu", "Železná modlitba", "Krvavý úsvit", "Bouřlivák", "Kostilam", "Hvězdná jiskra",
    "Polibek smrti", "Vlčí tesák", "Studna duší", "Rudý král", "Ticho před bouří", "Hrob a kříž"];

export function nazevVeci(vec) {
    if (vec.druh === "relikvie") return `${UROVNE[vec.uroven]?.nazev || "Epic"} ${RELIKVIE[vec.typ].nazev.replace(/^./, c => c.toLowerCase())}`;
    const u = UROVNE[vec.uroven];
    const zaklad = (vec.druh === "zbran" ? ZBRANE[vec.typ] : ZBROJE[vec.typ]).nazev.toLowerCase();
    const jmeno = vec.uroven >= 4 ? ` „${PRIDOMKY[(vec.vzhled || 0) % PRIDOMKY.length]}“` : "";
    return `${u.nazev} ${zaklad}${jmeno}`;
}
