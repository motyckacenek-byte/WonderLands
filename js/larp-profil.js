// ==========================================
// HRÁČSKÝ PROFIL LARPU (larp-profil.html?svet=zlodej)
// Osobní údaje, výběr postavy, platba poplatku, zprávy s organizátory a legendy.
// Vše se ukládá pod stejný účet jako e-shop.
//
// Databáze:
//   prihlasky/{svet}_{uid}      – přihláška hráče (jedna na svět)
//   obsazene/{svet}__{postava}  – kdo má kterou postavu (každou jen jeden hráč)
//   zpravy/{id}                 – zprávy hráč ↔ organizátoři
//   legendy/{id}                – legendy od hráčů (po schválení jsou veřejné)
// ==========================================

import {
    auth, db, onAuthStateChanged, doc, getDoc, getDocs, updateDoc, addDoc, collection,
    query, where, serverTimestamp, runTransaction, writeBatch
} from "./firebase.js";
import { escapeHtml, formatCena, formatDatum, oznameni, prelozChybu, parametr, nactiNastaveni, udalost } from "./utils.js";
import { SVETY, STAVY_PRIHLASKY } from "./larpy-data.js";
import { vytvorSpayd, qrSvg, cisloUctuNaIban } from "./qr-platba.js";
import { avatarHtml, hvezdyHtml, nactiHrace, nactiHodnoceni, zapisUcastnika } from "./hraci.js";

const svet = SVETY.find(s => s.id === parametr("svet"));
const obsah = document.querySelector("[data-obsah]");
const profil = document.querySelector("[data-profil]");
const formUdaje = document.querySelector("[data-form-udaje]");

const POLE_UDAJU = ["jmeno", "narozeni", "telefon", "nouze", "alergie", "zdravi", "dieta", "fyzicke", "triggery",
    "dospelaTemata", "zkusenosti", "frakcePref", "herniPref", "doprava", "ubytovani"];
const SOUHLASY = ["souhlasRiziko", "souhlasPravidla", "souhlasAlkohol", "souhlasGdpr", "souhlasFoto"];

let uzivatel = null;
let larp = {};
let prihlaska = null;
let jeAdmin = false;
let FRAKCE = [];
let obsazene = new Map();      // id postavy -> uid hráče
let vybranaFrakce = null;      // otevřená frakce ve výběru postavy
let menimPostavu = false;
let mamHracskyProfil = false;

// Seznam spoluhráčů se aktualizuje jen u hráčů s aktivním hráčským profilem
function aktualizujSpoluhrace() {
    if (mamHracskyProfil && prihlaska) zapisUcastnika(svet.id, uzivatel.uid, prihlaska).catch(chyba => console.warn(chyba));
}

const idPrihlasky = () => `${svet.id}_${uzivatel.uid}`;
const najdiPostavu = id => {
    for (const f of FRAKCE) {
        const p = f.postavy.find(p => p.id === id);
        if (p) return { ...p, frakce: f };
    }
    return null;
};

// ---------- START ----------
if (!svet) {
    obsah.innerHTML = `<div class="karta"><p class="prazdne">Tento svět neexistuje.</p></div>`;
} else {
    document.title = `Hráčský profil – ${svet.nazevSveta} – VONDRLANDS`;
    document.querySelector("[data-nadpis]").textContent = svet.nazevSveta;
    document.querySelector("[data-podnadpis]").textContent = "Hráčský profil";
    document.querySelector("[data-zpet-svet]").href = svet.stranka;
    try {
        if (svet.frakce) ({ FRAKCE = [] } = await import(`./svety/${svet.id}.js`));
    } catch {
        FRAKCE = []; // svět zatím nemá připravené frakce – jde jen vlastní postava
    }
    onAuthStateChanged(auth, async user => {
        uzivatel = user;
        if (!user) return ukazPrihlaseni();
        try {
            await nactiVse();
        } catch (chyba) {
            console.error(chyba);
            obsah.innerHTML = `<div class="hlaska hlaska--chyba">Profil se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</div>`;
        }
    });
}

function ukazPrihlaseni() {
    profil.hidden = true;
    const zpet = encodeURIComponent(`larp-profil.html?svet=${svet.id}`);
    obsah.innerHTML = `
        <div class="karta profil-vyzva">
            <h2>Přihlas se svým účtem</h2>
            <p>Na LARP se hlásíš stejným účtem jako do obchodu. Pokud ho ještě nemáš, založení trvá minutu.</p>
            <br>
            <a class="tlacitko" href="prihlaseni.html?zpet=${zpet}">Přihlásit se</a>
            <a class="tlacitko tlacitko--obrys" href="prihlaseni.html?registrace&zpet=${zpet}">Založit účet</a>
        </div>`;
}

async function nactiVse() {
    const [snapLarp, snapPrihlaska, snapAdmin, snapUzivatel, snapObsazene, snapHrac] = await Promise.all([
        getDoc(doc(db, "larpy", svet.id)),
        getDoc(doc(db, "prihlasky", idPrihlasky())),
        getDoc(doc(db, "admins", uzivatel.uid)),
        getDoc(doc(db, "users", uzivatel.uid)),
        getDocs(query(collection(db, "obsazene"), where("larp", "==", svet.id))),
        getDoc(doc(db, "hraci", uzivatel.uid))
    ]);
    mamHracskyProfil = snapHrac.exists();
    larp = snapLarp.exists() ? snapLarp.data() : {};
    prihlaska = snapPrihlaska.exists() ? { id: snapPrihlaska.id, ...snapPrihlaska.data() } : null;
    jeAdmin = snapAdmin.exists();
    obsazene = new Map(snapObsazene.docs.map(d => [d.data().postava, d.data().uid]));

    // Bez přihlášky a se zavřeným přihlašováním se profil neukáže (admin může zkoušet vždy)
    if (!prihlaska && larp.stav !== "otevreno" && !jeAdmin) {
        profil.hidden = true;
        obsah.innerHTML = `<div class="karta"><p class="prazdne">Přihlašování na tento LARP zatím není otevřené.<br>Sleduj stránku světa, termín brzy oznámíme.</p></div>`;
        return;
    }
    obsah.innerHTML = !prihlaska && larp.stav !== "otevreno"
        ? `<div class="hlaska hlaska--info">Přihlašování je pro hráče zavřené. Jako admin si profil můžeš vyzkoušet.</div><br>`
        : "";
    profil.hidden = false;

    vyplnUdaje(snapUzivatel.exists() ? snapUzivatel.data() : {});
    vykresliVse();
    nactiZpravy();
    nactiLegendy();
    nactiSpoluhrace();
}

// ---------- SPOLUHRÁČI ----------
async function nactiSpoluhrace() {
    const box = document.querySelector("[data-spoluhraci]");
    if (!prihlaska) {
        box.innerHTML = `<p class="prazdne">Spoluhráče uvidíš, až se na LARP přihlásíš.</p>`;
        return;
    }
    try {
        const snap = await getDocs(query(collection(db, "ucastnici"), where("larp", "==", svet.id)));
        const seznam = await Promise.all(snap.docs.map(async d => {
            const u = d.data();
            const [hrac, hodnoceni] = await Promise.all([nactiHrace(u.uid), nactiHodnoceni(u.uid).catch(() => ({ prumer: 0, pocet: 0 }))]);
            return hrac ? { ...u, hrac, hodnoceni } : null;
        }));
        const hraci = seznam.filter(Boolean);
        box.innerHTML = (mamHracskyProfil ? "" : `<div class="hlaska hlaska--info">Ty sám v seznamu nejsi, protože nemáš aktivní hráčský profil. Aktivuješ ho v <a href="ucet.html">Můj účet</a>.</div>`) +
            (hraci.length ? `<div class="spoluhraci">${hraci.map(h => `
                <a class="spoluhrac" href="hrac.html?id=${h.uid}">
                    ${avatarHtml(h.hrac)}
                    <span class="spoluhrac__text"><strong>${escapeHtml(h.hrac.prezdivka)}${h.uid === uzivatel.uid ? " (ty)" : ""}</strong><small>${escapeHtml(h.postavaNazev || "Postava zatím nevybraná")}</small></span>
                    ${hvezdyHtml(h.hodnoceni.prumer, h.hodnoceni.pocet)}
                </a>`).join("")}</div>` : `<p class="prazdne">Zatím tu nikdo není.</p>`);
    } catch (chyba) {
        console.error(chyba);
        box.innerHTML = `<p class="prazdne">Seznam se nepodařilo načíst.</p>`;
    }
}

function vykresliVse() {
    vykresliSouhrn();
    vykresliPostavu();
    vykresliPlatbu();
    const zamceno = !!prihlaska?.zamceno;
    document.querySelector("[data-zamceno-info]").hidden = !zamceno;
    formUdaje.querySelectorAll("input, select, textarea, button").forEach(el => {
        if (el.name !== "email") el.disabled = zamceno;
    });
}

// ---------- SOUHRN NAHOŘE ----------
function vykresliSouhrn() {
    const misto = document.querySelector("[data-souhrn]");
    if (!prihlaska) {
        misto.innerHTML = `<p>Začni vyplněním osobních údajů. Potom si vybereš postavu a ukáže se ti platba.</p>`;
        return;
    }
    const stav = STAVY_PRIHLASKY[prihlaska.stav] || STAVY_PRIHLASKY.nova;
    misto.innerHTML = `
        <div><span>Přihláška</span><strong>č. ${prihlaska.cislo}</strong></div>
        <div><span>Stav</span><strong style="color:${stav.barva}">${stav.text}</strong></div>
        <div><span>Postava</span><strong>${escapeHtml(prihlaska.postavaNazev || "Zatím nevybraná")}</strong></div>
        <div><span>Platba</span><strong>${textPlatby()}</strong></div>`;
}

function textPlatby() {
    if (prihlaska.stav === "zaplacena") return "Zaplaceno";
    if (prihlaska.platbaOdeslana) return "Čeká na připsání";
    return "Nezaplaceno";
}

// ---------- OSOBNÍ ÚDAJE ----------
function vyplnUdaje(profilUzivatele) {
    const u = prihlaska?.udaje || {};
    formUdaje.email.value = uzivatel.email;
    formUdaje.jmeno.value = u.jmeno || profilUzivatele.jmeno || uzivatel.displayName || "";
    formUdaje.telefon.value = u.telefon || profilUzivatele.telefon || "";
    for (const pole of POLE_UDAJU) if (u[pole]) formUdaje[pole].value = u[pole];
    for (const s of SOUHLASY) formUdaje[s].checked = !!u[s];
    if (prihlaska) formUdaje.querySelector("[data-ulozit-udaje]").textContent = "Uložit změny";
}

function vek(datum) {
    const narozen = new Date(datum);
    const dnes = new Date();
    let roky = dnes.getFullYear() - narozen.getFullYear();
    if (dnes < new Date(dnes.getFullYear(), narozen.getMonth(), narozen.getDate())) roky--;
    return roky;
}

formUdaje.addEventListener("submit", async e => {
    e.preventDefault();
    const chyba = formUdaje.querySelector("[data-chyba-udaju]");
    chyba.hidden = true;
    const udaje = Object.fromEntries(POLE_UDAJU.map(p => [p, formUdaje[p].value.trim()]));
    for (const s of SOUHLASY) udaje[s] = formUdaje[s].checked;

    const problem = !udaje.jmeno || !udaje.telefon || !udaje.nouze || !udaje.narozeni ? "Vyplň jméno, datum narození, telefon a kontakt pro případ nouze."
        : vek(udaje.narozeni) < 18 ? "Na akci se mohou přihlásit jen hráči starší 18 let."
        : !(udaje.souhlasRiziko && udaje.souhlasPravidla && udaje.souhlasAlkohol && udaje.souhlasGdpr) ? "Potvrď prosím povinné souhlasy."
        : null;
    if (problem) {
        chyba.textContent = problem;
        chyba.hidden = false;
        return;
    }

    const tlacitko = formUdaje.querySelector("[data-ulozit-udaje]");
    tlacitko.disabled = true;
    try {
        if (prihlaska) {
            await updateDoc(doc(db, "prihlasky", prihlaska.id), { udaje, upraveno: serverTimestamp() });
            prihlaska.udaje = udaje;
            oznameni("Údaje uloženy.");
        } else {
            await zalozPrihlasku(udaje);
            aktualizujSpoluhrace();
            udalost("larp-prihlaska");
            oznameni("Jsi přihlášený/á! Teď si vyber postavu.");
            otevriZalozku("postava");
        }
        vykresliVse();
    } catch (chybaUlozeni) {
        console.error(chybaUlozeni);
        oznameni(prelozChybu(chybaUlozeni), "chyba");
    } finally {
        tlacitko.disabled = !!prihlaska?.zamceno;
    }
});

// Nová přihláška dostane pořadové číslo (slouží i jako variabilní symbol)
async function zalozPrihlasku(udaje) {
    const refPocitadla = doc(db, "counters", "prihlasky");
    const refPrihlasky = doc(db, "prihlasky", idPrihlasky());
    const data = await runTransaction(db, async t => {
        const pocitadlo = await t.get(refPocitadla);
        const hodnota = (pocitadlo.exists() ? pocitadlo.data().hodnota : 0) + 1;
        const zaznam = {
            larp: svet.id,
            uzivatelId: uzivatel.uid,
            email: uzivatel.email,
            cislo: 5000 + hodnota,
            stav: "nova",
            udaje,
            frakce: null,
            postava: null,
            postavaNazev: "",
            vlastni: null,
            platbaOdeslana: false,
            zadostSleva: false,
            zamceno: false,
            vytvoreno: serverTimestamp(),
            upraveno: serverTimestamp()
        };
        t.set(refPocitadla, { hodnota });
        t.set(refPrihlasky, zaznam);
        return zaznam;
    });
    prihlaska = { id: refPrihlasky.id, ...data, vytvoreno: null };
}

// ---------- POSTAVA ----------
const panelPostava = document.querySelector("[data-postava]");

function vykresliPostavu() {
    if (!prihlaska) {
        panelPostava.innerHTML = `<div class="karta"><p class="prazdne">Nejdřív vyplň a ulož osobní údaje.</p></div>`;
        return;
    }
    const maPostavu = prihlaska.postava || prihlaska.vlastni;
    if (maPostavu && !menimPostavu) {
        panelPostava.innerHTML = kartaMePostavy();
        panelPostava.querySelector("[data-zmenit-postavu]")?.addEventListener("click", () => {
            menimPostavu = true;
            vykresliPostavu();
        });
        return;
    }
    panelPostava.innerHTML = vyberPostavy();
}

function kartaMePostavy() {
    const zmenit = prihlaska.zamceno ? "" : `<button class="tlacitko tlacitko--obrys" data-zmenit-postavu>Změnit postavu</button>`;
    if (prihlaska.vlastni) {
        return `
        <div class="karta profil-postava">
            <p class="profil-postava__frakce">Vlastní postava · ${prihlaska.vlastniSchvalena ? "schválená organizátory" : "čeká na schválení organizátory"}</p>
            <h2>${escapeHtml(prihlaska.vlastni.nazev)}</h2>
            <p class="profil-postava__popis">${escapeHtml(prihlaska.vlastni.popis)}</p>
            ${zmenit}
        </div>`;
    }
    const p = najdiPostavu(prihlaska.postava);
    if (!p) return `<div class="karta"><h2>${escapeHtml(prihlaska.postavaNazev)}</h2>${zmenit}</div>`;
    return `
        <div class="karta profil-postava">
            <img class="profil-postava__obrazek" src="${p.frakce.obrazek}" alt="">
            <div>
                <p class="profil-postava__frakce">${escapeHtml(p.frakce.nazev)}</p>
                <h2>${escapeHtml(p.nazev)}</h2>
                <p class="profil-postava__popis">${escapeHtml(p.popis)}</p>
                ${p.schopnosti ? `<p><strong>Schopnosti:</strong> ${escapeHtml(p.schopnosti)}</p>` : ""}
                ${p.vybaveni ? `<p><strong>Vybavení:</strong> ${escapeHtml(p.vybaveni)}</p>` : ""}
                <br>${zmenit}
            </div>
        </div>`;
}

function vyberPostavy() {
    const zamky = larp.zamky || {};
    const zpet = prihlaska.postava || prihlaska.vlastni
        ? `<button class="odkaz-tlacitko" data-zrusit-zmenu>← Ponechat současnou postavu</button>` : "";

    if (vybranaFrakce === "vlastni") {
        return `
        <div class="karta">
            <button class="odkaz-tlacitko" data-frakce-zpet>← Zpět na frakce</button>
            <h2>Vlastní postava</h2>
            <p class="pole__napoveda">Popiš, kdo je tvoje postava, odkud přichází a co v lese hledá. Organizátoři ji schválí nebo se ozvou ve zprávách.</p>
            <br>
            <form class="formular" data-form-vlastni>
                <div class="pole"><label for="vlastni-nazev">Jméno postavy</label><input id="vlastni-nazev" name="nazev" maxlength="80" required value="${escapeHtml(prihlaska.vlastni?.nazev || "")}"></div>
                <div class="pole"><label for="vlastni-popis">Příběh a koncept</label><textarea id="vlastni-popis" name="popis" rows="6" maxlength="3000" required>${escapeHtml(prihlaska.vlastni?.popis || "")}</textarea></div>
                <button class="tlacitko" type="submit">Uložit vlastní postavu</button>
            </form>
        </div>`;
    }

    const frakce = FRAKCE.find(f => f.id === vybranaFrakce);
    if (frakce) {
        return `
        <div class="karta">
            <button class="odkaz-tlacitko" data-frakce-zpet>← Zpět na frakce</button>
            <h2>${escapeHtml(frakce.nazev)}</h2>
            <p class="pole__napoveda">${escapeHtml(frakce.popis)}</p>
            <div class="profil-postavy">
                ${frakce.postavy.map(p => {
                    const moje = p.id === prihlaska.postava;
                    const cizi = obsazene.has(p.id) && !moje;
                    return `<details class="profil-postavy__polozka ${cizi ? "obsazena" : ""}">
                        <summary><strong>${escapeHtml(p.nazev)}</strong> ${moje ? `<span class="stitek">tvoje</span>` : cizi ? `<span class="stitek">obsazeno</span>` : ""}<span>${escapeHtml(p.kratce)}</span></summary>
                        <p>${escapeHtml(p.popis)}</p>
                        ${p.schopnosti ? `<p><strong>Schopnosti:</strong> ${escapeHtml(p.schopnosti)}</p>` : ""}
                        ${p.vybaveni ? `<p><strong>Vybavení:</strong> ${escapeHtml(p.vybaveni)}</p>` : ""}
                        ${cizi || moje ? "" : `<button class="tlacitko tlacitko--male" data-vybrat-postavu="${p.id}">Vybrat tuto postavu</button>`}
                    </details>`;
                }).join("")}
            </div>
        </div>`;
    }

    return `
        <div class="karta">
            ${zpet}
            <h2>Vyber si frakci</h2>
            <p class="pole__napoveda">Každou postavu může hrát jen jeden hráč. Kdo dřív přijde, ten dřív mele.</p>
            <div class="profil-frakce">
                ${FRAKCE.map(f => {
                    const volne = f.postavy.filter(p => !obsazene.has(p.id)).length;
                    const zamcena = zamky[f.id];
                    return `<button class="profil-frakce__karta" data-otevrit-frakci="${f.id}" ${zamcena ? "disabled" : ""}>
                        <img src="${f.obrazek}" alt="">
                        <strong>${escapeHtml(f.nazev)}</strong>
                        <span>${zamcena ? "Uzamčeno" : `Volné: ${volne} z ${f.postavy.length}`}</span>
                    </button>`;
                }).join("")}
                <button class="profil-frakce__karta profil-frakce__karta--vlastni" data-otevrit-frakci="vlastni" ${zamky.vlastni ? "disabled" : ""}>
                    <span class="profil-frakce__otaznik">?</span>
                    <strong>Vlastní postava</strong>
                    <span>${zamky.vlastni ? "Uzamčeno" : "Vymysli si vlastní"}</span>
                </button>
            </div>
        </div>`;
}

panelPostava.addEventListener("click", async e => {
    const frakce = e.target.closest("[data-otevrit-frakci]");
    if (frakce) {
        vybranaFrakce = frakce.dataset.otevritFrakci;
        return vykresliPostavu();
    }
    if (e.target.closest("[data-frakce-zpet]")) {
        vybranaFrakce = null;
        return vykresliPostavu();
    }
    if (e.target.closest("[data-zrusit-zmenu]")) {
        menimPostavu = false;
        return vykresliPostavu();
    }
    const vyber = e.target.closest("[data-vybrat-postavu]");
    if (vyber) {
        vyber.disabled = true;
        await vyberPostavu(vyber.dataset.vybratPostavu);
    }
});

panelPostava.addEventListener("submit", async e => {
    if (!e.target.matches("[data-form-vlastni]")) return;
    e.preventDefault();
    const nazev = e.target.nazev.value.trim();
    const popis = e.target.popis.value.trim();
    if (!nazev || !popis) return;
    try {
        const davka = writeBatch(db);
        if (prihlaska.postava) davka.delete(doc(db, "obsazene", `${svet.id}__${prihlaska.postava}`));
        const zmena = { frakce: "vlastni", postava: null, postavaNazev: nazev, vlastni: { nazev, popis }, vlastniSchvalena: false, upraveno: serverTimestamp() };
        davka.update(doc(db, "prihlasky", prihlaska.id), zmena);
        await davka.commit();
        if (prihlaska.postava) obsazene.delete(prihlaska.postava);
        Object.assign(prihlaska, zmena);
        dokoncenaZmena("Vlastní postava uložena. Organizátoři ji projdou.");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
});

async function vyberPostavu(idPostavy) {
    const p = najdiPostavu(idPostavy);
    const refNova = doc(db, "obsazene", `${svet.id}__${idPostavy}`);
    try {
        const kontrola = await getDoc(refNova);
        if (kontrola.exists() && kontrola.data().uid !== uzivatel.uid) {
            obsazene.set(idPostavy, kontrola.data().uid);
            oznameni("Tuhle postavu si mezitím vybral někdo jiný.", "chyba");
            return vykresliPostavu();
        }
        const davka = writeBatch(db);
        davka.set(refNova, { larp: svet.id, postava: idPostavy, frakce: p.frakce.id, uid: uzivatel.uid, vytvoreno: serverTimestamp() });
        if (prihlaska.postava) davka.delete(doc(db, "obsazene", `${svet.id}__${prihlaska.postava}`));
        const zmena = { frakce: p.frakce.id, postava: idPostavy, postavaNazev: p.nazev, vlastni: null, upraveno: serverTimestamp() };
        davka.update(doc(db, "prihlasky", prihlaska.id), zmena);
        await davka.commit();
        if (prihlaska.postava) obsazene.delete(prihlaska.postava);
        obsazene.set(idPostavy, uzivatel.uid);
        Object.assign(prihlaska, zmena);
        dokoncenaZmena(`Tvoje postava: ${p.nazev}`);
    } catch (chyba) {
        console.error(chyba);
        oznameni(chyba.code === "permission-denied" ? "Postavu se nepodařilo vybrat. Je možná obsazená nebo uzamčená." : prelozChybu(chyba), "chyba");
        vykresliPostavu();
    }
}

function dokoncenaZmena(text) {
    udalost("larp-vyber-postavy");
    aktualizujSpoluhrace();
    menimPostavu = false;
    vybranaFrakce = null;
    oznameni(text);
    vykresliVse();
}

// ---------- PLATBA ----------
const panelPlatba = document.querySelector("[data-platba]");

async function vykresliPlatbu() {
    if (!prihlaska) {
        panelPlatba.innerHTML = `<div class="karta"><p class="prazdne">Platba se ukáže po vyplnění osobních údajů.</p></div>`;
        return;
    }
    if (prihlaska.stav === "zaplacena") {
        panelPlatba.innerHTML = `<div class="karta profil-zaplaceno"><h2>Zaplaceno ✓</h2><p>Platba dorazila. Těšíme se na tebe v lese!</p></div>`;
        return;
    }
    if (!larp.poplatek) {
        panelPlatba.innerHTML = `<div class="karta"><p class="prazdne">Výši poplatku organizátoři ještě nezveřejnili.</p></div>`;
        return;
    }

    const nastaveni = await nactiNastaveni();
    const iban = nastaveni.iban || cisloUctuNaIban(nastaveni.cisloUctu);
    const sleva = prihlaska.zadostSleva && prihlaska.slevaSchvalena && larp.poplatekSleva;
    const castka = sleva ? Number(larp.poplatekSleva) : Number(larp.poplatek);

    const slevaHtml = larp.poplatekSleva && larp.slevaNazev ? `
        <div class="profil-sleva">
            <strong>${escapeHtml(larp.slevaNazev)}: ${formatCena(larp.poplatekSleva)}</strong>
            ${prihlaska.slevaSchvalena ? `<p>Sleva je schválená.</p>`
                : prihlaska.zadostSleva ? `<p>Žádost o slevu čeká na schválení organizátory. Zaplať až po schválení.</p>`
                : `<p>Máš na slevu nárok? Požádej o ni a organizátoři ji potvrdí.</p>
                   <button class="tlacitko tlacitko--obrys tlacitko--male" data-zadat-slevu>Požádat o slevu</button>`}
        </div>` : "";

    const qr = iban ? `
        <div class="qr-platba">
            <div class="qr-platba__kod">${qrSvg(vytvorSpayd({ iban, castka, vs: prihlaska.cislo, prijemce: nastaveni.prijemce, zprava: `LARP ${svet.nazevSveta} ${prihlaska.udaje?.jmeno || ""}` }))}</div>
            <div>
                <p>Naskenuj QR kód v aplikaci banky, nebo zadej platbu ručně:</p>
                <br>
                <dl>
                    <dt>Číslo účtu</dt><dd>${escapeHtml(nastaveni.cisloUctu || iban)}</dd>
                    <dt>Částka</dt><dd>${formatCena(castka)}</dd>
                    <dt>Variabilní symbol</dt><dd>${prihlaska.cislo}</dd>
                </dl>
            </div>
        </div>`
        : `<p>Číslo účtu ti pošleme e-mailem. Variabilní symbol: <strong>${prihlaska.cislo}</strong>, částka <strong>${formatCena(castka)}</strong>.</p>`;

    panelPlatba.innerHTML = `
        <div class="karta">
            <h2>Herní poplatek</h2>
            ${slevaHtml}
            ${qr}
            <br>
            ${prihlaska.platbaOdeslana
                ? `<div class="hlaska hlaska--info">Díky! Jakmile platba dorazí na účet, organizátoři ji potvrdí.</div>`
                : `<button class="tlacitko" data-zaplaceno>Zaplatil/a jsem</button>`}
        </div>`;
}

panelPlatba.addEventListener("click", async e => {
    const zaplaceno = e.target.closest("[data-zaplaceno]");
    const sleva = e.target.closest("[data-zadat-slevu]");
    if (!zaplaceno && !sleva) return;
    const zmena = zaplaceno ? { platbaOdeslana: true } : { zadostSleva: true };
    e.target.disabled = true;
    try {
        await updateDoc(doc(db, "prihlasky", prihlaska.id), { ...zmena, upraveno: serverTimestamp() });
        Object.assign(prihlaska, zmena);
        oznameni(zaplaceno ? "Díky, platbu zkontrolujeme." : "Žádost o slevu odeslána.");
        vykresliVse();
    } catch (chyba) {
        e.target.disabled = false;
        oznameni(prelozChybu(chyba), "chyba");
    }
});

// ---------- ZPRÁVY ----------
const chat = document.querySelector("[data-chat]");
const formZprava = document.querySelector("[data-form-zprava]");

async function nactiZpravy() {
    try {
        const snap = await getDocs(query(collection(db, "zpravy"), where("uid", "==", uzivatel.uid), where("larp", "==", svet.id)));
        const zpravy = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.cas?.seconds || 0) - (b.cas?.seconds || 0));
        chat.innerHTML = zpravy.length
            ? zpravy.map(z => `<div class="chat__zprava chat__zprava--${z.od === "org" ? "org" : "ja"}">
                <p>${escapeHtml(z.text).replaceAll("\n", "<br>")}</p>
                <span>${z.od === "org" ? "Organizátoři" : "Ty"} · ${formatDatum(z.cas)}</span>
              </div>`).join("")
            : `<p class="prazdne">Zatím žádné zprávy.</p>`;
        chat.scrollTop = chat.scrollHeight;

        const neprectene = zpravy.filter(z => z.od === "org" && !z.prectenoHrac);
        const odznak = document.querySelector("[data-odznak-zprav]");
        odznak.textContent = neprectene.length;
        odznak.hidden = neprectene.length === 0;
        if (!document.querySelector('[data-panel="zpravy"]').hidden) oznacPrectene(neprectene);
        else zpravyKPrecteni = neprectene;
    } catch (chyba) {
        console.error(chyba);
        chat.innerHTML = `<p class="prazdne">Zprávy se nepodařilo načíst.</p>`;
    }
}

let zpravyKPrecteni = [];
async function oznacPrectene(zpravy) {
    if (!zpravy.length) return;
    await Promise.all(zpravy.map(z => updateDoc(doc(db, "zpravy", z.id), { prectenoHrac: true }).catch(() => {})));
    zpravyKPrecteni = [];
    document.querySelector("[data-odznak-zprav]").hidden = true;
}

formZprava.addEventListener("submit", async e => {
    e.preventDefault();
    const text = formZprava.text.value.trim();
    if (!text) return;
    formZprava.querySelector("button").disabled = true;
    try {
        await addDoc(collection(db, "zpravy"), {
            larp: svet.id,
            uid: uzivatel.uid,
            email: uzivatel.email,
            jmeno: prihlaska?.udaje?.jmeno || uzivatel.displayName || "",
            od: "hrac",
            text,
            cas: serverTimestamp(),
            prectenoOrg: false,
            prectenoHrac: true
        });
        formZprava.reset();
        udalost("larp-zprava");
        await nactiZpravy();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    } finally {
        formZprava.querySelector("button").disabled = false;
    }
});

// Nové odpovědi se dotáhnou samy, dokud je záložka se zprávami otevřená
setInterval(() => {
    if (uzivatel && !document.hidden && !document.querySelector('[data-panel="zpravy"]').hidden) nactiZpravy();
}, 30000);

// ---------- LEGENDY ----------
const formLegenda = document.querySelector("[data-form-legenda]");
const STAVY_LEGEND = { ceka: "Čeká na schválení", schvaleno: "Zveřejněno", zamitnuto: "Nezveřejněno" };

async function nactiLegendy() {
    const misto = document.querySelector("[data-moje-legendy]");
    try {
        const snap = await getDocs(query(collection(db, "legendy"), where("uid", "==", uzivatel.uid), where("larp", "==", svet.id)));
        const legendy = snap.docs.map(d => d.data()).sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        misto.innerHTML = legendy.length ? `
            <h3 class="profil-podnadpis">Moje legendy</h3>
            ${legendy.map(l => `<div class="profil-legenda"><strong>${escapeHtml(l.nazev)}</strong> <span class="stitek">${STAVY_LEGEND[l.stav] || l.stav}</span></div>`).join("")}` : "";
    } catch (chyba) {
        console.error(chyba);
    }
}

formLegenda.addEventListener("submit", async e => {
    e.preventDefault();
    const nazev = formLegenda.nazev.value.trim();
    const text = formLegenda.text.value.trim();
    if (!nazev || !text) return;
    formLegenda.querySelector("button").disabled = true;
    try {
        await addDoc(collection(db, "legendy"), {
            larp: svet.id,
            uid: uzivatel.uid,
            autor: prihlaska?.udaje?.jmeno || uzivatel.displayName || "Neznámý poutník",
            nazev,
            text,
            stav: "ceka",
            vytvoreno: serverTimestamp()
        });
        formLegenda.reset();
        udalost("larp-legenda");
        oznameni("Legenda odeslána ke schválení.");
        nactiLegendy();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    } finally {
        formLegenda.querySelector("button").disabled = false;
    }
});

// ---------- ZÁLOŽKY ----------
function otevriZalozku(nazev) {
    document.querySelectorAll(".profil-zalozky [data-zalozka]").forEach(b => b.classList.toggle("aktivni", b.dataset.zalozka === nazev));
    document.querySelectorAll("[data-profil] [data-panel]").forEach(p => p.hidden = p.dataset.panel !== nazev);
    if (nazev === "zpravy") oznacPrectene(zpravyKPrecteni);
}
document.querySelectorAll(".profil-zalozky [data-zalozka]").forEach(b =>
    b.addEventListener("click", () => otevriZalozku(b.dataset.zalozka)));
