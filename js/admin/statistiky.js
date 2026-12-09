// ==========================================
// ADMINISTRACE – STATISTIKY
// Prodeje po měsících, nejprodávanější zboží, podíl kategorií, dopravy a plateb.
// Zrušené objednávky se nepočítají.
// ==========================================

import { db, collection, getDocs } from "../firebase.js";
import { KATEGORIE, formatCena, escapeHtml, prelozChybu } from "../utils.js";
import { nactiObjednavky } from "./data.js";

const obdobi = document.querySelector("[data-stat-obdobi]");
const dlazdice = document.querySelector("[data-stat-dlazdice]");
const mesiceBox = document.querySelector("[data-stat-mesice]");
const zboziBox = document.querySelector("[data-stat-zbozi]");
const rozdeleniBox = document.querySelector("[data-stat-rozdeleni]");

let objednavky = [];
let kategorieProduktu = {}; // id produktu -> kategorie

export async function spustStatistiky() {
    obdobi.addEventListener("change", vykresli);
    window.addEventListener("objednavky-zmena", async () => { objednavky = await nactiObjednavky(); vykresli(); });
    try {
        const [vsechny, produkty] = await Promise.all([nactiObjednavky(), getDocs(collection(db, "products"))]);
        objednavky = vsechny;
        produkty.docs.forEach(d => { kategorieProduktu[d.id] = d.data().kategorie; });
        vykresli();
    } catch (chyba) {
        mesiceBox.innerHTML = `<p class="prazdne">Statistiky se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

const klicMesice = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const nazevMesice = klic => {
    const [rok, mesic] = klic.split("-");
    return new Date(rok, mesic - 1).toLocaleString("cs-CZ", { month: "short", year: "2-digit" });
};

function vykresli() {
    const platne = objednavky.filter(o => o.stav !== "zrusena" && o.vytvoreno?.toDate);

    // Seznam měsíců v období (i ty bez prodejů, ať je graf souvislý)
    const ted = new Date();
    let pocetMesicu = obdobi.value === "vse" ? 0 : Number(obdobi.value);
    if (!pocetMesicu) {
        const nejstarsi = platne.reduce((min, o) => Math.min(min, o.vytvoreno.toDate().getTime()), ted.getTime());
        const d = new Date(nejstarsi);
        pocetMesicu = (ted.getFullYear() - d.getFullYear()) * 12 + ted.getMonth() - d.getMonth() + 1;
    }
    const mesice = [];
    for (let i = pocetMesicu - 1; i >= 0; i--) mesice.push(klicMesice(new Date(ted.getFullYear(), ted.getMonth() - i, 1)));

    const vObdobi = platne.filter(o => mesice.includes(klicMesice(o.vytvoreno.toDate())));
    const souhrn = Object.fromEntries(mesice.map(m => [m, { pocet: 0, trzby: 0, kusu: 0 }]));
    vObdobi.forEach(o => {
        const s = souhrn[klicMesice(o.vytvoreno.toDate())];
        s.pocet++;
        s.trzby += o.celkem;
        s.kusu += o.polozky.reduce((x, p) => x + p.pocet, 0);
    });

    // --- Dlaždice ---
    const trzby = vObdobi.reduce((s, o) => s + o.celkem, 0);
    const zbozi = vObdobi.reduce((s, o) => s + (o.mezisoucet ?? o.celkem), 0);
    const zakazniku = new Set(vObdobi.map(o => o.uzivatelId)).size;
    dlazdice.innerHTML = [
        ["Tržby celkem", formatCena(trzby)],
        ["Z toho za zboží", formatCena(zbozi)],
        ["Objednávek", vObdobi.length],
        ["Průměrná objednávka", formatCena(vObdobi.length ? trzby / vObdobi.length : 0)],
        ["Různých zákazníků", zakazniku]
    ].map(([popis, cislo]) => `<div class="dlazdice__polozka"><span class="dlazdice__popis">${popis}</span><span class="dlazdice__cislo">${cislo}</span></div>`).join("");

    // --- Graf a tabulka po měsících ---
    const maximum = Math.max(1, ...mesice.map(m => souhrn[m].trzby));
    const graf = `<div class="graf">${mesice.map(m => `
        <div class="graf__sloupec" title="${nazevMesice(m)}: ${formatCena(souhrn[m].trzby)}">
            <span class="graf__hodnota">${souhrn[m].trzby ? Math.round(souhrn[m].trzby / 1000 * 10) / 10 + " tis." : ""}</span>
            <div class="graf__bar" style="height:${(souhrn[m].trzby / maximum) * 100}%"></div>
            <span class="graf__popisek">${nazevMesice(m)}</span>
        </div>`).join("")}</div>`;

    const tabulka = `<div class="tabulka-obal"><table class="tabulka">
        <tr><th>Měsíc</th><th class="cislo">Objednávek</th><th class="cislo">Prodaných kusů</th><th class="cislo">Průměrná objednávka</th><th class="cislo">Tržby</th></tr>
        ${[...mesice].reverse().map(m => {
            const s = souhrn[m];
            return `<tr><td>${nazevMesice(m)}</td><td class="cislo">${s.pocet}</td><td class="cislo">${s.kusu}</td>
                <td class="cislo">${s.pocet ? formatCena(s.trzby / s.pocet) : "—"}</td><td class="cislo">${formatCena(s.trzby)}</td></tr>`;
        }).join("")}
    </table></div>`;
    mesiceBox.innerHTML = vObdobi.length ? graf + tabulka : `<p class="prazdne">V tomto období zatím žádné prodeje.</p>`;

    // --- Nejprodávanější zboží ---
    const podleProduktu = {};
    vObdobi.forEach(o => o.polozky.forEach(p => {
        const z = podleProduktu[p.produktId] ||= { nazev: p.nazev, kusu: 0, trzby: 0 };
        z.kusu += p.pocet;
        z.trzby += p.cena * p.pocet;
    }));
    const nejlepsi = Object.values(podleProduktu).sort((a, b) => b.trzby - a.trzby).slice(0, 10);
    zboziBox.innerHTML = nejlepsi.length ? `<div class="tabulka-obal"><table class="tabulka">
        <tr><th>Zboží</th><th class="cislo">Kusů</th><th class="cislo">Tržby</th></tr>
        ${nejlepsi.map(z => `<tr><td>${escapeHtml(z.nazev)}</td><td class="cislo">${z.kusu}</td><td class="cislo">${formatCena(z.trzby)}</td></tr>`).join("")}
    </table></div>` : `<p class="prazdne">Zatím nic.</p>`;

    // --- Rozdělení: kategorie, doprava, platba ---
    const kategorie = {}, doprava = {}, platby = {};
    vObdobi.forEach(o => {
        o.polozky.forEach(p => {
            const k = KATEGORIE[kategorieProduktu[p.produktId]] || "Ostatní / smazané zboží";
            kategorie[k] = (kategorie[k] || 0) + p.cena * p.pocet;
        });
        doprava[o.doprava?.nazev || "?"] = (doprava[o.doprava?.nazev || "?"] || 0) + 1;
        platby[o.platba?.nazev || "?"] = (platby[o.platba?.nazev || "?"] || 0) + 1;
    });
    rozdeleniBox.innerHTML = vObdobi.length
        ? podilHtml("Tržby podle kategorie", kategorie, formatCena) +
          podilHtml("Doprava (počet objednávek)", doprava, x => `${x}×`) +
          podilHtml("Platba (počet objednávek)", platby, x => `${x}×`)
        : `<p class="prazdne">Zatím nic.</p>`;
}

function podilHtml(nadpis, data, format) {
    const celkem = Object.values(data).reduce((a, b) => a + b, 0) || 1;
    return `<div class="podil"><h3>${nadpis}</h3>
        ${Object.entries(data).sort((a, b) => b[1] - a[1]).map(([nazev, hodnota]) => `
            <span>${escapeHtml(nazev)}</span><strong>${format(hodnota)} <small style="color:#888">(${Math.round(hodnota / celkem * 100)} %)</small></strong>
            <div class="podil__pruh"><span style="width:${hodnota / celkem * 100}%"></span></div>`).join("")}
    </div>`;
}
