// ==========================================
// JEDNODUCHÉ GRAFY PRO ADMINISTRACI (bez knihoven)
//   carovyGraf – vývoj po dnech (1–2 řady, stejná jednotka, jedna osa)
//   sloupce    – vodorovné pruhy „co je nejvíc“
// Najetím myší se ukáže přesná hodnota.
// ==========================================

import { escapeHtml } from "../utils.js";

export const BARVY = { fialova: "#a855f7", zelena: "#14b892" };

const cislo = n => Number(n || 0).toLocaleString("cs-CZ");

// Hezký horní okraj osy (1, 2, 5, 10, 20, 50…)
function strop(max) {
    if (max <= 4) return 4;
    const rad = 10 ** Math.floor(Math.log10(max));
    return [1, 2, 2.5, 5, 10].map(k => k * rad).find(v => v >= max);
}

/**
 * dny:   [{ datum: "2026-12-01", hodnoty: { navstevy: 12, navstevnici: 5 } }, …]
 * serie: [{ klic: "navstevy", nazev: "Zobrazení stránek", barva: BARVY.fialova }, …]
 */
export function carovyGraf(dny, serie) {
    const S = 820, V = 240, L = 44, P = 12, T = 14, D = 30;
    const sirka = S - L - P, vyska = V - T - D;
    const max = strop(Math.max(1, ...dny.flatMap(d => serie.map(s => d.hodnoty[s.klic] || 0))));
    const x = i => L + (dny.length === 1 ? sirka / 2 : (i * sirka) / (dny.length - 1));
    const y = v => T + vyska - (v / max) * vyska;
    const krokPopisku = Math.ceil(dny.length / 8);
    const datum = d => { const [, m, den] = d.split("-"); return `${+den}. ${+m}.`; };

    const mrizka = [0, 0.25, 0.5, 0.75, 1].map(k => `
        <line x1="${L}" x2="${S - P}" y1="${y(max * k)}" y2="${y(max * k)}" class="graf__mrizka"/>
        <text x="${L - 8}" y="${y(max * k) + 4}" class="graf__osa" text-anchor="end">${cislo(max * k)}</text>`).join("");

    const cary = serie.map(s => {
        const body = dny.map((d, i) => `${x(i)},${y(d.hodnoty[s.klic] || 0)}`).join(" ");
        return `<polyline points="${body}" fill="none" stroke="${s.barva}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    }).join("");

    // Neviditelné sloupce přes celé dny = cíl pro najetí myší (bublina s hodnotami)
    const sirkaDne = sirka / Math.max(1, dny.length - 1);
    const zachyt = dny.map((d, i) => `
        <g class="graf__den">
            <rect x="${x(i) - sirkaDne / 2}" y="${T}" width="${sirkaDne}" height="${vyska}" fill="transparent"/>
            <line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${T + vyska}" class="graf__kriz"/>
            ${serie.map(s => `<circle cx="${x(i)}" cy="${y(d.hodnoty[s.klic] || 0)}" r="4.5" fill="${s.barva}" stroke="#121218" stroke-width="2" class="graf__bod"/>`).join("")}
            <title>${datum(d.datum)}\n${serie.map(s => `${s.nazev}: ${cislo(d.hodnoty[s.klic])}`).join("\n")}</title>
        </g>`).join("");

    const posledni = dny.length - 1;
    const popisky = dny.map((d, i) => (i % krokPopisku === 0 && posledni - i >= krokPopisku / 2) || i === posledni
        ? `<text x="${x(i)}" y="${V - 8}" class="graf__osa" text-anchor="middle">${datum(d.datum)}</text>` : "").join("");

    const legenda = serie.length > 1 ? `<div class="graf__legenda">${serie.map(s =>
        `<span><i style="background:${s.barva}"></i>${escapeHtml(s.nazev)}</span>`).join("")}</div>` : "";

    return `${legenda}<svg class="graf" viewBox="0 0 ${S} ${V}" role="img" aria-label="${escapeHtml(serie.map(s => s.nazev).join(", "))} po dnech">
        ${mrizka}${cary}${zachyt}${popisky}
    </svg>`;
}

/**
 * polozky: [{ nazev: "Úvod", hodnota: 120, odkaz?: "…" }, …] – seřadí a vezme nejvíc „limit“ položek
 */
export function sloupce(polozky, { limit = 15, barva = BARVY.fialova, prazdne = "Zatím žádná data." } = {}) {
    const serazene = [...polozky].filter(p => p.hodnota > 0).sort((a, b) => b.hodnota - a.hodnota).slice(0, limit);
    if (!serazene.length) return `<p class="prazdne">${prazdne}</p>`;
    const max = serazene[0].hodnota;
    return `<div class="sloupce">${serazene.map(p => `
        <div class="sloupce__radek" title="${escapeHtml(p.nazev)}: ${cislo(p.hodnota)}">
            <span class="sloupce__nazev">${escapeHtml(p.nazev)}</span>
            <span class="sloupce__pruh"><i style="width:${Math.max(1.5, (p.hodnota / max) * 100)}%;background:${barva}"></i></span>
            <span class="sloupce__cislo">${cislo(p.hodnota)}</span>
        </div>`).join("")}</div>`;
}
