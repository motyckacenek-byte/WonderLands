// ==========================================
// ADMINISTRACE – ANALYTIKA
// Čte denní souhrny analytika/{RRRR-MM-DD} (zapisuje js/analytika.js)
// a aktivitu přihlášených uživatelů aktivita/{uid}.
// Podkategorie: Přehled, Stránky, Kliky, Události, Zdroje a zařízení,
// Produkty, Uživatelé (s detailem a úpravou hráčského profilu).
// ==========================================

import { db, doc, getDoc, getDocs, setDoc, collection, serverTimestamp } from "../firebase.js";
import { escapeHtml, formatCena, formatDatum, oznameni, prelozChybu, STAVY } from "../utils.js";
import { SVETY } from "../larpy-data.js";
import { AVATARY, tier } from "../hraci.js";
import { carovyGraf, sloupce, BARVY } from "./grafy.js";

const obsah = document.querySelector("[data-analytika-obsah]");
const obdobi = document.querySelector("[data-analytika-obdobi]");
const modal = document.querySelector("[data-modal-uzivatel]");
const detail = modal.querySelector("[data-detail-uzivatele]");

// Čitelné názvy
const STRANKY = {
    index: "Úvod", svety: "Světy", info: "O projektu", studio: "Game Studio", obchod: "Obchod",
    produkt: "Detail produktu", kosik: "Košík", objednavka: "Objednávka", prihlaseni: "Přihlášení",
    ucet: "Můj účet", hrac: "Profil hráče", "larp-profil": "Hráčský profil LARPu", getgred: "getGred",
    "111-ukolu": "111 úkolů", "obchodni-podminky": "Obchodní podmínky", "ochrana-udaju": "Ochrana údajů",
    ...Object.fromEntries(SVETY.map(s => [s.stranka.replace(".html", ""), `Svět: ${s.nazevSveta}`]))
};
const UDALOSTI = {
    registrace: "Registrace", prihlaseni: "Přihlášení e-mailem", "prihlaseni-google": "Přihlášení přes Google",
    "pridani-do-kosiku": "Přidání do košíku", objednavka: "Odeslaná objednávka",
    "hracsky-profil": "Aktivace hráčského profilu", "larp-prihlaska": "Přihláška na LARP",
    "larp-vyber-postavy": "Výběr postavy", "larp-zprava": "Zpráva organizátorům", "larp-legenda": "Poslaná legenda",
    dobrovolnik: "Přihláška dobrovolníka", "tym-formular": "Zájem o tým (studio)",
    "tajna-hra-nalezena": "Tajná hra – nalezena", "tajna-hra-spusteni": "Tajná hra – spuštění",
    "tajna-hra-konec": "Tajná hra – prohra", "tajna-hra-vyhra": "Tajná hra – výhra",
    "kobka-nalezena": "Kobka – nalezena", "kobka-vyprava": "Kobka – výprava", "kobka-smrt": "Kobka – smrt",
    "kobka-boss-souboj": "Kobka – souboj s bossem", "kobka-boss-porazen": "Kobka – poražený boss",
    "kobka-tajne-dvere": "Kobka – tajné dveře"
};
const nazevStranky = k => STRANKY[k] || k;
const nazevUdalosti = k => UDALOSTI[k] || k;
function nazevKliku(k) {
    const [stranka, ...zbytek] = k.split("--");
    let co = zbytek.join("--")
        .replace(/^odkaz-/, "→ ")
        .replace(/^ven-/, "↗ ")
        .replace(/^tlacitko-/, "⏺ ");
    const cil = co.startsWith("→ ") ? co.slice(2) : null;
    if (cil && STRANKY[cil]) co = `→ ${STRANKY[cil]}`;
    return `${nazevStranky(stranka)}: ${co}`;
}

let pod = "prehled";
let dny = [];          // [{ datum, data }]
let soucty = {};       // sečtené mapy za období
let cache = {};        // načtené dny (aby se při změně období nečetlo znovu)
let produkty = null;
let uzivatele = null;

export function spustAnalytiku() {
    document.querySelector("[data-analytika-pod]").addEventListener("click", e => {
        const b = e.target.closest("[data-pod]");
        if (!b) return;
        pod = b.dataset.pod;
        document.querySelectorAll("[data-analytika-pod] [data-pod]").forEach(x => x.classList.toggle("aktivni", x === b));
        vykresli();
    });
    obdobi.addEventListener("change", nacti);
    obsah.addEventListener("click", e => {
        const radek = e.target.closest("[data-uzivatel]");
        if (radek) otevriUzivatele(radek.dataset.uzivatel);
    });
    obsah.addEventListener("input", e => {
        if (e.target.matches("[data-hledat-uzivatele]")) vykresliUzivatele(e.target.value);
    });
    detail.addEventListener("submit", ulozProfil);
    nacti();
}

async function nacti() {
    obsah.innerHTML = `<p class="nacitani">Načítám…</p>`;
    const pocet = Number(obdobi.value);
    const data = [];
    for (let i = pocet - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        data.push(d.toISOString().slice(0, 10));
    }
    try {
        await Promise.all(data.filter(d => !(d in cache)).map(async d => {
            const snap = await getDoc(doc(db, "analytika", d));
            cache[d] = snap.exists() ? snap.data() : {};
        }));
        dny = data.map(datum => ({ datum, data: cache[datum] }));
        soucty = {};
        for (const { data: den } of dny) {
            for (const [k, v] of Object.entries(den)) {
                if (typeof v === "number") soucty[k] = (soucty[k] || 0) + v;
                else if (v && typeof v === "object") {
                    soucty[k] ||= {};
                    for (const [kk, n] of Object.entries(v)) soucty[k][kk] = (soucty[k][kk] || 0) + (Number(n) || 0);
                }
            }
        }
        vykresli();
    } catch (chyba) {
        console.error(chyba);
        obsah.innerHTML = `<p class="prazdne">Analytiku se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

const polozky = (mapa, nazev = k => k) => Object.entries(mapa || {}).map(([k, v]) => ({ nazev: nazev(k), hodnota: v }));
const dlazdice = (popis, hodnota) => `<div class="dlazdice__polozka"><span class="dlazdice__popis">${popis}</span><span class="dlazdice__cislo">${Number(hodnota || 0).toLocaleString("cs-CZ")}</span></div>`;
const radaDne = klic => dny.map(d => ({ datum: d.datum, hodnoty: { [klic]: klic.includes(".") ? d.data[klic.split(".")[0]]?.[klic.split(".")[1]] : d.data[klic] } }));

function vykresli() {
    const u = soucty.udalosti || {};
    switch (pod) {
        case "prehled":
            obsah.innerHTML = `
                <div class="dlazdice">
                    ${dlazdice("Zobrazení stránek", soucty.navstevy)}
                    ${dlazdice("Návštěvníci (unikátní za den)", soucty.navstevnici)}
                    ${dlazdice("Registrace", u.registrace)}
                    ${dlazdice("Odeslané objednávky", u.objednavka)}
                    ${dlazdice("Přihlášky na LARPy", u["larp-prihlaska"])}
                    ${dlazdice("Tajná hra – spuštění", u["tajna-hra-spusteni"])}
                </div>
                <div class="karta">
                    <h3 class="analytika-nadpis">Návštěvnost po dnech</h3>
                    ${carovyGraf(dny.map(d => ({ datum: d.datum, hodnoty: { navstevy: d.data.navstevy, navstevnici: d.data.navstevnici } })), [
                        { klic: "navstevy", nazev: "Zobrazení stránek", barva: BARVY.fialova },
                        { klic: "navstevnici", nazev: "Návštěvníci", barva: BARVY.zelena }
                    ])}
                </div>
                <div class="analytika-mrizka">
                    <div class="karta"><h3 class="analytika-nadpis">Nejnavštěvovanější stránky</h3>${sloupce(polozky(soucty.stranky, nazevStranky), { limit: 8 })}</div>
                    <div class="karta"><h3 class="analytika-nadpis">Nejčastější události</h3>${sloupce(polozky(u, nazevUdalosti), { limit: 8, barva: BARVY.zelena })}</div>
                </div>`;
            break;
        case "stranky":
            obsah.innerHTML = `
                <div class="karta"><h3 class="analytika-nadpis">Zobrazení jednotlivých stránek</h3>${sloupce(polozky(soucty.stranky, nazevStranky), { limit: 40 })}</div>`;
            break;
        case "kliky":
            obsah.innerHTML = `
                <div class="karta">
                    <h3 class="analytika-nadpis">Na co se nejvíc kliká</h3>
                    <p class="pole__napoveda" style="margin-bottom:14px">→ odkaz na jinou stránku webu · ↗ odkaz ven · ⏺ tlačítko</p>
                    ${sloupce(polozky(soucty.kliky, nazevKliku), { limit: 50 })}
                </div>`;
            break;
        case "udalosti": {
            const vyber = obsah.querySelector("[data-vyber-udalosti]")?.value || Object.keys(UDALOSTI)[0];
            obsah.innerHTML = `
                <div class="dlazdice">
                    ${dlazdice("Tajná hra – nalezena", u["tajna-hra-nalezena"])}
                    ${dlazdice("Tajná hra – spuštění", u["tajna-hra-spusteni"])}
                    ${dlazdice("Tajná hra – výhry", u["tajna-hra-vyhra"])}
                    ${dlazdice("Přidání do košíku", u["pridani-do-kosiku"])}
                    ${dlazdice("Aktivace hráčských profilů", u["hracsky-profil"])}
                </div>
                <div class="karta"><h3 class="analytika-nadpis">Všechny události za období</h3>${sloupce(polozky(u, nazevUdalosti), { limit: 30, barva: BARVY.zelena })}</div>
                <div>
                    <div class="karta">
                        <h3 class="analytika-nadpis">Vývoj jedné události</h3>
                        <div class="pole"><select data-vyber-udalosti>${Object.entries(UDALOSTI).map(([k, n]) => `<option value="${k}" ${k === vyber ? "selected" : ""}>${n}</option>`).join("")}</select></div>
                        ${carovyGraf(radaDne(`udalosti.${vyber}`).map(d => ({ datum: d.datum, hodnoty: { pocet: d.hodnoty[`udalosti.${vyber}`] } })), [{ klic: "pocet", nazev: nazevUdalosti(vyber), barva: BARVY.zelena }])}
                    </div>
                </div>`;
            obsah.querySelector("[data-vyber-udalosti]").addEventListener("change", vykresli);
            break;
        }
        case "zdroje": {
            const z = soucty.zarizeni || {};
            obsah.innerHTML = `
                <div class="dlazdice">
                    ${dlazdice("Návštěvníci na počítači", z.pocitac)}
                    ${dlazdice("Návštěvníci na mobilu", z.mobil)}
                </div>
                <div class="karta">
                    <h3 class="analytika-nadpis">Odkud lidé přišli</h3>
                    ${sloupce(polozky(soucty.zdroje, k => k === "primo" ? "Přímo (zadali adresu, záložka)" : k.replace(/-/g, ".")), { limit: 25 })}
                </div>`;
            break;
        }
        case "produkty":
            vykresliProdukty();
            break;
        case "uzivatele":
            nactiUzivatele().then(() => vykresliUzivatele(""));
            break;
    }
}

async function vykresliProdukty() {
    obsah.innerHTML = `<p class="nacitani">Načítám…</p>`;
    if (!produkty) {
        const snap = await getDocs(collection(db, "products"));
        produkty = Object.fromEntries(snap.docs.map(d => [d.id, d.data().nazev]));
    }
    obsah.innerHTML = `<div class="karta"><h3 class="analytika-nadpis">Nejprohlíženější produkty</h3>
        ${sloupce(polozky(soucty.produkty, id => produkty[id] || `Smazaný produkt (${id})`), { limit: 30 })}</div>`;
}

// ---------- UŽIVATELÉ ----------
async function nactiUzivatele() {
    if (uzivatele) return;
    obsah.innerHTML = `<p class="nacitani">Načítám…</p>`;
    const [aktivita, users, hraci, objednavky] = await Promise.all(
        ["aktivita", "users", "hraci", "orders"].map(k => getDocs(collection(db, k)).then(s => s.docs.map(d => ({ id: d.id, ...d.data() }))))
    );
    const mapa = {};
    const zaznam = id => (mapa[id] ||= { id, objednavky: [], aktivita: {} });
    users.forEach(u => Object.assign(zaznam(u.id), { email: u.email, jmeno: u.jmeno }));
    aktivita.forEach(a => { const z = zaznam(a.id); z.aktivita = a; z.email ||= a.email; });
    hraci.forEach(h => { zaznam(h.id).hrac = h; });
    objednavky.forEach(o => { if (o.uzivatelId) zaznam(o.uzivatelId).objednavky.push(o); });
    uzivatele = Object.values(mapa).map(z => ({
        ...z,
        utraceno: z.objednavky.filter(o => o.stav !== "zrusena").reduce((s, o) => s + (Number(o.celkem) || 0), 0)
    })).sort((a, b) => (b.aktivita.posledni?.seconds || 0) - (a.aktivita.posledni?.seconds || 0));
}

function vykresliUzivatele(hledat) {
    const h = hledat.toLowerCase();
    const vyber = uzivatele.filter(u => !h || [u.email, u.jmeno, u.hrac?.prezdivka].some(t => (t || "").toLowerCase().includes(h)));
    const pole = obsah.querySelector("[data-hledat-uzivatele]");
    const tabulka = `
        <div class="tabulka-obal"><table class="tabulka">
            <tr><th>Uživatel</th><th>Hráčský profil</th><th>Zobrazení stránek</th><th>Naposledy</th><th>Objednávky</th><th>Utraceno</th></tr>
            ${vyber.map(u => `<tr class="klikaci" data-uzivatel="${u.id}">
                <td><strong>${escapeHtml(u.jmeno || u.email || u.id)}</strong><small>${escapeHtml(u.email || "")}</small></td>
                <td>${u.hrac ? escapeHtml(u.hrac.prezdivka) : `<span style="color:#666">—</span>`}</td>
                <td>${u.aktivita.navstevy || 0}</td>
                <td>${u.aktivita.posledni ? formatDatum(u.aktivita.posledni) : "—"}</td>
                <td>${u.objednavky.length}</td>
                <td>${formatCena(u.utraceno)}</td>
            </tr>`).join("")}
        </table></div>`;
    if (pole) {
        obsah.querySelector("[data-tabulka-uzivatelu]").innerHTML = vyber.length ? tabulka : `<p class="prazdne">Nikdo neodpovídá hledání.</p>`;
        return;
    }
    obsah.innerHTML = `<div class="karta">
        <input class="uzivatel-hledat" data-hledat-uzivatele placeholder="Hledat jméno, e-mail, přezdívku…">
        <div data-tabulka-uzivatelu>${vyber.length ? tabulka : `<p class="prazdne">Zatím žádní uživatelé.</p>`}</div>
    </div>`;
}

async function otevriUzivatele(id) {
    const u = uzivatele.find(x => x.id === id);
    const staty = (await getDoc(doc(db, "hraciStaty", id)).catch(() => null))?.data() || {};
    const a = u.aktivita;
    detail.innerHTML = `
        <div class="ucastnik__hlavicka">
            <h2>${escapeHtml(u.jmeno || u.email || id)}</h2>
            <span>${escapeHtml(u.email || "")}</span>
            <span>${a.navstevy || 0} zobrazení · naposledy ${a.posledni ? formatDatum(a.posledni) : "—"}</span>
            ${u.hrac ? `<a class="tlacitko tlacitko--obrys tlacitko--male" href="hrac.html?id=${id}" target="_blank">Profil hráče ↗</a>` : ""}
        </div>
        <div class="ucastnik__mrizka">
            <div class="ucastnik__blok"><h3>Kam chodí</h3>${sloupce(polozky(a.stranky, nazevStranky), { limit: 10, prazdne: "Bez záznamu (analytiku nepovolil/a)." })}</div>
            <div class="ucastnik__blok"><h3>Na co kliká</h3>${sloupce(polozky(a.kliky, nazevKliku), { limit: 10, prazdne: "Bez záznamu." })}</div>
            <div class="ucastnik__blok"><h3>Co udělal/a</h3>${sloupce(polozky(a.udalosti, nazevUdalosti), { limit: 10, barva: BARVY.zelena, prazdne: "Bez záznamu." })}</div>
            <div class="ucastnik__blok"><h3>Objednávky (${u.objednavky.length}, celkem ${formatCena(u.utraceno)})</h3>
                ${u.objednavky.length ? `<dl>${u.objednavky.sort((x, y) => (y.vytvoreno?.seconds || 0) - (x.vytvoreno?.seconds || 0)).map(o =>
                    `<dt>č. ${o.cislo}</dt><dd>${formatCena(o.celkem)} · ${(STAVY[o.stav] || STAVY.nova).text} · ${formatDatum(o.vytvoreno)}</dd>`).join("")}</dl>` : `<p class="pole__napoveda">Žádné objednávky.</p>`}
            </div>
            <div class="ucastnik__blok ucastnik__blok--cely">
                <h3>Hráčský profil</h3>
                <form class="formular" data-form-profil data-uid="${id}">
                    <div class="formular__radek">
                        <div class="pole"><label>Přezdívka</label><input name="prezdivka" maxlength="30" value="${escapeHtml(u.hrac?.prezdivka || "")}" placeholder="${u.hrac ? "" : "Profil zatím není aktivní – vyplněním ho založíte"}"></div>
                        <div class="pole"><label>Avatar</label><select name="avatar">${Object.entries(AVATARY).map(([k, v]) => `<option value="${k}" ${u.hrac?.avatar === k ? "selected" : ""}>${v.nazev}</option>`).join("")}</select></div>
                    </div>
                    <div class="pole"><label>Popis</label><textarea name="bio" rows="2" maxlength="300">${escapeHtml(u.hrac?.bio || "")}</textarea></div>
                    <label class="zaskrtavatko"><input type="checkbox" name="verejny" ${u.hrac?.verejny === false ? "" : "checked"}> Veřejné statistiky</label>
                    <div class="formular__radek">
                        <div class="pole"><label>Odehrané LARPy (Tier ${tier(staty.larpy, "larpy")})</label><input name="larpy" type="number" min="0" value="${staty.larpy || 0}"></div>
                        <div class="pole"><label>Započtené objednávky (Tier ${tier(staty.objednavky, "obchod")})</label><input name="objednavky" type="number" min="0" value="${staty.objednavky || 0}"></div>
                    </div>
                    <button class="tlacitko tlacitko--male">Uložit profil</button>
                </form>
            </div>
        </div>`;
    modal.hidden = false;
}

async function ulozProfil(e) {
    if (!e.target.matches("[data-form-profil]")) return;
    e.preventDefault();
    const f = e.target;
    const id = f.dataset.uid;
    const prezdivka = f.prezdivka.value.trim();
    if (prezdivka.length < 2) return oznameni("Přezdívka musí mít aspoň 2 znaky.", "chyba");
    try {
        const u = uzivatele.find(x => x.id === id);
        const hrac = { prezdivka, avatar: f.avatar.value, bio: f.bio.value.trim(), verejny: f.verejny.checked, upraveno: serverTimestamp() };
        if (!u.hrac) Object.assign(hrac, { sleduje: [], vytvoreno: serverTimestamp() });
        await setDoc(doc(db, "hraci", id), hrac, { merge: true });
        await setDoc(doc(db, "hraciStaty", id), { larpy: Number(f.larpy.value) || 0, objednavky: Number(f.objednavky.value) || 0 }, { merge: true });
        u.hrac = { ...u.hrac, ...hrac };
        oznameni("Profil uložen.");
        modal.hidden = true;
        vykresliUzivatele(obsah.querySelector("[data-hledat-uzivatele]")?.value || "");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
