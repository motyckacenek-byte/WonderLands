// ==========================================
// KOŠÍK
// Košík se ukládá v prohlížeči (localStorage), takže vydrží i po zavření stránky.
// Ceny se při objednávce znovu ověří z databáze.
// ==========================================

const KLIC = "vondrlands-kosik";

export function nactiKosik() {
    try {
        return JSON.parse(localStorage.getItem(KLIC)) || [];
    } catch {
        return [];
    }
}

function ulozKosik(polozky) {
    try {
        localStorage.setItem(KLIC, JSON.stringify(polozky));
    } catch (chyba) {
        console.warn("Košík nejde uložit:", chyba);
    }
    // Dáme vědět menu, ať aktualizuje číslo u košíku
    window.dispatchEvent(new CustomEvent("kosik-zmena", { detail: pocetKusu(polozky) }));
}

export function pocetKusu(polozky = nactiKosik()) {
    return polozky.reduce((soucet, p) => soucet + p.pocet, 0);
}

// produkt = { id, nazev, cena, obrazek }
export function pridatDoKosiku(produkt, pocet = 1, maxKusu = Infinity) {
    document.dispatchEvent(new CustomEvent("vondrlands:udalost", { detail: "pridani-do-kosiku" }));
    const polozky = nactiKosik();
    const existujici = polozky.find(p => p.id === produkt.id);
    if (existujici) {
        existujici.pocet = Math.min(existujici.pocet + pocet, maxKusu);
    } else {
        polozky.push({ id: produkt.id, nazev: produkt.nazev, cena: produkt.cena, obrazek: produkt.obrazek || "", pocet: Math.min(pocet, maxKusu) });
    }
    ulozKosik(polozky);
}

export function zmenitPocet(id, pocet) {
    let polozky = nactiKosik();
    if (pocet <= 0) {
        polozky = polozky.filter(p => p.id !== id);
    } else {
        const polozka = polozky.find(p => p.id === id);
        if (polozka) polozka.pocet = pocet;
    }
    ulozKosik(polozky);
}

export function vyprazdnitKosik() {
    ulozKosik([]);
}
