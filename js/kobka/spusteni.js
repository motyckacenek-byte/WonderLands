// ==========================================
// TAJNÉ SPUŠTĚNÍ KOBKY
// Na stránce 111 úkolů stačí kliknout na slovo „kde“ v nadpisu „Kdy a kde“.
// Otevře se okno s hrou přes celou obrazovku.
// ==========================================

import { vytvorKobku } from "./hra.js";
import { udalost } from "../utils.js";

const spoustec = document.querySelector("[data-kobka]");

const okno = document.createElement("div");
okno.className = "kobka";
okno.hidden = true;
okno.setAttribute("role", "dialog");
okno.setAttribute("aria-label", "Kobka VONDRLANDS");
okno.innerHTML = `
    <button class="kobka__cela" data-kobka-cela aria-label="Celá obrazovka" title="Celá obrazovka (F)">⛶</button>
    <button class="kobka__zavrit" data-kobka-zavrit aria-label="Zavřít hru">✕</button>
    <div class="kobka__okno" data-kobka-okno></div>`;
document.body.append(okno);

const hra = vytvorKobku(okno.querySelector("[data-kobka-okno]"), { zavrit: () => zavri() });

function otevri() {
    udalost("kobka-nalezena");
    okno.hidden = false;
    document.body.classList.add("kobka-otevrena");
    hra.start();
}

function celaObrazovka() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else okno.requestFullscreen?.().catch(() => {});
}

function zavri() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    hra.stop();
    okno.hidden = true;
    document.body.classList.remove("kobka-otevrena");
}

spoustec?.addEventListener("click", otevri);
okno.querySelector("[data-kobka-zavrit]").addEventListener("click", zavri);
okno.querySelector("[data-kobka-cela]").addEventListener("click", celaObrazovka);
document.addEventListener("keydown", e => {
    if (okno.hidden) return;
    // Escape v režimu celé obrazovky nejdřív jen ukončí celou obrazovku (to dělá prohlížeč sám)
    if (e.key === "Escape" && !document.fullscreenElement) zavri();
    if ((e.key === "f" || e.key === "F") && !e.target.closest?.("input, textarea")) celaObrazovka();
});

// Pro testy na localhostu
if (["localhost", "127.0.0.1"].includes(location.hostname)) window.__kobka = { hra, otevri };
