// ==========================================
// KDO JE PŘIHLÁŠENÝ?
// Funkce pockejNaUzivatele() vrátí přihlášeného uživatele (nebo null)
// a informaci, jestli je admin.
// ==========================================

import { auth, db, onAuthStateChanged, doc, getDoc, setDoc, serverTimestamp } from "./firebase.js";
import { HLAVNI_ADMIN_EMAIL } from "./firebase-config.js";

let prvniOdpoved = null;

export function pockejNaUzivatele() {
    if (!prvniOdpoved) {
        prvniOdpoved = new Promise(resolve => {
            const odhlasit = onAuthStateChanged(auth, async user => {
                odhlasit();
                resolve(await doplnInfo(user));
            });
        });
    }
    return prvniOdpoved;
}

// Při každé změně (přihlášení/odhlášení) zavolá funkci zpetneVolani
export function sledujUzivatele(zpetneVolani) {
    return onAuthStateChanged(auth, async user => zpetneVolani(await doplnInfo(user)));
}

async function doplnInfo(user) {
    if (!user) return { user: null, jeAdmin: false };

    let jeAdmin = false;
    try {
        const adminDoc = await getDoc(doc(db, "admins", user.uid));
        jeAdmin = adminDoc.exists();

        // Hlavní admin se zapíše automaticky při prvním přihlášení
        if (!jeAdmin && user.emailVerified &&
            user.email?.toLowerCase() === HLAVNI_ADMIN_EMAIL.toLowerCase()) {
            await setDoc(doc(db, "admins", user.uid), {
                email: user.email,
                pridal: "automaticky (hlavní admin)",
                pridano: serverTimestamp()
            });
            jeAdmin = true;
        }
    } catch (chyba) {
        console.warn("Kontrola admina selhala:", chyba);
    }
    return { user, jeAdmin };
}

// Pro stránky jen pro přihlášené: když nikdo přihlášený není, pošle ho na přihlášení
export async function vyzadujPrihlaseni() {
    const stav = await pockejNaUzivatele();
    if (!stav.user) {
        const zpet = encodeURIComponent(location.pathname.split("/").pop() + location.search);
        location.href = `prihlaseni.html?zpet=${zpet}`;
        return new Promise(() => {}); // stránka se přesměrovává, dál nic nedělat
    }
    return stav;
}
