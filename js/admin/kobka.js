// ==========================================
// ADMINISTRACE – KOBKA (hráči tajné hry na stránce 111 úkolů)
//   kobka/{uid}   uložený postup hráče: rytíř, zlato, XP, batoh, vybavení, poražení bossové
// Admin může hráči upravit zlato, přidat nebo odebrat věci v batohu a celou hru resetovat.
// Hráč změnu uvidí při dalším otevření hry (uložení z databáze má přednost).
// ==========================================

import { db, collection, getDocs, doc, setDoc, serverTimestamp } from "../firebase.js";
import { formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { ZBRANE, ZBROJE, RELIKVIE, UROVNE, RYTIRI, BOSSOVE, RADY } from "../kobka/data.js";
import { prazdnyPostup } from "../kobka/ulozeni.js";
import { urovenZXp } from "../kobka/data.js";

const seznam = document.querySelector("[data-seznam-kobka]");
const detail = document.querySelector("[data-kobka-detail]");
const hledani = document.querySelector("[data-kobka-hledat]");
const DRUHY = { zbran: ["Zbraň", ZBRANE], zbroj: ["Zbroj", ZBROJE], relikvie: ["Relikvie", RELIKVIE] };
let hraci = [];
const casUpravy = h => { const u = h.postup.upraveno; return u?.toMillis ? u.toMillis() : u instanceof Date ? u.getTime() : 0; };
let vybrany = null;

const nazevVeci = vec => `${UROVNE[vec.uroven]?.nazev || ""} ${(DRUHY[vec.druh]?.[1][vec.typ]?.nazev || vec.typ).toLowerCase()}`.trim();
const noveId = () => Math.random().toString(36).slice(2, 10);

export async function spustKobku() {
    seznam.addEventListener("click", e => {
        const tl = e.target.closest("[data-hrac]");
        if (tl) otevri(tl.dataset.hrac);
    });
    detail.addEventListener("click", akce);
    detail.addEventListener("change", e => { if (e.target.matches("[data-novy-druh]")) vykresliDetail(); });
    hledani.addEventListener("input", vykresli);
    await nacti();
}

async function nacti() {
    try {
        const [kobka, users] = await Promise.all([getDocs(collection(db, "kobka")), getDocs(collection(db, "users"))]);
        const emaily = Object.fromEntries(users.docs.map(d => [d.id, d.data().email || ""]));
        hraci = kobka.docs.map(d => ({ uid: d.id, email: emaily[d.id] || "", postup: d.data() }))
            .sort((a, b) => casUpravy(b) - casUpravy(a));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">Nepodařilo se načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    const dotaz = hledani.value.trim().toLowerCase();
    const vyfiltrovani = hraci.filter(h => !dotaz || h.email.toLowerCase().includes(dotaz) || h.uid.toLowerCase().includes(dotaz));
    if (!vyfiltrovani.length) {
        seznam.innerHTML = `<p class="prazdne">${hraci.length ? "Nikdo neodpovídá hledání." : "Kobku zatím nikdo přihlášený nehrál."}</p>`;
        return;
    }
    seznam.innerHTML = `<div class="tabulka-obal"><table class="tabulka">
        <tr><th>Hráč</th><th>Rytíř</th><th>Úroveň</th><th>Zlato</th><th>Patro</th><th>Výpravy</th><th>Bossové</th><th>Batoh</th><th></th></tr>
        ${vyfiltrovani.map(h => {
            const p = h.postup;
            const xp = p.xp?.[p.rytir] || 0;
            return `<tr>
                <td><strong>${escapeHtml(h.email || "(bez e-mailu)")}</strong><small>${casUpravy(h) ? "hráno " + formatDatum(p.upraveno) : ""}</small></td>
                <td>${p.rytir ? escapeHtml(RYTIRI[p.rytir]?.nazev || p.rytir) : "—"}<small>${escapeHtml(RADY[p.rad]?.nazev || "")}${(p.sloty || []).length ? ` · uložené hry: ${p.sloty.length}` : ""}</small></td>
                <td>${p.rytir ? urovenZXp(xp) : "—"}</td>
                <td>${p.zlato || 0}</td>
                <td>${p.nejhlubsiPatro || 1}${p.dohrano ? " 🏆" : ""}</td>
                <td>${p.vypravy || 0}</td>
                <td>${(p.bossove || []).length} / ${BOSSOVE.length}</td>
                <td>${(p.batoh || []).length}${(p.panosi || []).length ? ` · panoši ${p.panosi.length}` : ""}</td>
                <td><button class="tlacitko tlacitko--male" data-hrac="${h.uid}">Upravit</button></td>
            </tr>`;
        }).join("")}
    </table></div>`;
}

function otevri(uid) {
    vybrany = hraci.find(h => h.uid === uid);
    vykresliDetail();
    detail.hidden = false;
    detail.scrollIntoView({ behavior: "smooth", block: "start" });
}

function vykresliDetail() {
    if (!vybrany) return;
    const p = vybrany.postup;
    const druh = detail.querySelector("[data-novy-druh]")?.value || "zbran";
    const vybaveno = new Set([p.vybaveno?.zbran?.id, p.vybaveno?.zbroj?.id, ...(p.vybaveno?.relikvie || []).map(r => r.id)].filter(Boolean));
    const batoh = [...(p.batoh || [])].sort((a, b) => (b.uroven || 0) - (a.uroven || 0));
    detail.innerHTML = `
        <style>
            .kobka-admin-radek { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 6px 0 18px; }
            .kobka-admin-radek input, .kobka-admin-radek select { width: auto; min-width: 120px; }
            [data-kobka-detail] h4 { margin: 18px 0 6px; }
        </style>
        <div class="karta__hlavicka" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
            <h3 style="margin:0">${escapeHtml(vybrany.email || vybrany.uid)}</h3>
            <button class="tlacitko tlacitko--male" data-akce="zavrit">Zavřít</button>
        </div>
        <p class="pole__napoveda">Změny se uloží hned. Hráč je uvidí při dalším otevření hry. Pokud má hru zrovna otevřenou, může je svým uložením přepsat – nejlépe upravujte, když nehraje.</p>

        <h4>Zlato</h4>
        <div class="kobka-admin-radek">
            <input type="number" min="0" step="1" value="${p.zlato || 0}" data-zlato style="max-width:140px">
            <button class="tlacitko tlacitko--male" data-akce="ulozit-zlato">Uložit zlato</button>
        </div>

        <h4>Přidat věc do batohu</h4>
        <div class="kobka-admin-radek">
            <select data-novy-druh>${Object.entries(DRUHY).map(([k, [n]]) => `<option value="${k}" ${k === druh ? "selected" : ""}>${n}</option>`).join("")}</select>
            <select data-novy-typ>${Object.entries(DRUHY[druh][1]).map(([k, x]) => `<option value="${k}">${escapeHtml(x.nazev)}</option>`).join("")}</select>
            <select data-nova-uroven>${UROVNE.map((u, i) => (druh === "relikvie" && i < 4) ? "" : `<option value="${i}" ${i === (druh === "relikvie" ? 4 : 1) ? "selected" : ""}>${escapeHtml(u.nazev)}</option>`).join("")}</select>
            <button class="tlacitko tlacitko--zelene tlacitko--male" data-akce="pridat">+ Přidat</button>
        </div>

        <h4>Batoh (${batoh.length})</h4>
        ${batoh.length ? `<div class="tabulka-obal"><table class="tabulka">
            <tr><th>Věc</th><th>Druh</th><th>Stav</th><th></th></tr>
            ${batoh.map(x => `<tr>
                <td><strong style="color:${UROVNE[x.uroven]?.barva || "#ccc"}">${escapeHtml(nazevVeci(x))}</strong></td>
                <td>${DRUHY[x.druh]?.[0] || x.druh}</td>
                <td>${vybaveno.has(x.id) ? `<span class="znacka znacka--ok">Vybaveno</span>` : ""}</td>
                <td><button class="tlacitko tlacitko--cervene tlacitko--male" data-akce="odebrat" data-vec="${x.id}">✕ Odebrat</button></td>
            </tr>`).join("")}
        </table></div>` : `<p class="prazdne">Batoh je prázdný.</p>`}

        <h4>Reset hry</h4>
        <p class="pole__napoveda">Smaže hráči celý postup v Kobce: rytíře, zlato, XP, strom dovedností, batoh i poražené bosse. Už získané slevy a dárky (sekce Odměny ze her) zůstanou.</p>
        <button class="tlacitko tlacitko--cervene" data-akce="reset">Resetovat hru tohoto hráče</button>`;
}

async function uloz(novy, zprava) {
    try {
        novy.upraveno = serverTimestamp();
        await setDoc(doc(db, "kobka", vybrany.uid), novy);
        vybrany.postup = { ...novy, upraveno: new Date() };
        oznameni(zprava);
        vykresli();
        vykresliDetail();
    } catch (chyba) {
        oznameni(`Nepodařilo se uložit: ${prelozChybu(chyba)}`, "chyba");
    }
}

async function akce(e) {
    const tl = e.target.closest("[data-akce]");
    if (!tl || !vybrany) return;
    const p = structuredClone({ ...vybrany.postup, upraveno: null });
    delete p.upraveno;
    const a = tl.dataset.akce;
    if (a === "zavrit") { detail.hidden = true; vybrany = null; return; }
    if (a === "ulozit-zlato") {
        const zlato = Math.max(0, Math.round(Number(detail.querySelector("[data-zlato]").value) || 0));
        p.zlato = zlato;
        return uloz(p, `Zlato nastaveno na ${zlato}.`);
    }
    if (a === "pridat") {
        const druh = detail.querySelector("[data-novy-druh]").value;
        const typ = detail.querySelector("[data-novy-typ]").value;
        const uroven = Number(detail.querySelector("[data-nova-uroven]").value);
        const vec = { id: noveId(), druh, typ, uroven, vzhled: Math.floor(Math.random() * 1e9) };
        p.batoh = [...(p.batoh || []), vec];
        if (p.batoh.length > 80) return oznameni("Batoh je plný (max. 80 věcí).", "chyba");
        return uloz(p, `Přidáno: ${nazevVeci(vec)}.`);
    }
    if (a === "odebrat") {
        const id = tl.dataset.vec;
        const vec = (p.batoh || []).find(x => x.id === id);
        p.batoh = (p.batoh || []).filter(x => x.id !== id);
        p.vybaveno ||= { zbran: null, zbroj: null, relikvie: [] };
        if (p.vybaveno.zbran?.id === id) p.vybaveno.zbran = null;
        if (p.vybaveno.zbroj?.id === id) p.vybaveno.zbroj = null;
        p.vybaveno.relikvie = (p.vybaveno.relikvie || []).filter(r => r.id !== id);
        return uloz(p, `Odebráno: ${vec ? nazevVeci(vec) : "věc"}.`);
    }
    if (a === "reset") {
        if (!confirm(`Opravdu resetovat celou Kobku hráči ${vybrany.email || vybrany.uid}? Tohle nejde vrátit.`)) return;
        // Uloží se prázdný postup (ne smazání), aby hra nepřevzala starou kopii z prohlížeče hráče
        return uloz({ ...prazdnyPostup(), vlastnik: vybrany.uid, resetovano: serverTimestamp() }, "Hra hráče byla resetována.");
    }
}
