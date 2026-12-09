// ==========================================
// FOTKY ZBOŽÍ
// Fotky se zmenší přímo v prohlížeči a uloží do databáze (kolekce "productImages").
// Díky tomu není potřeba placené úložiště Firebase Storage.
// Kdybyste později přešli na tarif Blaze, stačí přepsat funkce v tomto souboru.
// ==========================================

import { db, doc, getDoc, setDoc, deleteDoc, collection } from "./firebase.js";

const VELKA_STRANA = 1600;   // max. rozměr velké fotky v pixelech
const NAHLED_STRANA = 480;   // max. rozměr náhledu pro seznam zboží
const MAX_VELIKOST = 900000; // Firestore má limit 1 MB na dokument

// Zmenší obrázek ze souboru a vrátí ho jako text "data:image/webp;base64,..."
async function zmensi(soubor, maxStrana, kvalita) {
    const bitmapa = await createImageBitmap(soubor);
    const pomer = Math.min(1, maxStrana / Math.max(bitmapa.width, bitmapa.height));
    const platno = document.createElement("canvas");
    platno.width = Math.round(bitmapa.width * pomer);
    platno.height = Math.round(bitmapa.height * pomer);
    platno.getContext("2d").drawImage(bitmapa, 0, 0, platno.width, platno.height);
    bitmapa.close?.();

    // Když je výsledek moc velký, zkoušíme nižší kvalitu
    let data = platno.toDataURL("image/webp", kvalita);
    while (data.length > MAX_VELIKOST && kvalita > 0.4) {
        kvalita -= 0.1;
        data = platno.toDataURL("image/webp", kvalita);
    }
    return data;
}

export function vytvorNahled(soubor) {
    return zmensi(soubor, NAHLED_STRANA, 0.75);
}

// Nahraje fotku do databáze a vrátí její ID
export async function nahrajFotku(soubor, produktId) {
    const data = await zmensi(soubor, VELKA_STRANA, 0.85);
    const odkaz = doc(collection(db, "productImages"));
    await setDoc(odkaz, { data, produkt: produktId });
    return odkaz.id;
}

export async function nactiFotku(id) {
    const snap = await getDoc(doc(db, "productImages", id));
    return snap.exists() ? snap.data().data : null;
}

export function smazFotku(id) {
    return deleteDoc(doc(db, "productImages", id));
}
