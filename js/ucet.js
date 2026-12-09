// ==========================================
// MŮJ ÚČET (ucet.html) – objednávky, údaje, odhlášení
// ==========================================

import {
    auth, db, signOut, sendEmailVerification, doc, getDoc, setDoc,
    collection, query, where, getDocs
} from "./firebase.js";
import { vyzadujPrihlaseni } from "./prihlaseny.js";
import { formatCena, formatDatum, escapeHtml, oznameni, prelozChybu, STAVY } from "./utils.js";
import { SVETY, STAVY_PRIHLASKY } from "./larpy-data.js";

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
document.querySelectorAll("[data-zalozka]").forEach(tlacitko => {
    tlacitko.addEventListener("click", () => {
        document.querySelectorAll("[data-zalozka]").forEach(t => t.classList.toggle("aktivni", t === tlacitko));
        document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== tlacitko.dataset.zalozka);
    });
});

// --- Moje LARPy (přihlášky z hráčských profilů) ---
async function nactiLarpy() {
    const box = document.querySelector("[data-larpy]");
    try {
        const snap = await getDocs(query(collection(db, "prihlasky"), where("uzivatelId", "==", user.uid)));
        const prihlasky = snap.docs.map(d => d.data());
        if (prihlasky.length === 0) {
            box.innerHTML = `<p class="prazdne">Zatím nejsi přihlášený/á na žádný LARP.<br><a href="svety.html">Prohlédnout světy</a></p>`;
            return;
        }
        box.innerHTML = `
            <div class="tabulka-obal"><table class="tabulka">
                <tr><th>LARP</th><th>Postava</th><th>Stav</th><th></th></tr>
                ${prihlasky.map(p => {
                    const stav = STAVY_PRIHLASKY[p.stav] || STAVY_PRIHLASKY.nova;
                    return `<tr>
                        <td><strong>${escapeHtml(SVETY.find(s => s.id === p.larp)?.nazevSveta || p.larp)}</strong></td>
                        <td>${escapeHtml(p.postavaNazev || "Zatím nevybraná")}</td>
                        <td><span class="stitek" style="color:${stav.barva}">${stav.text}</span></td>
                        <td><a class="tlacitko tlacitko--obrys tlacitko--male" href="larp-profil.html?svet=${encodeURIComponent(p.larp)}">Hráčský profil</a></td>
                    </tr>`;
                }).join("")}
            </table></div>`;
    } catch (chyba) {
        box.innerHTML = `<p class="prazdne">${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}
nactiLarpy();

// --- Objednávky ---
async function nactiObjednavky() {
    const box = document.querySelector("[data-objednavky]");
    try {
        const snap = await getDocs(query(collection(db, "orders"), where("uzivatelId", "==", user.uid)));
        const objednavky = snap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));

        if (objednavky.length === 0) {
            box.innerHTML = `<p class="prazdne">Zatím žádné objednávky.<br><br><a class="tlacitko" href="obchod.html">Do obchodu</a></p>`;
            return;
        }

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
        box.innerHTML = `<p class="prazdne">Objednávky se nepodařilo načíst.</p>`;
    }
}

// --- Moje údaje ---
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

// --- Odhlášení ---
document.querySelector("[data-odhlasit]").addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
});

nactiObjednavky();
nactiUdaje();
