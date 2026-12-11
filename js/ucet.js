// ==========================================
// MŮJ ÚČET (ucet.html)
// Hráčský profil (aktivace, úprava, dobrovolník), objednávky a LARPy
// (ukážou se, až v nich něco je) a nastavení účtu (údaje, heslo).
// ==========================================

import {
    auth, db, signOut, sendEmailVerification, doc, getDoc, setDoc, addDoc,
    collection, query, where, getDocs, serverTimestamp,
    updatePassword, reauthenticateWithCredential, EmailAuthProvider
} from "./firebase.js";
import { vyzadujPrihlaseni } from "./prihlaseny.js";
import { formatCena, formatDatum, escapeHtml, oznameni, prelozChybu, STAVY, udalost } from "./utils.js";
import { SVETY, STAVY_PRIHLASKY } from "./larpy-data.js";
import {
    AVATARY, DOTAZNIK, tier, doDalsihoTieru, avatarHtml, hvezdyHtml,
    nactiHodnoceni, zapisUcastnika
} from "./hraci.js";

const { user, jeAdmin } = await vyzadujPrihlaseni();

document.querySelector("[data-pozdrav]").textContent = `Přihlášen/a jako ${user.email}`;
document.querySelector("[data-admin-odkaz]").hidden = !jeAdmin;

// --- Ověření e-mailu ---
if (!user.emailVerified) {
    document.querySelector("[data-overeni]").hidden = false;
    document.querySelector("[data-poslat-overeni]").addEventListener("click", async () => {
        try {
            await sendEmailVerification(user);
            oznameni("Ověřovací e-mail odeslán.");
        } catch (chyba) {
            oznameni(prelozChybu(chyba), "chyba");
        }
    });
}

// --- Záložky ---
function otevriZalozku(nazev) {
    document.querySelectorAll("[data-zalozka]").forEach(t => t.classList.toggle("aktivni", t.dataset.zalozka === nazev));
    document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== nazev);
}
document.querySelectorAll("[data-zalozka]").forEach(t => t.addEventListener("click", () => otevriZalozku(t.dataset.zalozka)));
const ukazZalozku = nazev => { document.querySelector(`[data-zalozka="${nazev}"]`).hidden = false; };

// ==========================================
// HRÁČSKÝ PROFIL
// ==========================================
const formHrac = document.querySelector("[data-hrac-form]");
let hrac = null;     // hraci/{uid}
let staty = {};      // hraciStaty/{uid}
let prihlasky = [];

// Výběr avatara
let vybranyAvatar = "zlodej";
const vyberAvatara = document.querySelector("[data-avatar-vyber]");
function vykresliAvatary() {
    vyberAvatara.innerHTML = Object.entries(AVATARY).map(([id, a]) => `
        <button type="button" class="avatar-vyber__polozka ${id === vybranyAvatar ? "vybrany" : ""}" data-avatar="${id}" title="${a.nazev}">
            <img src="${a.obrazek}" alt="${a.nazev}">
        </button>`).join("");
}
vyberAvatara.addEventListener("click", e => {
    const b = e.target.closest("[data-avatar]");
    if (!b) return;
    vybranyAvatar = b.dataset.avatar;
    vykresliAvatary();
});

// Dotazník
document.querySelector("[data-dotaznik]").innerHTML = Object.entries(DOTAZNIK).map(([klic, o]) => `
    <fieldset class="dotaznik__otazka">
        <legend>${o.otazka}${o.vice ? " <small>(můžeš vybrat víc)</small>" : ""}</legend>
        <div class="dotaznik__moznosti">
            ${o.moznosti.map(m => `<label class="dotaznik__moznost"><input type="${o.vice ? "checkbox" : "radio"}" name="d-${klic}" value="${escapeHtml(m)}"><span>${escapeHtml(m)}</span></label>`).join("")}
        </div>
    </fieldset>`).join("");

function vyplnFormular() {
    formHrac.prezdivka.value = hrac?.prezdivka || "";
    formHrac.bio.value = hrac?.bio || "";
    formHrac.verejny.checked = hrac ? hrac.verejny !== false : true;
    vybranyAvatar = hrac?.avatar || "zlodej";
    vykresliAvatary();
    const d = staty.dotaznik || {};
    for (const klic of Object.keys(DOTAZNIK)) {
        const hodnoty = [].concat(d[klic] || []);
        formHrac.querySelectorAll(`[name="d-${klic}"]`).forEach(i => { i.checked = hodnoty.includes(i.value); });
    }
}

async function nactiHracskyProfil() {
    const [snapHrac, snapStaty] = await Promise.all([
        getDoc(doc(db, "hraci", user.uid)),
        getDoc(doc(db, "hraciStaty", user.uid)).catch(() => null)
    ]);
    hrac = snapHrac.exists() ? snapHrac.data() : null;
    staty = snapStaty?.exists() ? snapStaty.data() : {};
    vykresliProfil();
}

async function vykresliProfil() {
    document.querySelector("[data-hrac-pozvanka]").hidden = !!hrac;
    document.querySelector("[data-dobrovolnik]").hidden = !hrac;
    document.querySelector("[data-hrac-form-nadpis]").textContent = hrac ? "Upravit profil" : "Založení profilu";
    document.querySelector("[data-hrac-ulozit]").textContent = hrac ? "Uložit změny" : "Aktivovat hráčský profil";
    vyplnFormular();

    const souhrn = document.querySelector("[data-hrac-souhrn]");
    souhrn.hidden = !hrac;
    if (!hrac) return;

    const hodnoceni = await nactiHodnoceni(user.uid).catch(() => ({ prumer: 0, pocet: 0 }));
    const tierLarpy = tier(staty.larpy, "larpy");
    const tierObchod = tier(staty.objednavky, "obchod");
    const dalsiL = doDalsihoTieru(staty.larpy, "larpy");
    const dalsiO = doDalsihoTieru(staty.objednavky, "obchod");
    souhrn.innerHTML = `
        <div class="hrac-souhrn__hlava">
            ${avatarHtml(hrac, "avatar--velky")}
            <div>
                <h2>${escapeHtml(hrac.prezdivka)}</h2>
                ${hvezdyHtml(hodnoceni.prumer, hodnoceni.pocet)}
                <p class="hrac-souhrn__viditelnost">${hrac.verejny === false ? "🔒 Statistiky jsou skryté" : "🌍 Veřejný profil"}</p>
            </div>
            <a class="tlacitko tlacitko--male" href="hrac.html?id=${user.uid}">Zobrazit můj profil</a>
        </div>
        <div class="hrac-tiery">
            <div class="hrac-tier"><span>LARPy</span><strong>Tier ${tierLarpy}</strong><small>${staty.larpy || 0} odehraných${dalsiL ? ` · do dalšího ${dalsiL}` : " · maximum"}</small></div>
            <div class="hrac-tier hrac-tier--obchod"><span>Obchod</span><strong>Tier ${tierObchod}</strong><small>${staty.objednavky || 0} objednávek${dalsiO ? ` · do dalšího ${dalsiO}` : " · maximum"}</small></div>
        </div>`;
}

formHrac.addEventListener("submit", async e => {
    e.preventDefault();
    const chyba = formHrac.querySelector("[data-hrac-chyba]");
    chyba.hidden = true;
    const prezdivka = formHrac.prezdivka.value.trim();
    if (prezdivka.length < 2) {
        chyba.textContent = "Přezdívka musí mít aspoň 2 znaky.";
        chyba.hidden = false;
        return;
    }
    const dotaznik = {};
    for (const [klic, o] of Object.entries(DOTAZNIK)) {
        const vybrane = [...formHrac.querySelectorAll(`[name="d-${klic}"]:checked`)].map(i => i.value);
        dotaznik[klic] = o.vice ? vybrane : (vybrane[0] || "");
    }
    const tlacitko = formHrac.querySelector("[data-hrac-ulozit]");
    tlacitko.disabled = true;
    try {
        const novy = !hrac;
        const data = {
            prezdivka,
            avatar: vybranyAvatar,
            bio: formHrac.bio.value.trim(),
            verejny: formHrac.verejny.checked,
            upraveno: serverTimestamp()
        };
        if (novy) Object.assign(data, { sleduje: [], vytvoreno: serverTimestamp() });
        await setDoc(doc(db, "hraci", user.uid), data, { merge: true });
        await setDoc(doc(db, "hraciStaty", user.uid), { dotaznik, upraveno: serverTimestamp() }, { merge: true });
        hrac = { ...hrac, ...data };
        staty = { ...staty, dotaznik };
        // Zapsat se do seznamů spoluhráčů u LARPů, na které už je přihlášený
        if (novy) await Promise.all(prihlasky.map(p => zapisUcastnika(p.larp, user.uid, p).catch(() => {})));
        oznameni(novy ? "Hráčský profil je aktivní!" : "Profil uložen.");
        if (novy) udalost("hracsky-profil");
        vykresliProfil();
    } catch (chybaUlozeni) {
        console.error(chybaUlozeni);
        oznameni(prelozChybu(chybaUlozeni), "chyba");
    } finally {
        tlacitko.disabled = false;
    }
});

// Dobrovolník
const formDobrovolnik = document.querySelector("[data-dobrovolnik]");
formDobrovolnik.addEventListener("submit", async e => {
    e.preventDefault();
    const proc = formDobrovolnik.proc.value.trim();
    const prinos = formDobrovolnik.prinos.value.trim();
    if (!proc || !prinos) return oznameni("Vyplň prosím obě otázky.", "chyba");
    try {
        await addDoc(collection(db, "zajemci"), {
            typ: "dobrovolnik",
            uid: user.uid,
            jmeno: hrac?.prezdivka || user.displayName || user.email,
            email: user.email,
            proc,
            prinos,
            vyrizeno: false,
            vytvoreno: serverTimestamp()
        });
        formDobrovolnik.reset();
        udalost("dobrovolnik");
        oznameni("Díky! Ozveme se ti.");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
});

// ==========================================
// LARPY (přihlášky a historie)
// ==========================================
async function nactiLarpy() {
    const box = document.querySelector("[data-larpy]");
    try {
        const snap = await getDocs(query(collection(db, "prihlasky"), where("uzivatelId", "==", user.uid)));
        prihlasky = snap.docs.map(d => d.data());
        const historie = staty.historie || [];
        if (!prihlasky.length && !historie.length) return;
        ukazZalozku("larpy");
        box.innerHTML = `
            ${prihlasky.length ? `<h2>Přihlášené LARPy</h2>
            <div class="tabulka-obal"><table class="tabulka">
                <tr><th>LARP</th><th>Postava</th><th>Stav</th><th></th></tr>
                ${prihlasky.map(p => {
                    const stav = STAVY_PRIHLASKY[p.stav] || STAVY_PRIHLASKY.nova;
                    return `<tr>
                        <td><strong>${escapeHtml(SVETY.find(s => s.id === p.larp)?.nazevSveta || p.larp)}</strong></td>
                        <td>${escapeHtml(p.postavaNazev || "Zatím nevybraná")}</td>
                        <td><span class="stitek" style="color:${stav.barva}">${stav.text}</span></td>
                        <td><a class="tlacitko tlacitko--obrys tlacitko--male" href="larp-profil.html?svet=${encodeURIComponent(p.larp)}">Profil na LARPu</a></td>
                    </tr>`;
                }).join("")}
            </table></div>` : ""}
            ${historie.length ? `<h2 style="margin-top:24px">Odehrané LARPy</h2>
            <div class="tabulka-obal"><table class="tabulka">
                <tr><th>LARP</th><th>Termín</th><th>Postava</th></tr>
                ${historie.map(h => `<tr><td><strong>${escapeHtml(h.nazev)}</strong></td><td>${escapeHtml(h.termin || "")}</td><td>${escapeHtml(h.postava || "—")}</td></tr>`).join("")}
            </table></div>` : ""}`;
    } catch (chyba) {
        console.error(chyba);
    }
}

// ==========================================
// OBJEDNÁVKY
// ==========================================
async function nactiObjednavky() {
    const box = document.querySelector("[data-objednavky]");
    try {
        const snap = await getDocs(query(collection(db, "orders"), where("uzivatelId", "==", user.uid)));
        const objednavky = snap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        if (objednavky.length === 0) return;
        ukazZalozku("objednavky");
        box.innerHTML = `
            <div class="tabulka-obal">
            <table class="tabulka">
                <tr><th>Číslo</th><th>Datum</th><th>Celkem</th><th>Stav</th></tr>
                ${objednavky.map(o => {
                    const stav = STAVY[o.stav] || STAVY.nova;
                    return `<tr class="klikaci" data-id="${o.id}">
                        <td><strong>${o.cislo}</strong></td>
                        <td>${formatDatum(o.vytvoreno)}</td>
                        <td>${formatCena(o.celkem)}</td>
                        <td><span class="stitek" style="background:${stav.barva}">${stav.text}</span></td>
                    </tr>`;
                }).join("")}
            </table>
            </div>`;
        box.addEventListener("click", e => {
            const radek = e.target.closest("[data-id]");
            if (radek) location.href = `objednavka.html?id=${radek.dataset.id}`;
        });
    } catch (chyba) {
        console.error(chyba);
    }
}

// ==========================================
// NASTAVENÍ ÚČTU
// ==========================================
const formUdaje = document.querySelector("[data-udaje]");

async function nactiUdaje() {
    formUdaje.email.value = user.email;
    try {
        const profil = (await getDoc(doc(db, "users", user.uid))).data() || {};
        formUdaje.jmeno.value = profil.jmeno || user.displayName || "";
        formUdaje.telefon.value = profil.telefon || "";
        formUdaje.ulice.value = profil.adresa?.ulice || "";
        formUdaje.mesto.value = profil.adresa?.mesto || "";
        formUdaje.psc.value = profil.adresa?.psc || "";
    } catch (chyba) {
        console.warn(chyba);
    }
}

formUdaje.addEventListener("submit", async e => {
    e.preventDefault();
    try {
        await setDoc(doc(db, "users", user.uid), {
            email: user.email,
            jmeno: formUdaje.jmeno.value.trim(),
            telefon: formUdaje.telefon.value.trim(),
            adresa: {
                ulice: formUdaje.ulice.value.trim(),
                mesto: formUdaje.mesto.value.trim(),
                psc: formUdaje.psc.value.trim()
            }
        }, { merge: true });
        oznameni("Údaje uloženy.");
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
});

// Změna hesla (jen u účtů s heslem, ne u přihlášení přes Google)
const formHeslo = document.querySelector("[data-heslo]");
const maHeslo = (user.providerData || []).some(p => p.providerId === "password") || !(user.providerData || []).length;
document.querySelector("[data-heslo-google]").hidden = maHeslo;
document.querySelector("[data-heslo-pole]").hidden = !maHeslo;

formHeslo.addEventListener("submit", async e => {
    e.preventDefault();
    const { stare, nove, znovu } = formHeslo;
    if (nove.value.length < 6) return oznameni("Nové heslo musí mít aspoň 6 znaků.", "chyba");
    if (nove.value !== znovu.value) return oznameni("Nová hesla se neshodují.", "chyba");
    try {
        await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, stare.value));
        await updatePassword(user, nove.value);
        formHeslo.reset();
        oznameni("Heslo změněno.");
    } catch (chyba) {
        oznameni(chyba.code === "auth/wrong-password" || chyba.code === "auth/invalid-credential"
            ? "Současné heslo není správně." : prelozChybu(chyba), "chyba");
    }
});

// --- Odhlášení ---
document.querySelector("[data-odhlasit]").addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
});

// ==========================================
// ODMĚNY Z HER (Věž: slevy/{uid}, Kobka: odmeny/{uid}_{zdroj})
// ==========================================
async function nactiOdmeny() {
    const box = document.querySelector("[data-moje-odmeny]");
    try {
        const [vez, kobka] = await Promise.all([
            getDoc(doc(db, "slevy", user.uid)),
            getDocs(query(collection(db, "odmeny"), where("uid", "==", user.uid)))
        ]);
        const odmeny = [
            ...(vez.exists() ? [{ nazev: `Sleva ${vez.data().procent} % – Věž VONDRLANDS`, ...vez.data(), typ: "sleva" }] : []),
            ...kobka.docs.map(d => d.data())
        ];
        if (!odmeny.length) return;
        box.hidden = false;
        box.innerHTML = `<h2>Odměny ze her</h2>
            ${odmeny.map(o => `<div class="hrac-odmena ${o.pouzito ? "pouzita" : ""}">
                <strong>${escapeHtml(o.nazev)}</strong>
                ${o.typ === "sleva" ? `<code>${escapeHtml(o.kod)}</code>` : ""}
                <span>${o.pouzito ? (o.typ === "sleva" ? "použito" : "vyřízeno") : o.typ === "sleva" ? "zadej v košíku" : "ozveme se ti"}</span>
            </div>`).join("")}`;
    } catch (chyba) {
        console.warn(chyba);
    }
}

// --- Start ---
await nactiHracskyProfil().catch(chyba => console.error(chyba));
nactiLarpy();
nactiObjednavky();
nactiOdmeny();
nactiUdaje();
const hash = location.hash.slice(1);
if (["objednavky", "larpy", "nastaveni"].includes(hash)) setTimeout(() => {
    if (!document.querySelector(`[data-zalozka="${hash}"]`).hidden) otevriZalozku(hash);
}, 600);
