// ==========================================
// ADMINISTRACE – LEGENDY HRÁČŮ
// Hráči posílají legendy z hráčského profilu (kolekce "legendy", stav "ceka").
// Schválené ("schvaleno") se ukážou na stránce světa v záložce Legendy.
// ==========================================

import { db, collection, getDocs, doc, updateDoc, deleteDoc } from "../firebase.js";
import { formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { SVETY } from "../larpy-data.js";

const seznam = document.querySelector("[data-seznam-legend]");
const STAVY = { ceka: ["Čeká", "znacka--ceka"], schvaleno: ["Zveřejněno", "znacka--ok"], zamitnuto: ["Zamítnuto", "znacka--ne"] };
let legendy = [];

export async function spustLegendy() {
    seznam.addEventListener("click", akce);
    try {
        const snap = await getDocs(collection(db, "legendy"));
        // Nejdřív čekající, pak od nejnovějších
        legendy = snap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.stav === "ceka" ? 0 : 1) - (b.stav === "ceka" ? 0 : 1) || (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">Legendy se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    if (!legendy.length) {
        seznam.innerHTML = `<p class="prazdne">Zatím žádné legendy od hráčů.</p>`;
        return;
    }
    seznam.innerHTML = legendy.map(l => {
        const [text, trida] = STAVY[l.stav] || [l.stav, ""];
        return `<div class="legenda-admin">
            <strong>${escapeHtml(l.nazev)}</strong> <span class="znacka ${trida}">${text}</span>
            <small style="color:#888;display:block">${escapeHtml(l.autor || "")} · ${escapeHtml(SVETY.find(s => s.id === l.larp)?.nazevSveta || l.larp)} · ${formatDatum(l.vytvoreno)}</small>
            <p>${escapeHtml(l.text)}</p>
            ${l.stav !== "schvaleno" ? `<button class="tlacitko tlacitko--zelene tlacitko--male" data-legenda="${l.id}" data-stav="schvaleno">Zveřejnit</button>` : ""}
            ${l.stav !== "zamitnuto" ? `<button class="tlacitko tlacitko--obrys tlacitko--male" data-legenda="${l.id}" data-stav="zamitnuto">${l.stav === "schvaleno" ? "Skrýt" : "Zamítnout"}</button>` : ""}
            <button class="tlacitko tlacitko--cervene tlacitko--male" data-legenda="${l.id}" data-smazat>Smazat</button>
        </div>`;
    }).join("");
}

async function akce(e) {
    const tlacitko = e.target.closest("[data-legenda]");
    if (!tlacitko) return;
    const l = legendy.find(x => x.id === tlacitko.dataset.legenda);
    try {
        if (tlacitko.hasAttribute("data-smazat")) {
            if (!confirm(`Smazat legendu „${l.nazev}“?`)) return;
            await deleteDoc(doc(db, "legendy", l.id));
            legendy = legendy.filter(x => x !== l);
            oznameni("Legenda smazána.");
        } else {
            await updateDoc(doc(db, "legendy", l.id), { stav: tlacitko.dataset.stav });
            l.stav = tlacitko.dataset.stav;
            oznameni(l.stav === "schvaleno" ? "Legenda je na webu." : "Legenda skrytá.");
        }
        vykresli();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
