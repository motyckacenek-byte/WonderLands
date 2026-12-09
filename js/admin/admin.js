// ==========================================
// ADMINISTRACE – hlavní soubor (admin.html)
// Ověří, že je přihlášený admin, a zapne jednotlivé záložky.
// Každá záložka má vlastní soubor ve složce js/admin/.
// ==========================================

import { vyzadujPrihlaseni } from "../prihlaseny.js";
import { spustObjednavky } from "./objednavky.js";
import { spustZbozi } from "./zbozi.js";
import { spustNastaveni } from "./nastaveni.js";
import { spustAdminy } from "./admini.js";

const { user, jeAdmin } = await vyzadujPrihlaseni();

document.querySelector("[data-kontrola]").hidden = true;

if (!jeAdmin) {
    document.querySelector("[data-zakazano]").hidden = false;
} else {
    document.querySelector("[data-admin]").hidden = false;

    // Záložky se načtou až při prvním otevření
    const spusteno = new Set();
    const spoustece = {
        objednavky: () => spustObjednavky(),
        zbozi: () => spustZbozi(),
        nastaveni: () => spustNastaveni(),
        admini: () => spustAdminy(user)
    };

    function otevri(nazev) {
        document.querySelectorAll("[data-zalozka]").forEach(t => t.classList.toggle("aktivni", t.dataset.zalozka === nazev));
        document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== nazev);
        if (!spusteno.has(nazev)) {
            spusteno.add(nazev);
            spoustece[nazev]();
        }
        history.replaceState(null, "", `#${nazev}`);
    }

    document.querySelectorAll("[data-zalozka]").forEach(t => t.addEventListener("click", () => otevri(t.dataset.zalozka)));
    otevri(spoustece[location.hash.slice(1)] ? location.hash.slice(1) : "objednavky");
}

// Zavírání oken (křížek, tlačítko Zrušit, klávesa Esc, klik vedle okna)
document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", e => {
        if (e.target === modal || e.target.closest("[data-zavrit]")) modal.hidden = true;
    });
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelectorAll(".modal").forEach(m => m.hidden = true);
});
