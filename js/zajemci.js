// ==========================================
// FORMULÁŘ „PŘIDEJ SE DO TÝMU“ (studio.html)
// Nemusí být přihlášený. Uloží se do kolekce "zajemci" (typ "tym")
// a admin ho uvidí v administraci v sekci Zájemci.
// ==========================================

import { db, addDoc, collection, serverTimestamp } from "./firebase.js";
import { prelozChybu } from "./utils.js";

const form = document.querySelector("[data-formular-tym]");
const hlaska = form?.querySelector("[data-hlaska]");

function ukaz(text, ok) {
    hlaska.textContent = text;
    hlaska.className = `formular-tym__hlaska formular-tym__hlaska--${ok ? "ok" : "chyba"}`;
    hlaska.hidden = false;
}

form?.addEventListener("submit", async e => {
    e.preventDefault();
    const jmeno = form.jmeno.value.trim();
    const email = form.email.value.trim();
    const zprava = form.zprava.value.trim();

    // Robot vyplnil skryté pole – tváříme se, že je hotovo
    if (form.web.value) return ukaz("Díky! Ozveme se ti.", true);
    if (!jmeno || !zprava) return ukaz("Vyplň prosím jméno a pár slov o sobě.", false);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return ukaz("Zkontroluj prosím e-mail.", false);

    const tlacitko = form.querySelector("button");
    tlacitko.disabled = true;
    try {
        await addDoc(collection(db, "zajemci"), {
            typ: "tym",
            jmeno,
            email,
            role: form.role.value,
            zprava,
            vyrizeno: false,
            vytvoreno: serverTimestamp()
        });
        form.reset();
        ukaz("Díky! Ozveme se ti na e-mail.", true);
        document.dispatchEvent(new CustomEvent("vondrlands:udalost", { detail: "tym-formular" }));
    } catch (chyba) {
        console.error(chyba);
        ukaz(`Odeslání se nepovedlo: ${prelozChybu(chyba)}`, false);
    } finally {
        tlacitko.disabled = false;
    }
});
