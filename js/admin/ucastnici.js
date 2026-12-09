// ==========================================
// ADMINISTRACE – PŘIHLÁŠENÍ ÚČASTNÍCI LARPŮ
// Přihlášky jsou v kolekci "prihlasky". Dokud není přihlašování na webu spuštěné,
// bude seznam prázdný – jakmile ho spustíme, přihlášky se tu objeví samy.
// ==========================================

import { db, collection, getDocs, doc, updateDoc, serverTimestamp } from "../firebase.js";
import { formatDatum, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { SVETY } from "../larpy-data.js";
import { normalizuj } from "./data.js";

export const STAVY_PRIHLASKY = {
    nova: { text: "Nová", barva: "#a855f7" },
    potvrzena: { text: "Potvrzená", barva: "#3b82f6" },
    zaplacena: { text: "Zaplacená", barva: "#22c55e" },
    zrusena: { text: "Zrušená", barva: "#ef4444" }
};

const vyberLarpu = document.querySelector("[data-ucastnici-larp]");
const vyberStavu = document.querySelector("[data-ucastnici-stav]");
const souhrn = document.querySelector("[data-ucastnici-souhrn]");
const seznam = document.querySelector("[data-seznam-ucastniku]");

let prihlasky = [];
let larpy = {};

export async function spustUcastniky() {
    vyberLarpu.innerHTML = `<option value="vse">Všechny LARPy</option>` +
        SVETY.map(s => `<option value="${s.id}">${escapeHtml(s.nazevSveta)}</option>`).join("");
    vyberLarpu.addEventListener("change", vykresli);
    vyberStavu.addEventListener("change", vykresli);
    document.querySelector("[data-ucastnici-csv]").addEventListener("click", stahniCsv);

    // Změna stavu přihlášky přímo v tabulce
    seznam.addEventListener("change", async e => {
        const id = e.target.dataset.zmenaStavu;
        if (!id) return;
        try {
            await updateDoc(doc(db, "prihlasky", id), { stav: e.target.value, upraveno: serverTimestamp() });
            prihlasky.find(p => p.id === id).stav = e.target.value;
            oznameni("Stav přihlášky uložen.");
            vykresli();
        } catch (chyba) {
            oznameni(prelozChybu(chyba), "chyba");
        }
    });

    try {
        const [snapPrihlasek, snapLarpu] = await Promise.all([getDocs(collection(db, "prihlasky")), getDocs(collection(db, "larpy"))]);
        prihlasky = snapPrihlasek.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        larpy = Object.fromEntries(snapLarpu.docs.map(d => [d.id, d.data()]));
        vykresli();
    } catch (chyba) {
        console.error(chyba);
        seznam.innerHTML = `<p class="prazdne">Přihlášky se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vyfiltruj() {
    const larp = vyberLarpu.value;
    const stav = vyberStavu.value;
    return prihlasky
        .filter(p => larp === "vse" || p.larp === larp)
        .filter(p => stav === "vse" ? true : stav === "aktivni" ? p.stav !== "zrusena" : p.stav === stav);
}

function vykresli() {
    // Souhrn: kolik je přihlášených na každý LARP (bez zrušených) vůči kapacitě
    souhrn.innerHTML = SVETY.map(s => {
        const pocet = prihlasky.filter(p => p.larp === s.id && p.stav !== "zrusena").length;
        const kapacita = parseInt(larpy[s.id]?.kapacita) || null;
        return `<button class="dlazdice__polozka" data-vyber-larp="${s.id}">
            <span class="dlazdice__popis">${escapeHtml(s.nazevSveta)}</span>
            <span class="dlazdice__cislo">${pocet}${kapacita ? ` <small style="font-size:0.9rem;color:#888">/ ${kapacita}</small>` : ""}</span>
        </button>`;
    }).join("");
    souhrn.querySelectorAll("[data-vyber-larp]").forEach(b => b.addEventListener("click", () => {
        vyberLarpu.value = b.dataset.vyberLarp;
        vykresli();
    }));

    const zobrazit = vyfiltruj();
    if (prihlasky.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Zatím žádné přihlášky.<br>Přihlašování na LARPy je na webu zatím vypnuté („brzy“). Jakmile ho spustíme, přihlášení účastníci se objeví tady.</p>`;
        return;
    }
    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Žádné přihlášky pro tento výběr.</p>`;
        return;
    }

    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Účastník</th><th>Telefon</th><th>LARP</th><th>Postava / poznámka</th><th>Přihlášen/a</th><th>Stav</th></tr>
            ${zobrazit.map(p => `<tr>
                <td><strong>${escapeHtml(p.jmeno)}</strong>${p.vek ? ` (${escapeHtml(p.vek)})` : ""}<small>${escapeHtml(p.email)}</small></td>
                <td>${escapeHtml(p.telefon || "")}</td>
                <td>${escapeHtml(SVETY.find(s => s.id === p.larp)?.nazevSveta || p.larp)}</td>
                <td>${escapeHtml(p.postava || "")}${p.poznamka ? `<small>${escapeHtml(p.poznamka)}</small>` : ""}</td>
                <td>${formatDatum(p.vytvoreno)}</td>
                <td><select data-zmena-stavu="${p.id}" aria-label="Stav přihlášky">
                    ${Object.entries(STAVY_PRIHLASKY).map(([k, s]) => `<option value="${k}" ${k === p.stav ? "selected" : ""}>${s.text}</option>`).join("")}
                </select></td>
            </tr>`).join("")}
        </table>
        </div>`;
}

// Seznam pro Excel (CSV se středníky, aby ho český Excel otevřel správně)
function stahniCsv() {
    const radky = vyfiltruj();
    if (radky.length === 0) return oznameni("Není co stáhnout.", "chyba");
    const bunka = v => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
        ["Jméno", "E-mail", "Telefon", "Věk", "LARP", "Postava", "Poznámka", "Stav", "Přihlášen/a"],
        ...radky.map(p => [p.jmeno, p.email, p.telefon, p.vek, SVETY.find(s => s.id === p.larp)?.nazevSveta || p.larp,
            p.postava, p.poznamka, STAVY_PRIHLASKY[p.stav]?.text || p.stav, formatDatum(p.vytvoreno)])
    ].map(r => r.map(bunka).join(";")).join("\r\n");

    const odkaz = document.createElement("a");
    odkaz.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    odkaz.download = `ucastnici-${vyberLarpu.value}.csv`;
    odkaz.click();
    URL.revokeObjectURL(odkaz.href);
}
