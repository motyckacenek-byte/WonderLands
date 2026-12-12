// ==========================================
// KOBKA – ukládání postupu a odměny
//
// Postup (vybavení, poražení bossové, otevřené tajné dveře) se ukládá
// do prohlížeče a u přihlášeného hráče i do databáze kobka/{uid},
// takže pokračuje na jakémkoli zařízení.
//
// Odměny: odmeny/{uid}_{zdroj} – zdroj = ID bosse nebo tajných dveří.
// Každou odměnu jde získat jen jednou na účet. Slevový kód se použije v košíku.
// ==========================================

import { db, doc, getDoc, setDoc, serverTimestamp } from "../firebase.js";
import { pockejNaUzivatele } from "../prihlaseny.js";
import { BOSSOVE, TAJNE_DVERE } from "./data.js";

const KLIC = "vondrlands-kobka";

export function prazdnyPostup() {
    return {
        rytir: null,
        zlato: 0,
        vybaveno: { zbran: null, zbroj: null, relikvie: [] },
        batoh: [],
        bossove: [],
        dvere: [],
        nejhloubeji: 0,
        vypravy: 0,
        nevyzvednute: [],
        odmeny: []
    };
}

let uzivatel = null;

export async function nactiPostup() {
    let mistni = null;
    try { mistni = JSON.parse(localStorage.getItem(KLIC)); } catch {}
    try {
        ({ user: uzivatel } = await pockejNaUzivatele());
    } catch {
        uzivatel = null;
    }
    // Postup uložený v prohlížeči jiným účtem se nepřebírá
    if (mistni?.vlastnik && mistni.vlastnik !== (uzivatel?.uid || null)) mistni = { nevyzvednute: [] };
    let postup = { ...prazdnyPostup(), ...(mistni || {}) };
    if (uzivatel) postup.vlastnik = uzivatel.uid;
    if (uzivatel) {
        try {
            const snap = await getDoc(doc(db, "kobka", uzivatel.uid));
            if (snap.exists()) {
                const vzdaleny = snap.data();
                // Nevyzvednuté odměny z hraní bez přihlášení se přenesou
                postup = { ...prazdnyPostup(), ...vzdaleny, vlastnik: uzivatel.uid, nevyzvednute: [...new Set([...(vzdaleny.nevyzvednute || []), ...(mistni?.nevyzvednute || [])])] };
            }
        } catch (chyba) {
            console.warn("Postup z databáze se nenačetl:", chyba);
        }
    }
    return postup;
}

export const jePrihlaseny = () => !!uzivatel;

let casovac = null;
export function ulozPostup(postup) {
    try { localStorage.setItem(KLIC, JSON.stringify(postup)); } catch {}
    if (!uzivatel) return;
    clearTimeout(casovac);
    casovac = setTimeout(() => {
        setDoc(doc(db, "kobka", uzivatel.uid), { ...postup, upraveno: serverTimestamp() })
            .catch(chyba => console.warn("Postup se neuložil:", chyba));
    }, 800);
}

// Bez zaměnitelných znaků (0/O, 1/I)
function nahodnyKod() {
    const znaky = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const nahodne = crypto.getRandomValues(new Uint32Array(8));
    return "KB" + [...nahodne].map(n => znaky[n % znaky.length]).join("");
}

function popisOdmeny(zdroj) {
    const boss = BOSSOVE.find(b => b.id === zdroj);
    if (boss) return { ...boss.odmena, nazevZdroje: boss.nazev };
    const dvere = TAJNE_DVERE.find(d => d.id === zdroj);
    if (dvere) return { typ: "darek", nazev: dvere.darek, nazevZdroje: "Tajné dveře" };
    return null;
}

/**
 * Připíše odměnu na účet. Vrátí { stav: "ok" | "prihlasit" | "chyba", odmena }
 * Bez přihlášení si ji hra zapamatuje a připíše ji po přihlášení.
 */
export async function pripisOdmenu(postup, zdroj) {
    const popis = popisOdmeny(zdroj);
    if (!popis) return { stav: "chyba" };
    if (!uzivatel) {
        if (!postup.nevyzvednute.includes(zdroj)) postup.nevyzvednute.push(zdroj);
        ulozPostup(postup);
        return { stav: "prihlasit", odmena: popis };
    }
    try {
        const ref = doc(db, "odmeny", `${uzivatel.uid}_${zdroj}`);
        const snap = await getDoc(ref);
        let data;
        if (snap.exists()) {
            data = snap.data();
        } else {
            data = {
                uid: uzivatel.uid,
                email: uzivatel.email || "",
                zdroj,
                typ: popis.typ,
                procent: popis.typ === "sleva" ? popis.procent : 0,
                nazev: popis.typ === "sleva" ? `Sleva ${popis.procent} % – ${popis.nazevZdroje}` : `${popis.nazev} (${popis.nazevZdroje})`,
                kod: popis.typ === "sleva" ? nahodnyKod() : "",
                pouzito: false,
                vytvoreno: serverTimestamp()
            };
            await setDoc(ref, data);
        }
        postup.nevyzvednute = postup.nevyzvednute.filter(z => z !== zdroj);
        if (!postup.odmeny.some(o => o.zdroj === zdroj)) {
            postup.odmeny.push({ zdroj, typ: data.typ, nazev: data.nazev, kod: data.kod, procent: data.procent });
        }
        ulozPostup(postup);
        return { stav: "ok", odmena: data };
    } catch (chyba) {
        console.warn("Odměna se nepřipsala:", chyba);
        if (!postup.nevyzvednute.includes(zdroj)) postup.nevyzvednute.push(zdroj);
        ulozPostup(postup);
        return { stav: "chyba", odmena: popis };
    }
}

// Po přihlášení připíše odměny získané bez účtu
export async function vyzvedniNevyzvednute(postup) {
    if (!uzivatel || !postup.nevyzvednute.length) return [];
    const vysledky = [];
    for (const zdroj of [...postup.nevyzvednute]) vysledky.push(await pripisOdmenu(postup, zdroj));
    return vysledky.filter(v => v.stav === "ok");
}
