// ==========================================
// ADMINISTRACE – ZÁKAZNÍCI
// Seznam registrovaných uživatelů s počtem objednávek a útratou.
// ==========================================

import { formatCena, formatDatum, escapeHtml, prelozChybu } from "../utils.js";
import { nactiObjednavky, nactiUzivatele, normalizuj } from "./data.js";

const seznam = document.querySelector("[data-seznam-zakazniku]");
const hledani = document.querySelector("[data-hledat-zakaznika]");
let zakaznici = [];

export async function spustZakazniky(hledatObjednavky) {
    hledani.addEventListener("input", vykresli);
    // Kliknutí na zákazníka ukáže jeho objednávky
    seznam.addEventListener("click", e => {
        const radek = e.target.closest("[data-email]");
        if (radek) hledatObjednavky(radek.dataset.email);
    });

    try {
        const [uzivatele, objednavky] = await Promise.all([nactiUzivatele(), nactiObjednavky()]);
        zakaznici = uzivatele.map(u => {
            const jeho = objednavky.filter(o => o.uzivatelId === u.id && o.stav !== "zrusena");
            return {
                ...u,
                pocet: jeho.length,
                utraceno: jeho.reduce((s, o) => s + o.celkem, 0),
                posledni: jeho[0]?.vytvoreno || null
            };
        }).sort((a, b) => (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0));
        vykresli();
    } catch (chyba) {
        console.error(chyba);
        seznam.innerHTML = `<p class="prazdne">Zákazníky se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    const dotaz = normalizuj(hledani.value.trim());
    const zobrazit = zakaznici.filter(z => !dotaz || normalizuj(`${z.jmeno} ${z.email} ${z.telefon} ${z.adresa?.mesto}`).includes(dotaz));

    if (zobrazit.length === 0) {
        seznam.innerHTML = `<p class="prazdne">${dotaz ? "Nic nenalezeno." : "Zatím žádní registrovaní zákazníci."}</p>`;
        return;
    }

    seznam.innerHTML = `
        <p class="pole__napoveda" style="margin-bottom:10px">Registrovaných: ${zakaznici.length}. Kliknutím zobrazíte objednávky zákazníka.</p>
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Jméno a příjmení</th><th>Telefon</th><th>Město</th><th>Registrace</th><th class="cislo">Objednávek</th><th class="cislo">Utraceno</th></tr>
            ${zobrazit.map(z => `<tr class="klikaci" data-email="${escapeHtml(z.email)}">
                <td><strong>${escapeHtml(z.jmeno || "—")}</strong><small>${escapeHtml(z.email)}</small></td>
                <td>${escapeHtml(z.telefon || "")}</td>
                <td>${escapeHtml(z.adresa?.mesto || "")}</td>
                <td>${formatDatum(z.vytvoreno).split(" ").slice(0, 3).join(" ")}</td>
                <td class="cislo">${z.pocet}</td>
                <td class="cislo">${formatCena(z.utraceno)}</td>
            </tr>`).join("")}
        </table>
        </div>`;
}
