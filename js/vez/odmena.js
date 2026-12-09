// ==========================================
// ODMĚNA ZA VĚŽ – slevový kód
// Každý účet může získat jeden kód. Kód se uloží do databáze (kolekce "slevy",
// dokument = ID uživatele) a dá se jednou použít v košíku.
// Výši slevy nastaví admin v Administraci → Nastavení.
// ==========================================

import { db, doc, getDoc, setDoc, serverTimestamp } from "../firebase.js";
import { pockejNaUzivatele } from "../prihlaseny.js";
import { nactiNastaveni } from "../utils.js";

const KLIC_VYHRY = "vondrlands-vez-vyhra";

// Bez zaměnitelných znaků (0/O, 1/I)
function nahodnyKod() {
    const znaky = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const nahodne = crypto.getRandomValues(new Uint32Array(8));
    return "VL" + [...nahodne].map(n => znaky[n % znaky.length]).join("");
}

export function zapamatujVyhru() {
    try { localStorage.setItem(KLIC_VYHRY, String(Date.now())); } catch {}
}

export function cekaNaVyzvednuti() {
    try { return !!localStorage.getItem(KLIC_VYHRY); } catch { return false; }
}

// Vrátí { stav: "kod" | "prihlasit" | "bez-slevy", kod?, procent?, pouzito? }
export async function vyzvednoutOdmenu() {
    const nastaveni = await nactiNastaveni();
    const procent = Number(nastaveni.hraSleva) || 0;
    if (procent <= 0) return { stav: "bez-slevy" };

    const { user } = await pockejNaUzivatele();
    if (!user) {
        zapamatujVyhru();
        return { stav: "prihlasit", procent };
    }

    const odkaz = doc(db, "slevy", user.uid);
    const existujici = await getDoc(odkaz);
    if (existujici.exists()) {
        try { localStorage.removeItem(KLIC_VYHRY); } catch {}
        const d = existujici.data();
        return { stav: "kod", kod: d.kod, procent: d.procent, pouzito: d.pouzito };
    }

    const kod = nahodnyKod();
    await setDoc(odkaz, {
        kod,
        procent,
        pouzito: false,
        email: user.email,
        vytvoreno: serverTimestamp()
    });
    try { localStorage.removeItem(KLIC_VYHRY); } catch {}
    return { stav: "kod", kod, procent, pouzito: false };
}
