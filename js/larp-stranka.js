// ==========================================
// OBSAH STRÁNKY LARPU Z ADMINISTRACE
// Načte z databáze (kolekce "larpy") texty, které admin vyplnil v sekci LARPy,
// a doplní je do stránky. Co admin nevyplnil, zůstane jako výchozí text.
// ==========================================

import { db, doc, getDoc } from "./firebase.js";
import { escapeHtml } from "./utils.js";
import { STAVY_LARPU, OBTIZNOSTI } from "./larpy-data.js";

const idSveta = document.body.dataset.svet;

// Text s prázdnými řádky -> odstavce
function odstavce(text) {
    return text.split(/\n\s*\n/).map(o => `<p>${escapeHtml(o.trim()).replaceAll("\n", "<br>")}</p>`).join("");
}

function vyplnSouhrn(l) {
    const fakta = [
        ["Termín", l.termin || "Brzy oznámíme"],
        ["Místo", l.misto || "Brzy oznámíme"],
        ["Obtížnost", l.obtiznost ? OBTIZNOSTI[l.obtiznost] : "Upřesníme"],
        ["Cena", l.cena],
        ["Kapacita", l.kapacita]
    ].filter(([, hodnota]) => hodnota);

    document.querySelector("[data-larp-fakta]").innerHTML = fakta.map(([nazev, hodnota]) => `
        <div class="crystal-card"><h3>${nazev}</h3><p>${escapeHtml(hodnota)}</p></div>`).join("");
}

function vyplnObsah(l) {
    if (l.podtitul) {
        const podtitul = document.querySelector("[data-larp-podtitul]");
        podtitul.textContent = l.podtitul;
        podtitul.hidden = false;
    }
    if (l.nazev) document.querySelector("[data-larp-nazev]").textContent = l.nazev;
    if (l.informace) document.querySelector('[data-larp-obsah="informace"]').innerHTML = odstavce(l.informace);
    if (l.pravidla) document.querySelector('[data-larp-obsah="pravidla"]').innerHTML = odstavce(l.pravidla);

    if (l.vybava?.length) {
        document.querySelector('[data-larp-obsah="vybava"]').innerHTML = `
            <ul class="larp-vybava">
                ${l.vybava.map(vec => `<li><label><input type="checkbox"><span>${escapeHtml(vec)}</span></label></li>`).join("")}
            </ul>
            <p class="larp-vybava__tip">Tip: věci si můžete odškrtávat při balení.</p>`;
    }

    if (l.obtiznost) {
        document.querySelector("[data-larp-obtiznost-meridlo]").innerHTML = `
            <div class="larp-obtiznost__body">
                ${[1, 2, 3, 4, 5].map(i => `<span class="larp-obtiznost__bod${i <= l.obtiznost ? " plny" : ""}"></span>`).join("")}
            </div>
            <span class="larp-obtiznost__text">${OBTIZNOSTI[l.obtiznost]}</span>`;
    }
    if (l.obtiznostPopis) document.querySelector('[data-larp-obsah="obtiznost"]').innerHTML = odstavce(l.obtiznostPopis);

    const stav = STAVY_LARPU[l.stav];
    if (stav) document.querySelector("[data-larp-stav]").textContent = l.stav === "pripravujeme" ? "Přihlašování spustíme brzy" : stav;
}

let larp = {};
try {
    const snap = await getDoc(doc(db, "larpy", idSveta));
    if (snap.exists()) larp = snap.data();
} catch (chyba) {
    console.warn("Obsah LARPu se nenačetl:", chyba);
}
vyplnSouhrn(larp);
vyplnObsah(larp);
