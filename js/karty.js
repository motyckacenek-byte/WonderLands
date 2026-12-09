// ==========================================
// KARTA ZBOŽÍ – stejný vzhled v obchodě i na úvodní stránce
// Obraz = zarámovaný, skicák/kniha = kniha, která se pootevře.
// ==========================================

import { KATEGORIE, formatCena, escapeHtml } from "./utils.js";

export function kartaHtml(p, poradi = 0) {
    const obrazek = `<div class="produkt-karta__obrazek" style="background-image:url('${p.nahled || ""}')"></div>`;
    const prodano = p.sklad > 0 ? "" : `<span class="produkt-karta__vyprodano">Prodáno</span>`;

    const scena = p.kategorie === "skicak"
        ? `<div class="produkt-karta__stranky"></div><div class="produkt-karta__obalka">${obrazek}</div>`
        : `<div class="produkt-karta__pasparta">${obrazek}</div>`;

    const typ = p.kategorie === "skicak" ? "skicak" : "obraz";

    return `
        <a class="produkt-karta produkt-karta--${typ}${p.sklad > 0 ? "" : " je-prodano"}"
           href="produkt.html?id=${encodeURIComponent(p.id)}"
           data-odhalit style="--zpozdeni: ${(poradi % 4) * 0.08}s">
            <div class="produkt-karta__scena" data-naklon="10">
                ${scena}
                ${prodano}
            </div>
            <div class="produkt-karta__telo">
                <span class="produkt-karta__kategorie">${escapeHtml(KATEGORIE[p.kategorie] || "")}</span>
                <span class="produkt-karta__nazev">${escapeHtml(p.nazev)}</span>
                <span class="produkt-karta__cena">${formatCena(p.cena)}</span>
            </div>
        </a>`;
}
