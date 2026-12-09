// ==========================================
// ADMINISTRACE – NASTAVENÍ OBCHODU
// Číslo účtu, doprava a její ceny, platby, údaje o prodávajícím.
// Ukládá se do databáze jako dokument settings/shop.
// ==========================================

import { db, doc, setDoc } from "../firebase.js";
import { nactiNastaveni, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { cisloUctuNaIban } from "../qr-platba.js";

const form = document.querySelector("[data-form-nastaveni]");
const dopravaBox = form.querySelector("[data-nastaveni-doprava]");
const platbyBox = form.querySelector("[data-nastaveni-platby]");
const ibanInfo = form.querySelector("[data-iban-info]");

let nastaveni;

export async function spustNastaveni() {
    nastaveni = structuredClone(await nactiNastaveni());

    form.cisloUctu.value = nastaveni.cisloUctu || "";
    form.prijemce.value = nastaveni.prijemce || "";
    form.osobniPrevzetiInfo.value = nastaveni.osobniPrevzetiInfo || "";
    form.zasilkovnaApiKlic.value = nastaveni.zasilkovnaApiKlic || "";
    form.prodavajici.value = nastaveni.prodavajici || "";
    form.hraSleva.value = nastaveni.hraSleva ?? 10;

    dopravaBox.innerHTML = nastaveni.doprava.map(radekHtml("doprava", "cena", "Cena v Kč")).join("");
    platbyBox.innerHTML = nastaveni.platby.map(radekHtml("platba", "poplatek", "Příplatek v Kč")).join("");

    form.cisloUctu.addEventListener("input", ukazIban);
    ukazIban();
    form.addEventListener("submit", uloz);
}

// Jeden řádek pro dopravu nebo platbu: zapnuto + název + cena
const radekHtml = (typ, poleCeny, popisekCeny) => polozka => `
    <div class="formular__radek" style="grid-template-columns: auto 2fr 1fr; align-items: end" data-${typ}="${escapeHtml(polozka.id)}">
        <label class="zaskrtavatko" title="Nabízet zákazníkům"><input type="checkbox" name="aktivni" ${polozka.aktivni ? "checked" : ""}></label>
        <div class="pole"><label>Název</label><input name="nazev" value="${escapeHtml(polozka.nazev)}"></div>
        <div class="pole"><label>${popisekCeny}</label><input name="${poleCeny}" type="number" min="0" step="1" value="${polozka[poleCeny] ?? 0}"></div>
    </div>`;

function ukazIban() {
    const cislo = form.cisloUctu.value.trim();
    if (!cislo) {
        ibanInfo.textContent = "Bez čísla účtu se zákazníkům QR kód nezobrazí.";
        ibanInfo.style.color = "";
        return;
    }
    const iban = cisloUctuNaIban(cislo);
    ibanInfo.textContent = iban ? `✓ IBAN: ${iban}` : "Číslo účtu nemá správný tvar (předčíslí-číslo/kód banky).";
    ibanInfo.style.color = iban ? "#86efac" : "#fca5a5";
}

function prectiRadky(box, typ, poleCeny, puvodni) {
    return [...box.querySelectorAll(`[data-${typ}]`)].map(radek => {
        const id = radek.getAttribute(`data-${typ}`);
        return {
            ...puvodni.find(p => p.id === id),
            id,
            nazev: radek.querySelector("[name=nazev]").value.trim(),
            [poleCeny]: Math.max(0, Math.round(Number(radek.querySelector(`[name=${poleCeny}]`).value) || 0)),
            aktivni: radek.querySelector("[name=aktivni]").checked
        };
    });
}

async function uloz(e) {
    e.preventDefault();
    const cisloUctu = form.cisloUctu.value.trim();
    const iban = cisloUctuNaIban(cisloUctu);
    if (cisloUctu && !iban) return oznameni("Opravte číslo účtu.", "chyba");

    const doprava = prectiRadky(dopravaBox, "doprava", "cena", nastaveni.doprava);
    const platby = prectiRadky(platbyBox, "platba", "poplatek", nastaveni.platby);
    if (!doprava.some(d => d.aktivni)) return oznameni("Zapněte aspoň jeden způsob dopravy.", "chyba");
    if (!platby.some(p => p.aktivni)) return oznameni("Zapněte aspoň jeden způsob platby.", "chyba");

    const data = {
        cisloUctu,
        iban,
        prijemce: form.prijemce.value.trim(),
        doprava,
        platby,
        osobniPrevzetiInfo: form.osobniPrevzetiInfo.value.trim(),
        zasilkovnaApiKlic: form.zasilkovnaApiKlic.value.trim(),
        prodavajici: form.prodavajici.value.trim(),
        hraSleva: Math.max(0, Math.min(50, Math.round(Number(form.hraSleva.value) || 0)))
    };

    try {
        await setDoc(doc(db, "settings", "shop"), data);
        Object.assign(nastaveni, data);
        oznameni("Nastavení uloženo.");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
