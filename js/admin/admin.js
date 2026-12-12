// ==========================================
// ADMINISTRACE – hlavní soubor (admin.html)
// Ověří, že je přihlášený admin, a ovládá menu vlevo a lištu nahoře.
// Každá sekce má vlastní soubor ve složce js/admin/.
// ==========================================

import { auth, signOut } from "../firebase.js";
import { vyzadujPrihlaseni } from "../prihlaseny.js";
import { spustPrehled } from "./prehled.js";
import { spustObjednavky, hledatObjednavky } from "./objednavky.js";
import { spustZbozi } from "./zbozi.js";
import { spustZakazniky } from "./zakaznici.js";
import { spustLarpy } from "./larpy.js";
import { spustStatistiky } from "./statistiky.js";
import { spustUcastniky, spocitejNeprecteneZpravy } from "./ucastnici.js";
import { spustLegendy } from "./legendy.js";
import { spustAnalytiku } from "./analytika.js";
import { spustZajemce, spocitejNoveZajemce } from "./zajemci.js";
import { spustOdmeny, spocitejNevyrizeneOdmeny } from "./odmeny.js";
import { spustKobku } from "./kobka.js";
import { spustNastaveni } from "./nastaveni.js";
import { spustAdminy } from "./admini.js";
import { nactiObjednavky } from "./data.js";

const { user, jeAdmin } = await vyzadujPrihlaseni();

document.querySelector("[data-kontrola]").hidden = true;
document.querySelector("[data-uzivatel]").textContent = user.email;
document.querySelector("[data-odhlasit]").addEventListener("click", async () => {
    await signOut(auth);
    location.href = "index.html";
});

// Menu na mobilu (tlačítko ☰)
document.querySelector("[data-prepnout-menu]").addEventListener("click", () => document.body.classList.toggle("menu-otevrene"));

if (!jeAdmin) {
    document.querySelector("[data-zakazano]").hidden = false;
    document.querySelector("[data-admin-menu]").hidden = true;
} else {
    document.querySelector("[data-admin]").hidden = false;

    const NAZVY = {
        prehled: "Základní přehled",
        objednavky: "Objednávky",
        zbozi: "Zboží",
        zakaznici: "Zákazníci",
        statistiky: "Statistiky",
        analytika: "Analytika",
        larpy: "LARPy – obsah stránek",
        ucastnici: "LARPy – přihlášení účastníci",
        legendy: "LARPy – legendy hráčů",
        zajemci: "Zájemci – tým a dobrovolníci",
        odmeny: "Odměny ze her",
        kobka: "Kobka – hráči",
        nastaveni: "Nastavení",
        admini: "Admini"
    };

    // Sekce se načte až při prvním otevření
    const spusteno = new Set();
    const spoustece = {
        prehled: () => spustPrehled(otevri),
        objednavky: () => spustObjednavky(),
        zbozi: () => spustZbozi(),
        zakaznici: () => spustZakazniky(dotaz => { otevri("objednavky"); hledatObjednavky(dotaz); }),
        statistiky: () => spustStatistiky(),
        analytika: () => spustAnalytiku(),
        larpy: () => spustLarpy(),
        ucastnici: () => spustUcastniky(),
        legendy: () => spustLegendy(),
        zajemci: () => spustZajemce(),
        odmeny: () => spustOdmeny(),
        kobka: () => spustKobku(),
        nastaveni: () => spustNastaveni(),
        admini: () => spustAdminy(user)
    };

    function otevri(nazev) {
        document.querySelectorAll("[data-zalozka]").forEach(t => t.classList.toggle("aktivni", t.dataset.zalozka === nazev));
        document.querySelectorAll("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== nazev);
        document.querySelector("[data-nadpis-sekce]").textContent = NAZVY[nazev];
        document.title = `${NAZVY[nazev]} – Administrace VondrLands`;
        document.body.classList.remove("menu-otevrene");
        if (!spusteno.has(nazev)) {
            spusteno.add(nazev);
            spoustece[nazev]();
        }
        history.replaceState(null, "", `#${nazev}`);
    }

    document.querySelectorAll("[data-zalozka]").forEach(t => t.addEventListener("click", () => otevri(t.dataset.zalozka)));
    otevri(spoustece[location.hash.slice(1)] ? location.hash.slice(1) : "prehled");
    spocitejNeprecteneZpravy();
    spocitejNoveZajemce();
    spocitejNevyrizeneOdmeny();

    // Hledání v horní liště → objednávky
    document.querySelector("[data-hledat]").addEventListener("submit", e => {
        e.preventDefault();
        const dotaz = e.target.dotaz.value.trim();
        otevri("objednavky");
        hledatObjednavky(dotaz);
    });

    // Počet nových objednávek v menu
    async function ukazPocetNovych() {
        try {
            const nove = (await nactiObjednavky()).filter(o => o.stav === "nova").length;
            const odznak = document.querySelector("[data-pocet-novych]");
            odznak.textContent = nove;
            odznak.hidden = nove === 0;
        } catch { /* nevadí */ }
    }
    window.addEventListener("objednavky-zmena", ukazPocetNovych);
    ukazPocetNovych();
}

// Zavírání oken (křížek, tlačítko Zrušit, klávesa Esc, klik vedle okna)
document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", e => {
        if (e.target === modal || e.target.closest("[data-zavrit]")) modal.hidden = true;
    });
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelectorAll(".modal").forEach(m => m.hidden = true);
});
