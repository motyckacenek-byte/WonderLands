// ==========================================
// STRÁNKA SVĚTŮ – termín a stav z administrace
// Když admin u LARPu vyplní termín nebo změní stav (Administrace → LARPy),
// ukáže se to i tady. Bez připojení zůstanou výchozí texty ze stránky.
// ==========================================

import { db, collection, getDocs } from "./firebase.js";
import { STAVY_LARPU } from "./larpy-data.js";

try {
    const snap = await getDocs(collection(db, "larpy"));
    snap.docs.forEach(d => {
        const larp = d.data();
        const termin = document.querySelector(`[data-termin="${d.id}"]`);
        const stav = document.querySelector(`[data-stav="${d.id}"]`);
        if (termin && larp.termin) {
            termin.textContent = larp.misto ? `${larp.termin} · ${larp.misto}` : larp.termin;
            termin.hidden = false;
        }
        if (stav && larp.stav && STAVY_LARPU[larp.stav]) stav.textContent = STAVY_LARPU[larp.stav];
    });
} catch (chyba) {
    console.warn("Termíny LARPů se nenačetly:", chyba);
}
