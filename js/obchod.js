// ==========================================
// SEZNAM ZBOŽÍ (obchod.html)
// ==========================================

import { db, collection, query, where, getDocs } from "./firebase.js";
import { KATEGORIE, formatCena, escapeHtml, parametr } from "./utils.js";

const mrizka = document.querySelector("[data-produkty]");
const filtry = document.querySelector("[data-filtry]");

let vsechnyProdukty = [];
let aktivniKategorie = parametr("kategorie") || "vse";

// Tlačítka filtrů: Vše + každá kategorie
filtry.innerHTML = [["vse", "Vše"], ...Object.entries(KATEGORIE)]
    .map(([klic, nazev]) => `<button data-kategorie="${klic}">${nazev}</button>`)
    .join("");

filtry.addEventListener("click", e => {
    const tlacitko = e.target.closest("[data-kategorie]");
    if (!tlacitko) return;
    aktivniKategorie = tlacitko.dataset.kategorie;
    // Zapamatujeme filtr v adrese, aby fungovalo tlačítko Zpět
    const url = new URL(location.href);
    aktivniKategorie === "vse" ? url.searchParams.delete("kategorie") : url.searchParams.set("kategorie", aktivniKategorie);
    history.replaceState(null, "", url);
    vykresli();
});

function vykresli() {
    filtry.querySelectorAll("button").forEach(b => b.classList.toggle("aktivni", b.dataset.kategorie === aktivniKategorie));

    const produkty = aktivniKategorie === "vse"
        ? vsechnyProdukty
        : vsechnyProdukty.filter(p => p.kategorie === aktivniKategorie);

    if (produkty.length === 0) {
        mrizka.innerHTML = `<p class="prazdne">Tady zatím nic není. Brzy přidáme nové kousky!</p>`;
        return;
    }

    mrizka.innerHTML = produkty.map(p => `
        <a class="produkt-karta" href="produkt.html?id=${encodeURIComponent(p.id)}">
            <div class="produkt-karta__obrazek" style="background-image: url('${p.nahled || "img/medival.webp"}')">
                ${p.sklad > 0 ? "" : `<span class="produkt-karta__vyprodano">Prodáno</span>`}
            </div>
            <div class="produkt-karta__telo">
                <span class="produkt-karta__kategorie">${escapeHtml(KATEGORIE[p.kategorie] || "")}</span>
                <span class="produkt-karta__nazev">${escapeHtml(p.nazev)}</span>
                <span class="produkt-karta__cena">${formatCena(p.cena)}</span>
            </div>
        </a>
    `).join("");
}

async function nactiProdukty() {
    try {
        // Jen zboží, které admin zveřejnil (aktivni = true)
        const snap = await getDocs(query(collection(db, "products"), where("aktivni", "==", true)));
        vsechnyProdukty = snap.docs.map(d => ({ id: d.id, ...d.data() }));

        // Nejdřív zboží skladem, pak podle pořadí od admina, pak nejnovější
        vsechnyProdukty.sort((a, b) =>
            (b.sklad > 0) - (a.sklad > 0) ||
            (a.poradi ?? 999) - (b.poradi ?? 999) ||
            (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));

        vykresli();
    } catch (chyba) {
        console.error(chyba);
        mrizka.innerHTML = `<p class="prazdne">Zboží se nepodařilo načíst. Zkuste obnovit stránku.</p>`;
    }
}

nactiProdukty();
