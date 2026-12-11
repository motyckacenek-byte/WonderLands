// ==========================================
// ADMINISTRACE – ZÁJEMCI
// Kolekce "zajemci": typ "tym" (formulář ve studiu, bez přihlášení)
// a typ "dobrovolnik" (formulář v hráčském profilu).
// ==========================================

import { db, collection, getDocs, doc, updateDoc, deleteDoc, query, where } from "../firebase.js";
import { formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";

const seznam = document.querySelector("[data-seznam-zajemcu]");
const vyberTypu = document.querySelector("[data-zajemci-typ]");
const vyrizene = document.querySelector("[data-zajemci-vyrizene]");
const TYPY = { tym: "Do týmu", dobrovolnik: "Dobrovolník" };
let zajemci = [];

// Číslo nevyřízených u položky v menu
export async function spocitejNoveZajemce() {
    try {
        const snap = await getDocs(query(collection(db, "zajemci"), where("vyrizeno", "==", false)));
        const misto = document.querySelector("[data-pocet-zajemcu]");
        misto.textContent = snap.size;
        misto.hidden = snap.size === 0;
    } catch (chyba) {
        console.warn(chyba);
    }
}

export async function spustZajemce() {
    vyberTypu.addEventListener("change", vykresli);
    vyrizene.addEventListener("change", vykresli);
    seznam.addEventListener("click", akce);
    try {
        const snap = await getDocs(collection(db, "zajemci"));
        zajemci = snap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">Nepodařilo se načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    const vyber = zajemci
        .filter(z => vyberTypu.value === "vse" || z.typ === vyberTypu.value)
        .filter(z => vyrizene.checked || !z.vyrizeno);
    if (!vyber.length) {
        seznam.innerHTML = `<p class="prazdne">Žádní zájemci${vyrizene.checked ? "" : " k vyřízení"}.<br>Formulář do týmu je ve Game Studiu, dobrovolnický v hráčském profilu.</p>`;
        return;
    }
    seznam.innerHTML = vyber.map(z => `
        <div class="legenda-admin" style="${z.vyrizeno ? "opacity:0.55" : ""}">
            <strong>${escapeHtml(z.jmeno)}</strong>
            <span class="znacka ${z.typ === "tym" ? "znacka--info" : "znacka--ceka"}">${TYPY[z.typ] || z.typ}</span>
            ${z.role ? `<span class="znacka znacka--ok">${escapeHtml(z.role)}</span>` : ""}
            <small style="color:#888;display:block"><a href="mailto:${escapeHtml(z.email)}" style="color:#c084fc">${escapeHtml(z.email)}</a> · ${formatDatum(z.vytvoreno)}</small>
            ${z.proc ? `<p><strong>Proč:</strong> ${escapeHtml(z.proc)}</p>` : ""}
            ${z.prinos ? `<p><strong>Čím přispěje:</strong> ${escapeHtml(z.prinos)}</p>` : ""}
            ${z.zprava ? `<p>${escapeHtml(z.zprava)}</p>` : ""}
            <button class="tlacitko tlacitko--obrys tlacitko--male" data-zajemce="${z.id}" data-akce="vyrizeno">${z.vyrizeno ? "Vrátit k vyřízení" : "✓ Vyřízeno"}</button>
            <button class="tlacitko tlacitko--cervene tlacitko--male" data-zajemce="${z.id}" data-akce="smazat">Smazat</button>
        </div>`).join("");
}

async function akce(e) {
    const tl = e.target.closest("[data-zajemce]");
    if (!tl) return;
    const z = zajemci.find(x => x.id === tl.dataset.zajemce);
    try {
        if (tl.dataset.akce === "smazat") {
            if (!confirm(`Smazat zájemce ${z.jmeno}?`)) return;
            await deleteDoc(doc(db, "zajemci", z.id));
            zajemci = zajemci.filter(x => x !== z);
        } else {
            await updateDoc(doc(db, "zajemci", z.id), { vyrizeno: !z.vyrizeno });
            z.vyrizeno = !z.vyrizeno;
        }
        oznameni("Uloženo.");
        vykresli();
        spocitejNoveZajemce();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
