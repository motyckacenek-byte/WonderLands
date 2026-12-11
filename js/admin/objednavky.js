// ==========================================
// ADMINISTRACE – OBJEDNÁVKY
// Seznam objednávek, detail a změna stavu (nová → zaplacená → odeslaná → vyřízená).
// ==========================================

import { db, doc, getDoc, writeBatch, increment, serverTimestamp } from "../firebase.js";

// Zaplacené/odeslané/vyřízené objednávky se počítají do ranku hráče (hraciStaty).
// Příznak "zapocitano" hlídá, aby se jedna objednávka nezapočítala dvakrát.
const ZAPOCITAT = ["zaplacena", "odeslana", "pripravena", "vyrizena"];
function zapocitejDoRanku(batch, o, novyStav) {
    if (!o.uzivatelId) return null;
    const ref = doc(db, "hraciStaty", o.uzivatelId);
    if (ZAPOCITAT.includes(novyStav) && !o.zapocitano) {
        batch.update(doc(db, "orders", o.id), { zapocitano: true });
        batch.set(ref, { objednavky: increment(1), utraceno: increment(Number(o.celkem) || 0) }, { merge: true });
        return true;
    }
    if (novyStav === "zrusena" && o.zapocitano) {
        batch.update(doc(db, "orders", o.id), { zapocitano: false });
        batch.set(ref, { objednavky: increment(-1), utraceno: increment(-(Number(o.celkem) || 0)) }, { merge: true });
        return false;
    }
    return null;
}
import { STAVY, formatCena, formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { nactiObjednavky, objednavkyZmeneny, normalizuj } from "./data.js";

const seznam = document.querySelector("[data-seznam-objednavek]");
const filtr = document.querySelector("[data-filtr-stav]");
const hledani = document.querySelector("[data-hledat-objednavky]");
const modal = document.querySelector("[data-modal-objednavka]");
const obsahModalu = modal.querySelector("[data-obsah]");

let objednavky = [];
const vybrane = new Set(); // ID zaškrtnutých objednávek
const lista = document.querySelector("[data-hromadne]");

export function spustObjednavky() {
    filtr.addEventListener("change", vykresli);
    hledani.addEventListener("input", vykresli);
    document.querySelector("[data-obnovit-objednavky]").addEventListener("click", () => nacti(true));
    seznam.addEventListener("click", e => {
        if (e.target.closest(".vyber")) return; // klik na zaškrtávátko neotevírá detail
        const radek = e.target.closest("[data-id]");
        if (radek) otevriDetail(radek.dataset.id);
    });

    // --- Hromadné akce se zaškrtnutými objednávkami ---
    seznam.addEventListener("change", e => {
        if (e.target.matches("[data-vyber-vse]")) {
            seznam.querySelectorAll("[data-vyber]").forEach(ch => {
                ch.checked = e.target.checked;
                ch.checked ? vybrane.add(ch.dataset.vyber) : vybrane.delete(ch.dataset.vyber);
            });
        } else if (e.target.matches("[data-vyber]")) {
            e.target.checked ? vybrane.add(e.target.dataset.vyber) : vybrane.delete(e.target.dataset.vyber);
        }
        aktualizujListu();
    });
    lista.querySelectorAll("[data-hromadne-stav]").forEach(b => b.addEventListener("click", () => zmenStavVybranych(b.dataset.hromadneStav)));
    lista.querySelector("[data-hromadne-zrusit]").addEventListener("click", () => {
        vybrane.clear();
        vykresli();
    });
    nacti();
}

function aktualizujListu() {
    lista.hidden = vybrane.size === 0;
    lista.querySelector("[data-hromadne-pocet]").textContent = vybrane.size;
    const vse = seznam.querySelector("[data-vyber-vse]");
    const policka = [...seznam.querySelectorAll("[data-vyber]")];
    if (vse) {
        vse.checked = policka.length > 0 && policka.every(ch => ch.checked);
        vse.indeterminate = !vse.checked && policka.some(ch => ch.checked);
    }
}

async function zmenStavVybranych(stav) {
    const ids = [...vybrane];
    if (!ids.length) return;
    try {
        const batch = writeBatch(db);
        const zmenyRanku = {};
        ids.forEach(id => {
            batch.update(doc(db, "orders", id), { stav, upraveno: serverTimestamp() });
            const o = objednavky.find(x => x.id === id);
            if (o) zmenyRanku[id] = zapocitejDoRanku(batch, o, stav);
        });
        await batch.commit();
        ids.forEach(id => {
            const o = objednavky.find(x => x.id === id);
            if (!o) return;
            o.stav = stav;
            if (zmenyRanku[id] !== null && zmenyRanku[id] !== undefined) o.zapocitano = zmenyRanku[id];
        });
        vybrane.clear();
        vykresli();
        objednavkyZmeneny();
        oznameni(`${ids.length} ${ids.length === 1 ? "objednávka označena" : ids.length < 5 ? "objednávky označeny" : "objednávek označeno"} jako „${STAVY[stav].text}“.`);
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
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

    // Zaškrtnuté zůstanou jen ty, které jsou vidět
    [...vybrane].forEach(id => { if (!zobrazit.some(o => o.id === id)) vybrane.delete(id); });

    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">${dotaz ? "Nic nenalezeno." : volba === "aktivni" ? "Žádné nevyřízené objednávky 🎉" : "Žádné objednávky."}</p>`;
        aktualizujListu();
        return;
    }

    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            ${radkyTabulky(zobrazit, vybrane)}
        </table>
        </div>`;
    aktualizujListu();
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
            <div class="zbozi-paticka__tlacitka">
                <button type="submit" class="tlacitko">Uložit změny</button>
                <span style="flex:1"></span>
                <button type="button" class="tlacitko tlacitko--cervene tlacitko--male" data-smazat-objednavku>Smazat objednávku</button>
            </div>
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
            ${o.sleva ? `<tr><td style="color:#86efac">Sleva ${o.sleva.procent} % – kód ${escapeHtml(o.sleva.kod)}</td><td></td><td></td><td>−${formatCena(o.sleva.castka)}</td></tr>` : ""}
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
    obsahModalu.querySelector("[data-smazat-objednavku]").addEventListener("click", () => smazObjednavku(o));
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
        const zapocitano = zapocitejDoRanku(batch, o, novyStav);

        // Při zrušení nabídneme vrácení kusů zpět na sklad
        if (novyStav === "zrusena" && o.stav !== "zrusena" &&
            confirm("Objednávka bude zrušena. Vrátit objednané kusy zpět na sklad (aby šly znovu koupit)?")) {
            o.polozky.forEach(p => batch.update(doc(db, "products", p.produktId), { sklad: increment(p.pocet) }));
        }

        await batch.commit();
        Object.assign(o, zmeny, { upraveno: null });
        if (zapocitano !== null) o.zapocitano = zapocitano;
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
// vybrane = Set zaškrtnutých ID (když chybí, tabulka je bez zaškrtávátek – např. na Přehledu)
export function radkyTabulky(seznamObjednavek, vybrane = null) {
    const vyber = vybrane !== null;
    return `<tr>${vyber ? `<th class="vyber"><input type="checkbox" data-vyber-vse aria-label="Vybrat vše"></th>` : ""}<th>Číslo a datum</th><th>Jméno a příjmení</th><th>Doprava</th><th>Platba</th><th>Stav</th><th class="cislo">Cena</th></tr>
        ${seznamObjednavek.map(o => {
            const stav = STAVY[o.stav] || STAVY.nova;
            return `<tr class="klikaci${vyber && vybrane.has(o.id) ? " je-vybrano" : ""}" data-id="${o.id}">
                ${vyber ? `<td class="vyber"><input type="checkbox" data-vyber="${o.id}" ${vybrane.has(o.id) ? "checked" : ""} aria-label="Vybrat objednávku ${o.cislo}"></td>` : ""}
                <td><strong>${o.cislo}</strong><small>${formatDatum(o.vytvoreno)}</small></td>
                <td>${escapeHtml(o.zakaznik?.jmeno)}<small>${escapeHtml(o.email)}</small></td>
                <td>${escapeHtml(o.doprava?.nazev)}</td>
                <td>${escapeHtml(o.platba?.nazev)}</td>
                <td><span class="stitek" style="background:${stav.barva}">${stav.text}</span></td>
                <td class="cislo">${formatCena(o.celkem)}</td>
            </tr>`;
        }).join("")}`;
}

// Smazání objednávky (např. zkušební nebo duplicitní). Nejde vrátit.
async function smazObjednavku(o) {
    if (!confirm(`Opravdu smazat objednávku č. ${o.cislo}?\n\nZmizí i ze statistik a nejde to vrátit. Běžné objednávky je lepší jen zrušit (stav „Zrušená“).`)) return;
    const vratitSklad = o.stav !== "zrusena" && confirm("Vrátit objednané kusy zpět na sklad?");
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, "orders", o.id));
        if (vratitSklad) o.polozky.forEach(p => batch.update(doc(db, "products", p.produktId), { sklad: increment(p.pocet) }));
        await batch.commit();
        objednavky.splice(objednavky.indexOf(o), 1);
        vybrane.delete(o.id);
        modal.hidden = true;
        vykresli();
        objednavkyZmeneny();
        oznameni(`Objednávka č. ${o.cislo} smazána.`);
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
