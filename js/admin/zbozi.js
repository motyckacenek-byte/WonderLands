// ==========================================
// ADMINISTRACE – ZBOŽÍ
// Přidání, úprava, skrytí a smazání zboží včetně fotek.
// ==========================================

import {
    db, collection, getDocs, doc, setDoc, updateDoc, deleteDoc, serverTimestamp
} from "../firebase.js";
import { KATEGORIE, formatCena, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { vytvorNahled, nahrajFotku, nactiFotku, smazFotku } from "../obrazky.js";

const seznam = document.querySelector("[data-seznam-zbozi]");
const modal = document.querySelector("[data-modal-zbozi]");
const form = modal.querySelector("[data-form-zbozi]");
const parametryBox = form.querySelector("[data-parametry]");
const fotkyBox = form.querySelector("[data-fotky]");
const chybaBox = form.querySelector("[data-chyba]");

// Předvyplněné parametry podle kategorie (dají se smazat nebo přepsat)
const VYCHOZI_PARAMETRY = {
    obraz: ["Rozměry", "Technika", "Rok vzniku"],
    skicak: ["Formát", "Počet stran", "Vazba"]
};

let produkty = [];
let upravovany = null;  // produkt, který se právě upravuje (null = nový)
let fotky = [];         // [{ id?, src, soubor? }] – id mají už nahrané fotky, soubor mají nové
let smazaneFotky = [];  // ID fotek ke smazání po uložení

export function spustZbozi() {
    form.kategorie.innerHTML = Object.entries(KATEGORIE).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");

    document.querySelector("[data-pridat-zbozi]").addEventListener("click", () => otevri(null));
    seznam.addEventListener("click", e => {
        const tlacitko = e.target.closest("[data-upravit]");
        if (tlacitko) return otevri(produkty.find(p => p.id === tlacitko.dataset.upravit));
        const prepinac = e.target.closest("[data-zverejnit]");
        if (prepinac) prepniZverejneni(prepinac.dataset.zverejnit, prepinac.checked);
    });

    form.querySelector("[data-pridat-parametr]").addEventListener("click", () => pridejParametr());
    parametryBox.addEventListener("click", e => {
        if (e.target.closest("[data-odebrat-parametr]")) e.target.closest("[data-parametr]").remove();
    });
    form.kategorie.addEventListener("change", () => {
        // U nového zboží vyměníme prázdné předvyplněné parametry podle kategorie
        if (!upravovany && [...parametryBox.querySelectorAll("[name=hodnota]")].every(i => !i.value)) {
            parametryBox.innerHTML = "";
            (VYCHOZI_PARAMETRY[form.kategorie.value] || []).forEach(n => pridejParametr(n));
        }
    });

    form.querySelector("[data-nahrat-fotky]").addEventListener("change", e => {
        [...e.target.files].forEach(soubor => fotky.push({ src: URL.createObjectURL(soubor), soubor }));
        e.target.value = "";
        vykresliFotky();
    });
    fotkyBox.addEventListener("click", e => {
        const polozka = e.target.closest("[data-index]");
        if (!polozka) return;
        const i = Number(polozka.dataset.index);
        if (e.target.closest("[data-odebrat-fotku]")) {
            const [odebrana] = fotky.splice(i, 1);
            if (odebrana.id) smazaneFotky.push(odebrana.id);
        } else {
            fotky.unshift(...fotky.splice(i, 1)); // kliknutá fotka bude hlavní
        }
        vykresliFotky();
    });

    form.addEventListener("submit", uloz);
    form.querySelector("[data-smazat]").addEventListener("click", smaz);

    nacti();
}

async function nacti() {
    try {
        const snap = await getDocs(collection(db, "products"));
        produkty = snap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        vykresli();
    } catch (chyba) {
        console.error(chyba);
        seznam.innerHTML = `<p class="prazdne">Zboží se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    if (produkty.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Zatím tu žádné zboží není. Klikněte na „+ Přidat zboží“.</p>`;
        return;
    }
    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th></th><th>Název</th><th>Kategorie</th><th>Cena</th><th>Skladem</th><th>Zveřejněno</th><th></th></tr>
            ${produkty.map(p => `<tr>
                <td><div class="tabulka__nahled" style="background-image:url('${p.nahled || ""}')"></div></td>
                <td><strong>${escapeHtml(p.nazev)}</strong></td>
                <td>${escapeHtml(KATEGORIE[p.kategorie] || p.kategorie)}</td>
                <td>${formatCena(p.cena)}</td>
                <td>${p.sklad > 0 ? `${p.sklad} ks` : `<span style="color:#fca5a5">prodáno</span>`}</td>
                <td><input type="checkbox" data-zverejnit="${p.id}" ${p.aktivni ? "checked" : ""} aria-label="Zveřejněno"></td>
                <td><button class="tlacitko tlacitko--obrys tlacitko--male" data-upravit="${p.id}">Upravit</button></td>
            </tr>`).join("")}
        </table>
        </div>`;
}

async function prepniZverejneni(id, aktivni) {
    try {
        await updateDoc(doc(db, "products", id), { aktivni, upraveno: serverTimestamp() });
        produkty.find(p => p.id === id).aktivni = aktivni;
        oznameni(aktivni ? "Zboží je vidět v obchodě." : "Zboží je skryté.");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
        nacti();
    }
}

// ---------- OKNO PRO ÚPRAVU ----------
function pridejParametr(nazev = "", hodnota = "") {
    const radek = document.createElement("div");
    radek.className = "formular__radek";
    radek.dataset.parametr = "";
    radek.style.gridTemplateColumns = "1fr 1.5fr auto";
    radek.innerHTML = `
        <div class="pole"><input name="nazevParametru" placeholder="Název (např. Rozměry)" value="${escapeHtml(nazev)}"></div>
        <div class="pole"><input name="hodnota" placeholder="Hodnota (např. 40 × 60 cm)" value="${escapeHtml(hodnota)}"></div>
        <button type="button" class="tlacitko tlacitko--obrys tlacitko--male" data-odebrat-parametr title="Odebrat">✕</button>`;
    parametryBox.append(radek);
}

function vykresliFotky() {
    fotkyBox.innerHTML = fotky.map((f, i) => `
        <div class="foto-seznam__polozka" data-index="${i}" title="Kliknutím nastavíte jako hlavní">
            <img src="${f.src}" alt="">
            <button type="button" data-odebrat-fotku title="Odebrat">✕</button>
        </div>`).join("");
}

async function otevri(produkt) {
    upravovany = produkt;
    smazaneFotky = [];
    chybaBox.hidden = true;
    form.reset();
    parametryBox.innerHTML = "";
    modal.querySelector("[data-nadpis]").textContent = produkt ? "Upravit zboží" : "Nové zboží";
    form.querySelector("[data-smazat]").hidden = !produkt;

    if (produkt) {
        form.nazev.value = produkt.nazev || "";
        form.kategorie.value = produkt.kategorie || "obraz";
        form.poradi.value = produkt.poradi ?? "";
        form.cena.value = produkt.cena ?? "";
        form.sklad.value = produkt.sklad ?? 0;
        form.popis.value = produkt.popis || "";
        form.aktivni.checked = !!produkt.aktivni;
        (produkt.parametry || []).forEach(p => pridejParametr(p.nazev, p.hodnota));
        // Nejdřív ukážeme náhled, velké fotky se donačtou
        fotky = (produkt.obrazky || []).map((id, i) => ({ id, src: i === 0 && produkt.nahled ? produkt.nahled : "" }));
        vykresliFotky();
        modal.hidden = false;
        const data = await Promise.all(fotky.map(f => nactiFotku(f.id).catch(() => null)));
        fotky.forEach((f, i) => { if (data[i]) f.src = data[i]; });
        fotky = fotky.filter(f => f.src);
        vykresliFotky();
    } else {
        form.kategorie.value = "obraz";
        form.sklad.value = 1;
        form.aktivni.checked = true;
        (VYCHOZI_PARAMETRY.obraz).forEach(n => pridejParametr(n));
        fotky = [];
        vykresliFotky();
        modal.hidden = false;
    }
    form.nazev.focus();
}

async function uloz(e) {
    e.preventDefault();
    chybaBox.hidden = true;

    const nazev = form.nazev.value.trim();
    const cena = Number(form.cena.value);
    const sklad = Number(form.sklad.value);
    if (!nazev) return ukazChybu("Vyplňte název.");
    if (!Number.isFinite(cena) || cena < 0 || form.cena.value === "") return ukazChybu("Vyplňte cenu.");
    if (!Number.isInteger(sklad) || sklad < 0) return ukazChybu("Počet kusů musí být celé číslo 0 nebo víc.");
    if (fotky.length === 0) return ukazChybu("Přidejte aspoň jednu fotku.");

    const tlacitko = form.querySelector("[type=submit]");
    tlacitko.disabled = true;
    tlacitko.textContent = "Ukládám…";

    try {
        const odkaz = upravovany ? doc(db, "products", upravovany.id) : doc(collection(db, "products"));

        // 1) Nahrajeme nové fotky
        for (const [i, f] of fotky.entries()) {
            if (!f.id) {
                tlacitko.textContent = `Nahrávám fotku ${i + 1}/${fotky.length}…`;
                f.id = await nahrajFotku(f.soubor, odkaz.id);
            }
        }

        // 2) Náhled z hlavní (první) fotky
        const hlavni = fotky[0];
        const zdroj = hlavni.soubor || await (await fetch(hlavni.src)).blob();
        const nahled = await vytvorNahled(zdroj);

        // 3) Uložíme produkt
        const parametry = [...parametryBox.querySelectorAll("[data-parametr]")]
            .map(r => ({ nazev: r.querySelector("[name=nazevParametru]").value.trim(), hodnota: r.querySelector("[name=hodnota]").value.trim() }))
            .filter(p => p.nazev && p.hodnota);

        const data = {
            nazev,
            kategorie: form.kategorie.value,
            cena: Math.round(cena),
            sklad,
            popis: form.popis.value.trim(),
            parametry,
            aktivni: form.aktivni.checked,
            obrazky: fotky.map(f => f.id),
            nahled,
            upraveno: serverTimestamp()
        };
        if (form.poradi.value !== "") data.poradi = Number(form.poradi.value);
        if (!upravovany) data.vytvoreno = serverTimestamp();

        await setDoc(odkaz, data, { merge: true });

        // 4) Smažeme odebrané fotky
        await Promise.all(smazaneFotky.map(id => smazFotku(id).catch(() => {})));

        modal.hidden = true;
        oznameni(upravovany ? "Zboží uloženo." : "Zboží přidáno.");
        nacti();
    } catch (chyba) {
        console.error(chyba);
        ukazChybu(prelozChybu(chyba));
    } finally {
        tlacitko.disabled = false;
        tlacitko.textContent = "Uložit";
    }
}

async function smaz() {
    if (!upravovany) return;
    if (!confirm(`Opravdu smazat „${upravovany.nazev}“? Pokud už se prodal, je lepší ho jen skrýt (odškrtnout „Zveřejnit“).`)) return;
    try {
        await deleteDoc(doc(db, "products", upravovany.id));
        await Promise.all((upravovany.obrazky || []).map(id => smazFotku(id).catch(() => {})));
        modal.hidden = true;
        oznameni("Zboží smazáno.");
        nacti();
    } catch (chyba) {
        ukazChybu(prelozChybu(chyba));
    }
}

function ukazChybu(text) {
    chybaBox.textContent = text;
    chybaBox.hidden = false;
}
