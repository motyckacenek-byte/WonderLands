// ==========================================
// STAV V MENU: kdo je přihlášený, kolik je v košíku, odkaz na administraci
// Tento soubor načítá layout.js automaticky na každé stránce.
// ==========================================

import { sledujUzivatele } from "./prihlaseny.js";
import { pocetKusu } from "./kosik-data.js";

const tlacitkoUcet = document.querySelector("[data-nav-ucet]");
const pocitadloKosiku = document.querySelector("[data-nav-kosik-pocet]");
const odkazAdmin = document.querySelector("[data-nav-admin]");

function ukazPocetVKosiku(pocet) {
    if (!pocitadloKosiku) return;
    pocitadloKosiku.textContent = pocet;
    pocitadloKosiku.hidden = pocet === 0;
}

ukazPocetVKosiku(pocetKusu());
window.addEventListener("kosik-zmena", e => ukazPocetVKosiku(e.detail));
// Když se košík změní v jiné záložce prohlížeče
window.addEventListener("storage", () => ukazPocetVKosiku(pocetKusu()));

sledujUzivatele(({ user, jeAdmin }) => {
    if (tlacitkoUcet) {
        const popisek = tlacitkoUcet.querySelector("span");
        if (user) {
            tlacitkoUcet.href = "ucet.html";
            popisek.textContent = "Můj účet";
            tlacitkoUcet.title = user.email;
        } else {
            tlacitkoUcet.href = "prihlaseni.html";
            popisek.textContent = "Přihlásit";
            tlacitkoUcet.title = "Přihlásit se nebo zaregistrovat";
        }
    }
    if (odkazAdmin) odkazAdmin.hidden = !jeAdmin;
});
