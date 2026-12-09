// ==========================================
// ADMINISTRACE – ZBOŽÍ
// Seznam zboží s hledáním a filtry, formulář pro přidání a úpravu:
// fotky přetažením (i jejich pořadí), parametry, cena, sklad, náhled karty.
// ==========================================

import {
    db, collection, getDocs, doc, setDoc, updateDoc, deleteDoc, serverTimestamp
} from "../firebase.js";
import { KATEGORIE, formatCena, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { vytvorNahled, nahrajFotku, nactiFotku, smazFotku } from "../obrazky.js";
import { normalizuj } from "./data.js";

const seznam = document.querySelector("[data-seznam-zbozi]");
const hledani = document.querySelector("[data-hledat-zbozi]");
const filtrKategorie = document.querySelector("[data-filtr-kategorie]");
const filtrViditelnost = document.querySelector("[data-filtr-viditelnost]");
const modal = document.querySelector("[data-modal-zbozi]");
const form = modal.querySelector("[data-form-zbozi]");
const parametryBox = form.querySelector("[data-parametry]");
const fotkyBox = form.querySelector("[data-fotky]");
const nahravani = form.querySelector("[data-nahravani]");
const chybaBox = form.querySelector("[data-chyba]");

// Předvyplněné parametry podle kategorie (dají se smazat nebo přepsat)
const VYCHOZI_PARAMETRY = {
    obraz: ["Rozměry", "Technika", "Rok vzniku"],
    skicak: ["Formát", "Počet stran", "Papír"],
    kniha: ["Formát", "Počet stran", "Vazba", "Jazyk"]
};

let produkty = [];
let upravovany = null;  // produkt, který se právě upravuje (null = nový)
let fotky = [];         // [{ id?, src, soubor? }] – id mají už nahrané fotky, soubor mají nové
let smazaneFotky = [];  // ID fotek ke smazání po uložení
let pridatDalsi = false;

export function spustZbozi() {
    const moznosti = Object.entries(KATEGORIE).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
    form.kategorie.innerHTML = moznosti;
    filtrKategorie.insertAdjacentHTML("beforeend", moznosti);

    // --- Seznam ---
    document.querySelector("[data-pridat-zbozi]").addEventListener("click", () => otevri(null));
    [hledani, filtrKategorie, filtrViditelnost].forEach(el => el.addEventListener("input", vykresli));
    seznam.addEventListener("click", e => {
        if (e.target.closest("[data-zverejnit]")) return;
        const smazat = e.target.closest("[data-smazat-radek]");
        if (smazat) return smazProdukt(produkty.find(p => p.id === smazat.dataset.smazatRadek));
        const radek = e.target.closest("[data-upravit]");
        if (radek) otevri(produkty.find(p => p.id === radek.dataset.upravit));
    });
    seznam.addEventListener("change", e => {
        const prepinac = e.target.closest("[data-zverejnit]");
        if (prepinac) prepniZverejneni(prepinac.dataset.zverejnit, prepinac.checked);
    });

    // --- Parametry ---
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

    // --- Fotky: výběr, přetažení souborů, změna pořadí tažením ---
    form.querySelector("[data-nahrat-fotky]").addEventListener("change", e => {
        pridejSoubory(e.target.files);
        e.target.value = "";
    });
    ["dragenter", "dragover"].forEach(t => nahravani.addEventListener(t, e => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        nahravani.classList.add("je-nad");
    }));
    ["dragleave", "drop"].forEach(t => nahravani.addEventListener(t, () => nahravani.classList.remove("je-nad")));
    nahravani.addEventListener("drop", e => {
        e.preventDefault();
        pridejSoubory(e.dataTransfer.files);
    });

    let tazenaIndex = null;
    fotkyBox.addEventListener("dragstart", e => {
        const dlazdice = e.target.closest("[data-index]");
        if (!dlazdice) return;
        tazenaIndex = Number(dlazdice.dataset.index);
        dlazdice.classList.add("je-tazena");
        e.dataTransfer.effectAllowed = "move";
    });
    fotkyBox.addEventListener("dragover", e => {
        if (tazenaIndex === null) return;
        e.preventDefault();
        fotkyBox.querySelectorAll(".je-cil").forEach(d => d.classList.remove("je-cil"));
        e.target.closest("[data-index]")?.classList.add("je-cil");
    });
    fotkyBox.addEventListener("drop", e => {
        const cil = e.target.closest("[data-index]");
        if (tazenaIndex === null || !cil) return;
        e.preventDefault();
        const [presunuta] = fotky.splice(tazenaIndex, 1);
        fotky.splice(Number(cil.dataset.index), 0, presunuta);
        vykresliFotky();
    });
    fotkyBox.addEventListener("dragend", () => {
        tazenaIndex = null;
        vykresliFotky();
    });
    fotkyBox.addEventListener("click", e => {
        if (!e.target.closest("[data-odebrat-fotku]")) return;
        const i = Number(e.target.closest("[data-index]").dataset.index);
        const [odebrana] = fotky.splice(i, 1);
        if (odebrana.id) smazaneFotky.push(odebrana.id);
        vykresliFotky();
    });

    // --- Živý náhled, počet znaků, text u přepínače ---
    form.addEventListener("input", aktualizujNahled);
    form.aktivni.addEventListener("change", () => {
        form.querySelector("[data-viditelnost-text]").textContent = form.aktivni.checked ? "Zveřejněno v obchodě" : "Skryto (zákazníci nevidí)";
    });

    // --- Uložení ---
    form.querySelector("[data-ulozit-dalsi]").addEventListener("click", () => { pridatDalsi = true; });
    form.querySelector('[type=submit]:not([data-ulozit-dalsi])').addEventListener("click", () => { pridatDalsi = false; });
    form.addEventListener("submit", uloz);
    form.querySelector("[data-smazat]").addEventListener("click", smaz);
    form.querySelector("[data-duplikovat]").addEventListener("click", duplikuj);

    nacti();
}

// ---------- SEZNAM ZBOŽÍ ----------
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
    const dotaz = normalizuj(hledani.value.trim());
    const kategorie = filtrKategorie.value;
    const viditelnost = filtrViditelnost.value;
    const zobrazit = produkty
        .filter(p => !dotaz || normalizuj(`${p.nazev} ${p.kod || ""}`).includes(dotaz))
        .filter(p => kategorie === "vse" || p.kategorie === kategorie)
        .filter(p => viditelnost === "vse" ? true : viditelnost === "ano" ? p.aktivni : viditelnost === "ne" ? !p.aktivni : p.sklad <= 0);

    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Nic nenalezeno.</p>`;
        return;
    }

    seznam.innerHTML = `
        <p class="pole__napoveda" style="margin-bottom:10px">Zobrazeno ${zobrazit.length} z ${produkty.length}. Kliknutím na řádek zboží upravíte.</p>
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th></th><th>Název</th><th>Kategorie</th><th class="cislo">Cena</th><th class="cislo">Skladem</th><th>Zveřejněno</th><th></th></tr>
            ${zobrazit.map(p => `<tr class="klikaci" data-upravit="${p.id}">
                <td><div class="tabulka__nahled" style="background-image:url('${p.nahled || ""}')"></div></td>
                <td><strong>${escapeHtml(p.nazev)}</strong>${p.kod ? `<small class="kod">${escapeHtml(p.kod)}</small>` : ""}</td>
                <td>${escapeHtml(KATEGORIE[p.kategorie] || p.kategorie)}</td>
                <td class="cislo">${formatCena(p.cena)}</td>
                <td class="cislo">${p.sklad > 0 ? `${p.sklad} ks` : `<span style="color:#fca5a5">vyprodáno</span>`}</td>
                <td><label class="prepinac" title="Zveřejnit / skrýt"><input type="checkbox" data-zverejnit="${p.id}" ${p.aktivni ? "checked" : ""}><span class="prepinac__kolejnice"></span></label></td>
                <td><button class="tlacitko-smazat" data-smazat-radek="${p.id}" title="Smazat zboží" aria-label="Smazat ${escapeHtml(p.nazev)}">🗑</button></td>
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

// ---------- FORMULÁŘ ----------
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

function pridejSoubory(soubory) {
    const obrazky = [...soubory].filter(s => s.type.startsWith("image/"));
    if (obrazky.length < soubory.length) oznameni("Některé soubory nejsou obrázky a byly přeskočeny.", "chyba");
    obrazky.forEach(soubor => fotky.push({ src: URL.createObjectURL(soubor), soubor }));
    vykresliFotky();
}

function vykresliFotky() {
    fotkyBox.innerHTML = fotky.map((f, i) => `
        <div class="foto-dlazdice" data-index="${i}" draggable="true" title="Přetažením změníte pořadí">
            ${f.src ? `<img src="${f.src}" alt="" draggable="false">` : ""}
            ${i === 0 ? `<span class="foto-dlazdice__stitek">Hlavní</span>` : ""}
            <button type="button" class="foto-dlazdice__smazat" data-odebrat-fotku title="Odebrat fotku">✕</button>
        </div>`).join("");
    aktualizujNahled();
}

function aktualizujNahled() {
    const nazev = form.nazev.value.trim() || "Název zboží";
    const cena = Number(form.cena.value) || 0;
    const sklad = Number(form.sklad.value);
    form.querySelector("[data-pocet-znaku]").textContent = `${form.popis.value.length} znaků`;
    form.querySelector("[data-nahled-karty]").innerHTML = `
        <div class="produkt-karta">
            <div class="produkt-karta__obrazek" style="background-image:url('${fotky[0]?.src || ""}')">
                ${sklad > 0 ? "" : `<span class="produkt-karta__vyprodano">Prodáno</span>`}
            </div>
            <div class="produkt-karta__telo">
                <span class="produkt-karta__kategorie">${escapeHtml(KATEGORIE[form.kategorie.value] || "")}</span>
                <span class="produkt-karta__nazev">${escapeHtml(nazev)}</span>
                <span class="produkt-karta__cena">${formatCena(cena)}</span>
            </div>
        </div>`;
}

async function otevri(produkt, predvyplnit = null) {
    upravovany = produkt;
    smazaneFotky = [];
    chybaBox.hidden = true;
    form.reset();
    parametryBox.innerHTML = "";
    modal.querySelector("[data-nadpis]").textContent = produkt ? `Upravit: ${produkt.nazev}` : "Nové zboží";
    form.querySelector("[data-smazat]").hidden = !produkt;
    form.querySelector("[data-duplikovat]").hidden = !produkt;
    form.querySelector("[data-ulozit-dalsi]").hidden = !!produkt;

    const zdroj = produkt || predvyplnit;
    if (zdroj) {
        form.nazev.value = zdroj.nazev || "";
        form.kategorie.value = zdroj.kategorie || "obraz";
        form.kod.value = zdroj.kod || "";
        form.poradi.value = zdroj.poradi ?? "";
        form.cena.value = zdroj.cena ?? "";
        form.sklad.value = zdroj.sklad ?? 0;
        form.popis.value = zdroj.popis || "";
        form.aktivni.checked = !!zdroj.aktivni;
        (zdroj.parametry || []).forEach(p => pridejParametr(p.nazev, p.hodnota));
    } else {
        form.kategorie.value = "obraz";
        form.sklad.value = 1;
        form.aktivni.checked = true;
        VYCHOZI_PARAMETRY.obraz.forEach(n => pridejParametr(n));
    }
    form.aktivni.dispatchEvent(new Event("change"));

    // U úpravy nejdřív ukážeme náhled, velké fotky se donačtou
    fotky = produkt ? (produkt.obrazky || []).map((id, i) => ({ id, src: i === 0 ? produkt.nahled || "" : "" })) : [];
    vykresliFotky();
    modal.hidden = false;
    modal.scrollTop = 0;
    form.nazev.focus();

    if (produkt) {
        const data = await Promise.all(fotky.map(f => nactiFotku(f.id).catch(() => null)));
        fotky.forEach((f, i) => { if (data[i]) f.src = data[i]; });
        fotky = fotky.filter(f => f.src);
        vykresliFotky();
    }
}

async function uloz(e) {
    e.preventDefault();
    chybaBox.hidden = true;

    const nazev = form.nazev.value.trim();
    const cena = Number(form.cena.value);
    const sklad = Number(form.sklad.value);
    if (!nazev) return ukazChybu("Vyplňte název.", form.nazev);
    if (form.cena.value === "" || !Number.isFinite(cena) || cena < 0) return ukazChybu("Vyplňte cenu.", form.cena);
    if (!Number.isInteger(sklad) || sklad < 0) return ukazChybu("Počet kusů musí být celé číslo 0 nebo víc.", form.sklad);
    if (fotky.length === 0) return ukazChybu("Přidejte aspoň jednu fotku.");

    const tlacitka = form.querySelectorAll("[type=submit]");
    const hlavni = form.querySelector('[type=submit]:not([data-ulozit-dalsi])');
    tlacitka.forEach(t => t.disabled = true);

    try {
        const odkaz = upravovany ? doc(db, "products", upravovany.id) : doc(collection(db, "products"));

        // 1) Nahrajeme nové fotky
        for (const [i, f] of fotky.entries()) {
            if (!f.id) {
                hlavni.textContent = `Nahrávám fotku ${i + 1}/${fotky.length}…`;
                f.id = await nahrajFotku(f.soubor, odkaz.id);
            }
        }
        hlavni.textContent = "Ukládám…";

        // 2) Náhled z hlavní (první) fotky
        const prvni = fotky[0];
        const nahled = await vytvorNahled(prvni.soubor || await (await fetch(prvni.src)).blob());

        // 3) Uložíme produkt
        const parametry = [...parametryBox.querySelectorAll("[data-parametr]")]
            .map(r => ({ nazev: r.querySelector("[name=nazevParametru]").value.trim(), hodnota: r.querySelector("[name=hodnota]").value.trim() }))
            .filter(p => p.nazev && p.hodnota);

        const data = {
            nazev,
            kategorie: form.kategorie.value,
            kod: form.kod.value.trim(),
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

        oznameni(upravovany ? "Zboží uloženo." : `„${nazev}“ přidáno.`);
        await nacti();
        if (pridatDalsi && !upravovany) {
            // Nový formulář se stejnou kategorií – rychlé přidávání více kusů za sebou
            const kategorie = form.kategorie.value;
            await otevri(null);
            form.kategorie.value = kategorie;
            form.kategorie.dispatchEvent(new Event("change"));
        } else {
            modal.hidden = true;
        }
    } catch (chyba) {
        console.error(chyba);
        ukazChybu(prelozChybu(chyba));
    } finally {
        tlacitka.forEach(t => t.disabled = false);
        hlavni.textContent = "Uložit";
    }
}

// Duplikát: stejné údaje, ale bez fotek a jako nové zboží (hodí se pro sérii skicáků)
function duplikuj() {
    const zdroj = { ...upravovany, nazev: `${upravovany.nazev} (kopie)`, kod: "" };
    otevri(null, zdroj);
    oznameni("Údaje zkopírovány – přidejte fotky a uložte.");
}

function smaz() {
    if (upravovany) smazProdukt(upravovany);
}

// Smazání zboží i s fotkami (z tabulky i z okna úpravy)
async function smazProdukt(produkt) {
    if (!produkt) return;
    if (!confirm(`Opravdu smazat „${produkt.nazev}“?\n\nSmaže se i s fotkami a nejde to vrátit. Pokud už se prodal, je lepší ho jen skrýt (vypnout „Zveřejněno“) – v objednávkách zůstane i tak.`)) return;
    try {
        await deleteDoc(doc(db, "products", produkt.id));
        await Promise.all((produkt.obrazky || []).map(id => smazFotku(id).catch(() => {})));
        modal.hidden = true;
        oznameni(`„${produkt.nazev}“ smazáno.`);
        nacti();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

function ukazChybu(text, pole = null) {
    chybaBox.textContent = text;
    chybaBox.hidden = false;
    pole?.focus();
}
