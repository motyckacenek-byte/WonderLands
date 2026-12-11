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

function zavri() {
    hra.stop();
    okno.hidden = true;
    document.body.classList.remove("kobka-otevrena");
}

spoustec?.addEventListener("click", otevri);
okno.querySelector("[data-kobka-zavrit]").addEventListener("click", zavri);
document.addEventListener("keydown", e => { if (e.key === "Escape" && !okno.hidden) zavri(); });

// Pro testy na localhostu
if (["localhost", "127.0.0.1"].includes(location.hostname)) window.__kobka = { hra, otevri };
