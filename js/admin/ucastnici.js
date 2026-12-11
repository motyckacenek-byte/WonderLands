// ==========================================
// ADMINISTRACE – PŘIHLÁŠENÍ ÚČASTNÍCI LARPŮ
// Přihlášky jsou v kolekci "prihlasky" (jedna na hráče a svět).
// Tady admin vidí údaje hráčů, postavy, platby a zprávy, potvrzuje platby
// a slevy, schvaluje vlastní postavy a zamyká profily.
// ==========================================

import {
    db, collection, getDocs, doc, updateDoc, addDoc, deleteDoc, writeBatch, serverTimestamp, query, where
} from "../firebase.js";
import { formatDatum, formatCena, escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { SVETY, STAVY_PRIHLASKY } from "../larpy-data.js";

const vyberLarpu = document.querySelector("[data-ucastnici-larp]");
const vyberStavu = document.querySelector("[data-ucastnici-stav]");
const souhrn = document.querySelector("[data-ucastnici-souhrn]");
const souhrnFrakci = document.querySelector("[data-ucastnici-frakce]");
const seznam = document.querySelector("[data-seznam-ucastniku]");
const modal = document.querySelector("[data-modal-ucastnik]");
const detail = modal.querySelector("[data-detail-ucastnika]");

let prihlasky = [];
let larpy = {};
let zpravy = [];
const frakceSvetu = {};   // id světa -> FRAKCE z js/svety/<id>.js
let otevrena = null;

const nazevSveta = id => SVETY.find(s => s.id === id)?.nazevSveta || id;
const jmeno = p => p.udaje?.jmeno || p.jmeno || p.email;
const nazevFrakce = (p) => p.frakce === "vlastni" ? "Vlastní postava"
    : frakceSvetu[p.larp]?.find(f => f.id === p.frakce)?.nazev || p.frakce || "";
const neprecteneOd = uid => zpravy.filter(z => z.uid === uid && z.od === "hrac" && !z.prectenoOrg);

// Počet nepřečtených zpráv od hráčů do levého menu (volá se po přihlášení admina)
export async function spocitejNeprecteneZpravy() {
    try {
        const snap = await getDocs(query(collection(db, "zpravy"), where("prectenoOrg", "==", false)));
        ukazPocetZprav(snap.docs.filter(d => d.data().od === "hrac").length);
    } catch (chyba) {
        console.warn(chyba);
    }
}
function ukazPocetZprav(pocet) {
    const misto = document.querySelector("[data-pocet-zprav]");
    misto.textContent = pocet;
    misto.hidden = pocet === 0;
}

export async function spustUcastniky() {
    vyberLarpu.innerHTML = `<option value="vse">Všechny LARPy</option>` +
        SVETY.map(s => `<option value="${s.id}">${escapeHtml(s.nazevSveta)}</option>`).join("");
    vyberLarpu.addEventListener("change", vykresli);
    vyberStavu.addEventListener("change", vykresli);
    document.querySelector("[data-ucastnici-csv]").addEventListener("click", stahniCsv);

    seznam.addEventListener("change", async e => {
        const id = e.target.dataset.zmenaStavu;
        if (id) await uloz(id, { stav: e.target.value }, "Stav přihlášky uložen.");
    });
    seznam.addEventListener("click", e => {
        const radek = e.target.closest("[data-detail]");
        if (radek && !e.target.closest("select")) otevriDetail(radek.dataset.detail);
    });
    detail.addEventListener("click", klikVDetailu);
    detail.addEventListener("submit", odpovez);

    // Frakce světů, které je mají (pro názvy a obsazenost)
    await Promise.all(SVETY.filter(s => s.frakce).map(async s => {
        try { frakceSvetu[s.id] = (await import(`../svety/${s.id}.js`)).FRAKCE; } catch { /* svět bez frakcí */ }
    }));

    try {
        const [snapPrihlasek, snapLarpu, snapZprav] = await Promise.all([
            getDocs(collection(db, "prihlasky")), getDocs(collection(db, "larpy")), getDocs(collection(db, "zpravy"))
        ]);
        prihlasky = snapPrihlasek.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        larpy = Object.fromEntries(snapLarpu.docs.map(d => [d.id, d.data()]));
        zpravy = snapZprav.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.cas?.seconds || 0) - (b.cas?.seconds || 0));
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

function znackaPlatby(p) {
    if (p.stav === "zaplacena") return `<span class="znacka znacka--ok">Zaplaceno</span>`;
    if (p.platbaOdeslana) return `<span class="znacka znacka--ceka">Hráč poslal</span>`;
    return `<span class="znacka znacka--ne">Nezaplaceno</span>`;
}

function vykresli() {
    // Souhrn: přihlášení na každý LARP vůči kapacitě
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

    // Obsazenost frakcí vybraného světa
    const frakce = frakceSvetu[vyberLarpu.value];
    souhrnFrakci.hidden = !frakce;
    if (frakce) {
        const aktivni = prihlasky.filter(p => p.larp === vyberLarpu.value && p.stav !== "zrusena");
        const zaplaceno = aktivni.filter(p => p.stav === "zaplacena").length;
        souhrnFrakci.innerHTML = `
            <div class="dlazdice__polozka"><span class="dlazdice__popis">Zaplaceno</span><span class="dlazdice__cislo">${zaplaceno} <small style="font-size:0.9rem;color:#888">/ ${aktivni.length}</small></span></div>
            ${[...frakce, { id: "vlastni", nazev: "Vlastní postavy", postavy: [] }].map(f => {
                const pocet = aktivni.filter(p => p.frakce === f.id).length;
                return `<div class="dlazdice__polozka"><span class="dlazdice__popis">${escapeHtml(f.nazev)}${larpy[vyberLarpu.value]?.zamky?.[f.id] ? " 🔒" : ""}</span>
                    <span class="dlazdice__cislo">${pocet}${f.postavy.length ? ` <small style="font-size:0.9rem;color:#888">/ ${f.postavy.length}</small>` : ""}</span></div>`;
            }).join("")}
            <div class="dlazdice__polozka"><span class="dlazdice__popis">Bez postavy</span><span class="dlazdice__cislo">${aktivni.filter(p => !p.frakce).length}</span></div>`;
    }

    const zobrazit = vyfiltruj();
    if (prihlasky.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Zatím žádné přihlášky.<br>Jakmile v sekci LARPy nastavíte stav „Přihlašování otevřeno“, hráči se budou moct přihlásit a objeví se tady.</p>`;
        return;
    }
    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">Žádné přihlášky pro tento výběr.</p>`;
        return;
    }

    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Účastník</th><th>LARP</th><th>Postava</th><th>Platba</th><th>Zprávy</th><th>Přihlášen/a</th><th>Stav</th></tr>
            ${zobrazit.map(p => {
                const nove = neprecteneOd(p.uzivatelId).filter(z => z.larp === p.larp).length;
                return `<tr class="klikaci" data-detail="${p.id}">
                <td><strong>${escapeHtml(jmeno(p))}</strong>${p.zamceno ? " 🔒" : ""}<small>${escapeHtml(p.email)}${p.cislo ? ` · VS ${p.cislo}` : ""}</small></td>
                <td>${escapeHtml(nazevSveta(p.larp))}</td>
                <td>${escapeHtml(p.postavaNazev || p.postava || "—")}<small>${escapeHtml(nazevFrakce(p))}${p.vlastni && !p.vlastniSchvalena ? " · ke schválení" : ""}</small></td>
                <td>${znackaPlatby(p)}${p.zadostSleva && !p.slevaSchvalena ? `<small>žádá o slevu</small>` : ""}</td>
                <td>${nove ? `<span class="znacka znacka--info">${nove} nové</span>` : ""}</td>
                <td>${formatDatum(p.vytvoreno)}</td>
                <td><select data-zmena-stavu="${p.id}" aria-label="Stav přihlášky">
                    ${Object.entries(STAVY_PRIHLASKY).map(([k, s]) => `<option value="${k}" ${k === p.stav ? "selected" : ""}>${s.text}</option>`).join("")}
                </select></td>
            </tr>`;
            }).join("")}
        </table>
        </div>`;
}

// ---------- DETAIL ----------
const POPISKY = {
    narozeni: "Narození", telefon: "Telefon", nouze: "Nouzový kontakt", alergie: "Alergie", zdravi: "Zdraví",
    dieta: "Strava", fyzicke: "Fyzické hranice", triggery: "Témata k vynechání", dospelaTemata: "Dospělá témata",
    zkusenosti: "Zkušenosti", frakcePref: "Preferovaná frakce", herniPref: "Herní preference",
    doprava: "Doprava", ubytovani: "Ubytování"
};

function otevriDetail(id) {
    otevrena = prihlasky.find(p => p.id === id);
    if (!otevrena) return;
    vykresliDetail();
    modal.hidden = false;
    oznacPrectene(otevrena);
}

function vykresliDetail() {
    const p = otevrena;
    const u = p.udaje || {};
    const larp = larpy[p.larp] || {};
    const postava = frakceSvetu[p.larp]?.flatMap(f => f.postavy).find(x => x.id === p.postava);
    const vlakno = zpravy.filter(z => z.uid === p.uzivatelId && z.larp === p.larp);
    const castka = p.zadostSleva && p.slevaSchvalena && larp.poplatekSleva ? larp.poplatekSleva : larp.poplatek;

    detail.innerHTML = `
        <div class="ucastnik__hlavicka">
            <h2>${escapeHtml(jmeno(p))}</h2>
            <span>${escapeHtml(p.email)}</span>
            <span>${escapeHtml(nazevSveta(p.larp))} · přihláška č. ${p.cislo || "—"}</span>
            ${znackaPlatby(p)}
        </div>

        <div class="ucastnik__akce">
            ${p.stav !== "zaplacena" ? `<button class="tlacitko tlacitko--zelene tlacitko--male" data-akce="zaplaceno">✓ Platba dorazila${castka ? ` (${formatCena(castka)})` : ""}</button>` : ""}
            ${p.zadostSleva && !p.slevaSchvalena ? `<button class="tlacitko tlacitko--obrys tlacitko--male" data-akce="sleva">Schválit slevu (${escapeHtml(larp.slevaNazev || "sleva")})</button>` : ""}
            ${p.slevaSchvalena ? `<button class="tlacitko tlacitko--obrys tlacitko--male" data-akce="zrusit-slevu">Zrušit slevu</button>` : ""}
            ${p.vlastni && !p.vlastniSchvalena ? `<button class="tlacitko tlacitko--obrys tlacitko--male" data-akce="schvalit-postavu">Schválit vlastní postavu</button>` : ""}
            ${p.postava || p.vlastni ? `<button class="tlacitko tlacitko--obrys tlacitko--male" data-akce="uvolnit">Uvolnit postavu</button>` : ""}
            <button class="tlacitko tlacitko--obrys tlacitko--male" data-akce="zamek">${p.zamceno ? "🔓 Odemknout profil" : "🔒 Zamknout profil"}</button>
        </div>

        <div class="ucastnik__mrizka">
            <div class="ucastnik__blok">
                <h3>Postava</h3>
                <p><strong>${escapeHtml(p.postavaNazev || "Zatím nevybraná")}</strong></p>
                <p>${escapeHtml(nazevFrakce(p))}</p>
                ${p.vlastni ? `<p style="white-space:pre-line;color:#ccc;margin-top:8px">${escapeHtml(p.vlastni.popis)}</p>
                    <p><span class="znacka ${p.vlastniSchvalena ? "znacka--ok" : "znacka--ceka"}">${p.vlastniSchvalena ? "Schválená" : "Čeká na schválení"}</span></p>` : ""}
                ${postava ? `<p style="color:#aaa;font-size:0.9rem;margin-top:8px">${escapeHtml(postava.kratce)}</p>` : ""}
            </div>
            <div class="ucastnik__blok">
                <h3>Platba</h3>
                <dl>
                    <dt>Částka</dt><dd>${castka ? formatCena(castka) : "nenastaveno"}</dd>
                    <dt>Variabilní symbol</dt><dd>${p.cislo || "—"}</dd>
                    <dt>Sleva</dt><dd>${p.slevaSchvalena ? "schválená" : p.zadostSleva ? "žádá o ni" : "ne"}</dd>
                    <dt>Hráč označil</dt><dd>${p.platbaOdeslana ? "zaplaceno" : "ne"}</dd>
                </dl>
            </div>
            <div class="ucastnik__blok ucastnik__blok--cely">
                <h3>Osobní údaje</h3>
                <dl>
                    ${Object.entries(POPISKY).map(([k, popis]) => u[k] ? `<dt>${popis}</dt><dd>${escapeHtml(u[k])}</dd>` : "").join("")}
                    <dt>Fotky z akce</dt><dd>${u.souhlasFoto ? "souhlasí" : "nesouhlasí"}</dd>
                </dl>
            </div>
            <div class="ucastnik__blok ucastnik__blok--cely">
                <h3>Zprávy</h3>
                <div class="ucastnik__chat">
                    ${vlakno.length ? vlakno.map(z => `<div class="ucastnik__zprava ${z.od === "org" ? "ucastnik__zprava--org" : ""}">
                        ${escapeHtml(z.text).replaceAll("\n", "<br>")}<small>${z.od === "org" ? "Organizátoři" : escapeHtml(jmeno(p))} · ${formatDatum(z.cas)}</small>
                    </div>`).join("") : `<p class="pole__napoveda">Zatím žádné zprávy.</p>`}
                </div>
                <form class="ucastnik__odpoved" data-odpoved>
                    <textarea name="text" rows="2" maxlength="2000" placeholder="Odpověď hráči…" required></textarea>
                    <button class="tlacitko tlacitko--male">Odeslat</button>
                </form>
            </div>
        </div>`;
}

async function klikVDetailu(e) {
    const akce = e.target.closest("[data-akce]")?.dataset.akce;
    if (!akce) return;
    const p = otevrena;
    if (akce === "zaplaceno") await uloz(p.id, { stav: "zaplacena", platbaOdeslana: true }, "Platba potvrzena.");
    if (akce === "sleva") await uloz(p.id, { slevaSchvalena: true }, "Sleva schválena.");
    if (akce === "zrusit-slevu") await uloz(p.id, { slevaSchvalena: false }, "Sleva zrušena.");
    if (akce === "schvalit-postavu") await uloz(p.id, { vlastniSchvalena: true }, "Vlastní postava schválena.");
    if (akce === "zamek") await uloz(p.id, { zamceno: !p.zamceno }, p.zamceno ? "Profil odemčen." : "Profil zamčen.");
    if (akce === "uvolnit") {
        if (!confirm(`Uvolnit postavu „${p.postavaNazev}“? Hráč si bude moct vybrat jinou a tahle bude volná pro ostatní.`)) return;
        try {
            const davka = writeBatch(db);
            if (p.postava) davka.delete(doc(db, "obsazene", `${p.larp}__${p.postava}`));
            const zmena = { frakce: null, postava: null, postavaNazev: "", vlastni: null, vlastniSchvalena: false, upraveno: serverTimestamp() };
            davka.update(doc(db, "prihlasky", p.id), zmena);
            await davka.commit();
            updateDoc(doc(db, "ucastnici", `${p.larp}_${p.uzivatelId}`), { postavaNazev: "", frakce: null }).catch(() => {});
            Object.assign(p, zmena);
            oznameni("Postava uvolněna.");
            vykresli();
        } catch (chyba) {
            oznameni(prelozChybu(chyba), "chyba");
        }
    }
    vykresliDetail();
}

async function uloz(id, zmena, zprava) {
    try {
        await updateDoc(doc(db, "prihlasky", id), { ...zmena, upraveno: serverTimestamp() });
        const p = prihlasky.find(x => x.id === id);
        if (zmena.stav === "zrusena") deleteDoc(doc(db, "ucastnici", `${p.larp}_${p.uzivatelId}`)).catch(() => {});
        Object.assign(prihlasky.find(p => p.id === id), zmena);
        oznameni(zprava);
        vykresli();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

async function odpovez(e) {
    if (!e.target.matches("[data-odpoved]")) return;
    e.preventDefault();
    const text = e.target.text.value.trim();
    if (!text) return;
    const p = otevrena;
    try {
        const zaznam = { larp: p.larp, uid: p.uzivatelId, email: p.email, jmeno: jmeno(p), od: "org", text, cas: serverTimestamp(), prectenoOrg: true, prectenoHrac: false };
        const ref = await addDoc(collection(db, "zpravy"), zaznam);
        zpravy.push({ id: ref.id, ...zaznam, cas: { seconds: Date.now() / 1000 } });
        oznameni("Odpověď odeslána. Hráč ji uvidí ve svém profilu.");
        vykresliDetail();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

async function oznacPrectene(p) {
    const nove = neprecteneOd(p.uzivatelId).filter(z => z.larp === p.larp);
    if (!nove.length) return;
    await Promise.all(nove.map(z => updateDoc(doc(db, "zpravy", z.id), { prectenoOrg: true }).then(() => { z.prectenoOrg = true; }).catch(() => {})));
    ukazPocetZprav(zpravy.filter(z => z.od === "hrac" && !z.prectenoOrg).length);
    vykresli();
}

// Seznam pro Excel (CSV se středníky, aby ho český Excel otevřel správně)
function stahniCsv() {
    const radky = vyfiltruj();
    if (radky.length === 0) return oznameni("Není co stáhnout.", "chyba");
    const bunka = v => `"${String(v ?? "").replaceAll('"', '""')}"`;
    const csv = [
        ["Jméno", "E-mail", "Telefon", "Narození", "LARP", "Frakce", "Postava", "VS", "Platba", "Stav", "Strava", "Alergie", "Zdraví",
            "Nouzový kontakt", "Doprava", "Ubytování", "Fotky", "Přihlášen/a"],
        ...radky.map(p => {
            const u = p.udaje || {};
            return [jmeno(p), p.email, u.telefon || p.telefon, u.narozeni, nazevSveta(p.larp), nazevFrakce(p), p.postavaNazev, p.cislo,
                p.stav === "zaplacena" ? "zaplaceno" : p.platbaOdeslana ? "hráč poslal" : "ne",
                STAVY_PRIHLASKY[p.stav]?.text || p.stav, u.dieta, u.alergie, u.zdravi, u.nouze, u.doprava, u.ubytovani,
                u.souhlasFoto ? "ano" : "ne", formatDatum(p.vytvoreno)];
        })
    ].map(r => r.map(bunka).join(";")).join("\r\n");

    const odkaz = document.createElement("a");
    odkaz.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    odkaz.download = `ucastnici-${vyberLarpu.value}.csv`;
    odkaz.click();
    URL.revokeObjectURL(odkaz.href);
}
