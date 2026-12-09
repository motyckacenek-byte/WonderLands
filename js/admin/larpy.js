// ==========================================
// ADMINISTRACE – LARPY
// Úprava obsahu stránek jednotlivých světů (informace, pravidla, co s sebou, obtížnost…).
// ==========================================

import { db, collection, getDocs, doc, setDoc, serverTimestamp } from "../firebase.js";
import { escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { SVETY, STAVY_LARPU, OBTIZNOSTI } from "../larpy-data.js";

const seznam = document.querySelector("[data-seznam-larpu]");
const modal = document.querySelector("[data-modal-larp]");
const form = modal.querySelector("[data-form-larp]");
let data = {};
let upravovany = null;

export function spustLarpy() {
    seznam.addEventListener("click", e => {
        const radek = e.target.closest("[data-svet]");
        if (radek) otevri(radek.dataset.svet);
    });
    form.addEventListener("submit", uloz);
    nacti();
}

async function nacti() {
    try {
        const snap = await getDocs(collection(db, "larpy"));
        data = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">LARPy se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Svět</th><th>Název akce</th><th>Termín</th><th>Obtížnost</th><th>Stav</th><th></th></tr>
            ${SVETY.map(s => {
                const l = data[s.id] || {};
                return `<tr class="klikaci" data-svet="${s.id}">
                    <td><strong>${escapeHtml(s.nazevSveta)}</strong></td>
                    <td>${escapeHtml(l.nazev || "—")}</td>
                    <td>${escapeHtml(l.termin || "—")}</td>
                    <td>${l.obtiznost ? `${"●".repeat(l.obtiznost)}${"○".repeat(5 - l.obtiznost)}` : "—"}</td>
                    <td class="larp-radek__stav">${escapeHtml(STAVY_LARPU[l.stav] || STAVY_LARPU.pripravujeme)}</td>
                    <td><button class="tlacitko tlacitko--obrys tlacitko--male">Upravit</button></td>
                </tr>`;
            }).join("")}
        </table>
        </div>`;
}

function otevri(id) {
    upravovany = SVETY.find(s => s.id === id);
    const l = data[id] || {};
    form.reset();
    modal.querySelector("[data-nadpis]").textContent = `Upravit LARP – ${upravovany.nazevSveta}`;
    modal.querySelector("[data-nahled]").href = upravovany.stranka;

    form.nazev.value = l.nazev || "";
    form.stav.value = l.stav || "pripravujeme";
    form.podtitul.value = l.podtitul || "";
    form.termin.value = l.termin || "";
    form.misto.value = l.misto || "";
    form.cena.value = l.cena || "";
    form.kapacita.value = l.kapacita || "";
    form.informace.value = l.informace || "";
    form.pravidla.value = l.pravidla || "";
    form.vybava.value = (l.vybava || []).join("\n");
    form.obtiznost.value = String(l.obtiznost || 3);
    form.obtiznostPopis.value = l.obtiznostPopis || "";
    modal.hidden = false;
    form.nazev.focus();
}

async function uloz(e) {
    e.preventDefault();
    const zaznam = {
        nazev: form.nazev.value.trim(),
        stav: form.stav.value,
        podtitul: form.podtitul.value.trim(),
        termin: form.termin.value.trim(),
        misto: form.misto.value.trim(),
        cena: form.cena.value.trim(),
        kapacita: form.kapacita.value.trim(),
        informace: form.informace.value.trim(),
        pravidla: form.pravidla.value.trim(),
        vybava: form.vybava.value.split("\n").map(r => r.trim()).filter(Boolean),
        obtiznost: Number(form.obtiznost.value),
        obtiznostPopis: form.obtiznostPopis.value.trim(),
        upraveno: serverTimestamp()
    };
    try {
        await setDoc(doc(db, "larpy", upravovany.id), zaznam);
        data[upravovany.id] = zaznam;
        vykresli();
        modal.hidden = true;
        oznameni(`${upravovany.nazevSveta} uložen.`);
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

export { OBTIZNOSTI };
