// ==========================================
// ÚVODNÍ STRÁNKA – ukázka zboží "Z dílny"
// Zobrazí až 4 nejnovější kousky skladem. Když v obchodě nic není, sekce zůstane skrytá.
// ==========================================

import { db, collection, query, where, getDocs } from "./firebase.js";
import { kartaHtml } from "./karty.js";

try {
    const snap = await getDocs(query(collection(db, "products"), where("aktivni", "==", true)));
    const produkty = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(p => p.sklad > 0)
        .sort((a, b) => (a.poradi ?? 999) - (b.poradi ?? 999) || (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0))
        .slice(0, 4);

    if (produkty.length > 0) {
        document.querySelector("[data-dilna-produkty]").innerHTML = produkty.map(kartaHtml).join("");
        document.querySelector("[data-dilna]").hidden = false;
    }
} catch (chyba) {
    console.warn("Ukázka z obchodu se nenačetla:", chyba);
}
