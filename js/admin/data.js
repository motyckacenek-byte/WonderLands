// ==========================================
// ADMINISTRACE – společné načítání dat
// Objednávky a zákazníky potřebuje víc sekcí (přehled, objednávky, zákazníci),
// tak se načtou jednou a sdílí se.
// ==========================================

import { db, collection, query, orderBy, limit, getDocs } from "../firebase.js";

let objednavky = null;
let uzivatele = null;

export async function nactiObjednavky(znovu = false) {
    if (!objednavky || znovu) {
        const snap = await getDocs(query(collection(db, "orders"), orderBy("vytvoreno", "desc"), limit(2000)));
        objednavky = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        window.dispatchEvent(new CustomEvent("objednavky-zmena"));
    }
    return objednavky;
}

export function objednavkyZmeneny() {
    window.dispatchEvent(new CustomEvent("objednavky-zmena"));
}

export async function nactiUzivatele(znovu = false) {
    if (!uzivatele || znovu) {
        const snap = await getDocs(collection(db, "users"));
        uzivatele = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return uzivatele;
}

// Hledání bez ohledu na velikost písmen a háčky ("cerny" najde "Černý")
export function normalizuj(text) {
    return String(text ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
