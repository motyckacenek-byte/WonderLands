// ==========================================
// DETAIL OBJEDNÁVKY PRO ZÁKAZNÍKA (objednavka.html?id=...)
// Po odeslání objednávky sem zákazník přijde a uvidí QR kód pro platbu.
// ==========================================

import { db, doc, getDoc } from "./firebase.js";
import { vyzadujPrihlaseni } from "./prihlaseny.js";
import { nactiNastaveni, formatCena, formatDatum, escapeHtml, parametr, STAVY } from "./utils.js";
import { vytvorSpayd, qrSvg, cisloUctuNaIban } from "./qr-platba.js";

const obsah = document.querySelector("[data-obsah]");

async function start() {
    await vyzadujPrihlaseni();
    const id = parametr("id");

    let o;
    try {
        const snap = await getDoc(doc(db, "orders", id || "-"));
        if (!snap.exists()) throw new Error("nenalezeno");
        o = snap.data();
    } catch {
        obsah.innerHTML = `<p class="prazdne">Objednávku jsme nenašli.<br><br><a class="tlacitko" href="ucet.html">Moje objednávky</a></p>`;
        return;
    }

    const nastaveni = await nactiNastaveni();
    const stav = STAVY[o.stav] || STAVY.nova;
    const jeNova = parametr("nova") !== null;
    const iban = nastaveni.iban || cisloUctuNaIban(nastaveni.cisloUctu);
    const cekaNaPlatbu = o.platba?.id === "prevod" && o.stav === "nova";

    document.title = `Objednávka č. ${o.cislo} – VondrLands`;

    obsah.innerHTML = `
        <h1 class="stranka__nadpis">${jeNova ? "Děkujeme!" : `Objednávka č. ${o.cislo}`}</h1>
        <div class="oddelovac"></div>
        <p class="stranka__podnadpis">
            ${jeNova ? `Objednávka <strong>č. ${o.cislo}</strong> byla přijata.` : ""}
            Stav: <span class="stitek" style="background:${stav.barva}">${stav.text}</span>
        </p>

        ${cekaNaPlatbu ? platbaHtml(o, nastaveni, iban) : ""}
        ${o.platba?.id === "dobirka" && jeNova ? `<div class="hlaska hlaska--info">Zaplatíte <strong>${formatCena(o.celkem)}</strong> při převzetí zásilky.</div><br>` : ""}

        <section class="karta">
            <h2>Zboží</h2>
            <div class="tabulka-obal">
            <table class="tabulka">
                <tr><th>Položka</th><th>Kusů</th><th>Cena</th></tr>
                ${o.polozky.map(p => `<tr><td>${escapeHtml(p.nazev)}</td><td>${p.pocet}</td><td>${formatCena(p.cena * p.pocet)}</td></tr>`).join("")}
                ${o.sleva ? `<tr><td>Sleva ${o.sleva.procent} % (${escapeHtml(o.sleva.kod)})</td><td></td><td>−${formatCena(o.sleva.castka)}</td></tr>` : ""}
                <tr><td>${escapeHtml(o.doprava.nazev)}</td><td></td><td>${formatCena(o.doprava.cena)}</td></tr>
                ${o.platba.poplatek ? `<tr><td>${escapeHtml(o.platba.nazev)}</td><td></td><td>${formatCena(o.platba.poplatek)}</td></tr>` : ""}
                <tr><td><strong>Celkem</strong></td><td></td><td><strong>${formatCena(o.celkem)}</strong></td></tr>
            </table>
            </div>
        </section>

        <section class="karta">
            <h2>Doručení</h2>
            <p>${escapeHtml(o.zakaznik.jmeno)} · ${escapeHtml(o.zakaznik.telefon)} · ${escapeHtml(o.email)}</p>
            <p>${escapeHtml(o.doprava.nazev)}${o.doprava.misto ? `: ${escapeHtml(o.doprava.misto)}` : ""}</p>
            ${o.zakaznik.ulice ? `<p>${escapeHtml(o.zakaznik.ulice)}, ${escapeHtml(o.zakaznik.psc)} ${escapeHtml(o.zakaznik.mesto)}</p>` : ""}
            ${o.doprava.id === "osobne" && nastaveni.osobniPrevzetiInfo ? `<p class="pole__napoveda">${escapeHtml(nastaveni.osobniPrevzetiInfo)}</p>` : ""}
            ${o.poznamka ? `<p><br><strong>Poznámka:</strong> ${escapeHtml(o.poznamka)}</p>` : ""}
            ${o.sledovani ? `<p><br><strong>Sledování zásilky:</strong> ${escapeHtml(o.sledovani)}</p>` : ""}
            <p class="pole__napoveda"><br>Objednáno ${formatDatum(o.vytvoreno)}</p>
        </section>

        <br>
        <p style="text-align:center"><a class="tlacitko tlacitko--obrys" href="ucet.html">Moje objednávky</a></p>
    `;
}

function platbaHtml(o, nastaveni, iban) {
    if (!iban) {
        return `<div class="hlaska hlaska--info">Platební údaje vám pošleme e-mailem.</div><br>`;
    }
    const spayd = vytvorSpayd({
        iban,
        castka: o.celkem,
        vs: o.cislo,
        prijemce: nastaveni.prijemce,
        zprava: `Objednavka ${o.cislo} VondrLands`
    });
    return `
        <section class="karta">
            <h2>Zaplaťte převodem</h2>
            <div class="qr-platba">
                <div class="qr-platba__kod">${qrSvg(spayd)}</div>
                <div>
                    <p>Naskenujte QR kód v aplikaci své banky, nebo zadejte platbu ručně:</p>
                    <br>
                    <dl>
                        <dt>Číslo účtu</dt><dd>${escapeHtml(nastaveni.cisloUctu || iban)}</dd>
                        <dt>Částka</dt><dd>${formatCena(o.celkem)}</dd>
                        <dt>Variabilní symbol</dt><dd>${o.cislo}</dd>
                    </dl>
                    <br>
                    <p class="pole__napoveda">Zboží odešleme, jakmile platba dorazí na účet.</p>
                </div>
            </div>
        </section>`;
}

start();
