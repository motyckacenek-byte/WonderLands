// ==========================================
// QR PLATBA (český standard SPAYD, který čtou všechny české bankovní aplikace)
// ==========================================

import { QRCode, QRErrorCorrectLevel } from "./vendor/qrcode.js";

// Odstraní diakritiku a nepovolené znaky (QR platba je bezpečnější bez háčků)
function ocisti(text, maxDelka) {
    return String(text || "")
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[*]/g, " ")
        .slice(0, maxDelka)
        .trim();
}

// Vytvoří text platby, např. "SPD*1.0*ACC:CZ65...*AM:450.00*CC:CZK*X-VS:1001*MSG:..."
export function vytvorSpayd({ iban, castka, vs, zprava, prijemce }) {
    const casti = [
        "SPD*1.0",
        `ACC:${iban.replace(/\s/g, "").toUpperCase()}`,
        `AM:${Number(castka).toFixed(2)}`,
        "CC:CZK"
    ];
    if (vs) casti.push(`X-VS:${String(vs).replace(/\D/g, "").slice(0, 10)}`);
    if (prijemce) casti.push(`RN:${ocisti(prijemce, 35)}`);
    if (zprava) casti.push(`MSG:${ocisti(zprava, 60)}`);
    return casti.join("*");
}

// Vrátí QR kód jako obrázek SVG (text s HTML značkami)
export function qrSvg(text) {
    const qr = new QRCode(-1, QRErrorCorrectLevel.M);
    qr.addData(text);
    qr.make();
    const pocet = qr.getModuleCount();
    let cesty = "";
    for (let r = 0; r < pocet; r++) {
        for (let s = 0; s < pocet; s++) {
            if (qr.isDark(r, s)) cesty += `M${s},${r}h1v1h-1z`;
        }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${pocet + 4} ${pocet + 4}" shape-rendering="crispEdges" role="img" aria-label="QR kód pro platbu"><rect x="-2" y="-2" width="${pocet + 4}" height="${pocet + 4}" fill="#fff"/><path d="${cesty}" fill="#000"/></svg>`;
}

// Jednoduchá kontrola, jestli IBAN vypadá jako český
export function jePlatnyIban(iban) {
    const cisty = String(iban || "").replace(/\s/g, "").toUpperCase();
    if (!/^CZ\d{22}$/.test(cisty)) return false;
    // Kontrolní součet IBAN (mod 97)
    const prehozeny = cisty.slice(4) + cisty.slice(0, 4);
    const cisla = prehozeny.replace(/[A-Z]/g, p => p.charCodeAt(0) - 55);
    let zbytek = 0;
    for (const c of cisla) zbytek = (zbytek * 10 + Number(c)) % 97;
    return zbytek === 1;
}

// Převede české číslo účtu (např. "19-2000145399/0800") na IBAN.
// Vrátí prázdný text, když číslo účtu nemá správný tvar.
export function cisloUctuNaIban(cisloUctu) {
    const shoda = String(cisloUctu || "").replace(/\s/g, "").match(/^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/);
    if (!shoda) return "";
    const [, predcisli = "0", cislo, banka] = shoda;
    const bban = banka + predcisli.padStart(6, "0") + cislo.padStart(10, "0");
    const proVypocet = bban + "1235" + "00"; // "CZ" = 12 35
    let zbytek = 0;
    for (const c of proVypocet) zbytek = (zbytek * 10 + Number(c)) % 97;
    const kontrola = String(98 - zbytek).padStart(2, "0");
    return `CZ${kontrola}${bban}`;
}
