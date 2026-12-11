// ==========================================
// ANALYTIKA – co se na webu děje (načítá se na všech stránkách z layout.js)
//
// Sbírá se JEN se souhlasem návštěvníka (lišta dole na stránce).
// Ukládá se po dnech do analytika/{RRRR-MM-DD}: zobrazení stránek, kliky,
// události (registrace, objednávky, tajná hra…), odkud lidé přišli a zařízení.
// U přihlášených navíc do aktivita/{uid} (kam chodí a na co klikají).
//
// Kliky se sbírají do paměti prohlížeče a odešlou se jedním zápisem
// na další stránce (nebo do 20 s) – šetří to limity databáze.
// ==========================================

import { auth, db, onAuthStateChanged, doc, setDoc, increment, serverTimestamp } from "./firebase.js";

const KLIC_SOUHLAS = "vondrlands-analytika";
const KLIC_FRONTA = "vondrlands-analytika-fronta";
const KLIC_DEN = "vondrlands-navsteva-den";

const ulozene = klic => { try { return localStorage.getItem(klic); } catch { return null; } };
const uloz = (klic, hodnota) => { try { localStorage.setItem(klic, hodnota); } catch {} };

// Klíč do databáze: jen malá písmena, čísla a pomlčky
const klic = text => String(text || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "nic";

const stranka = klic(location.pathname.split("/").pop().replace(/\.html$/, "") || "index");

// ---------- SOUHLAS ----------
function lista() {
    const el = document.createElement("div");
    el.className = "souhlas-lista";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Souhlas s analytikou");
    el.innerHTML = `
        <p>Rádi bychom věděli, co vás na webu baví, a podle toho ho vylepšovali. Můžeme anonymně sledovat návštěvnost a kliky? Podrobnosti v <a href="ochrana-udaju.html#analytika">ochraně osobních údajů</a>.</p>
        <div>
            <button type="button" data-souhlas="ne">Ne, díky</button>
            <button type="button" data-souhlas="ano" class="souhlas-lista__ano">Povolit</button>
        </div>`;
    el.addEventListener("click", e => {
        const volba = e.target.closest("[data-souhlas]")?.dataset.souhlas;
        if (!volba) return;
        uloz(KLIC_SOUHLAS, volba);
        el.remove();
        if (volba === "ano") spust();
    });
    document.body.append(el);
}

// Odkaz „Nastavení soukromí“ (v patičce) otevře lištu znovu
document.addEventListener("click", e => {
    if (!e.target.closest("[data-soukromi]")) return;
    e.preventDefault();
    document.querySelector(".souhlas-lista")?.remove();
    lista();
});


// ---------- SBĚR ----------
let spusteno = false;

function fronta() {
    try { return JSON.parse(ulozene(KLIC_FRONTA)) || {}; } catch { return {}; }
}
function pridej(skupina, nazev) {
    const f = fronta();
    f[skupina] ||= {};
    f[skupina][nazev] = (f[skupina][nazev] || 0) + 1;
    uloz(KLIC_FRONTA, JSON.stringify(f));
}

function spust() {
    if (spusteno) return;
    spusteno = true;

    // Zobrazení stránky
    pridej("stranky", stranka);
    pridej("souhrn", "navstevy");
    if (stranka === "produkt") {
        const id = new URLSearchParams(location.search).get("id");
        if (id) pridej("produkty", id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40));
    }

    // Unikátní návštěvník za den, zdroj a zařízení (jen první stránka dne)
    const dnes = new Date().toISOString().slice(0, 10);
    if (ulozene(KLIC_DEN) !== dnes) {
        uloz(KLIC_DEN, dnes);
        pridej("souhrn", "navstevnici");
        pridej("zarizeni", matchMedia("(max-width: 760px)").matches ? "mobil" : "pocitac");
    }
    try {
        const odkud = document.referrer ? new URL(document.referrer).hostname : "";
        if (!sessionStorage.getItem("vondrlands-zdroj")) {
            sessionStorage.setItem("vondrlands-zdroj", "1");
            pridej("zdroje", odkud && odkud !== location.hostname ? klic(odkud.replace(/^www\./, "")) : "primo");
        }
    } catch {}

    // Kliky na odkazy a tlačítka
    document.addEventListener("click", e => {
        const cil = e.target.closest("a, button, [data-sleduj]");
        if (!cil || cil.closest(".souhlas-lista")) return;
        let nazev = cil.dataset.sleduj;
        if (!nazev && cil.tagName === "A") {
            const href = cil.getAttribute("href") || "";
            nazev = href.startsWith("http") ? `ven-${new URL(href).hostname}` : `odkaz-${href.split(/[?#]/)[0].replace(".html", "") || "stejna"}`;
        }
        if (!nazev) nazev = `tlacitko-${(cil.getAttribute("aria-label") || cil.textContent).trim().slice(0, 30)}`;
        pridej("kliky", `${stranka}--${klic(nazev)}`.slice(0, 90));
    }, { capture: true });

    // Události z ostatních skriptů (utils.udalost)
    document.addEventListener("vondrlands:udalost", e => {
        pridej("udalosti", klic(e.detail));
        odesliBrzy();
    });

    // Odeslání: po zjištění přihlášení a pak průběžně. Při odchodu ze stránky se
    // neodesílá (zápis by se nestihl) – co zbude ve frontě, pošle další stránka.
    onAuthStateChanged(auth, () => odesli());
    setInterval(odesli, 20000);
}

let casovac = null;
function odesliBrzy() {
    clearTimeout(casovac);
    casovac = setTimeout(odesli, 1500);
}

// Převod { stranky: { index: 2 } } na zápis s přičtením
function navyseni(f) {
    const vysledek = {};
    for (const [skupina, polozky] of Object.entries(f)) {
        if (skupina === "souhrn") {
            for (const [k, n] of Object.entries(polozky)) vysledek[k] = increment(n);
        } else {
            vysledek[skupina] = Object.fromEntries(Object.entries(polozky).map(([k, n]) => [k, increment(n)]));
        }
    }
    return vysledek;
}

let odesilam = false;
async function odesli() {
    if (odesilam) return;
    const f = fronta();
    if (!Object.keys(f).length) return;
    odesilam = true;
    uloz(KLIC_FRONTA, "{}"); // vyprázdnit hned, ať se nic nepošle dvakrát
    const den = new Date().toISOString().slice(0, 10);
    try {
        await setDoc(doc(db, "analytika", den), navyseni(f), { merge: true });
        const uzivatel = auth.currentUser;
        if (uzivatel) {
            const { souhrn, zarizeni, zdroje, ...osobni } = f;
            await setDoc(doc(db, "aktivita", uzivatel.uid), {
                ...navyseni(osobni),
                navstevy: increment(souhrn?.navstevy || 0),
                email: uzivatel.email || "",
                posledni: serverTimestamp()
            }, { merge: true });
        }
    } catch (chyba) {
        // Nepovedlo se – vrátit do fronty a zkusit příště
        const zbytek = fronta();
        for (const [s, p] of Object.entries(f)) for (const [k, n] of Object.entries(p)) {
            zbytek[s] ||= {};
            zbytek[s][k] = (zbytek[s][k] || 0) + n;
        }
        uloz(KLIC_FRONTA, JSON.stringify(zbytek));
        console.warn("Analytika se neuložila:", chyba);
    } finally {
        odesilam = false;
    }
}

// ---------- START ----------
// Admin se do statistik nepočítá
if (stranka !== "admin") {
    const souhlas = ulozene(KLIC_SOUHLAS);
    if (souhlas === "ano") spust();
    else if (!souhlas) lista();
}
