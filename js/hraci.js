// ==========================================
// HRÁČSKÉ PROFILY – společné věci
//
// Databáze:
//   hraci/{uid}        veřejná část: přezdívka, avatar, popis, veřejný ano/ne, koho sleduje
//   hraciStaty/{uid}   statistiky a historie (čte jen majitel, admin, nebo kdokoli když je profil veřejný)
//                      – dotazník píše hráč, čísla a historii jen admin
//   behy/{id}          ukončené běhy LARPů (kdo hrál a za koho) – podle nich se smí hodnotit
//   hodnoceni/{beh}_{od}_{komu}   hodnocení spoluhráče po LARPu (1–5 hvězd)
//   ucastnici/{svet}_{uid}        kdo je teď přihlášený na LARP a za jakou postavu (seznam spoluhráčů)
// ==========================================

import { db, doc, getDoc, getDocs, setDoc, deleteDoc, collection, query, where } from "./firebase.js";
import { escapeHtml } from "./utils.js";

// Obrázky na výběr jako avatar (výřez na obličej)
export const AVATARY = {
    zlodej: { obrazek: "img/zlodej.webp", nazev: "Loupežník" },
    postapo: { obrazek: "img/postapo.webp", nazev: "Poutník pustinou" },
    cyber: { obrazek: "img/cyber.webp", nazev: "Runner" },
    frost: { obrazek: "img/frost.webp", nazev: "Strážce" },
    hospoda: { obrazek: "img/hospoda.webp", nazev: "Hostinský" },
    medival: { obrazek: "img/medival.webp", nazev: "Mág" }
};

// Dotazník při zakládání profilu
export const DOTAZNIK = {
    typ: {
        otazka: "Jaký jsi hráč?", vice: true,
        moznosti: ["Bojovník", "Diplomat a vyjednavač", "Průzkumník a luštitel záhad", "Herec a dramatik", "Stratég", "Tvůrce a řemeslník", "Pohodář, užívám si atmosféru"]
    },
    zanry: {
        otazka: "Jaké světy tě lákají?", vice: true,
        moznosti: ["Fantasy", "Středověk a historie", "Postapo", "Sci-fi a cyberpunk", "Steampunk", "Horor", "Komedie"]
    },
    delka: { otazka: "Jak dlouhé akce máš rád/a?", vice: true, moznosti: ["Pár hodin", "Jednodenní", "Víkendové", "Vícedenní"] },
    intenzita: { otazka: "Jak intenzivní hru chceš?", vice: false, moznosti: ["Pohodová", "Vyvážená", "Hardcore"] },
    zkusenosti: { otazka: "Kolik máš zkušeností s LARPem?", vice: false, moznosti: ["Úplný začátečník", "Pár akcí za sebou", "Ostřílený hráč"] }
};

// Ranky (tier 1–10). Číslo = kolik je potřeba na daný tier.
const PRAHY = {
    larpy: [0, 1, 2, 3, 4, 6, 8, 11, 15, 20],
    obchod: [0, 1, 2, 3, 5, 7, 10, 14, 19, 25]
};
export function tier(pocet, druh) {
    return PRAHY[druh].filter(p => (pocet || 0) >= p).length;
}
// Kolik chybí do dalšího tieru
export function doDalsihoTieru(pocet, druh) {
    const dalsi = PRAHY[druh].find(p => p > (pocet || 0));
    return dalsi === undefined ? null : dalsi - (pocet || 0);
}

export function avatarHtml(hrac, trida = "") {
    const a = AVATARY[hrac?.avatar];
    if (a) return `<img class="avatar ${trida}" src="${a.obrazek}" alt="">`;
    const pismeno = (hrac?.prezdivka || "?").trim().charAt(0).toUpperCase();
    return `<span class="avatar avatar--pismeno ${trida}">${escapeHtml(pismeno)}</span>`;
}

export function hvezdyHtml(prumer, pocet) {
    if (!pocet) return `<span class="hvezdy hvezdy--zadne">Zatím bez hodnocení</span>`;
    const plne = Math.round(prumer);
    return `<span class="hvezdy" title="${prumer.toFixed(1)} z 5">${"★".repeat(plne)}${"☆".repeat(5 - plne)} <small>${prumer.toFixed(1)} (${pocet})</small></span>`;
}

export async function nactiHrace(uid) {
    const snap = await getDoc(doc(db, "hraci", uid));
    return snap.exists() ? { uid, ...snap.data() } : null;
}

// Statistiky může číst jen majitel, admin, nebo kdokoli u veřejného profilu
export async function nactiStaty(uid) {
    try {
        const snap = await getDoc(doc(db, "hraciStaty", uid));
        return snap.exists() ? snap.data() : {};
    } catch {
        return null; // skrytý profil
    }
}

export async function nactiHodnoceni(uid) {
    const snap = await getDocs(query(collection(db, "hodnoceni"), where("komu", "==", uid)));
    const seznam = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    const prumer = seznam.length ? seznam.reduce((s, h) => s + h.hvezdy, 0) / seznam.length : 0;
    return { seznam, prumer, pocet: seznam.length };
}

// Zápis do seznamu spoluhráčů na LARPu (jen hráči s aktivovaným profilem)
export async function zapisUcastnika(svet, uid, prihlaska) {
    const ref = doc(db, "ucastnici", `${svet}_${uid}`);
    if (!prihlaska || prihlaska.stav === "zrusena") return deleteDoc(ref).catch(() => {});
    return setDoc(ref, {
        larp: svet,
        uid,
        postavaNazev: prihlaska.postavaNazev || "",
        frakce: prihlaska.frakce || null
    });
}
