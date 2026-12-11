// ==========================================
// STRÁNKA PŘIHLÁŠENÍ A REGISTRACE (prihlaseni.html)
// ==========================================

import {
    auth, db, signInWithEmailAndPassword, createUserWithEmailAndPassword,
    sendPasswordResetEmail, sendEmailVerification, updateProfile,
    GoogleAuthProvider, signInWithPopup, doc, getDoc, setDoc, serverTimestamp
} from "./firebase.js";
import { pockejNaUzivatele } from "./prihlaseny.js";
import { prelozChybu, parametr, udalost } from "./utils.js";

const hlaska = document.querySelector("[data-hlaska]");
const formPrihlaseni = document.querySelector('[data-panel="prihlaseni"]');
const formRegistrace = document.querySelector('[data-panel="registrace"]');

// Kam uživatele poslat po přihlášení (např. zpět do košíku)
function kamPotom() {
    const zpet = parametr("zpet");
    // Povolíme jen odkazy v rámci našeho webu
    return zpet && /^[\w-]+\.html(\?[\w=&%.-]*)?$/.test(zpet) ? zpet : "ucet.html";
}

function ukazHlasku(text, typ = "chyba") {
    hlaska.textContent = text;
    hlaska.className = `hlaska hlaska--${typ}`;
    hlaska.hidden = false;
}

// Přepínání záložek Přihlášení / Registrace
document.querySelectorAll("[data-zalozka]").forEach(tlacitko => {
    tlacitko.addEventListener("click", () => prepniNa(tlacitko.dataset.zalozka));
});

function prepniNa(nazev) {
    document.querySelectorAll("[data-zalozka]").forEach(t => t.classList.toggle("aktivni", t.dataset.zalozka === nazev));
    formPrihlaseni.hidden = nazev !== "prihlaseni";
    formRegistrace.hidden = nazev !== "registrace";
    hlaska.hidden = true;
}

if (parametr("registrace") !== null) prepniNa("registrace");

// Uloží základní údaje o uživateli do databáze (kolekce "users")
async function ulozProfil(user, jmeno) {
    const odkaz = doc(db, "users", user.uid);
    const existujici = await getDoc(odkaz);
    if (existujici.exists()) return;
    await setDoc(odkaz, {
        email: user.email,
        jmeno: jmeno || user.displayName || "",
        telefon: "",
        adresa: { ulice: "", mesto: "", psc: "" },
        vytvoreno: serverTimestamp()
    });
}

async function poPrihlaseni() {
    location.href = kamPotom();
}

// --- PŘIHLÁŠENÍ E-MAILEM ---
formPrihlaseni.addEventListener("submit", async e => {
    e.preventDefault();
    const data = new FormData(formPrihlaseni);
    const tlacitko = formPrihlaseni.querySelector("[type=submit]");
    tlacitko.disabled = true;
    try {
        await signInWithEmailAndPassword(auth, data.get("email").trim(), data.get("heslo"));
        udalost("prihlaseni");
        await poPrihlaseni();
    } catch (chyba) {
        ukazHlasku(prelozChybu(chyba));
    } finally {
        tlacitko.disabled = false;
    }
});

// --- ZAPOMENUTÉ HESLO ---
document.querySelector("[data-zapomenute-heslo]").addEventListener("click", async () => {
    const email = formPrihlaseni.email.value.trim();
    if (!email) {
        ukazHlasku("Napište nahoře svůj e-mail a klikněte znovu.", "info");
        formPrihlaseni.email.focus();
        return;
    }
    try {
        await sendPasswordResetEmail(auth, email);
        ukazHlasku(`Pokud účet ${email} existuje, poslali jsme na něj odkaz pro nastavení nového hesla.`, "ok");
    } catch (chyba) {
        ukazHlasku(prelozChybu(chyba));
    }
});

// --- REGISTRACE ---
formRegistrace.addEventListener("submit", async e => {
    e.preventDefault();
    const data = new FormData(formRegistrace);
    const jmeno = data.get("jmeno").trim();

    if (!jmeno) return ukazHlasku("Vyplňte jméno a příjmení.");
    if (data.get("heslo") !== data.get("heslo2")) return ukazHlasku("Hesla se neshodují.");
    if (!data.get("souhlas")) return ukazHlasku("Pro registraci je potřeba souhlas s obchodními podmínkami.");

    const tlacitko = formRegistrace.querySelector("[type=submit]");
    tlacitko.disabled = true;
    try {
        const { user } = await createUserWithEmailAndPassword(auth, data.get("email").trim(), data.get("heslo"));
        await updateProfile(user, { displayName: jmeno });
        udalost("registrace");
        await ulozProfil(user, jmeno);
        await sendEmailVerification(user).catch(() => {}); // ověřovací e-mail, když se nepovede, nevadí
        await poPrihlaseni();
    } catch (chyba) {
        ukazHlasku(prelozChybu(chyba));
    } finally {
        tlacitko.disabled = false;
    }
});

// --- PŘIHLÁŠENÍ PŘES GOOGLE ---
document.querySelector("[data-google]").addEventListener("click", async () => {
    try {
        const { user } = await signInWithPopup(auth, new GoogleAuthProvider());
        await ulozProfil(user, user.displayName);
        udalost("prihlaseni-google");
        await poPrihlaseni();
    } catch (chyba) {
        ukazHlasku(prelozChybu(chyba));
    }
});

// Kdo už je přihlášený, nemusí se přihlašovat znovu
pockejNaUzivatele().then(({ user }) => {
    if (user) location.replace(kamPotom());
});
