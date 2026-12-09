// ==========================================
// DETAIL PRODUKTU (produkt.html?id=...)
// ==========================================

import { db, doc, getDoc } from "./firebase.js";
import { KATEGORIE, formatCena, escapeHtml, parametr, oznameni } from "./utils.js";
import { nactiFotku } from "./obrazky.js";
import { pridatDoKosiku, nactiKosik } from "./kosik-data.js";

const obsah = document.querySelector("[data-obsah]");
const id = parametr("id");

async function nacti() {
    if (!id) return nenalezeno();

    let produkt;
    try {
        const snap = await getDoc(doc(db, "products", id));
        if (!snap.exists() || !snap.data().aktivni) return nenalezeno();
        produkt = { id: snap.id, ...snap.data() };
    } catch (chyba) {
        console.error(chyba);
        return nenalezeno();
    }

    document.title = `${produkt.nazev} – VondrLands`;
    const skladem = produkt.sklad > 0;
    const parametry = (produkt.parametry || []).filter(p => p.nazev && p.hodnota);

    obsah.innerHTML = `
        <div class="detail">
            <div class="galerie">
                <img class="galerie__hlavni" src="${produkt.nahled || ""}" alt="${escapeHtml(produkt.nazev)}" data-hlavni>
                <div class="galerie__nahledy" data-nahledy></div>
            </div>
            <div>
                <span class="produkt-karta__kategorie">${escapeHtml(KATEGORIE[produkt.kategorie] || "")}</span>
                <h1 class="detail__nazev">${escapeHtml(produkt.nazev)}</h1>
                <div class="detail__cena">${formatCena(produkt.cena)}</div>
                <div class="detail__sklad">${skladem
                    ? (produkt.sklad === 1 ? "Poslední kus – originál" : `Skladem ${produkt.sklad} ks`)
                    : "Prodáno"}</div>

                ${skladem ? `
                <div class="pocet-vyber">
                    ${produkt.sklad > 1 ? `<div class="pole"><input type="number" min="1" max="${produkt.sklad}" value="1" data-pocet aria-label="Počet kusů"></div>` : ""}
                    <button class="tlacitko tlacitko--zelene" data-do-kosiku>🛒 Do košíku</button>
                </div>` : ""}

                <div class="detail__popis">${escapeHtml(produkt.popis || "")}</div>

                ${parametry.length ? `
                <table class="parametry">
                    ${parametry.map(p => `<tr><td>${escapeHtml(p.nazev)}</td><td>${escapeHtml(p.hodnota)}</td></tr>`).join("")}
                </table>` : ""}
            </div>
        </div>
    `;

    obsah.querySelector("[data-do-kosiku]")?.addEventListener("click", () => {
        const pocet = Number(obsah.querySelector("[data-pocet]")?.value || 1);
        const uzVKosiku = nactiKosik().find(p => p.id === produkt.id)?.pocet || 0;
        if (uzVKosiku >= produkt.sklad) {
            oznameni("Všechny dostupné kusy už máte v košíku.", "chyba");
            return;
        }
        pridatDoKosiku({ id: produkt.id, nazev: produkt.nazev, cena: produkt.cena, obrazek: produkt.nahled }, pocet, produkt.sklad);
        oznameni("Přidáno do košíku 🛒");
    });

    nactiGalerii(produkt);
}

// Velké fotky se načítají postupně, mezitím je vidět náhled
async function nactiGalerii(produkt) {
    const hlavni = obsah.querySelector("[data-hlavni]");
    const nahledy = obsah.querySelector("[data-nahledy]");
    const idFotek = produkt.obrazky || [];

    const fotky = await Promise.all(idFotek.map(f => nactiFotku(f).catch(() => null)));
    const platne = fotky.filter(Boolean);
    if (platne.length === 0) return;

    hlavni.src = platne[0];
    if (platne.length < 2) return;

    nahledy.innerHTML = platne.map((src, i) =>
        `<img src="${src}" alt="Fotka ${i + 1}" class="${i === 0 ? "aktivni" : ""}">`).join("");
    nahledy.addEventListener("click", e => {
        if (e.target.tagName !== "IMG") return;
        hlavni.src = e.target.src;
        nahledy.querySelectorAll("img").forEach(img => img.classList.toggle("aktivni", img === e.target));
    });
}

function nenalezeno() {
    obsah.innerHTML = `<p class="prazdne">Tento produkt jsme nenašli. Možná už byl prodán.<br><br><a href="obchod.html" class="tlacitko">Do obchodu</a></p>`;
}

nacti();
