// ==========================================
// POMOCNÉ FUNKCE PRO CELÝ E-SHOP
// ==========================================

import { db, doc, getDoc } from "./firebase.js";

// Kategorie zboží – klíč se ukládá do databáze, text se ukazuje lidem
// Pořadí tady = pořadí filtrů v obchodě. Novou kategorii přidáte novým řádkem.
export const KATEGORIE = {
    obraz: "Obrazy na plátně",
    skicak: "Skicáky",
    kniha: "Knihy s ilustracemi"
};

// Stavy objednávky – pořadí je i pořadí, jak objednávka postupuje
export const STAVY = {
    nova: { text: "Nová", barva: "#a855f7" },
    zaplacena: { text: "Zaplacená", barva: "#3b82f6" },
    odeslana: { text: "Odeslaná", barva: "#f59e0b" },
    pripravena: { text: "Připravená k převzetí", barva: "#f59e0b" },
    vyrizena: { text: "Vyřízená", barva: "#22c55e" },
    zrusena: { text: "Zrušená", barva: "#ef4444" }
};

// Výchozí nastavení obchodu. Admin si ho přepíše v administraci (karta Nastavení).
export const VYCHOZI_NASTAVENI = {
    doprava: [
        { id: "zasilkovna", nazev: "Zásilkovna – výdejní místo", cena: 89, aktivni: true },
        { id: "posta", nazev: "Česká pošta – balík do ruky", cena: 139, aktivni: true },
        { id: "osobne", nazev: "Osobní převzetí", cena: 0, aktivni: true }
    ],
    platby: [
        { id: "prevod", nazev: "Bankovní převod (QR kód)", poplatek: 0, aktivni: true },
        { id: "dobirka", nazev: "Dobírka", poplatek: 39, aktivni: true }
    ],
    iban: "",            // např. CZ6508000000192000145399
    cisloUctu: "",       // jen pro zobrazení, např. 19-2000145399/0800
    prijemce: "VondrLands",
    zasilkovnaApiKlic: "",
    osobniPrevzetiInfo: "Místo a čas převzetí domluvíme e-mailem.",
    prodavajici: "",
    hraSleva: 10         // sleva v % za vyskákání tajné Věže (0 = bez odměny)
};

let nastaveniCache = null;

// Načte nastavení obchodu z databáze (dokument settings/shop)
export async function nactiNastaveni() {
    if (nastaveniCache) return nastaveniCache;
    try {
        const snap = await getDoc(doc(db, "settings", "shop"));
        nastaveniCache = { ...VYCHOZI_NASTAVENI, ...(snap.exists() ? snap.data() : {}) };
    } catch (chyba) {
        console.error("Nastavení se nepodařilo načíst:", chyba);
        nastaveniCache = { ...VYCHOZI_NASTAVENI };
    }
    return nastaveniCache;
}

// 1290 -> "1 290 Kč"
export function formatCena(castka) {
    return new Intl.NumberFormat("cs-CZ").format(Math.round(castka || 0)) + " Kč";
}

// Datum z Firestore -> "9. 12. 2026 14:30"
export function formatDatum(timestamp) {
    if (!timestamp) return "";
    const datum = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return datum.toLocaleString("cs-CZ", { day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// Ochrana proti vložení HTML kódu do textu (např. ze jména zákazníka)
export function escapeHtml(text) {
    return String(text ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// Přečte parametr z adresy, např. produkt.html?id=abc -> "abc"
export function parametr(nazev) {
    return new URLSearchParams(location.search).get(nazev);
}

// Malá vyskakovací zpráva vpravo dole
export function oznameni(text, typ = "ok") {
    let box = document.querySelector(".toast-box");
    if (!box) {
        box = document.createElement("div");
        box.className = "toast-box";
        document.body.append(box);
    }
    const zprava = document.createElement("div");
    zprava.className = `toast toast--${typ}`;
    zprava.textContent = text;
    box.append(zprava);
    setTimeout(() => zprava.remove(), 4000);
}

// Přeloží chybové kódy Firebase do češtiny
export function prelozChybu(chyba) {
    const kod = chyba?.code || "";
    const preklady = {
        "auth/invalid-email": "E-mail nemá správný tvar.",
        "auth/missing-password": "Vyplňte heslo.",
        "auth/weak-password": "Heslo je příliš slabé – použijte aspoň 6 znaků.",
        "auth/email-already-in-use": "Účet s tímto e-mailem už existuje. Zkuste se přihlásit.",
        "auth/invalid-credential": "Špatný e-mail nebo heslo.",
        "auth/wrong-password": "Špatný e-mail nebo heslo.",
        "auth/user-not-found": "Účet s tímto e-mailem neexistuje.",
        "auth/too-many-requests": "Příliš mnoho pokusů. Zkuste to za chvíli znovu.",
        "auth/popup-closed-by-user": "Okno pro přihlášení bylo zavřeno.",
        "auth/network-request-failed": "Chyba připojení k internetu.",
        "auth/unauthorized-domain": "Tato adresa webu není ve Firebase povolená (viz NAVOD.md).",
        "permission-denied": "Na tuto akci nemáte oprávnění.",
        "unavailable": "Databáze je teď nedostupná. Zkontrolujte připojení."
    };
    return preklady[kod] || chyba?.message || "Něco se pokazilo. Zkuste to znovu.";
}

// Zaznamená událost do analytiky (registrace, objednávka, spuštění hry…).
// Když návštěvník analytiku nepovolil, nic se neuloží.
export function udalost(nazev) {
    document.dispatchEvent(new CustomEvent("vondrlands:udalost", { detail: nazev }));
}
