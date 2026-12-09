// ==========================================
// ADMINISTRACE – OBJEDNÁVKY
// Seznam objednávek, detail a změna stavu (nová → zaplacená → odeslaná → vyřízená).
// ==========================================

import { db, doc, getDoc, writeBatch, increment, serverTimestamp } from "../firebase.js";
import { STAVY, formatCena, formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { nactiObjednavky, objednavkyZmeneny, normalizuj } from "./data.js";

const seznam = document.querySelector("[data-seznam-objednavek]");
const filtr = document.querySelector("[data-filtr-stav]");
const hledani = document.querySelector("[data-hledat-objednavky]");
const modal = document.querySelector("[data-modal-objednavka]");
const obsahModalu = modal.querySelector("[data-obsah]");

let objednavky = [];

export function spustObjednavky() {
    filtr.addEventListener("change", vykresli);
    hledani.addEventListener("input", vykresli);
    document.querySelector("[data-obnovit-objednavky]").addEventListener("click", () => nacti(true));
    seznam.addEventListener("click", e => {
        const radek = e.target.closest("[data-id]");
        if (radek) otevriDetail(radek.dataset.id);
    });
    nacti();
}

// Hledání z horní lišty: vyplní hledání a ukáže všechny objednávky
export function hledatObjednavky(dotaz) {
    hledani.value = dotaz;
    filtr.value = "vse";
    vykresli();
}

async function nacti(znovu = false) {
    seznam.innerHTML = `<p class="nacitani">Načítám…</p>`;
    try {
        objednavky = await nactiObjednavky(znovu);
        vykresli();
    } catch (chyba) {
        console.error(chyba);
        seznam.innerHTML = `<p class="prazdne">Objednávky se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    const volba = filtr.value;
    const dotaz = normalizuj(hledani.value.trim());
    const zobrazit = objednavky
        .filter(o => volba === "vse" ? true
            : volba === "aktivni" ? !["vyrizena", "zrusena"].includes(o.stav)
            : o.stav === volba)
        .filter(o => !dotaz || normalizuj(`${o.cislo} ${o.zakaznik?.jmeno} ${o.email} ${o.zakaznik?.telefon}`).includes(dotaz));

    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">${dotaz ? "Nic nenalezeno." : volba === "aktivni" ? "Žádné nevyřízené objednávky 🎉" : "Žádné objednávky."}</p>`;
        return;
    }

    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            ${radkyTabulky(zobrazit)}
        </table>
        </div>`;
}

export async function otevriDetail(id) {
    if (!objednavky.length) objednavky = await nactiObjednavky();
    const o = objednavky.find(x => x.id === id);
    if (!o) return;

    // Kontrola cen: porovnáme ceny v objednávce s cenami v obchodě
    const aktualniCeny = await Promise.all(o.polozky.map(p =>
        getDoc(doc(db, "products", p.produktId)).then(s => s.exists() ? s.data().cena : null).catch(() => null)));

    const z = o.zakaznik || {};
    obsahModalu.innerHTML = `
        <h2>Objednávka č. ${o.cislo}</h2>
        <p class="pole__napoveda">${formatDatum(o.vytvoreno)} · ${escapeHtml(o.email)}</p>
        <br>

        <form class="formular" data-zmena-stavu>
            <div class="formular__radek">
                <div class="pole">
                    <label>Stav</label>
                    <select name="stav">
                        ${Object.entries(STAVY).map(([k, s]) => `<option value="${k}" ${k === o.stav ? "selected" : ""}>${s.text}</option>`).join("")}
                    </select>
                </div>
                <div class="pole">
                    <label>Číslo zásilky pro sledování</label>
                    <input name="sledovani" value="${escapeHtml(o.sledovani || "")}" placeholder="zákazník ho uvidí u objednávky">
                </div>
            </div>
            <div class="pole">
                <label>Interní poznámka (zákazník ji nevidí)</label>
                <input name="interniPoznamka" value="${escapeHtml(o.interniPoznamka || "")}">
            </div>
            <div><button type="submit" class="tlacitko">Uložit změny</button></div>
        </form>

        <br>
        <h3>Zboží</h3>
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Položka</th><th>Ks</th><th>Cena/ks</th><th>Celkem</th></tr>
            ${o.polozky.map((p, i) => `<tr>
                <td>${escapeHtml(p.nazev)}
                    ${aktualniCeny[i] !== null && aktualniCeny[i] !== p.cena
                        ? `<br><span style="color:#fca5a5">⚠ V obchodě je teď cena ${formatCena(aktualniCeny[i])}</span>` : ""}</td>
                <td>${p.pocet}</td>
                <td>${formatCena(p.cena)}</td>
                <td>${formatCena(p.cena * p.pocet)}</td>
            </tr>`).join("")}
            <tr><td>${escapeHtml(o.doprava.nazev)}</td><td></td><td></td><td>${formatCena(o.doprava.cena)}</td></tr>
            ${o.platba.poplatek ? `<tr><td>${escapeHtml(o.platba.nazev)}</td><td></td><td></td><td>${formatCena(o.platba.poplatek)}</td></tr>` : ""}
            <tr><td><strong>Celkem</strong></td><td></td><td></td><td><strong>${formatCena(o.celkem)}</strong></td></tr>
        </table>
        </div>

        <br>
        <div class="formular__radek">
            <div>
                <h3>Zákazník</h3>
                <p>${escapeHtml(z.jmeno)}<br>
                <a href="tel:${escapeHtml(z.telefon)}">${escapeHtml(z.telefon)}</a><br>
                <a href="mailto:${escapeHtml(o.email)}">${escapeHtml(o.email)}</a></p>
            </div>
            <div>
                <h3>Doručení a platba</h3>
                <p>${escapeHtml(o.doprava.nazev)}<br>
                ${o.doprava.misto ? `${escapeHtml(o.doprava.misto)}${o.doprava.mistoId ? ` (ID ${escapeHtml(o.doprava.mistoId)})` : ""}<br>` : ""}
                ${z.ulice ? `${escapeHtml(z.ulice)}, ${escapeHtml(z.psc)} ${escapeHtml(z.mesto)}<br>` : ""}
                ${escapeHtml(o.platba.nazev)} · VS ${o.cislo}</p>
            </div>
        </div>
        ${o.poznamka ? `<br><div class="hlaska hlaska--info"><strong>Poznámka zákazníka:</strong> ${escapeHtml(o.poznamka)}</div>` : ""}
    `;

    obsahModalu.querySelector("[data-zmena-stavu]").addEventListener("submit", e => ulozZmeny(e, o));
    modal.hidden = false;
}

async function ulozZmeny(e, o) {
    e.preventDefault();
    const form = e.target;
    const novyStav = form.stav.value;
    const zmeny = {
        stav: novyStav,
        sledovani: form.sledovani.value.trim(),
        interniPoznamka: form.interniPoznamka.value.trim(),
        upraveno: serverTimestamp()
    };

    try {
        const batch = writeBatch(db);
        batch.update(doc(db, "orders", o.id), zmeny);

        // Při zrušení nabídneme vrácení kusů zpět na sklad
        if (novyStav === "zrusena" && o.stav !== "zrusena" &&
            confirm("Objednávka bude zrušena. Vrátit objednané kusy zpět na sklad (aby šly znovu koupit)?")) {
            o.polozky.forEach(p => batch.update(doc(db, "products", p.produktId), { sklad: increment(p.pocet) }));
        }

        await batch.commit();
        Object.assign(o, zmeny, { upraveno: null });
        vykresli();
        objednavkyZmeneny();
        modal.hidden = true;
        oznameni(`Objednávka č. ${o.cislo} uložena.`);
    } catch (chyba) {
        console.error(chyba);
        oznameni(prelozChybu(chyba), "chyba");
    }
}

// Řádky tabulky objednávek – používá je i Základní přehled
export function radkyTabulky(seznamObjednavek) {
    return `<tr><th>Číslo a datum</th><th>Jméno a příjmení</th><th>Doprava</th><th>Platba</th><th>Stav</th><th class="cislo">Cena</th></tr>
        ${seznamObjednavek.map(o => {
            const stav = STAVY[o.stav] || STAVY.nova;
            return `<tr class="klikaci" data-id="${o.id}">
                <td><strong>${o.cislo}</strong><small>${formatDatum(o.vytvoreno)}</small></td>
                <td>${escapeHtml(o.zakaznik?.jmeno)}<small>${escapeHtml(o.email)}</small></td>
                <td>${escapeHtml(o.doprava?.nazev)}</td>
                <td>${escapeHtml(o.platba?.nazev)}</td>
                <td><span class="stitek" style="background:${stav.barva}">${stav.text}</span></td>
                <td class="cislo">${formatCena(o.celkem)}</td>
            </tr>`;
        }).join("")}`;
}
