// ==========================================
// TAJNÉ SPUŠTĚNÍ VĚŽE
// Na stránce Game Studia stačí kliknout na slovo „GAME“ v nadpisu.
// Otevře se okno s hrou přes celou obrazovku.
// ==========================================

import { vytvorHru, NASTAVENI } from "./hra.js";
import { vyzvednoutOdmenu, cekaNaVyzvednuti } from "./odmena.js";
import { nactiNastaveni, escapeHtml, udalost } from "../utils.js";

const spoustec = document.querySelector("[data-tajna-hra]");

const okno = document.createElement("div");
okno.className = "vez";
okno.hidden = true;
okno.setAttribute("role", "dialog");
okno.setAttribute("aria-label", "Věž VONDRLANDS");
okno.innerHTML = `
    <button class="vez__zavrit" data-vez-zavrit aria-label="Zavřít hru">✕</button>
    <div class="vez__plocha">
        <canvas class="vez__platno" data-vez-platno></canvas>
        <div class="vez__obrazovka" data-vez-obrazovka></div>
    </div>
    <div class="vez__dotyk" data-vez-dotyk>
        <button data-tlacitko="vlevo" aria-label="Doleva">◀</button>
        <button data-tlacitko="skok" class="vez__skok" aria-label="Skok">SKOK</button>
        <button data-tlacitko="vpravo" aria-label="Doprava">▶</button>
    </div>`;
document.body.append(okno);

const obrazovka = okno.querySelector("[data-vez-obrazovka]");
const KLIC_REKORD = "vondrlands-vez-rekord";
const rekord = () => { try { return Number(localStorage.getItem(KLIC_REKORD)) || 0; } catch { return 0; } };

const hra = vytvorHru(okno.querySelector("[data-vez-platno]"), {
    konec: patro => {
        udalost("tajna-hra-konec");
        if (patro > rekord()) try { localStorage.setItem(KLIC_REKORD, patro); } catch {}
        ukazObrazovku(`
            <h2>Konec hry</h2>
            <p class="vez__velke">Patro ${patro}</p>
            <p>Tvůj rekord: ${rekord()} / ${NASTAVENI.pater}</p>
            <button class="vez__tlacitko" data-vez-start>Hrát znovu</button>`);
    },
    vyhra: () => { udalost("tajna-hra-vyhra"); ukazVyhru(); }
});

function ukazObrazovku(html) {
    obrazovka.innerHTML = html;
    obrazovka.hidden = false;
    obrazovka.querySelector("[data-vez-start]")?.focus();
}

async function ukazUvod() {
    let odmena = "";
    try {
        const procent = Number((await nactiNastaveni()).hraSleva) || 0;
        if (procent > 0) odmena = `<p class="vez__odmena">Vyskáčeš až na vrchol? Čeká tě slevový kód <strong>−${procent} %</strong> do obchodu.</p>`;
    } catch {}
    ukazObrazovku(`
        <p class="vez__tajne">🤫 Našel jsi tajnou hru</p>
        <h2>Věž VONDRLANDS</h2>
        <p>${NASTAVENI.pater} pater, šest světů. Rozběhni se – čím rychleji běžíš, tím výš skočíš. Od zdí se můžeš odrazit. Pozor, věž tě začne dohánět.</p>
        ${odmena}
        <p class="vez__ovladani"><kbd>←</kbd> <kbd>→</kbd> běh &nbsp;·&nbsp; <kbd>mezerník</kbd> / <kbd>↑</kbd> skok</p>
        ${rekord() ? `<p>Tvůj rekord: patro ${rekord()}</p>` : ""}
        <button class="vez__tlacitko" data-vez-start>Start</button>`);
}

async function ukazVyhru() {
    ukazObrazovku(`<h2>🏆 Vrchol!</h2><p>Vyskákal jsi všech ${NASTAVENI.pater} pater.</p><p class="nacitani">Připravuji odměnu…</p>`);
    try {
        const o = await vyzvednoutOdmenu();
        if (o.stav === "bez-slevy") {
            ukazObrazovku(`<h2>🏆 Vrchol!</h2><p>Vyskákal jsi všech ${NASTAVENI.pater} pater. Klobouk dolů!</p><button class="vez__tlacitko" data-vez-start>Hrát znovu</button>`);
        } else if (o.stav === "prihlasit") {
            ukazObrazovku(`
                <h2>🏆 Vrchol!</h2>
                <p>Vyskákal jsi všech ${NASTAVENI.pater} pater a získáváš slevu <strong>−${o.procent} %</strong>.</p>
                <p>Kód se ukládá k účtu, tak se prosím přihlas nebo zaregistruj. Po přihlášení se sem vrátíš a kód tu na tebe počká.</p>
                <a class="vez__tlacitko" href="prihlaseni.html?zpet=studio.html">Přihlásit se a vyzvednout kód</a>`);
        } else {
            ukazObrazovku(`
                <h2>🏆 Vrchol!</h2>
                <p>Tvůj slevový kód na −${o.procent} %${o.pouzito ? " (už byl použitý)" : ""}:</p>
                <p class="vez__kod">${escapeHtml(o.kod)}</p>
                <p>Zadej ho v košíku do pole „Slevový kód“. Platí jednou a jen pro tvůj účet.</p>
                <a class="vez__tlacitko" href="obchod.html">Do obchodu</a>`);
        }
    } catch (chyba) {
        console.error(chyba);
        ukazObrazovku(`<h2>🏆 Vrchol!</h2><p>Odměnu se nepodařilo připravit. Zkus stránku obnovit – výhra ti zůstane zapamatovaná.</p>`);
    }
}

// --- Otevření a zavření ---
function otevri() {
    udalost("tajna-hra-nalezena");
    okno.hidden = false;
    document.body.classList.add("vez-otevrena");
    if (cekaNaVyzvednuti()) ukazVyhru(); else ukazUvod();
}

function zavri() {
    hra.zastav();
    okno.hidden = true;
    document.body.classList.remove("vez-otevrena");
}

spoustec?.addEventListener("click", otevri);
okno.querySelector("[data-vez-zavrit]").addEventListener("click", zavri);
okno.addEventListener("click", e => {
    if (e.target.closest("[data-vez-start]")) {
        obrazovka.hidden = true;
        udalost("tajna-hra-spusteni");
        hra.start();
    }
});

// Kdo vyhrál bez přihlášení a teď se přihlásil, dostane kód hned po návratu
if (cekaNaVyzvednuti()) otevri();

// --- Ovládání klávesnicí ---
const KLAVESY = {
    ArrowLeft: "vlevo", KeyA: "vlevo",
    ArrowRight: "vpravo", KeyD: "vpravo",
    Space: "skok", ArrowUp: "skok", KeyW: "skok"
};

function klavesa(e, stisknuto) {
    if (okno.hidden) return;
    if (e.key === "Escape" && stisknuto) return zavri();
    const akce = KLAVESY[e.code];
    if (!akce) return;
    e.preventDefault(); // šipky a mezerník nebudou posouvat stránku
    hra.ovladani[akce] = stisknuto;
    if (stisknuto && akce === "skok" && hra.stav !== "hraje" && !obrazovka.hidden && obrazovka.querySelector("[data-vez-start]")) {
        obrazovka.hidden = true;
        udalost("tajna-hra-spusteni");
        hra.start();
    }
}
addEventListener("keydown", e => klavesa(e, true));
addEventListener("keyup", e => klavesa(e, false));

// --- Ovládání dotykem (tlačítka dole na mobilu) ---
okno.querySelectorAll("[data-tlacitko]").forEach(t => {
    const akce = t.dataset.tlacitko;
    const nastav = hodnota => e => { e.preventDefault(); hra.ovladani[akce] = hodnota; };
    t.addEventListener("pointerdown", nastav(true));
    ["pointerup", "pointerleave", "pointercancel"].forEach(u => t.addEventListener(u, nastav(false)));
});

// Jen pro testování na vlastním počítači
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    window.__vez = { hra, otevri };
}
