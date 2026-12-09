// ==========================================
// ADMINISTRACE – ZÁKLADNÍ PŘEHLED
// Čísla nahoře (nové objednávky, tržby…) a tabulka nedávných nákupů.
// ==========================================

import { db, collection, getDocs } from "../firebase.js";
import { formatCena, escapeHtml, prelozChybu } from "../utils.js";
import { nactiObjednavky } from "./data.js";
import { radkyTabulky, otevriDetail } from "./objednavky.js";

const dlazdice = document.querySelector("[data-dlazdice]");
const nedavne = document.querySelector("[data-nedavne]");

export function spustPrehled(otevriSekci) {
    nedavne.addEventListener("click", e => {
        const radek = e.target.closest("[data-id]");
        if (radek) otevriDetail(radek.dataset.id);
    });
    dlazdice.addEventListener("click", e => {
        const d = e.target.closest("[data-sekce]");
        if (d) otevriSekci(d.dataset.sekce);
    });
    window.addEventListener("objednavky-zmena", vykresli);
    vykresli();
}

async function vykresli() {
    try {
        const [objednavky, produktySnap] = await Promise.all([
            nactiObjednavky(),
            getDocs(collection(db, "products"))
        ]);
        const platne = objednavky.filter(o => o.stav !== "zrusena");
        const ted = new Date();
        const tentoMesic = platne.filter(o => {
            const d = o.vytvoreno?.toDate?.();
            return d && d.getMonth() === ted.getMonth() && d.getFullYear() === ted.getFullYear();
        });
        const nove = objednavky.filter(o => o.stav === "nova").length;
        const nevyrizene = objednavky.filter(o => !["vyrizena", "zrusena"].includes(o.stav)).length;
        const skladem = produktySnap.docs.filter(d => d.data().aktivni && d.data().sklad > 0).length;

        dlazdice.innerHTML = [
            ["Nové objednávky", nove, "objednavky", nove > 0],
            ["Nevyřízené celkem", nevyrizene, "objednavky"],
            [`Tržby za ${ted.toLocaleString("cs-CZ", { month: "long" })}`, formatCena(tentoMesic.reduce((s, o) => s + o.celkem, 0)), "objednavky"],
            ["Zboží v nabídce", skladem, "zbozi"]
        ].map(([popis, cislo, sekce, zvyraznit]) => `
            <button class="dlazdice__polozka${zvyraznit ? " dlazdice__polozka--zvyraznena" : ""}" data-sekce="${sekce}">
                <span class="dlazdice__popis">${escapeHtml(popis)}</span>
                <span class="dlazdice__cislo">${cislo}</span>
            </button>`).join("");

        nedavne.innerHTML = objednavky.length
            ? `<div class="tabulka-obal"><table class="tabulka">${radkyTabulky(objednavky.slice(0, 10))}</table></div>`
            : `<p class="prazdne">Zatím žádné objednávky.</p>`;
    } catch (chyba) {
        console.error(chyba);
        nedavne.innerHTML = `<p class="prazdne">Přehled se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}
