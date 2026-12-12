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

export function novyNepritel(hloubka, r = Math.random) {
    const [druh, n] = nahodne(Object.entries(NEPRATELE).filter(([, x]) => x.od <= hloubka), r);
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
        schopnosti: varianta === "killer" ? [n.zakl] : varianta === "demon" ? [n.zakl, n.pokr] : [],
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
    const nasobek = 1 + Math.max(0, hloubka - b.od) * 0.02;
    return {
        druh: b.druh, sprite: b.druh, varianta: "boss", boss: b.id,
        nazev: b.nazev, hp: Math.round(b.hp * nasobek), maxhp: Math.round(b.hp * nasobek),
        dmg: b.dmg.map(x => x * nasobek), iniciativa: b.iniciativa, uhyb: 5, obrana: b.obrana,
        schopnosti, zlato: 60 + hloubka * 3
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

export function novaVec(hloubka, { bonus = 0, druh = null, minUroven = 0 } = {}, r = Math.random) {
    druh ||= vahy({ zbran: 47, zbroj: 40, relikvie: 13 }, r);
    const typ = nahodne(Object.keys(druh === "zbran" ? ZBRANE : druh === "zbroj" ? ZBROJE : RELIKVIE), r);
    return {
        id: noveId(), druh, typ,
        uroven: druh === "relikvie" ? 4 : Math.max(minUroven, nahodnaUroven(hloubka, bonus, r)),
        vzhled: Math.floor(r() * 1e9)
    };
}

// ---------- NÁZVY PŘEDMĚTŮ ----------
const PRIDOMKY = ["Vraní pařát", "Šepot kobky", "Svit luny", "Pomsta mlynáře", "Zub draka", "Poslední slovo",
    "Stín hvozdu", "Železná modlitba", "Krvavý úsvit", "Bouřlivák", "Kostilam", "Hvězdná jiskra",
    "Polibek smrti", "Vlčí tesák", "Studna duší", "Rudý král", "Ticho před bouří", "Hrob a kříž"];

export function nazevVeci(vec) {
    if (vec.druh === "relikvie") return RELIKVIE[vec.typ].nazev;
    const u = UROVNE[vec.uroven];
    const zaklad = (vec.druh === "zbran" ? ZBRANE[vec.typ] : ZBROJE[vec.typ]).nazev.toLowerCase();
    const jmeno = vec.uroven >= 4 ? ` „${PRIDOMKY[(vec.vzhled || 0) % PRIDOMKY.length]}“` : "";
    return `${u.nazev} ${zaklad}${jmeno}`;
}
