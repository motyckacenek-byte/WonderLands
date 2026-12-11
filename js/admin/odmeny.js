// ==========================================
// ADMINISTRACE – ODMĚNY ZE HER
//   slevy/{uid}            sleva za Věž (Game Studio)
//   odmeny/{uid}_{zdroj}   odměny z Kobky: slevy za bosse, unikátní předmět, tajné dárky
// Slevy se spotřebují samy v košíku. Předměty a dárky vyřizuje admin ručně.
// ==========================================

import { db, collection, getDocs, doc, updateDoc, deleteDoc, query, where } from "../firebase.js";
import { formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";

const seznam = document.querySelector("[data-seznam-odmen]");
const souhrn = document.querySelector("[data-odmeny-souhrn]");
const TYPY = { sleva: ["Sleva", "znacka--info"], produkt: ["Unikátní předmět", "znacka--ceka"], darek: ["Tajný dárek", "znacka--ceka"] };
let odmeny = [];

export async function spocitejNevyrizeneOdmeny() {
    try {
        const snap = await getDocs(query(collection(db, "odmeny"), where("pouzito", "==", false)));
        const pocet = snap.docs.filter(d => d.data().typ !== "sleva").length;
        const misto = document.querySelector("[data-pocet-odmen]");
        misto.textContent = pocet;
        misto.hidden = pocet === 0;
    } catch (chyba) {
        console.warn(chyba);
    }
}

export async function spustOdmeny() {
    seznam.addEventListener("click", akce);
    try {
        const [vez, kobka] = await Promise.all([getDocs(collection(db, "slevy")), getDocs(collection(db, "odmeny"))]);
        odmeny = [
            ...vez.docs.map(d => ({ cesta: ["slevy", d.id], hra: "Věž", typ: "sleva", nazev: `Sleva ${d.data().procent} % – vrchol Věže`, ...d.data() })),
            ...kobka.docs.map(d => ({ cesta: ["odmeny", d.id], hra: "Kobka", ...d.data() }))
        ].sort((a, b) => (a.typ !== "sleva" && !a.pouzito ? -1 : 0) - (b.typ !== "sleva" && !b.pouzito ? -1 : 0)
            || (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">Nepodařilo se načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    const slevy = odmeny.filter(o => o.typ === "sleva");
    souhrn.innerHTML = `
        <div class="dlazdice__polozka"><span class="dlazdice__popis">Rozdané slevy</span><span class="dlazdice__cislo">${slevy.length}</span></div>
        <div class="dlazdice__polozka"><span class="dlazdice__popis">Použité slevy</span><span class="dlazdice__cislo">${slevy.filter(o => o.pouzito).length}</span></div>
        <div class="dlazdice__polozka"><span class="dlazdice__popis">Předměty a dárky k vyřízení</span><span class="dlazdice__cislo">${odmeny.filter(o => o.typ !== "sleva" && !o.pouzito).length}</span></div>`;
    if (!odmeny.length) {
        seznam.innerHTML = `<p class="prazdne">Zatím nikdo nic nevyhrál.</p>`;
        return;
    }
    seznam.innerHTML = `<div class="tabulka-obal"><table class="tabulka">
        <tr><th>Odměna</th><th>Hráč</th><th>Hra</th><th>Kód</th><th>Stav</th><th></th></tr>
        ${odmeny.map((o, i) => {
            const [typ, trida] = TYPY[o.typ] || [o.typ, ""];
            return `<tr>
                <td><strong>${escapeHtml(o.nazev || typ)}</strong><small><span class="znacka ${trida}">${typ}</span> ${formatDatum(o.vytvoreno)}</small></td>
                <td>${o.email ? `<a href="mailto:${escapeHtml(o.email)}" style="color:#c084fc">${escapeHtml(o.email)}</a>` : "—"}</td>
                <td>${o.hra}</td>
                <td>${o.kod ? `<code>${escapeHtml(o.kod)}</code>` : "—"}</td>
                <td>${o.pouzito ? `<span class="znacka znacka--ok">${o.typ === "sleva" ? "Použito" : "Vyřízeno"}</span>` : `<span class="znacka znacka--ceka">${o.typ === "sleva" ? "Nepoužito" : "K vyřízení"}</span>`}</td>
                <td style="white-space:nowrap">
                    ${o.typ !== "sleva" && !o.pouzito ? `<button class="tlacitko tlacitko--zelene tlacitko--male" data-odmena="${i}" data-akce="vyridit">✓ Vyřízeno</button>` : ""}
                    <button class="tlacitko tlacitko--cervene tlacitko--male" data-odmena="${i}" data-akce="smazat" title="Smazáním může hráč odměnu získat znovu">✕</button>
                </td>
            </tr>`;
        }).join("")}
    </table></div>`;
}

async function akce(e) {
    const tl = e.target.closest("[data-odmena]");
    if (!tl) return;
    const o = odmeny[Number(tl.dataset.odmena)];
    try {
        if (tl.dataset.akce === "smazat") {
            if (!confirm(`Smazat odměnu „${o.nazev}“? Hráč ji pak může v Kobce získat znovu.`)) return;
            await deleteDoc(doc(db, ...o.cesta));
            odmeny = odmeny.filter(x => x !== o);
        } else {
            await updateDoc(doc(db, ...o.cesta), { pouzito: true });
            o.pouzito = true;
        }
        oznameni("Uloženo.");
        vykresli();
        spocitejNevyrizeneOdmeny();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
