// ==========================================
// ÚVOD – okénko „Z obchodu“
// Střídá zboží, které je v obchodě skladem. Kliknutí vede na detail produktu.
// Když v obchodě nic není, okénko jen odkazuje do obchodu.
// ==========================================

import { db, collection, query, where, getDocs } from "./firebase.js";
import { KATEGORIE, formatCena } from "./utils.js";

const okno = document.querySelector("[data-ukazka-obchodu]");
const odkaz = okno.querySelector("[data-ukazka-odkaz]");
const obrazek = okno.querySelector("[data-ukazka-obrazek]");
const kategorie = okno.querySelector("[data-ukazka-kategorie]");
const nazev = okno.querySelector("[data-ukazka-nazev]");
const cena = okno.querySelector("[data-ukazka-cena]");
const tecky = okno.querySelector("[data-ukazka-tecky]");

const PRODLEVA = 4500; // jak dlouho je vidět jeden produkt (ms)
let produkty = [];
let aktualni = 0;
let pozastaveno = false;

function ukaz(index) {
    aktualni = (index + produkty.length) % produkty.length;
    const p = produkty[aktualni];
    odkaz.classList.add("meni-se");
    setTimeout(() => {
        odkaz.href = `produkt.html?id=${encodeURIComponent(p.id)}`;
        obrazek.style.backgroundImage = `url('${p.nahled || ""}')`;
        kategorie.textContent = KATEGORIE[p.kategorie] || "";
        nazev.textContent = p.nazev;
        cena.textContent = formatCena(p.cena);
        tecky.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-current", i === aktualni));
        odkaz.classList.remove("meni-se");
    }, 300);
}

try {
    const snap = await getDocs(query(collection(db, "products"), where("aktivni", "==", true)));
    produkty = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        .filter(p => p.sklad > 0)
        .sort((a, b) => (a.poradi ?? 999) - (b.poradi ?? 999) || (b.vytvoreno?.seconds || 0) - (a.vytvoreno?.seconds || 0))
        .slice(0, 8);
} catch (chyba) {
    console.warn("Ukázka z obchodu se nenačetla:", chyba);
}

if (produkty.length > 0) {
    tecky.innerHTML = produkty.map((p, i) => `<button aria-label="${i + 1}. produkt"></button>`).join("");
    tecky.addEventListener("click", e => {
        const b = e.target.closest("button");
        if (b) ukaz([...tecky.children].indexOf(b));
    });
    okno.addEventListener("mouseenter", () => { pozastaveno = true; });
    okno.addEventListener("mouseleave", () => { pozastaveno = false; });
    ukaz(0);
    if (produkty.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setInterval(() => { if (!pozastaveno && !document.hidden) ukaz(aktualni + 1); }, PRODLEVA);
    }
} else {
    // Prázdný obchod: místo produktu krátká zpráva
    obrazek.style.backgroundImage = "url('img/medival.webp')";
    cena.textContent = "Brzy v nabídce";
}
