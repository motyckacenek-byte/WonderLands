// ==========================================
// KOŠÍK A DOKONČENÍ OBJEDNÁVKY (kosik.html)
// ==========================================

import {
    db, doc, collection, runTransaction, serverTimestamp, setDoc, getDoc, getDocs, query, where
} from "./firebase.js";
import { pockejNaUzivatele } from "./prihlaseny.js";
import { nactiKosik, zmenitPocet, vyprazdnitKosik } from "./kosik-data.js";
import { nactiNastaveni, formatCena, escapeHtml, prelozChybu, udalost } from "./utils.js";

const form = document.querySelector("[data-objednavka]");
const prazdny = document.querySelector("[data-prazdny]");
const polozkyBox = document.querySelector("[data-polozky]");
const dopravaBox = document.querySelector("[data-doprava]");
const platbaBox = document.querySelector("[data-platba]");
const souhrnBox = document.querySelector("[data-souhrn]");
const chybaBox = document.querySelector("[data-chyba]");

let nastaveni;
let uzivatel = null;
let sleva = null; // { kod, procent, cesta } – použitý slevový kód (cesta = dokument v databázi)

// ---------- POLOŽKY V KOŠÍKU ----------
function vykresliPolozky() {
    const polozky = nactiKosik();
    prazdny.hidden = polozky.length > 0;
    form.hidden = polozky.length === 0;
    if (polozky.length === 0) return;

    polozkyBox.innerHTML = polozky.map(p => `
        <div class="kosik-polozka">
            <div class="kosik-polozka__obrazek" style="background-image:url('${p.obrazek || ""}')"></div>
            <div>
                <a class="kosik-polozka__nazev" href="produkt.html?id=${encodeURIComponent(p.id)}">${escapeHtml(p.nazev)}</a>
                <div class="kosik-polozka__cena">${formatCena(p.cena)} / ks</div>
            </div>
            <div class="pole"><input type="number" min="0" value="${p.pocet}" data-pocet="${escapeHtml(p.id)}" aria-label="Počet kusů"></div>
            <button type="button" class="kosik-polozka__odebrat" data-odebrat="${escapeHtml(p.id)}" title="Odebrat">✕</button>
        </div>
    `).join("");
    vykresliSouhrn();
}

polozkyBox.addEventListener("change", e => {
    const id = e.target.dataset.pocet;
    if (id) { zmenitPocet(id, Number(e.target.value)); vykresliPolozky(); }
});

polozkyBox.addEventListener("click", e => {
    const id = e.target.dataset.odebrat;
    if (id) { zmenitPocet(id, 0); vykresliPolozky(); }
});

// ---------- DOPRAVA A PLATBA ----------
function vykresliVolby() {
    const doprava = nastaveni.doprava.filter(d => d.aktivni);
    const platby = nastaveni.platby.filter(p => p.aktivni);

    dopravaBox.innerHTML = doprava.map((d, i) => `
        <label class="volba">
            <input type="radio" name="doprava" value="${escapeHtml(d.id)}" ${i === 0 ? "checked" : ""}>
            <span class="volba__nazev">${escapeHtml(d.nazev)}</span>
            <span class="volba__cena">${d.cena ? formatCena(d.cena) : "zdarma"}</span>
        </label>`).join("");

    platbaBox.innerHTML = platby.map((p, i) => `
        <label class="volba">
            <input type="radio" name="platba" value="${escapeHtml(p.id)}" ${i === 0 ? "checked" : ""}>
            <span class="volba__nazev">${escapeHtml(p.nazev)}</span>
            <span class="volba__cena">${p.poplatek ? "+ " + formatCena(p.poplatek) : "zdarma"}</span>
        </label>`).join("");

    document.querySelector("[data-osobne-info]").textContent = nastaveni.osobniPrevzetiInfo || "";
    pripravZasilkovnu();
    aktualizujPodleDopravy();
}

function vybranaDoprava() {
    const id = form.doprava?.value;
    return nastaveni.doprava.find(d => d.id === id);
}

function vybranaPlatba() {
    const id = form.platba?.value;
    return nastaveni.platby.find(p => p.id === id);
}

// Adresa je potřeba jen pro Českou poštu, výdejní místo jen pro Zásilkovnu
function aktualizujPodleDopravy() {
    const doprava = vybranaDoprava()?.id;
    document.querySelector("[data-adresa]").hidden = doprava !== "posta";
    document.querySelector("[data-zasilkovna-misto]").hidden = doprava !== "zasilkovna";
    document.querySelector("[data-osobne-info]").hidden = doprava !== "osobne";
    vykresliSouhrn();
}

form.addEventListener("change", e => {
    if (e.target.name === "doprava" || e.target.name === "platba") aktualizujPodleDopravy();
});

// ---------- ZÁSILKOVNA (mapa výdejních míst) ----------
let zasilkovnaBod = null;

function pripravZasilkovnu() {
    const klic = nastaveni.zasilkovnaApiKlic;
    if (!klic) return; // bez klíče se výdejní místo jen napíše ručně

    const skript = document.createElement("script");
    skript.src = "https://widget.packeta.com/v6/www/js/library.js";
    skript.onload = () => {
        const tlacitko = document.querySelector("[data-zasilkovna-vybrat]");
        const text = document.querySelector("[data-zasilkovna-text]");
        tlacitko.hidden = false;
        text.readOnly = true;
        document.querySelector("[data-zasilkovna-napoveda]").textContent = "Klikněte na „Vybrat na mapě“.";
        tlacitko.addEventListener("click", () => {
            window.Packeta.Widget.pick(klic, bod => {
                if (!bod) return;
                zasilkovnaBod = { id: String(bod.id), nazev: bod.formatedValue || bod.name };
                text.value = zasilkovnaBod.nazev;
            }, { country: "cz", language: "cs" });
        });
    };
    document.head.append(skript);
}

// ---------- SOUHRN ----------
function spocitej() {
    const polozky = nactiKosik();
    const zbozi = polozky.reduce((s, p) => s + p.cena * p.pocet, 0);
    const doprava = vybranaDoprava()?.cena || 0;
    const platba = vybranaPlatba()?.poplatek || 0;
    const slevaKc = sleva ? Math.round(zbozi * sleva.procent / 100) : 0;
    return { zbozi, doprava, platba, slevaKc, celkem: zbozi - slevaKc + doprava + platba };
}

function vykresliSouhrn() {
    if (!nastaveni) return;
    const c = spocitej();
    souhrnBox.innerHTML = `
        <div class="souhrn__radek"><span>Zboží</span><span>${formatCena(c.zbozi)}</span></div>
        ${c.slevaKc ? `<div class="souhrn__radek" style="color:#86efac"><span>Sleva ${sleva.procent} % (${escapeHtml(sleva.kod)})</span><span>−${formatCena(c.slevaKc)}</span></div>` : ""}
        <div class="souhrn__radek"><span>Doprava</span><span>${c.doprava ? formatCena(c.doprava) : "zdarma"}</span></div>
        ${c.platba ? `<div class="souhrn__radek"><span>Poplatek za platbu</span><span>${formatCena(c.platba)}</span></div>` : ""}
        <div class="souhrn__radek souhrn__radek--celkem"><span>Celkem</span><span>${formatCena(c.celkem)}</span></div>`;
}

// ---------- PŘIHLÁŠENÝ UŽIVATEL ----------
async function vyplnUdaje() {
    const { user } = await pockejNaUzivatele();
    uzivatel = user;
    document.querySelector("[data-neprihlaseny]").hidden = !!user;
    document.querySelector("[data-udaje]").hidden = !user;
    document.querySelector("[data-odeslat]").disabled = !user;
    if (!user) return;

    document.querySelector("[data-slevovy-kod]").hidden = false;
    form.email.value = user.email;
    form.jmeno.value = user.displayName || "";
    try {
        const profil = (await getDoc(doc(db, "users", user.uid))).data();
        if (profil) {
            form.jmeno.value = profil.jmeno || form.jmeno.value;
            form.telefon.value = profil.telefon || "";
            form.ulice.value = profil.adresa?.ulice || "";
            form.mesto.value = profil.adresa?.mesto || "";
            form.psc.value = profil.adresa?.psc || "";
        }
    } catch (chyba) {
        console.warn("Profil se nenačetl:", chyba);
    }
}

// ---------- SLEVOVÝ KÓD ----------
// Kód patří k účtu a dá se použít jednou. Hledá se ve slevách za Věž
// (slevy/{ID uživatele}) a v odměnách z Kobky (odmeny/{ID uživatele}_{boss}).
document.querySelector("[data-pouzit-kod]").addEventListener("click", async () => {
    const info = document.querySelector("[data-kod-info]");
    const zadany = form.kod.value.trim().toUpperCase();
    sleva = null;
    if (!zadany) { info.textContent = ""; return vykresliSouhrn(); }
    try {
        const snap = await getDoc(doc(db, "slevy", uzivatel.uid));
        let d = snap.exists() && snap.data().kod === zadany ? { ...snap.data(), cesta: ["slevy", uzivatel.uid] } : null;
        if (!d) {
            const odmeny = await getDocs(query(collection(db, "odmeny"), where("uid", "==", uzivatel.uid)));
            const o = odmeny.docs.find(x => x.data().typ === "sleva" && x.data().kod === zadany);
            if (o) d = { ...o.data(), cesta: ["odmeny", o.id] };
        }
        if (!d) info.textContent = "Tento kód neplatí (nebo patří k jinému účtu).";
        else if (d.pouzito) info.textContent = "Tento kód už byl použitý.";
        else {
            sleva = { kod: d.kod, procent: d.procent, cesta: d.cesta };
            info.textContent = `✓ Sleva ${d.procent} % na zboží je uplatněná.`;
        }
    } catch (chyba) {
        info.textContent = prelozChybu(chyba);
    }
    vykresliSouhrn();
});

// Enter v poli s kódem kód použije (a neodešle objednávku)
form.kod.addEventListener("keydown", e => {
    if (e.key === "Enter") { e.preventDefault(); document.querySelector("[data-pouzit-kod]").click(); }
});

// ---------- ODESLÁNÍ OBJEDNÁVKY ----------
function ukazChybu(text) {
    chybaBox.textContent = text;
    chybaBox.hidden = false;
}

function zkontroluj() {
    const doprava = vybranaDoprava();
    if (!form.jmeno.value.trim()) return "Vyplňte jméno a příjmení.";
    if (!/^[+\d][\d\s]{8,}$/.test(form.telefon.value.trim())) return "Vyplňte telefon (např. 777 123 456).";
    if (!doprava) return "Vyberte způsob dopravy.";
    if (!vybranaPlatba()) return "Vyberte způsob platby.";
    if (doprava.id === "posta" && (!form.ulice.value.trim() || !form.mesto.value.trim() || !/^\d{3}\s?\d{2}$/.test(form.psc.value.trim())))
        return "Vyplňte celou doručovací adresu (PSČ ve tvaru 123 45).";
    if (doprava.id === "zasilkovna" && !form.zasilkovnaMisto.value.trim()) return "Vyberte výdejní místo Zásilkovny.";
    if (!form.souhlas.checked) return "Pro odeslání objednávky je potřeba souhlas s obchodními podmínkami.";
    return null;
}

form.addEventListener("submit", async e => {
    e.preventDefault();
    chybaBox.hidden = true;
    if (!uzivatel) return ukazChybu("Nejdřív se přihlaste.");
    const problem = zkontroluj();
    if (problem) return ukazChybu(problem);

    const tlacitko = document.querySelector("[data-odeslat]");
    tlacitko.disabled = true;
    tlacitko.textContent = "Odesílám…";

    try {
        const idObjednavky = await vytvorObjednavku();
        if (form.ulozit.checked) await ulozProfil();
        vyprazdnitKosik();
        udalost("objednavka");
        location.href = `objednavka.html?id=${idObjednavky}&nova=1`;
    } catch (chyba) {
        console.error(chyba);
        ukazChybu(chyba.vlastniZprava || prelozChybu(chyba));
        tlacitko.disabled = false;
        tlacitko.textContent = "Objednat s povinností platby";
    }
});

async function vytvorObjednavku() {
    const polozkyKosiku = nactiKosik();
    const doprava = vybranaDoprava();
    const platba = vybranaPlatba();
    const odkazObjednavky = doc(collection(db, "orders"));
    const odkazPocitadla = doc(db, "counters", "orders");

    // Transakce = vše se provede najednou, nebo vůbec (aby se neprodal jeden obraz dvakrát)
    await runTransaction(db, async t => {
        const pocitadlo = await t.get(odkazPocitadla);
        const odkazSlevy = sleva ? doc(db, ...sleva.cesta) : null;
        const slevaSnap = sleva ? await t.get(odkazSlevy) : null;
        if (sleva && (!slevaSnap.exists() || slevaSnap.data().pouzito || slevaSnap.data().kod !== sleva.kod)) {
            throw chybaProZakaznika("Slevový kód už není platný. Odeberte ho prosím a zkuste to znovu.");
        }
        const produkty = await Promise.all(polozkyKosiku.map(p => t.get(doc(db, "products", p.id))));

        const polozky = polozkyKosiku.map((p, i) => {
            const snap = produkty[i];
            const data = snap.data();
            if (!snap.exists() || !data.aktivni) throw chybaProZakaznika(`„${p.nazev}“ už není v nabídce. Odeberte ho prosím z košíku.`);
            if (data.sklad < p.pocet) throw chybaProZakaznika(data.sklad === 0
                ? `„${data.nazev}“ už bohužel někdo koupil. Odeberte ho prosím z košíku.`
                : `„${data.nazev}“ zbývá jen ${data.sklad} ks.`);
            // Cena a název se berou z databáze, ne z košíku
            return { produktId: snap.id, nazev: data.nazev, cena: data.cena, pocet: p.pocet };
        });

        const zbozi = polozky.reduce((s, p) => s + p.cena * p.pocet, 0);
        const slevaKc = sleva ? Math.round(zbozi * slevaSnap.data().procent / 100) : 0;
        const poradi = (pocitadlo.exists() ? pocitadlo.data().hodnota : 0) + 1;

        t.set(odkazObjednavky, {
            cislo: 1000 + poradi,
            uzivatelId: uzivatel.uid,
            email: uzivatel.email,
            zakaznik: {
                jmeno: form.jmeno.value.trim(),
                telefon: form.telefon.value.trim(),
                ulice: doprava.id === "posta" ? form.ulice.value.trim() : "",
                mesto: doprava.id === "posta" ? form.mesto.value.trim() : "",
                psc: doprava.id === "posta" ? form.psc.value.trim() : ""
            },
            polozky,
            doprava: {
                id: doprava.id,
                nazev: doprava.nazev,
                cena: doprava.cena,
                misto: doprava.id === "zasilkovna" ? (zasilkovnaBod?.nazev || form.zasilkovnaMisto.value.trim()) : "",
                mistoId: doprava.id === "zasilkovna" ? (zasilkovnaBod?.id || "") : ""
            },
            platba: { id: platba.id, nazev: platba.nazev, poplatek: platba.poplatek },
            mezisoucet: zbozi,
            ...(sleva ? { sleva: { kod: sleva.kod, procent: slevaSnap.data().procent, castka: slevaKc } } : {}),
            celkem: zbozi - slevaKc + doprava.cena + platba.poplatek,
            poznamka: form.poznamka.value.trim(),
            stav: "nova",
            vytvoreno: serverTimestamp()
        });

        // Snížíme sklad u každého produktu
        polozky.forEach((p, i) => {
            t.update(produkty[i].ref, { sklad: produkty[i].data().sklad - p.pocet, posledniObjednavka: odkazObjednavky.id });
        });

        // Slevový kód je tímto spotřebovaný
        if (sleva) t.update(odkazSlevy, { pouzito: true, objednavka: odkazObjednavky.id });

        if (pocitadlo.exists()) t.update(odkazPocitadla, { hodnota: poradi });
        else t.set(odkazPocitadla, { hodnota: poradi });
    });

    return odkazObjednavky.id;
}

function chybaProZakaznika(text) {
    const chyba = new Error(text);
    chyba.vlastniZprava = text;
    return chyba;
}

async function ulozProfil() {
    try {
        const data = {
            jmeno: form.jmeno.value.trim(),
            telefon: form.telefon.value.trim(),
            email: uzivatel.email
        };
        if (vybranaDoprava()?.id === "posta") {
            data.adresa = { ulice: form.ulice.value.trim(), mesto: form.mesto.value.trim(), psc: form.psc.value.trim() };
        }
        await setDoc(doc(db, "users", uzivatel.uid), data, { merge: true });
    } catch (chyba) {
        console.warn("Profil se neuložil:", chyba); // objednávka je hotová, tohle nevadí
    }
}

// ---------- START ----------
async function start() {
    vykresliPolozky();
    if (nactiKosik().length === 0) return;
    nastaveni = await nactiNastaveni();
    vykresliVolby();
    await vyplnUdaje();
}

start();
