// ==========================================
// ADMINISTRACE – SPRÁVA ADMINŮ
// Přidání admina podle e-mailu registrovaného uživatele a odebrání.
// ==========================================

import {
    db, collection, getDocs, query, where, doc, setDoc, deleteDoc, serverTimestamp
} from "../firebase.js";
import { escapeHtml, formatDatum, oznameni, prelozChybu } from "../utils.js";

const seznam = document.querySelector("[data-seznam-adminu]");
const form = document.querySelector("[data-form-admin]");
let ja;

export function spustAdminy(user) {
    ja = user;
    form.addEventListener("submit", pridej);
    seznam.addEventListener("click", e => {
        const tlacitko = e.target.closest("[data-odebrat]");
        if (tlacitko) odeber(tlacitko.dataset.odebrat, tlacitko.dataset.email);
    });
    nacti();
}

async function nacti() {
    try {
        const snap = await getDocs(collection(db, "admins"));
        const admini = snap.docs.map(d => ({ uid: d.id, ...d.data() }));
        seznam.innerHTML = `
            <h2>Současní admini</h2>
            <div class="tabulka-obal">
            <table class="tabulka">
                <tr><th>E-mail</th><th>Přidal/a</th><th>Kdy</th><th></th></tr>
                ${admini.map(a => `<tr>
                    <td><strong>${escapeHtml(a.email)}</strong>${a.uid === ja.uid ? " (vy)" : ""}</td>
                    <td>${escapeHtml(a.pridal || "")}</td>
                    <td>${formatDatum(a.pridano)}</td>
                    <td>${a.uid === ja.uid ? "" : `<button class="tlacitko tlacitko--cervene tlacitko--male" data-odebrat="${a.uid}" data-email="${escapeHtml(a.email)}">Odebrat</button>`}</td>
                </tr>`).join("")}
            </table>
            </div>`;
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">Seznam adminů se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

async function pridej(e) {
    e.preventDefault();
    const zadany = form.email.value.trim();
    const email = zadany.toLowerCase();
    if (!email) return oznameni("Napište e-mail.", "chyba");

    try {
        // Najdeme uživatele podle e-mailu (musí být zaregistrovaný)
        const varianty = [...new Set([email, zadany])];
        const snap = await getDocs(query(collection(db, "users"), where("email", "in", varianty)));
        if (snap.empty) {
            return oznameni("Uživatel s tímto e-mailem není registrovaný. Ať se nejdřív zaregistruje na webu.", "chyba");
        }
        const uzivatel = snap.docs[0];
        await setDoc(doc(db, "admins", uzivatel.id), {
            email: uzivatel.data().email,
            pridal: ja.email,
            pridano: serverTimestamp()
        });
        form.reset();
        oznameni(`${email} je teď admin.`);
        nacti();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

async function odeber(uid, email) {
    if (!confirm(`Opravdu odebrat admina ${email}? Zůstane mu běžný zákaznický účet.`)) return;
    try {
        await deleteDoc(doc(db, "admins", uid));
        oznameni(`${email} už není admin.`);
        nacti();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
