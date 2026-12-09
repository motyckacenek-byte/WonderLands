// ==========================================
// FRAKCE A LEGENDY NA STRÁNCE SVĚTA
// Data frakcí a postav jsou v souboru js/svety/<id světa>.js.
// Z databáze se doplní: které postavy už jsou obsazené, zamčené frakce
// a schválené legendy od hráčů.
// ==========================================

import { db, doc, getDoc, getDocs, collection, query, where } from "../firebase.js";
import { escapeHtml } from "../utils.js";

const idSveta = document.body.dataset.svet;
const { FRAKCE = [], LEGENDY = [] } = await import(`./${idSveta}.js`);

async function nacti(fn, nahrada) {
    try { return await fn(); } catch (chyba) { console.warn(chyba); return nahrada; }
}

const [larp, obsazene, legendyHracu] = await Promise.all([
    nacti(async () => (await getDoc(doc(db, "larpy", idSveta))).data() || {}, {}),
    nacti(async () => new Set((await getDocs(query(collection(db, "obsazene"), where("larp", "==", idSveta)))).docs.map(d => d.data().postava)), new Set()),
    nacti(async () => (await getDocs(query(collection(db, "legendy"), where("larp", "==", idSveta), where("stav", "==", "schvaleno")))).docs
        .map(d => d.data()).sort((a, b) => (a.vytvoreno?.seconds || 0) - (b.vytvoreno?.seconds || 0)), [])
]);
const zamky = larp.zamky || {};

// ---------- FRAKCE ----------
const seznamFrakci = document.querySelector("[data-frakce-seznam]");
if (seznamFrakci) {
    seznamFrakci.innerHTML = FRAKCE.map(f => {
        const volne = f.postavy.filter(p => !obsazene.has(p.id)).length;
        return `
        <article class="les-frakce__karta" id="frakce-${f.id}">
            <img class="les-frakce__obrazek" src="${f.obrazek}" alt="" loading="lazy">
            <div class="les-frakce__telo">
                <h3>${escapeHtml(f.nazev)}</h3>
                ${f.citat ? `<p class="les-frakce__citat">${escapeHtml(f.citat)}</p>` : ""}
                <p>${escapeHtml(f.pribeh || f.popis)}</p>
                <p class="les-frakce__stav">${zamky[f.id] ? "Frakce je zatím uzamčená" : `Volné postavy: <strong>${volne}</strong> z ${f.postavy.length}`}</p>
                <details class="les-frakce__postavy">
                    <summary>Zobrazit postavy</summary>
                    <ul>
                        ${f.postavy.map(p => `<li class="${obsazene.has(p.id) ? "obsazena" : ""}">
                            <strong>${escapeHtml(p.nazev)}</strong>${obsazene.has(p.id) ? ` <span class="les-stitek">obsazeno</span>` : ""}
                            <span>${escapeHtml(p.kratce)}</span>
                        </li>`).join("")}
                    </ul>
                </details>
            </div>
        </article>`;
    }).join("") + `
        <article class="les-frakce__karta les-frakce__karta--vlastni">
            <div class="les-frakce__obrazek les-frakce__otaznik">?</div>
            <div class="les-frakce__telo">
                <h3>Vlastní osud</h3>
                <p>Nevybral sis z nabídky? Vymysli si vlastní postavu a pošli nám její příběh. Organizátoři ji pak schválí.</p>
                <p class="les-frakce__stav">${zamky.vlastni ? "Vlastní postavy jsou zatím uzamčené" : "Vlastní postavy jsou povolené"}</p>
            </div>
        </article>`;
}

// ---------- LEGENDY ----------
const seznamLegend = document.querySelector("[data-legendy-seznam]");
if (seznamLegend) {
    const vse = [...LEGENDY.map(l => ({ ...l })), ...legendyHracu.map(l => ({ nazev: l.nazev, text: l.text, autor: l.autor }))];
    seznamLegend.innerHTML = vse.map(l => `
        <article class="crystal-card les-legenda">
            <h3>${escapeHtml(l.nazev)}</h3>
            <p>${escapeHtml(l.text).replaceAll("\n", "<br>")}</p>
            ${l.autor ? `<p class="les-legenda__autor">Sepsal/a: ${escapeHtml(l.autor)}</p>` : ""}
        </article>`).join("");
}
