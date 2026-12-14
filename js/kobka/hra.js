// ==========================================
// KOBKA VONDRLANDS – průběh hry a ovládání
//
// Výběr rytíře → tábor → výprava. Hráč jde sám, rozhoduje na křižovatkách.
// Souboj je na tahy (jako Darkest Dungeon): útoky zbraně, dovednost postoje,
// relikvie. Po cestě truhly, klíče, kameny, obchodník, tajné dveře a bossové.
// Při smrti zůstává vybavení a zlato, ztrácí se klíče, kameny a trofeje.
// ==========================================

import { druhUtoku } from "./ruce.js";
import {
    HRAC, RYTIRI, UROVNE, ZBRANE, ZBROJE, TRIDY, DOVEDNOSTI, RELIKVIE, MAX_RELIKVII, KAMENY, SCHOPNOSTI,
    PROSTREDI, prostrediPatra, BOSSOVE, BOSS_OD_VYPRAVY, TAJNE_DVERE, OBCHODNIK, UDALOSTI, SANCE_TAJNYCH_DVERI, SANCE_KORISTI,
    NEPRATELE, XP, STROMY, efektyStromu, urovenZXp, POSLEDNI_PATRO, hloubkaPatra, bossPatra,
    BATOH_ZAKLAD, MAX_PANOSU, PANOSI, JMENA_PANOSU, SYNERGIE, aktivniSynergie, silaRelikvie,
    RADY, VYCHOZI_RAD, LORE_UVOD, stromRytire
} from "./data.js";
import { vytvorSouboj, dalsiTah, tahHrace, tahNepritele, dostupneAkce, zacatekSouboje, statyHrace } from "./souboj.js";
import { vytvorPatro, soused, pohled, dvereMezi, otevreno } from "./bludiste.js";
import { novyNepritel, novyBoss, novyStrazce, novyPrivolany, novaVec, nazevVeci, nahodne, vahy, noveId } from "./generator.js";
import { kresliScenu, obrazekRukavice, W, H, SK, pripoj3D, je3D } from "./scena.js";
import { ikonaVeci } from "./vzhled.js";
import { ikonaPredmetu } from "./prisery.js";
// malé kreslené ikony v HUD, batohu a obchodě (img/kobka/predmety)
const ikona = (id, alt = "") => `<img class="kobka-ikona" src="${ikonaPredmetu(id)}" alt="${alt}">`;
import { portret, BARVY_KAMENU } from "./sprity.js";
import { nactiPostup, ulozPostup, pripisOdmenu, vyzvedniNevyzvednute, jePrihlaseny } from "./ulozeni.js";
import { escapeHtml, udalost } from "../utils.js";

const pauza = ms => new Promise(r => setTimeout(r, ms));

export function vytvorKobku(koren) {
    koren.innerHTML = `
        <div class="kobka__hud" data-hud></div>
        <div class="kobka__plocha" data-plocha><div class="kobka__scena" data-scena>
            <canvas class="kobka__3d" data-platno3d hidden></canvas>
            <canvas class="kobka__platno" data-platno width="${W * SK}" height="${H * SK}"></canvas>
            <button class="kobka__slabina" data-slabina hidden aria-label="Slabé místo"></button>
            <div class="kobka__poradi" data-poradi hidden></div>
            <canvas class="kobka__mapa" data-mapa hidden title="Mapa (klávesa K)"></canvas>
        </div></div>
        <div class="kobka__panel" data-panel aria-live="polite"></div>
        <div class="kobka__modal" data-modal hidden></div>`;
    const platno = koren.querySelector("[data-platno]");
    const g = platno.getContext("2d");
    // 3D bludiště (Three.js) pod 2D vrstvou – načte se na pozadí, do té doby kreslí 2D
    const platno3d = koren.querySelector("[data-platno3d]");
    platno3d.hidden = false;
    platno3d.style.visibility = "hidden";
    pripoj3D(platno3d);
    const hud = koren.querySelector("[data-hud]");
    const panel = koren.querySelector("[data-panel]");
    const modal = koren.querySelector("[data-modal]");
    const slabina = koren.querySelector("[data-slabina]");
    const poradi = koren.querySelector("[data-poradi]");
    const mapaEl = koren.querySelector("[data-mapa]");

    // Scéna vyplní celý volný prostor a drží poměr 16 : 9
    const plocha = koren.querySelector("[data-plocha]");
    const scena = koren.querySelector("[data-scena]");
    function prizpusobScenu() {
        const w = plocha.clientWidth, h = plocha.clientHeight;
        if (!w || !h) return;
        // na počítači scéna vyplní celou plochu (okraje se případně ořežou), na mobilu se vejde celá
        const pocitac = window.matchMedia("(min-width: 801px)").matches;
        const sirka = pocitac ? Math.max(w, h * W / H) : Math.min(w, h * W / H);
        scena.style.width = `${Math.floor(sirka)}px`;
        scena.style.height = `${Math.floor(sirka * H / W)}px`;
    }
    new ResizeObserver(prizpusobScenu).observe(plocha);

    let postup = null;
    let v = null;         // výprava
    let s = null;         // souboj
    let faze = "nacitani";
    let pozastaveno = false;
    let cil = null;       // vybraný nepřítel
    let log = [];
    let obchod = null;
    const sc = { faze: "tabor", posun: 0, volby: null, objekt: null, nepratele: null, zbran: null, relikvie: null, animUtok: 0, animRelikvie: 0, zasahHrac: 0, leceni: 0, otres: 0, texty: [] };
    let polohy = [];
    let bezi = false, posledni = 0, rafId = 0;
    let ukazMapu = true;

    // ---------- VYBAVENÍ ----------
    const rytir = () => RYTIRI[postup.rytir] || RYTIRI.standardni;
    const vybaveneId = () => new Set([postup.vybaveno.zbran?.id, postup.vybaveno.zbroj?.id, ...postup.vybaveno.relikvie.map(r => r.id)]);
    // Po načtení z uložení musí vybavené věci být tytéž objekty jako v batohu
    // Řádová relikvie: rytíř tichých dostane Černou růži, krvavá vrána Krvavý korál. Nejdou odložit.
    function zajistiRadovouRelikvii() {
        const typ = rad().relikvie;
        const ciziRadova = x => x.radova && x.typ !== typ;
        postup.batoh = postup.batoh.filter(x => !ciziRadova(x));
        postup.vybaveno.relikvie = postup.vybaveno.relikvie.filter(x => !ciziRadova(x));
        if (!typ) return;
        let vec = postup.batoh.find(x => x.radova && x.typ === typ);
        if (!vec) {
            vec = { id: noveId(), druh: "relikvie", typ, uroven: 5, radova: true, vzhled: Math.floor(Math.random() * 1e9) };
            postup.batoh.push(vec);
        }
        const r = postup.vybaveno.relikvie;
        if (!r.some(x => x.id === vec.id)) {
            if (r.length >= MAX_RELIKVII) r.pop();
            r.unshift(vec);
        }
    }
    function propoj() {
        postup.rad ||= VYCHOZI_RAD;
        postup.odemceneRady ||= [VYCHOZI_RAD];
        if (!postup.odemceneRady.includes(postup.rad)) postup.odemceneRady.push(postup.rad);
        const najdi = x => x && (postup.batoh.find(b => b.id === x.id) || (postup.batoh.push(x), x));
        postup.vybaveno.zbran = najdi(postup.vybaveno.zbran) || null;
        postup.vybaveno.zbroj = najdi(postup.vybaveno.zbroj) || null;
        postup.vybaveno.relikvie = postup.vybaveno.relikvie.map(najdi).filter(Boolean);
        for (const x of postup.batoh) {
            x.vzhled ||= Math.floor(Math.random() * 1e9);
            // starší uložené zbraně, které už neexistují
            if (x.druh === "zbran" && !ZBRANE[x.typ]) x.typ = "kratky-mec";
        }
        zajistiRadovouRelikvii();
    }
    function popisVeci(vec) {
        const u = UROVNE[vec.uroven];
        if (vec.druh === "zbran") {
            const z = ZBRANE[vec.typ];
            return `${TRIDY[z.trida]} zbraň · poškození ${Math.round(z.dmg[0] * u.nasobek)}–${Math.round(z.dmg[1] * u.nasobek)}`;
        }
        if (vec.druh === "zbroj") {
            const z = ZBROJE[vec.typ];
            return `Obrana ${Math.round(z.obrana * u.nasobek)} · rychlost ${z.iniciativa >= 0 ? "+" : ""}${z.iniciativa}`;
        }
        const k = silaRelikvie(vec);
        const syn = SYNERGIE.filter(x => x.relikvie === vec.typ);
        return `${RELIKVIE[vec.typ].popis} Síla ×${k.toFixed(1)}.${syn.length ? ` Synergie: ${syn.map(x => `${x.nazev} (${x.zbrane.map(z => ZBRANE[z].nazev.toLowerCase()).join(", ")})`).join("; ")}.` : ""}`;
    }
    function zdatnostHtml(vec) {
        if (vec.druh !== "zbran" || !postup.rytir) return "";
        const [nasobek] = rytir().zdatnost[ZBRANE[vec.typ].trida];
        if (nasobek > 1.05) return `<b class="kobka-zdatnost kobka-zdatnost--ano">Sedí ti +${Math.round((nasobek - 1) * 100)} %</b>`;
        if (nasobek < 0.95) return `<b class="kobka-zdatnost kobka-zdatnost--ne">Nesedí ti −${Math.round((1 - nasobek) * 100)} %</b>`;
        return `<b class="kobka-zdatnost">Ujde</b>`;
    }
    const barvaVeci = vec => UROVNE[vec.uroven]?.barva || "#f472b6";
    function synergieHtml() {
        const syn = aktivniSynergie(postup.vybaveno.zbran, postup.vybaveno.relikvie);
        return syn.map(x => `<div class="kobka-synergie">✦ Synergie <strong>${x.nazev}</strong><small>${x.popis} (síla ×${silaRelikvie(x.rel, tal().relikvie || 0).toFixed(1)})</small></div>`).join("");
    }
    function kartaVeci(vec, tlacitka = "") {
        const dov = vec.druh === "zbran" ? `<small class="kobka-vec__dov">${ZBRANE[vec.typ].dovednosti.map(d => DOVEDNOSTI[d].nazev).join(" · ")}</small>` : "";
        return `<div class="kobka-vec" style="--barva:${barvaVeci(vec)}">
            <img class="kobka-vec__ikona" src="${ikonaVeci(vec)}" alt="">
            <div class="kobka-vec__text"><strong>${escapeHtml(nazevVeci(vec))}</strong><small>${escapeHtml(popisVeci(vec))}</small>${dov}${zdatnostHtml(vec)}</div>
            ${tlacitka ? `<div class="kobka-vec__akce">${tlacitka}</div>` : ""}
        </div>`;
    }
    const kapacita = () => BATOH_ZAKLAD + 10 * (postup.panosi?.length || 0);
    function doBatohu(vec) {
        postup.batoh.push(vec);
        const vyb = vybaveneId();
        while (postup.batoh.length > kapacita()) {
            const nejhorsi = postup.batoh.filter(x => !vyb.has(x.id) && x.druh !== "relikvie").sort((a, b) => a.uroven - b.uroven)[0];
            if (!nejhorsi) break;
            postup.batoh = postup.batoh.filter(x => x !== nejhorsi);
        }
        ulozPostup(postup);
    }
    function prepniVybaveni(vec) {
        if (vec.druh === "relikvie") {
            const r = postup.vybaveno.relikvie;
            if (r.some(x => x.id === vec.id)) { if (!vec.radova) postup.vybaveno.relikvie = r.filter(x => x.id !== vec.id); }
            else {
                if (r.length >= MAX_RELIKVII) { const i = r.findIndex(x => !x.radova); if (i >= 0) r.splice(i, 1); else return; }
                r.push(vec);
            }
        } else {
            postup.vybaveno[vec.druh] = postup.vybaveno[vec.druh]?.id === vec.id ? null : vec;
        }
        ulozPostup(postup);
        aktualizujRuce();
    }
    function aktualizujRuce() {
        sc.zbran = postup.vybaveno.zbran && s?.ukradeno?.id !== postup.vybaveno.zbran.id ? postup.vybaveno.zbran : null;
        sc.relikvie = postup.vybaveno.relikvie.find(r => s?.ukradeno?.id !== r.id) || null;
        sc.rad = postup.rad;
    }

    // ---------- ZKUŠENOSTI A STROM DOVEDNOSTÍ ----------
    const xp = () => postup.xp?.[postup.rytir] || 0;
    const idStromu = () => new Set(stromRytire(postup.rytir, postup.rad).flatMap(v => v.uzly.map(u => u.id)));
    const talenty = () => { const ids = idStromu(); return (postup.talenty?.[postup.rytir] || []).filter(x => ids.has(x)); };
    const uroven = () => urovenZXp(xp());
    const volneBody = () => uroven() - 1 - talenty().length;
    const tal = () => efektyStromu(postup.rytir, talenty(), postup.rad);
    const rad = () => RADY[postup.rad] || RADY[VYCHOZI_RAD];
    function pridejXp(kolik) {
        postup.xp ||= {};
        const pred = uroven();
        postup.xp[postup.rytir] = xp() + Math.round(kolik);
        ulozPostup(postup);
        return uroven() > pred;
    }
    function xpHtml() {
        const u = uroven();
        const od = XP.urovne[u - 1], doU = XP.urovne[u];
        const procento = doU ? Math.min(100, (xp() - od) / (doU - od) * 100) : 100;
        return `<div class="kobka-xp" title="${xp()} XP"><b>Úr. ${u}</b><span><i style="width:${procento}%"></i></span><small>${doU ? `${xp()} / ${doU} XP` : "max"}</small></div>`;
    }
    function otevriStrom() {
        pozastaveno = true;
        const mam = talenty();
        modal.innerHTML = `
            <div class="kobka-okno">
                <header><h3>🌳 Strom dovedností – ${rytir().nazev}</h3><button class="kobka__zavrit-modal" data-akce="zavrit-batoh" aria-label="Zavřít">✕</button></header>
                ${xpHtml()}
                <p class="kobka-zprava">Volné body: <strong>${volneBody()}</strong>. Bod dostaneš za každou novou úroveň (XP za poražené nepřátele).</p>
                <div class="kobka-strom">
                    ${stromRytire(postup.rytir, postup.rad).map(vetev => `
                        <section class="kobka-vetev">
                            <h4>${vetev.nazev}</h4>
                            ${vetev.uzly.map((u, i) => {
                                const ma = mam.includes(u.id);
                                const lze = !ma && volneBody() > 0 && (i === 0 || mam.includes(vetev.uzly[i - 1].id));
                                return `<button class="kobka-uzel ${ma ? "naucen" : lze ? "dostupny" : ""}" data-akce="naucit" data-uzel="${u.id}" ${lze ? "" : "disabled"}>
                                    <strong>${ma ? "✓ " : ""}${u.nazev}</strong><small>${u.popis}</small></button>`;
                            }).join('<span class="kobka-vetev__cara"></span>')}
                        </section>`).join("")}
                </div>
            </div>`;
        modal.hidden = false;
    }
    function naucit(idUzlu) {
        if (volneBody() <= 0) return;
        postup.talenty ||= {};
        postup.talenty[postup.rytir] = [...talenty(), idUzlu];
        ulozPostup(postup);
        otevriStrom();
    }

    // ---------- HUD ----------
    function vykresliHud() {
        if (!v) {
            hud.innerHTML = `<strong class="kobka__nazev">KOBKA VONDRLANDS</strong>
                ${postup?.rytir ? `<span title="Úroveň">⭐ Úr. ${uroven()}</span>` : ""}
                <span title="Zlato">${ikona("zlato", "Zlato")} ${postup?.zlato || 0}</span>
                <span>Nejhlouběji: ${postup?.nejhlubsiPatro || 1}. patro</span>
                ${postup ? `<button class="kobka-batoh-tlacitko kobka-menu-tlacitko" data-akce="menu" title="Menu (klávesa M)">☰ <span>Menu</span></button>` : ""}`;
            return;
        }
        const hp = s ? s.hrac.hp : v.hp;
        const ef = s?.ef || {};
        const stavy = [
            ef.krvaceni > 0 && "Krvácení", ef.otrava > 0 && "Otrava", ef.kyselina > 0 && "Kyselina", ef.unava > 0 && "Únava",
            ef.kryt && "Kryt", ef.uskok && "Úskok", ef.pokrik > 0 && "Pokřik", ef.olovo > 0 && "Olovo", ef.stit > 0 && `Štít ${ef.stit}`
        ].filter(Boolean);
        hud.innerHTML = `
            <div class="kobka-zivoty" title="Životy"><i style="width:${Math.max(0, hp / v.maxhp * 100)}%"></i><span>${Math.max(0, Math.ceil(hp))} / ${v.maxhp}</span></div>
            <span title="Úroveň">⭐ ${uroven()}</span>
            <span title="Zlato">${ikona("zlato", "Zlato")} ${postup.zlato}</span>
            <span class="kobka-patro" title="Patro a postup k dalšímu patru">⬇ ${v.patro || 1}/${POSLEDNI_PATRO} <i class="kobka-patro__dvere">${Array.from({ length: 10 }, (_, i) => `<b class="${i < v.dvere ? "hotovo" : ""}"></b>`).join("")}</i>${v.mapa ? `<small class="${naTrase(v.pos) ? "" : "ztracen"}">${["S", "V", "J", "Z"][v.smer]} · ${naTrase(v.pos) ? "hlavní trasa" : "mimo trasu"}</small>` : ""}</span>
            <span title="Klíče">${ikona("klic", "Klíče")} ${v.klice}</span>
            <span title="Trofeje">🏆 ${v.trofeje}</span>
            ${stavy.map(x => `<b class="kobka-stav">${x}</b>`).join("")}
            <span class="kobka-kameny">${Object.entries(v.kameny).map(([k, n]) =>
                `<button data-akce="kamen" data-kamen="${k}" ${n ? "" : "disabled"} title="${KAMENY[k].nazev}: ${KAMENY[k].popis}" style="--barva:${BARVY_KAMENU[k]}">${ikona(`kamen-${k}`)}<b>${n}</b></button>`).join("")}</span>
            <button class="kobka-batoh-tlacitko" data-akce="batoh" title="Batoh a vybavení (klávesa B)">🎒 <span>Batoh</span></button>
            <button class="kobka-batoh-tlacitko kobka-menu-tlacitko" data-akce="menu" title="Menu (klávesa M)">☰</button>`;
    }


    // ---------- MENU: ULOŽENÉ HRY ----------
    // Postava (rytíř, řád, vybavení, XP, panoši, kontrolní body) se dá uložit do slotu a kdykoli načíst.
    // Poražení bossové, odměny a odemčené řády patří k účtu a sdílí se mezi všemi hrami.
    const KLICE_POSTAVY = ["rytir", "rad", "zlato", "vybaveno", "batoh", "xp", "talenty", "panosi", "kontrola", "nejhlubsiPatro", "dohrano", "darky", "vyprava"];
    const MAX_SLOTU = 5;
    const popisPostavy = d => `${RYTIRI[d.rytir]?.jmeno || "Nový rytíř"} · ${RADY[d.rad || VYCHOZI_RAD].nazev} · úr. ${urovenZXp(d.xp?.[d.rytir] || 0)} · ${d.nejhlubsiPatro || 1}. patro${d.dohrano ? " 🏆" : ""}`;
    function ulozDoSlotu() {
        if (!postup.rytir) return false;
        if (v?.mapa) ulozVypravu();
        postup.sloty ||= [];
        postup.aktivniSlot ||= noveId();
        const data = structuredClone(Object.fromEntries(KLICE_POSTAVY.map(k => [k, postup[k] ?? null])));
        const zaznam = { id: postup.aktivniSlot, nazev: popisPostavy(postup), ulozeno: new Date().toISOString(), data };
        const i = postup.sloty.findIndex(x => x.id === postup.aktivniSlot);
        if (i >= 0) postup.sloty[i] = zaznam;
        else if (postup.sloty.length < MAX_SLOTU) postup.sloty.push(zaznam);
        else return false;
        ulozPostup(postup);
        return true;
    }
    function ukonciVypravu() {
        v = null; s = null; obchod = null;
        sc.nepratele = null; sc.objekt = null; sc.volby = null;
    }
    function nactiSlot(id) {
        const slot = (postup.sloty || []).find(x => x.id === id);
        if (!slot) return;
        ulozDoSlotu();
        for (const k of KLICE_POSTAVY) postup[k] = structuredClone(slot.data[k] ?? null);
        postup.vybaveno ||= { zbran: null, zbroj: null, relikvie: [] };
        postup.batoh ||= [];
        postup.aktivniSlot = id;
        ukonciVypravu();
        propoj();
        ulozPostup(postup);
        zavriBatoh();
        tabor(`Načteno: <strong>${escapeHtml(slot.nazev)}</strong>.`);
    }
    function novaHra() {
        ulozDoSlotu();
        Object.assign(postup, {
            rytir: null, rad: VYCHOZI_RAD, zlato: 0, vybaveno: { zbran: null, zbroj: null, relikvie: [] }, batoh: [],
            xp: {}, talenty: {}, panosi: [], kontrola: 0, nejhlubsiPatro: 0, dohrano: false, darky: [], vyprava: null
        });
        postup.aktivniSlot = noveId();
        postup.cekaVyberRadu = postup.odemceneRady.length > 1;
        ukonciVypravu();
        ulozPostup(postup);
        modal.hidden = true;
        pozastaveno = false;
        vyberRytire();
    }
    function otevriMenu(zprava = "") {
        pozastaveno = true;
        const sloty = [...(postup.sloty || [])].sort((a, b) => b.ulozeno.localeCompare(a.ulozeno));
        const datum = iso => new Date(iso).toLocaleString("cs-CZ", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" });
        modal.innerHTML = `
            <div class="kobka-okno kobka-menu">
                <header><h3>☰ Menu</h3><button class="kobka__zavrit-modal" data-akce="zavrit-batoh" aria-label="Zavřít">✕</button></header>
                ${zprava ? `<p class="kobka-zprava kobka-zprava--uroven">${zprava}</p>` : ""}
                <section>
                    <h4>Aktuální hra</h4>
                    <p class="kobka-zprava">${postup.rytir ? escapeHtml(popisPostavy(postup)) : "Zatím bez rytíře."}</p>
                    <div class="kobka-volby">
                        <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="menu-ulozit" ${postup.rytir ? "" : "disabled"}>💾 Uložit hru</button>
                        <button class="kobka-tlacitko" data-akce="menu-nova">✚ Nová hra (nový rytíř)</button>
                        <button class="kobka-tlacitko" data-akce="lore">📜 Lore a řády</button>
                    </div>
                    ${v ? `<p class="kobka-pozn">Jsi na výpravě – uloží se i patro a místo, kde stojíš.</p>` : ""}
                    <p class="kobka-pozn">Hra se průběžně ukládá sama. Tady si můžeš vést víc rytířů najednou (max. ${MAX_SLOTU}). Poražení bossové, odměny a odemčené řády jsou společné pro celý účet.</p>
                </section>
                <section>
                    <h4>Uložené hry (${sloty.length}/${MAX_SLOTU})</h4>
                    ${sloty.length ? sloty.map(x => `<div class="kobka-slot ${x.id === postup.aktivniSlot ? "aktivni" : ""}">
                        <div><strong>${escapeHtml(x.nazev)}</strong><small>${x.id === postup.aktivniSlot ? "Právě hraješ · " : ""}uloženo ${datum(x.ulozeno)}</small></div>
                        <div class="kobka-vec__akce">
                            ${x.id === postup.aktivniSlot ? "" : `<button data-akce="menu-nacist" data-slot="${x.id}">Načíst</button>`}
                            <button data-akce="menu-smazat" data-slot="${x.id}" title="Smazat uloženou hru">🗑</button>
                        </div>
                    </div>`).join("") : `<p class="kobka-pozn">Zatím nic uloženého.</p>`}
                </section>
            </div>`;
        modal.hidden = false;
    }
    function otevriLore() {
        pozastaveno = true;
        modal.innerHTML = `
            <div class="kobka-okno kobka-lore">
                <header><h3>📜 Zkouška 111 úkolů</h3><button class="kobka__zavrit-modal" data-akce="zavrit-batoh" aria-label="Zavřít">✕</button></header>
                ${LORE_UVOD.map(x => `<p class="kobka-zprava">${x}</p>`).join("")}
                <h4>Rytířské řády</h4>
                <div class="kobka-rady">
                    ${Object.entries(RADY).map(([id, x]) => postup.odemceneRady.includes(id) ? `
                        <div class="kobka-rad ${id === postup.rad ? "vybrany" : ""}">
                            <img src="${obrazekRukavice(id)}" alt="">
                            <div><strong>${x.nazev}</strong>${id === postup.rad ? ` <small>(tvůj řád)</small>` : ""}
                            <p>${x.lore}</p>
                            <ul>${x.schopnosti.map(y => `<li>${y}</li>`).join("")}</ul></div>
                        </div>` : `
                        <div class="kobka-rad zamceny"><span class="kobka-rad__zamek">?</span>
                            <div><strong>${x.nazev}</strong><p>Tenhle řád zatím neznáš. Jeho rytíře prý potkáš v bočních chodbách kobky…</p></div>
                        </div>`).join("")}
                </div>
            </div>`;
        modal.hidden = false;
    }
    function vyberRadu() {
        faze = "vyber-rytire";
        vykresliHud();
        panel.innerHTML = `
            <p class="kobka-zprava"><strong>Vyber si řád.</strong> Řád dává vlastní schopnosti, vzhled zbroje a u některých i řádovou relikvii a větev stromu dovedností.</p>
            <div class="kobka-rytiri kobka-rytiri--rady">
                ${Object.entries(RADY).map(([id, x]) => {
                    const ma = postup.odemceneRady.includes(id);
                    return `<button class="kobka-rytir ${postup.rad === id ? "vybrany" : ""}" data-akce="rad" data-rad="${id}" ${ma ? "" : "disabled"}>
                        <img src="${obrazekRukavice(id)}" alt="">
                        <strong>${ma ? x.nazev : "???"}</strong>
                        <span class="kobka-rytir__postoj">${ma ? x.kratce : "Zatím nepoznaný řád"}</span>
                        ${ma ? x.schopnosti.map(y => `<small>${y}</small>`).join("") : `<small>Najdi jeho rytíře v kobce.</small>`}
                    </button>`;
                }).join("")}
            </div>`;
    }
    function zvolRad(id) {
        if (!postup.odemceneRady.includes(id)) return;
        postup.rad = id;
        zajistiRadovouRelikvii();
        aktualizujRuce();
        ulozPostup(postup);
        tabor(`Vstoupil/a jsi do řádu <strong>${RADY[id].nazev}</strong>.`);
    }
    // Setkání s rytířem řádu v boční chodbě
    function setkaniSRytirem() {
        const zamcene = Object.keys(RADY).filter(id => !postup.odemceneRady.includes(id));
        const id = zamcene.length ? nahodne(zamcene) : nahodne(Object.keys(RADY).filter(x => x !== postup.rad));
        v.setkani = id;
        sc.objekt = { typ: `rytir-${nahodne(Object.keys(RYTIRI))}` };
        panel.innerHTML = `<p class="kobka-zprava"><strong>Setkání.</strong> ${RADY[id].setkani}</p>
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="setkani-pomoct">Pomoci a vyslechnout</button>
                <button class="kobka-tlacitko" data-akce="dal">Jít dál</button>
            </div>`;
        vykresliHud();
    }
    function setkaniPomoct() {
        const id = v?.setkani;
        if (!id) return;
        const x = RADY[id];
        const novy = !postup.odemceneRady.includes(id);
        if (novy) postup.odemceneRady.push(id);
        // dar podle řádu
        if (id === "svaty") v.kameny.zdravi++;
        if (id === "tichy") postup.zlato += 60;
        if (id === "vrany") v.hp = Math.min(v.maxhp, v.hp + v.maxhp * 0.3);
        if (id === "vsevidouci") pridejXp(40 + v.hloubka * 4);
        if (id === "vez") v.hp = v.maxhp;
        if (id === "bloudivy") postup.zlato += 20;
        ulozPostup(postup);
        udalost("kobka-rad-" + id);
        panel.innerHTML = `<p class="kobka-zprava">${x.dar || "Poděkuje ti a podělí se o kus chleba."}</p>
            <p class="kobka-zprava">„Jsem z řádu <strong>${x.nazev}</strong>.“ ${x.lore}</p>
            <ul class="kobka-schopnosti-radu">${x.schopnosti.map(y => `<li>${y}</li>`).join("")}</ul>
            ${novy ? `<p class="kobka-zprava kobka-zprava--uroven">Řád ${x.nazev} je odemčený – můžeš za něj začít novou hru (Menu → Nová hra).</p>` : ""}
            <div class="kobka-volby">
                ${id !== postup.rad ? `<button class="kobka-tlacitko kobka-tlacitko--zvlastni" data-akce="setkani-prisaha">Složit přísahu řádu (tvůj rytíř přestoupí)</button>` : ""}
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="dal">Poděkovat a jít dál</button>
            </div>
            ${id !== postup.rad ? `<p class="kobka-pozn">Přestupem ztratíš schopnosti řádu ${rad().nazev}${rad().relikvie ? " i jeho relikvii" : ""} a body v řádové větvi stromu se ti vrátí.</p>` : ""}`;
        vykresliHud();
    }
    function setkaniPrisaha() {
        const id = v?.setkani;
        if (!id) return;
        postup.rad = id;
        zajistiRadovouRelikvii();
        aktualizujRuce();
        ulozPostup(postup);
        dale(`Poklekl/a jsi a složil/a přísahu. Teď patříš k řádu <strong>${RADY[id].nazev}</strong>.`);
    }

    // ---------- VÝBĚR RYTÍŘE ----------
    function vyberRytire(muzeZpet = false) {
        faze = "vyber-rytire";
        v = null;
        vykresliHud();
        panel.innerHTML = `
            <p class="kobka-zprava"><strong>Vyber si rytíře.</strong> Postoj rozhoduje, které zbraně mu sedí a jakou má dovednost.</p>
            <div class="kobka-rytiri">
                ${Object.entries(RYTIRI).map(([id, r]) => {
                    const nejlepsi = Object.entries(r.zdatnost).sort((a, b) => b[1][0] - a[1][0])[0][0];
                    const nejhorsi = Object.entries(r.zdatnost).sort((a, b) => a[1][0] - b[1][0])[0][0];
                    return `<button class="kobka-rytir ${postup.rytir === id ? "vybrany" : ""}" data-akce="rytir" data-rytir="${id}">
                        <img src="${portret(`rytir-${id}`)}" alt="">
                        <strong>${r.jmeno}</strong>
                        <span class="kobka-rytir__postoj">${r.nazev}</span>
                        <small>${r.popis}</small>
                        <span class="kobka-rytir__staty">❤ ${r.zivoty} životů · ⚡ rychlost ${r.iniciativa} · ↺ úhyb ${r.uhyb} %</span>
                        <span class="kobka-rytir__staty">Nejlepší: ${TRIDY[nejlepsi].toLowerCase()} zbraně · nejhorší: ${TRIDY[nejhorsi].toLowerCase()}</span>
                        <span class="kobka-rytir__staty">Dovednost: ${DOVEDNOSTI[r.dovednost].nazev}</span>
                    </button>`;
                }).join("")}
            </div>
            ${muzeZpet ? `<button class="kobka-tlacitko" data-akce="tabor">Zpět do tábora</button>` : ""}`;
    }
    function zvolRytire(id) {
        const prvni = !postup.rytir;
        postup.rytir = id;
        // Každý rytíř dostane jednou zbraň, která mu sedí
        const trida = Object.entries(RYTIRI[id].zdatnost).sort((a, b) => b[1][0] - a[1][0])[0][0];
        postup.darky ||= [];
        if (!postup.darky.includes(id)) {
            postup.darky.push(id);
            const typy = Object.keys(ZBRANE).filter(t => ZBRANE[t].trida === trida);
            const zbran = { id: noveId(), druh: "zbran", typ: nahodne(typy), uroven: 1, vzhled: Math.floor(Math.random() * 1e9) };
            postup.batoh.push(zbran);
            postup.vybaveno.zbran = zbran;
        }
        if (prvni && !postup.vybaveno.zbroj) {
            const zbroj = { id: noveId(), druh: "zbroj", typ: "lehka", uroven: 0, vzhled: Math.floor(Math.random() * 1e9) };
            postup.batoh.push(zbroj);
            postup.vybaveno.zbroj = zbroj;
        }
        zajistiRadovouRelikvii();
        ulozPostup(postup);
        aktualizujRuce();
        if (postup.cekaVyberRadu) { postup.cekaVyberRadu = false; return vyberRadu(); }
        tabor();
    }

    // ---------- TÁBOR ----------
    function tabor(zprava = "") {
        faze = "tabor";
        v = null; s = null; obchod = null;
        if (mapaEl) mapaEl.hidden = true;
        sc.faze = "tabor"; sc.nepratele = null; sc.objekt = null; sc.volby = null;
        slabina.hidden = true;
        poradi.hidden = true;
        aktualizujRuce();
        vykresliHud();
        const r = rytir();
        panel.innerHTML = `
            ${zprava ? `<p class="kobka-zprava">${zprava}</p>` : ""}
            <div class="kobka-tabor">
                <section>
                    <div class="kobka-tabor__rytir">
                        <img src="${portret(`rytir-${postup.rytir}`, 5)}" alt="">
                        <div><strong>${r.jmeno}</strong><small>${r.nazev} · ❤ ${r.zivoty}</small>
                        <small class="kobka-tabor__rad">⚔ ${rad().nazev}</small>
                        <button class="kobka-odkaz" data-akce="zmenit-rytire">Změnit postoj</button> · <button class="kobka-odkaz" data-akce="lore">Lore a řády</button></div>
                    </div>
                    ${xpHtml()}
                    ${postup.vyprava?.mapa ? `<button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="pokracovat">▶ Pokračovat ve výpravě (${postup.vyprava.patro}. patro)</button>` : ""}
                    <button class="kobka-tlacitko ${postup.vyprava?.mapa ? "" : "kobka-tlacitko--hlavni"}" data-akce="vstoupit" data-patro="1">${postup.vyprava?.mapa ? "Nová výprava od 1. patra" : "Vstoupit do kobky"}</button>
                    ${(postup.kontrola || 0) >= 10 ? `<div class="kobka-starty"><small>Kontrolní body (po poraženém bossovi):</small>${Array.from({ length: Math.floor(postup.kontrola / 10) }, (_, i) => (i + 1) * 10 + 1).filter(p => p < POSLEDNI_PATRO).map(p => `<button class="kobka-tlacitko" data-akce="vstoupit" data-patro="${p}">⬇ ${p}. patro</button>`).join("")}</div>` : ""}
                    ${postup.dohrano ? `<p class="kobka-zprava kobka-zprava--uroven">🏆 Kobka dohrána!</p>` : ""}
                    <p class="kobka-pozn">Nejhlouběji: ${postup.nejhlubsiPatro || 1}. patro z ${POSLEDNI_PATRO}</p>
                    <button class="kobka-tlacitko ${volneBody() > 0 ? "kobka-tlacitko--zvlastni" : ""}" data-akce="strom">🌳 Strom dovedností${volneBody() > 0 ? ` – ${volneBody()} volné body` : ""}</button>
                    <button class="kobka-tlacitko" data-akce="batoh">🎒 Batoh a vybavení (${postup.batoh.length}/${kapacita()})</button>
                    ${jePrihlaseny() ? "" : `<p class="kobka-pozn">Nejsi přihlášený/á. Postup se ukládá jen v tomto prohlížeči a odměny ti připíšeme po přihlášení.</p>`}
                </section>
                <section>
                    <h3>Vybaveno</h3>
                    ${postup.vybaveno.zbran ? kartaVeci(postup.vybaveno.zbran) : `<div class="kobka-vec kobka-vec--prazdna">Bez zbraně (pěsti)</div>`}
                    ${postup.vybaveno.zbroj ? kartaVeci(postup.vybaveno.zbroj) : `<div class="kobka-vec kobka-vec--prazdna">Bez zbroje</div>`}
                    ${postup.vybaveno.relikvie.map(x => kartaVeci(x)).join("") || `<div class="kobka-vec kobka-vec--prazdna">Žádná relikvie (max. ${MAX_RELIKVII})</div>`}
                    ${synergieHtml()}
                    <h3>Panoši (${(postup.panosi || []).length}/${MAX_PANOSU})</h3>
                    ${(postup.panosi || []).map(p => `<div class="kobka-panos"><strong>${escapeHtml(p.jmeno)}</strong> · ${PANOSI[p.typ].nazev}<small>${PANOSI[p.typ].utok}: ${PANOSI[p.typ].popis}</small></div>`).join("")
                        || `<p class="kobka-pozn">Zatím žádný. V bočních chodbách prý někdo volá o pomoc…</p>`}
                </section>
                <section>
                    <h3>Bossové (${postup.bossove.length}/${BOSSOVE.length})</h3>
                    <div class="kobka-bossove">
                        ${BOSSOVE.map(b => postup.bossove.includes(b.id) ? `<span class="porazen">☠ ${escapeHtml(b.nazev)}</span>` : `<span>？ ???</span>`).join("")}
                    </div>
                    <h3>Odměny</h3>
                    ${postup.odmeny.length ? postup.odmeny.map(o => `<div class="kobka-odmena"><strong>${escapeHtml(o.nazev)}</strong>${o.kod ? `<code>${o.kod}</code>` : ""}</div>`).join("")
                        : `<p class="kobka-pozn">Každé 10. patro hlídá boss. Poraz ho a získej slevu do obchodu VONDRLANDS.</p>`}
                    ${postup.nevyzvednute.length ? `<p class="kobka-pozn">Čeká na připsání: ${postup.nevyzvednute.length}. <a href="prihlaseni.html?zpet=111-ukolu.html">Přihlas se</a> a otevři hru znovu.</p>` : ""}
                </section>
            </div>`;
    }

    // ---------- BATOH (okno) ----------
    function otevriBatoh() {
        pozastaveno = true;
        const vyb = vybaveneId();
        const vSouboji = faze === "souboj";
        const serazene = [...postup.batoh].sort((a, b) => (a.druh > b.druh ? 1 : a.druh < b.druh ? -1 : b.uroven - a.uroven));
        modal.innerHTML = `
            <div class="kobka-okno">
                <header><h3>🎒 Batoh a vybavení</h3>${!vSouboji ? `<button class="kobka-odkaz" data-akce="strom">🌳 Strom dovedností${volneBody() > 0 ? ` (${volneBody()})` : ""}</button>` : ""}<button class="kobka__zavrit-modal" data-akce="zavrit-batoh" aria-label="Zavřít">✕</button></header>
                ${vSouboji ? `<p class="kobka-pozn">V souboji se vybavení měnit nedá.</p>` : ""}
                <div class="kobka-okno__mrizka">
                    <section>
                        <h4>Vybaveno</h4>
                        ${[postup.vybaveno.zbran, postup.vybaveno.zbroj, ...postup.vybaveno.relikvie].filter(Boolean).map(x => kartaVeci(x)).join("") || `<p class="kobka-pozn">Nic.</p>`}
                        ${synergieHtml()}
                        <p class="kobka-pozn">První relikvie je v levé ruce. Max. ${MAX_RELIKVII} relikvie.</p>
                    </section>
                    <section>
                        <h4>Batoh (${postup.batoh.length}/${kapacita()}) · ${ikona("zlato", "Zlato")} ${postup.zlato}</h4>
                        <div class="kobka-batoh">
                            ${serazene.map(x => kartaVeci(x, vSouboji ? "" : `
                                ${x.radova ? `<span class="kobka-radova" title="Řádová relikvie nejde odložit">🔒 řádová</span>` : `<button data-akce="vybavit" data-vec="${x.id}">${vyb.has(x.id) ? "Sundat" : "Vybavit"}</button>`}
                                ${vyb.has(x.id) || x.radova ? "" : `<button data-akce="spalit" data-vec="${x.id}" title="Spálit (věc zmizí)">🔥</button>`}`)).join("")}
                        </div>
                        <p class="kobka-pozn">Nepotřebné věci můžeš 🔥 spálit (dvojklik pro jistotu). Prodat je jde jen u obchodníka v kobce.</p>
                    </section>
                </div>
            </div>`;
        modal.hidden = false;
    }
    function zavriBatoh() {
        modal.hidden = true;
        pozastaveno = false;
        if (faze === "tabor") tabor();
        else vykresliHud();
    }

    // ---------- VÝPRAVA ----------
    function vstoupit(odPatra = 1) {
        const r = rytir();
        const zivoty = Math.round(r.zivoty * (1 + (tal().zivoty || 0)));
        const patro = Math.max(1, Math.min(odPatra, (postup.kontrola || 0) + 1));
        v = {
            hloubka: hloubkaPatra(patro), hp: zivoty, maxhp: zivoty, klice: 0, trofeje: 0, posledniDechPouzit: false,
            kameny: { zdravi: 0, sila: 0, rychlost: 0, obrana: 0 },
            buff: { sila: 0, rychlost: 0, obrana: 0 },
            zivotPouzit: false, cesta: {}
        };
        s = null;
        postup.vypravy++;
        udalost("kobka-vyprava");
        if (patro > 1) postup.nejhlubsiPatro = Math.max(postup.nejhlubsiPatro || 0, patro);
        novePatro(patro);
        oznamProstredi();
        pruzkum(patro > 1 ? `Sestupuješ rovnou do <strong>${patro}. patra</strong>. Pochodně praskají…` : "Vstupuješ do kobky. Pochodně praskají, někde v dálce kape voda… Hlavní trasu poznáš podle <strong>modrých pochodní a znaku VONDRLANDS</strong>.");
    }

    // ---------- PATRO (BLUDIŠTĚ) ----------
    // Zvláštní místa ve slepých uličkách bludiště
    const MISTA = {
        slepa: 30, pokladnice: 12, oltar: 10, studna: 10, zbrojnice: 9, knihovna: 7,
        panos: 6, rytir: 6, doupe: 14, tajne: 7
    };
    function pokracovatVeVyprave(zprava = "Pokračuješ tam, kde jsi skončil/a.") {
        if (!postup.vyprava?.mapa) return tabor();
        v = JSON.parse(JSON.stringify(postup.vyprava));
        v.anim = null;
        s = null;
        aktualizujRuce();
        // nedokončená událost na políčku se spustí znovu
        if (!v.hotovo.includes(v.pos) && v.pos !== v.mapa.konec) return vstupDoBunky();
        pruzkum(zprava);
    }
    function novePatro(patro) {
        const vahyMist = { ...MISTA, panos: (postup.panosi?.length || 0) >= MAX_PANOSU ? 0 : MISTA.panos };
        const mapa = vytvorPatro(patro, { mista: r => vahy(vahyMist, r) });
        const start = mapa.start;
        // natoč hráče směrem do chodby, ideálně po hlavní trase
        let smer = [0, 1, 2, 3].find(s => soused(mapa, start, s) === mapa.trasa[1]);
        if (smer === undefined) smer = [0, 1, 2, 3].find(s => soused(mapa, start, s) >= 0) ?? 0;
        Object.assign(v, {
            patro, dvere: 0, hloubka: hloubkaPatra(patro), strazcePorazen: false,
            mapa, pos: start, smer, navstiveno: [start], hotovo: [start], prosleDvere: [],
            obchodnikZde: patro % 3 === 0, anim: null
        });
        rozmistiPatro(mapa);
        if (v.patro > (postup.nejhlubsiPatro || 0)) postup.nejhlubsiPatro = v.patro;
        ulozVypravu();
    }
    // Velký nápis s názvem prostředí (na začátku výpravy a každých 10 pater)
    function oznamProstredi() {
        const i = prostrediPatra(v.patro);
        sc.oznameni = { horni: `${(i - 1) * 10 + 1}.–${i === PROSTREDI.length ? 111 : i * 10}. patro`, text: PROSTREDI[i - 1] };
    }
    // ---------- ROZMÍSTĚNÍ PŘEDMĚTŮ A NEPŘÁTEL ----------
    // Truhly, klíče a kameny leží mimo hlavní trasu (ve slepých odbočkách, co nejdál od trasy).
    // Skupiny nepřátel stojí v chodbách: viditelné můžeš napadnout první, skryté (záloha) tě přepadnou.
    const sousede = (mapa, c) => [0, 1, 2, 3].map(sm => ({ sm, n: soused(mapa, c, sm) })).filter(x => x.n >= 0);
    function vzdalenostOdTrasy(mapa) {
        const d = new Array(mapa.w * mapa.h).fill(Infinity);
        const fronta = [...mapa.trasa];
        for (const c of fronta) d[c] = 0;
        for (let i = 0; i < fronta.length; i++) {
            for (const { n } of sousede(mapa, fronta[i])) if (d[n] === Infinity) { d[n] = d[fronta[i]] + 1; fronta.push(n); }
        }
        return d;
    }
    const velikostSkupiny = hloubka => Math.min(4, Number(vahy({ 1: 55, 2: 18 + hloubka * 0.8, 3: Math.max(0, (hloubka - 4) * 0.8), 4: Math.max(0, (hloubka - 10) * 0.5) })));
    function rozmistiPatro(mapa) {
        const r = Math.random;
        const vse = [...Array(mapa.w * mapa.h).keys()];
        const dist = vzdalenostOdTrasy(mapa);
        const zamichat = pole => { for (let i = pole.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pole[i], pole[j]] = [pole[j], pole[i]]; } return pole; };
        // --- předměty: jen mimo hlavní trasu, přednostně konce odboček ---
        const mimoTrasu = vse.filter(c => dist[c] > 0 && dist[c] < Infinity && c !== mapa.start && c !== mapa.konec && !mapa.mista[c]);
        const konceOdbocek = mimoTrasu.map(c => ({ c, w: dist[c] + (sousede(mapa, c).length === 1 ? 3 : 0) + r() * 3 })).sort((a, b) => b.w - a.w).map(x => x.c);
        const predmety = {};
        const truhly = 2 + (r() < 0.4 ? 1 : 0);
        const klice = Math.max(1, truhly - 1);            // klíčů je méně než truhel – další koupíš u obchodníka
        const kameny = 1 + (r() < 0.45 ? 1 : 0);
        for (let i = 0; i < truhly && konceOdbocek.length; i++) predmety[konceOdbocek.shift()] = { typ: "truhla" };
        const zbytek = zamichat(konceOdbocek);
        for (let i = 0; i < klice && zbytek.length; i++) predmety[zbytek.shift()] = { typ: "klic" };
        for (let i = 0; i < kameny && zbytek.length; i++) predmety[zbytek.shift()] = { typ: "kamen", druh: vahy({ zdravi: 40, sila: 20, rychlost: 20, obrana: 20 }) };
        // --- skupiny nepřátel ---
        const blizkoStartu = new Set([mapa.start, ...sousede(mapa, mapa.start).map(x => x.n)]);
        for (const c of [...blizkoStartu]) for (const { n } of sousede(mapa, c)) blizkoStartu.add(n);
        const kandidati = zamichat(vse.filter(c => !blizkoStartu.has(c) && c !== mapa.konec && !mapa.mista[c] && !predmety[c]));
        const pocet = Math.max(3, Math.round(vse.length * 0.13));
        const hloubka = hloubkaPatra(v.patro, 3);
        const druhy = Object.entries(NEPRATELE).filter(([, x]) => x.od <= hloubka).map(([k]) => k);
        const skupiny = {};
        for (const c of kandidati) {
            if (Object.keys(skupiny).length >= pocet) break;
            if (sousede(mapa, c).some(({ n }) => skupiny[n])) continue;     // skupiny nestojí hned vedle sebe
            const n = velikostSkupiny(hloubka);
            // ve skupině bývá jeden druh, ve větších občas smíšené
            const hlavni = nahodne(druhy);
            skupiny[c] = { zaloha: r() < 0.3, druhy: Array.from({ length: n }, () => r() < 0.75 ? hlavni : nahodne(druhy)) };
        }
        v.predmety = predmety;
        v.skupiny = skupiny;
    }
    // Dveře mezi dvěma políčky, kterými ještě neprošel – přes ně není vidět ani slyšet
    const zavreneDvereMezi = (a, b) => { const d = dvereMezi(v.mapa, a, b); return d && !v.prosleDvere.includes(d); };
    // Nepřítel číhající hned vedle hráče: záloha kdekoli, viditelná skupina jen z boku nebo zezadu
    function najdiPrepadeni(c) {
        for (const { sm, n } of sousede(v.mapa, c)) {
            const sk = v.skupiny?.[n];
            if (!sk || zavreneDvereMezi(c, n)) continue;
            if (sk.zaloha || sm !== v.smer) return { c: n, smer: sm };
        }
        return null;
    }
    const nepratelSkupiny = sk => oslab(sk.druhy.map(d => novyNepritel(v.hloubka, Math.random, d)));
    function bojSeSkupinou(c, prekvapeni) {
        const sk = v.skupiny[c];
        if (!sk) return;
        delete v.skupiny[c];
        ulozVypravu();
        zacniSouboj(nepratelSkupiny(sk), { prekvapeni, bezOtoceni: true });
    }
    // Otočení hráče s animací; po dootočení se zavolá pak()
    function otocitSe(smer, pak) {
        const d = (smer - v.smer + 4) % 4;
        if (!d) return pak();
        sejmiSnimek();
        v.smer = smer;
        v.anim = { typ: d === 2 ? "zpet" : "otoceni", t: 0, d: d === 3 ? -1 : d, pak };
    }
    function prepadeni({ c, smer }) {
        faze = "udalost";
        sc.faze = "udalost"; sc.objekt = null;
        sc.otres = 0.8;
        hlaska("PŘEPADENÍ!", "#ff5a3a");
        sc.lekl = 1;
        panel.innerHTML = `<p class="kobka-zprava"><strong>Přepadení!</strong> Ze tmy na tebe vyrazili nepřátelé – útočí první.</p>`;
        otocitSe(smer, () => bojSeSkupinou(c, "nepratele"));
    }
    // Volno ve směru (počet políček do zdi / zavřených dveří, max. 2)
    function volnoVeSmeru(sm) {
        let c = v.pos, k = 0;
        while (k < 2) {
            const n = soused(v.mapa, c, sm);
            if (n < 0 || zavreneDvereMezi(c, n)) break;
            c = n; k++;
        }
        return k;
    }
    // Výprava se ukládá, aby hra po zavření pokračovala na stejném místě
    function ulozVypravu() {
        if (!v) return;
        const { anim, ...zbytek } = v;
        postup.vyprava = JSON.parse(JSON.stringify(zbytek));
        ulozPostup(postup);
    }
    const naTrase = c => v.mapa.trasa.includes(c);
    const jeZnacka = c => v.mapa.znacky.includes(c);

    function pruzkum(text = "") {
        faze = "pruzkum";
        s = null;
        sc.faze = "pruzkum"; sc.nepratele = null; sc.volby = null;
        sc.objekt = objektBunky();
        poradi.hidden = true;
        slabina.hidden = true;
        aktualizujRuce();
        const c = v.pos;
        const vpred = soused(v.mapa, c, v.smer) >= 0;
        const kontext = [];
        if (c === v.mapa.konec) {
            if (!v.strazcePorazen) {
                const boss = bossPatra(v.patro);
                kontext.push(`<button class="kobka-tlacitko kobka-tlacitko--zvlastni" data-akce="strazce-boj">☠ ${boss ? `Postavit se: ${escapeHtml(boss.nazev)}` : "Postavit se strážci patra"}</button>`);
            } else {
                kontext.push(`<button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="schody">⬇ Sestoupit do ${v.patro + 1}. patra</button>`);
            }
        }
        if (c === v.mapa.start && v.obchodnikZde) kontext.push(`<button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="obchod-otevrit">🪙 Obchodovat s Vendelínem</button>`);
        if (v.mapa.mista[c] === "tajne" && !v.hotovo.includes(c)) kontext.push(`<button class="kobka-tlacitko kobka-tlacitko--zvlastni" data-akce="tajne-odemknout" ${v.klice > 0 ? "" : "disabled"}>🗝 Odemknout tajné dveře${v.klice > 0 ? "" : " (chybí klíč)"}</button>`);
        if (v.predmety?.[c]?.typ === "truhla") kontext.push(`<button class="kobka-tlacitko kobka-tlacitko--zvlastni" data-akce="otevrit" ${v.klice > 0 ? "" : "disabled"}>🗝 Odemknout truhlu${v.klice > 0 ? "" : " (chybí klíč)"}</button>`);
        // viditelní nepřátelé před tebou: kolik políček daleko
        const nepritelVpred = (() => {
            let a = c;
            for (let k = 1; k <= 6; k++) {
                const n = soused(v.mapa, a, v.smer);
                if (n < 0 || zavreneDvereMezi(a, n)) return null;
                if (v.skupiny?.[n] && !v.skupiny[n].zaloha) return { k, n, pocet: v.skupiny[n].druhy.length, druh: v.skupiny[n].druhy[0] };
                a = n;
            }
            return null;
        })();
        if (nepritelVpred?.k === 1) kontext.unshift(`<button class="kobka-tlacitko kobka-tlacitko--zvlastni" data-akce="zautocit">⚔ Zaútočit první (+50 % první úder)</button>`);
        const varovani = nepritelVpred ? `<p class="kobka-zprava kobka-varovani">⚔ ${nepritelVpred.k === 1 ? "Přímo před tebou" : `${nepritelVpred.k} políčka před tebou`} ${nepritelVpred.pocet > 1 ? `stojí skupina (${nepritelVpred.pocet})` : "stojí"}: <strong>${escapeHtml(NEPRATELE[nepritelVpred.druh]?.nazev || "nepřítel")}</strong>. Ještě tě nezaznamenali – zaútoč první (W)!</p>` : "";
        const stopa = jeZnacka(c) ? "Na zdi svítí modrá pochodeň a znak VONDRLANDS – jsi na hlavní trase." : naTrase(c) ? "Značka tu chybí, ale cesta vypadá schůdně." : "Žádnou značku tu nevidíš.";
        panel.innerHTML = `
            ${text ? `<p class="kobka-zprava">${text}</p>` : ""}${varovani}
            <p class="kobka-pozn">${popisPatra()} · ${stopa}</p>
            <div class="kobka-pruzkum">
                <div class="kobka-pohyb">
                    <button class="kobka-tlacitko" data-akce="otoc" data-d="-1" title="Otočit se vlevo (A / ←)"><kbd>A</kbd> ⟲ Vlevo</button>
                    <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="krok" ${vpred ? "" : "disabled"} title="Krok vpřed (W / ↑)"><kbd>W</kbd> ⬆ Vpřed</button>
                    <button class="kobka-tlacitko" data-akce="otoc" data-d="1" title="Otočit se vpravo (D / →)"><kbd>D</kbd> Vpravo ⟳</button>
                    <button class="kobka-tlacitko" data-akce="otoc" data-d="2" title="Čelem vzad (S / ↓)"><kbd>S</kbd> ⤸ Otočit se</button>
                </div>
                <p class="kobka-klavesy"><kbd>W</kbd> vpřed · <kbd>A</kbd> <kbd>D</kbd> otočit · <kbd>S</kbd> čelem vzad · <kbd>K</kbd> mapa · <kbd>B</kbd> batoh · <kbd>M</kbd> menu · <kbd>F</kbd> celá obrazovka</p>
                ${kontext.length ? `<div class="kobka-volby">${kontext.join("")}</div>` : ""}
            </div>`;
        vykresliHud();
        vykresliMapu();
        ulozVypravu();
    }
    // starší jméno – po události se pokračuje průzkumem
    const chuze = text => pruzkum(text);

    function objektBunky() {
        const c = v.pos;
        if (c === v.mapa.start && v.obchodnikZde) return { typ: "obchodnik" };
        if (c === v.mapa.konec && v.strazcePorazen) return null;
        if (v.mapa.mista[c] === "tajne" && !v.hotovo.includes(c)) return { typ: "dvere" };
        if (v.predmety?.[c]?.typ === "truhla") return { typ: "truhla" };
        return null;
    }

    // Krok vpřed a otočení – s animací
    function krok() {
        if (faze !== "pruzkum" || v.anim || pozastaveno) return;
        const n = soused(v.mapa, v.pos, v.smer);
        if (n < 0) { text(W / 2, H / 2, "ZEĎ", "#aaaaaa"); return; }
        if (v.skupiny?.[n]) return utokNaSkupinu(n);
        sc.objekt = null;      // předmět z tohoto políčka zůstává na místě (kreslí se v dálce)
        v.anim = { typ: "krok", t: 0, cil: n, dvere: dvereMezi(v.mapa, v.pos, n) };
    }
    // Krok proti skupině nepřátel: když je vidíš, útočíš první (+50 % první úder).
    // Za zavřenými dveřmi je nevidíš – dveře se otevřou a boj začne bez výhody.
    function utokNaSkupinu(n) {
        const dv = dvereMezi(v.mapa, v.pos, n);
        let prekvapeni = "hrac";
        if (dv && !v.prosleDvere.includes(dv)) {
            v.prosleDvere.push(dv);
            if (dv > v.dvere) { v.dvere = dv; v.hloubka = hloubkaPatra(v.patro, v.dvere); }
            prekvapeni = v.skupiny[n].zaloha ? "nepratele" : null;
        } else if (v.skupiny[n].zaloha) prekvapeni = "nepratele";
        bojSeSkupinou(n, prekvapeni);
    }
    function otoc(d) {
        if (faze !== "pruzkum" || v.anim || pozastaveno) return;
        sejmiSnimek();
        v.smer = (v.smer + d + 4) % 4;
        v.anim = { typ: d === 2 ? "zpet" : "otoceni", t: 0, d };
    }
    function dokonciAnimaci() {
        const a = v.anim;
        v.anim = null;
        if (a.typ === "krok") {
            // dveře se otevřou jen poprvé; zprávu o průchodu dostaneš taky jen jednou
            const noveDvere = a.dvere && !v.prosleDvere.includes(a.dvere) ? a.dvere : 0;
            if (noveDvere) v.prosleDvere.push(noveDvere);
            if (a.dvere > v.dvere) {
                v.dvere = a.dvere;
                v.hloubka = hloubkaPatra(v.patro, v.dvere);
            }
            v.pos = a.cil;
            vstupDoBunky(noveDvere);
        } else if (a.pak) {
            a.pak();
        } else {
            pruzkum();
        }
        // podržená / dopředu zmáčknutá klávesa: plynulá chůze bez zastavování
        if (dalsiPohyb && faze === "pruzkum" && !v.anim) {
            const k = dalsiPohyb;
            dalsiPohyb = null;
            provedPohyb(k);
        }
    }
    let dalsiPohyb = null;
    let prvniUderCeka = false;
    function provedPohyb(k) {
        if (k === "w") return krok();
        if (k === "a") return otoc(-1);
        if (k === "d") return otoc(1);
        if (k === "s") return otoc(2);
    }
    function vstupDoBunky(dvere = 0) {
        const c = v.pos;
        v.hp = Math.min(v.maxhp, v.hp + v.maxhp * (HRAC.odpocinek + (tal().odpocinek || 0)) * 0.6);
        const nove = !v.navstiveno.includes(c);
        if (nove) v.navstiveno.push(c);
        const uvod = dvere ? `Prošel/prošla jsi dveřmi ${dvere}/10. ` : "";
        const prepad = najdiPrepadeni(c);
        if (prepad) return prepadeni(prepad);
        if (c === v.mapa.konec) {
            if (v.strazcePorazen) return pruzkum(`${uvod}Schody dolů jsou volné.`);
            const boss = bossPatra(v.patro);
            sc.objekt = null;
            return pruzkum(`${uvod}<strong>${boss ? `${escapeHtml(boss.nazev)} hlídá schody dolů!` : "Schody dolů hlídá strážce patra."}</strong> ${boss ? (postup.bossove.includes(boss.id) ? "Znáš ho z dřívějška." : "Za jeho porážku čeká odměna do obchodu.") : "Bez boje dál nepůjdeš."}`);
        }
        const predmet = v.predmety?.[c];
        if (predmet) return predmetNaMiste(c, predmet, uvod);
        if (v.hotovo.includes(c)) return pruzkum(uvod);
        const misto = v.mapa.mista[c];
        if (misto) return mistoUdalost(misto);
        udalostMistnosti(uvod);
    }
    // Nepřátelé a předměty jsou rozmístěné předem (rozmistiPatro) – prázdné políčko je jen chodba
    function udalostMistnosti(uvod = "") {
        v.hotovo.push(v.pos);
        pruzkum(uvod + nahodne(["Chodba se táhne dál…", "Pod nohama křupou kosti.", "Ze stěn kape voda.", "Ozvěna tvých kroků.", "Někde zapískala krysa.", ""]));
    }
    // Skupina nepřátel: čím hlouběji, tím častěji jich je víc (až 4). Ve skupině jsou jednotlivci slabší.
    function skupina(hloubka, max = 4) {
        return oslab(Array.from({ length: Math.min(max, velikostSkupiny(hloubka)) }, () => novyNepritel(hloubka)));
    }
    // Ve skupině jsou nepřátelé slabší (ladění simulací): index = počet nepřátel
    const SKUPINA_ZIVOTY = [1, 1, 0.78, 0.62, 0.52];
    const SKUPINA_SILA = [1, 1, 0.85, 0.66, 0.56];
    function oslab(smecka) {
        const n = smecka.length;
        for (const e of smecka) {
            e.hp = e.maxhp = Math.max(4, Math.round(e.hp * SKUPINA_ZIVOTY[n]));
            e.dmg = e.dmg.map(x => x * SKUPINA_SILA[n]);
        }
        return smecka;
    }
    // Po vyřešení místa pokračuje průzkum
    function dale(text = "") {
        if (!v) return;
        if (!v.hotovo.includes(v.pos)) v.hotovo.push(v.pos);
        pruzkum(text);
    }
    const popisPatra = () => `Patro ${v.patro}/${POSLEDNI_PATRO} · dveře ${v.dvere}/10`;

    function schody() {
        if (v.patro % 10 === 0) {
            postup.kontrola = Math.max(postup.kontrola || 0, v.patro);
        }
        v.hp = Math.min(v.maxhp, v.hp + v.maxhp * 0.25);
        udalost("kobka-patro");
        if (v.patro + 1 >= POSLEDNI_PATRO) {
            v.patro = POSLEDNI_PATRO;
            v.hloubka = hloubkaPatra(v.patro, 10);
            return finale();
        }
        novePatro(v.patro + 1);
        const noveTema = v.patro % 10 === 1;
        if (noveTema) oznamProstredi();
        pruzkum(`⬇ Sestupuješ po točitých schodech do <strong>${v.patro}. patra</strong> (+25 % životů).${v.obchodnikZde ? " Hned u schodů má stánek <strong>Kramář Vendelín</strong>." : ""}${noveTema ? ` Vstupuješ do nového prostředí: <strong>${PROSTREDI[prostrediPatra(v.patro) - 1]}</strong>.` : ""}`);
    }

    // ---------- AUTOMAPA ----------
    // Mapa se ukazuje jen s relikvií Astroláb zeměměřiče (v batohu nebo vybavenou)
    const maMapu = () => !!postup && [...postup.batoh, ...postup.vybaveno.relikvie].some(x => x?.druh === "relikvie" && x.typ === "mapa");
    // Ukazuje jen políčka, kterými jsi prošel/prošla. Modře hlavní trasa, kterou jsi viděl/a.
    function vykresliMapu() {
        if (!mapaEl) return;
        mapaEl.hidden = !v || !ukazMapu || !v.mapa || !maMapu();
        if (mapaEl.hidden) return;
        const m = v.mapa, b = 9;
        mapaEl.width = m.w * b + 4; mapaEl.height = m.h * b + 4;
        const mg = mapaEl.getContext("2d");
        mg.clearRect(0, 0, mapaEl.width, mapaEl.height);
        mg.fillStyle = "rgba(10,7,5,0.82)";
        mg.fillRect(0, 0, mapaEl.width, mapaEl.height);
        for (const c of v.navstiveno) {
            const x = (c % m.w) * b + 2, y = Math.floor(c / m.w) * b + 2;
            mg.fillStyle = jeZnacka(c) ? "rgba(80,160,255,0.55)" : "rgba(200,170,120,0.35)";
            mg.fillRect(x, y, b, b);
            mg.strokeStyle = "#e9dcc0";
            mg.lineWidth = 1;
            mg.beginPath();
            if (!otevreno(m, c % m.w, Math.floor(c / m.w), 0)) { mg.moveTo(x, y + 0.5); mg.lineTo(x + b, y + 0.5); }
            if (!otevreno(m, c % m.w, Math.floor(c / m.w), 1)) { mg.moveTo(x + b - 0.5, y); mg.lineTo(x + b - 0.5, y + b); }
            if (!otevreno(m, c % m.w, Math.floor(c / m.w), 2)) { mg.moveTo(x, y + b - 0.5); mg.lineTo(x + b, y + b - 0.5); }
            if (!otevreno(m, c % m.w, Math.floor(c / m.w), 3)) { mg.moveTo(x + 0.5, y); mg.lineTo(x + 0.5, y + b); }
            mg.stroke();
            if (c === m.konec) { mg.fillStyle = "#f87171"; mg.fillRect(x + 2, y + 2, b - 4, b - 4); }
            if (c === m.start) { mg.fillStyle = "#4ade80"; mg.fillRect(x + 3, y + 3, b - 6, b - 6); }
        }
        // hráč
        const px = (v.pos % m.w) * b + 2 + b / 2, py = Math.floor(v.pos / m.w) * b + 2 + b / 2;
        mg.save();
        mg.translate(px, py);
        mg.rotate(v.smer * Math.PI / 2);
        mg.fillStyle = "#fde047";
        mg.beginPath(); mg.moveTo(0, -4); mg.lineTo(3, 3); mg.lineTo(-3, 3); mg.closePath(); mg.fill();
        mg.restore();
    }

    // ---------- POHLED PRO SCÉNU ----------
    const BUNKA = 2.1;
    const hladce = t => t * t * (3 - 2 * t);
    function sestavPohled() {
        if (!v?.mapa || !["pruzkum", "udalost", "souboj", "obchod", "odmena"].includes(faze)) return null;
        const a = v.anim;
        const off = a?.typ === "krok" ? hladce(a.t) * BUNKA : 0;
        const seznam = pohled(v.mapa, v.pos, v.smer, 7);
        const x = v.pos % v.mapa.w, y = Math.floor(v.pos / v.mapa.w);
        const souradnice = [-y, x, y, -x][v.smer];
        const bunky = seznam.map((b, k) => ({
            z0: k * BUNKA - BUNKA / 2 - off, z1: k * BUNKA + BUNKA / 2 - off,
            levo: b.levo ? (b.dvereVlevo ? "dvere" : "otvor") : "zed",
            pravo: b.pravo ? (b.dvereVpravo ? "dvere" : "otvor") : "zed",
            znacka: jeZnacka(b.c), pochoden: (b.c * 7 + v.mapa.seme) % 3 === 0,
            tajne: v.mapa.mista[b.c] === "tajne" && !v.hotovo.includes(b.c),
            schody: b.c === v.mapa.konec
        }));
        const posledni = seznam[seznam.length - 1];
        const konecZ = posledni.vpred ? 99 : (seznam.length - 1) * BUNKA + BUNKA / 2 - off;
        const dvere = [];
        seznam.forEach((b, k) => {
            if (!b.dvereVpred) return;
            const otevreni = v.prosleDvere.includes(b.dvereVpred) ? 0.85 : a?.typ === "krok" && k === 0 ? hladce(Math.min(1, a.t * 1.6)) * 0.85 : 0;
            dvere.push({ z: k * BUNKA + BUNKA / 2 - off, cislo: b.dvereVpred, otevreni });
        });
        // nepřátelé a předměty v chodbě před hráčem (jen přímá linie, zavřené dveře zakryjí výhled)
        const vzdalene = [];
        for (let k = 1; k < seznam.length; k++) {
            const dv = seznam[k - 1].dvereVpred;
            if (dv && !v.prosleDvere.includes(dv) && !(a?.typ === "krok" && k === 1)) break;
            const c = seznam[k].c, z = k * BUNKA - off;
            const sk = v.skupiny?.[c];
            if (sk && !sk.zaloha) vzdalene.push({ typ: "skupina", z, druhy: sk.druhy, c });
            const pr = v.predmety?.[c];
            if (pr) vzdalene.push({ typ: pr.typ === "kamen" ? `kamen-${pr.druh}` : pr.typ, z: Math.max(1.5, z), predmet: true });
        }
        return {
            bunky, konecZ, dvere, vzdalene, posun: souradnice * BUNKA + off, patro: v.patro, tajneVpred: posledni && !posledni.vpred && v.mapa.mista[posledni.c] === "tajne" && !v.hotovo.includes(posledni.c),
            // pro 3D svět: celé bludiště a poloha hráče
            svet: { mapa: v.mapa, pos: v.pos, smer: v.smer, anim: v.anim, prosleDvere: v.prosleDvere, hotovo: v.hotovo }
        };
    }

    // ---------- FINÁLE: 111. PATRO ----------
    function finale() {
        faze = "udalost";
        sc.faze = "udalost"; sc.nepratele = null; sc.objekt = { typ: "cerny-rytir" };
        panel.innerHTML = `<p class="kobka-zprava"><strong>${POSLEDNI_PATRO}. patro.</strong> Prázdná síň, uprostřed zrcadlo z černého kamene. Tvůj odraz z něj vystoupí – se stejnou zbraní, stejnou zbrojí, stejným pohledem.</p>
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="finale-boj">Postavit se sám sobě</button>`;
        vykresliHud();
    }
    function novyOdraz() {
        const st = statyHrace(vytvorSouboj(hracDoSouboje(), []));
        const b = BOSSOVE.find(x => x.finale);
        return {
            druh: "rytir", sprite: "cerny-rytir", varianta: "boss", boss: b.id, finale: true,
            // odraz má tvé vybavení; aby šel porazit, má o něco víc životů, ale slabší ruku
            nazev: "Tvůj odraz", hp: Math.round(v.maxhp * 1.8), maxhp: Math.round(v.maxhp * 1.8),
            dmg: [st.dmg[0] * 0.7, st.dmg[1] * 0.7], iniciativa: st.iniciativa, uhyb: Math.min(30, st.uhyb), obrana: st.obrana,
            schopnosti: ["krvaceni", "privolani"], zlato: 500,
            faze: 1, fazeMax: 3   // zuřivost a drtivé údery jako ostatní bossové
        };
    }
    function konecHry() {
        postup.dohrano = true;
        postup.vyprava = null;
        ulozPostup(postup);
        udalost("kobka-dohrano");
        faze = "smrt";
        panel.innerHTML += `<p class="kobka-zprava kobka-zprava--uroven">🏆 <strong>Dohrál/a jsi Kobku VONDRLANDS!</strong> Prošel/prošla jsi všech ${POSLEDNI_PATRO} pater a porazil/a sám/sama sebe.</p>`;
        panel.querySelectorAll("[data-akce=dal]").forEach(b => { b.dataset.akce = "tabor"; b.textContent = "Zpět do tábora"; });
        panel.querySelectorAll("[data-dalsi]").forEach(b => { b.dataset.dalsi = "tabor"; b.textContent = "Vybavit a do tábora"; });
    }

    // ---------- ZVLÁŠTNÍ MÍSTA VE SLEPÝCH ULIČKÁCH ----------
    function mistoUdalost(cil) {
        faze = "udalost";
        sc.faze = "udalost"; sc.nepratele = null; sc.objekt = null;
        const tl = (akce, text, hlavni = false) => `<button class="kobka-tlacitko ${hlavni ? "kobka-tlacitko--hlavni" : ""}" data-akce="${akce}">${text}</button>`;
        if (cil === "slepa") {
            let nalez = "";
            if (Math.random() < 0.45) {
                const zlato = 4 + Math.round(Math.random() * 8 + v.hloubka * 0.4);
                postup.zlato += zlato;
                nalez = ` V rohu se ale něco třpytí: 🪙 ${zlato}.`;
                sc.objekt = { typ: "zlato" };
            }
            panel.innerHTML = `<p class="kobka-zprava"><strong>Slepá ulička.</strong>${nalez}</p>${tl("dal", "Pokračovat", true)}`;
        } else if (cil === "pokladnice") {
            sc.objekt = { typ: "truhla" };
            v.pokladStraz = true;
            panel.innerHTML = `<p class="kobka-zprava"><strong>Pokladnice!</strong> Uprostřed stojí okovaná truhla, ale hlídá ji stráž.</p>
                <div class="kobka-volby">${tl("poklad-boj", "Zaútočit na stráž", true)}${tl("poklad-zpet", "Raději se vrátit")}</div>`;
        } else if (cil === "oltar") {
            sc.objekt = { typ: "oltar" };
            panel.innerHTML = `<p class="kobka-zprava"><strong>Starý oltář.</strong> Kamenná deska tiše září. Vyber si požehnání:</p>
                <div class="kobka-volby">${tl("oltar-zivot", "Uzdravení – plné životy", true)}${tl("oltar-sila", "Síla – +1 kámen síly")}${tl("oltar-obrana", "Ochrana – +1 kámen obrany")}</div>`;
        } else if (cil === "studna") {
            sc.objekt = { typ: "studna" };
            const plus = Math.round(v.maxhp * 0.5);
            v.hp = Math.min(v.maxhp, v.hp + plus);
            panel.innerHTML = `<p class="kobka-zprava"><strong>Studánka.</strong> Napil/a ses čisté vody (+${plus} životů).</p>${tl("dal", "Pokračovat", true)}`;
        } else if (cil === "zbrojnice") {
            sc.objekt = { typ: "truhla" };
            const vec = novaVec(v.hloubka, { bonus: 12, druh: vahy({ zbran: 60, zbroj: 40 }), minUroven: 2 });
            return ukazKorist(vec, "<strong>Stará zbrojnice.</strong> Mezi rezavým harampádím jsi našel/a něco použitelného:");
        } else if (cil === "knihovna") {
            sc.objekt = { typ: "kniha" };
            const xp = Math.round(15 + v.hloubka * 3);
            const nova = pridejXp(xp);
            panel.innerHTML = `<p class="kobka-zprava"><strong>Zapomenutá knihovna.</strong> Ve staré bojové příručce ses naučil/a pár triků: +${xp} XP.${nova ? ` ⭐ Nová úroveň ${uroven()}!` : ""}</p>${tl("dal", "Pokračovat", true)}`;
        } else if (cil === "tajne") {
            sc.objekt = { typ: "dvere" };
            return pruzkum(`<strong>Slepá ulička.</strong> Ve zdi je ale zamčený výklenek se zámkem.${v.klice > 0 ? " Tvůj klíč by mohl pasovat." : " Najdi klíč a vrať se."}`);
        } else if (cil === "rytir") {
            return setkaniSRytirem();
        } else if (cil === "panos") {
            const volne = Object.keys(PANOSI).filter(t => !(postup.panosi || []).some(p => p.typ === t));
            if (!volne.length) {
                panel.innerHTML = `<p class="kobka-zprava"><strong>Prázdná cela.</strong> Rozlámané řetězy, nikdo tu není.</p>${tl("dal", "Pokračovat", true)}`;
            } else {
                const typ = nahodne(volne);
                const jmeno = nahodne(JMENA_PANOSU.filter(j => !(postup.panosi || []).some(p => p.jmeno === j)));
                v.novyPanos = { typ, jmeno };
                sc.objekt = { typ: "panos" };
                panel.innerHTML = `<p class="kobka-zprava"><strong>Vězeň!</strong> V cele sedí spoutaný mladík jménem <strong>${jmeno}</strong> (${PANOSI[typ].nazev.toLowerCase()}). „Pusť mě a budu ti sloužit jako panoš!“</p>
                    <p class="kobka-pozn">Panoš: nový útok v souboji (${PANOSI[typ].utok} – ${PANOSI[typ].popis}) a +10 míst v batohu. Max. ${MAX_PANOSU} panoši.</p>
                    <div class="kobka-volby">${tl("panos-prijmout", "Osvobodit a přijmout", true)}${tl("dal", "Nechat ho být")}</div>`;
            }
        } else if (cil === "doupe") {
            panel.innerHTML = `<p class="kobka-zprava"><strong>Doupě!</strong> Ze tmy vylézá celá smečka.</p>`;
            const n = Math.min(4, 2 + Math.floor(v.hloubka / 12));
            const smecka = oslab(Array.from({ length: n }, () => novyNepritel(v.hloubka)));
            setTimeout(() => zacniSouboj(smecka), 700);
            return;
        }
        vykresliHud();
    }

    // ---------- NÁLEZY ----------
    function predmetNaMiste(c, pr, uvod = "") {
        if (pr.typ === "truhla") return truhla(uvod);
        delete v.predmety[c];
        nalez(pr.typ, pr.druh);
    }
    function nalez(co, druhKamene = null) {
        faze = "udalost";
        sc.faze = "udalost";
        if (co === "klic") {
            sc.objekt = { typ: "klic" };
            v.klice++;
            panel.innerHTML = `<p class="kobka-zprava">Na zemi leží rezavý <strong>klíč</strong>. Kdo ví, co odemyká…</p>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>`;
        } else {
            const druh = druhKamene || vahy({ zdravi: 40, sila: 20, rychlost: 20, obrana: 20 });
            sc.objekt = { typ: "kamen", barva: BARVY_KAMENU[druh], druh };
            v.kameny[druh]++;
            panel.innerHTML = `<p class="kobka-zprava">Našel/a jsi <strong>${KAMENY[druh].nazev}</strong>. ${KAMENY[druh].popis} Použiješ ho kliknutím nahoře (i v souboji, nestojí tah).</p>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>`;
        }
        vykresliHud();
    }
    // Truhla jde otevřít jen klíčem; bez klíče zůstane na místě a můžeš se pro ni vrátit
    function truhla(uvod = "") {
        faze = "udalost";
        sc.faze = "udalost";
        sc.objekt = { typ: "truhla" };
        const poklad = v.predmety?.[v.pos]?.poklad;
        panel.innerHTML = `<p class="kobka-zprava">${uvod}${poklad ? "Okovaná truhla pokladnice" : "V koutě stojí <strong>truhla</strong>"} – je zamčená. ${v.klice > 0 ? `Máš klíč (${v.klice}).` : "Nemáš klíč. Najdi ho v odbočkách nebo kup u obchodníka a vrať se."}</p>
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="otevrit" ${v.klice > 0 ? "" : "disabled"}>🗝 Odemknout klíčem</button>
                <button class="kobka-tlacitko" data-akce="dal">Nechat být</button>
            </div>`;
        vykresliHud();
    }
    function ukazKorist(vec, uvod, dalsi = "dal") {
        faze = "udalost";
        sc.objekt = { typ: "korist" };   // obrázek kořisti v chodbě (jen vzhled)
        doBatohu(vec);
        panel.innerHTML = `<p class="kobka-zprava">${uvod}</p>
            ${kartaVeci(vec)}
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vybavit-nove" data-vec="${vec.id}" data-dalsi="${dalsi}">Vybavit</button>
                <button class="kobka-tlacitko" data-akce="${dalsi}">Do batohu</button>
            </div>`;
        vykresliHud();
    }

    // ---------- OBCHODNÍK ----------
    // Stav obchodníka v rámci výpravy: cena obměny (roll) a vylepšení se zdvojnásobuje
    // a přenáší se k dalším obchodníkům až do konce výpravy.
    function stavObchodu() {
        if (!v.obchod) v.obchod = { roll: OBCHODNIK.roll, vylepseni: OBCHODNIK.vylepseni, uroven: 0 };
        return v.obchod;
    }
    // Nabídka podle úrovně obchodníka: víc věcí, vyšší kvalita, častěji relikvie
    function sestavNabidku() {
        const ur = Math.min(OBCHODNIK.maxUroven, stavObchodu().uroven);
        const nabidka = [];
        for (const k of [vahy({ zdravi: 50, sila: 17, rychlost: 16, obrana: 17 }), vahy({ zdravi: 30, sila: 24, rychlost: 23, obrana: 23 })]) {
            nabidka.push({ id: noveId(), typ: "kamen", kamen: k, cena: OBCHODNIK.ceny.kamen, nazev: KAMENY[k].nazev, popis: KAMENY[k].popis });
        }
        nabidka.push({ id: noveId(), typ: "klic", cena: OBCHODNIK.ceny.klic, nazev: "Rezavý klíč", popis: "Odemkne truhlu nebo tajné dveře." });
        for (let i = 0; i < 2 + ur; i++) {
            const vec = novaVec(v.hloubka, { bonus: 8 + ur * 8, druh: vahy({ zbran: 55, zbroj: 45 }), minUroven: Math.min(4, ur) });
            nabidka.push({ id: vec.id, typ: "vec", vec, cena: OBCHODNIK.cenaVeci(vec.uroven) });
        }
        if (Math.random() < 0.3 + ur * 0.15) {
            const vec = novaVec(v.hloubka, { druh: "relikvie" });
            nabidka.push({ id: vec.id, typ: "vec", vec, cena: OBCHODNIK.ceny.relikvie });
        }
        // Astroláb zeměměřiče (mapa) – u obchodníka vždy, za pevnou cenu
        const astrolab = { id: noveId(), druh: "relikvie", typ: "mapa", uroven: 4, vzhled: Math.floor(Math.random() * 1e9) };
        nabidka.push({ id: astrolab.id, typ: "vec", vec: astrolab, cena: OBCHODNIK.ceny.mapa, pevnaCena: true, mapa: true });
        return nabidka;
    }
    function obchodnik() {
        faze = "obchod";
        sc.faze = "udalost";
        sc.objekt = { typ: "obchodnik" };
        stavObchodu();
        // nabídka se pamatuje pro toto patro (znovuotevření obchodu ji neobmění zadarmo)
        if (!v.nabidkaObchodu || v.nabidkaObchodu.patro !== v.patro) v.nabidkaObchodu = { patro: v.patro, polozky: sestavNabidku() };
        obchod = { nabidka: v.nabidkaObchodu.polozky, zalozka: "koupit" };
        udalost("kobka-obchodnik");
        vykresliObchod();
    }
    function obmenitZbozi() {
        const st = stavObchodu();
        if (postup.zlato < st.roll) return;
        postup.zlato -= st.roll;
        st.roll *= 2;
        v.nabidkaObchodu = { patro: v.patro, polozky: sestavNabidku() };
        obchod.nabidka = v.nabidkaObchodu.polozky;
        ulozPostup(postup); ulozVypravu();
        vykresliObchod("„Tak se podívej, co mám ještě vzadu na voze…“");
    }
    function vylepsitObchodnika() {
        const st = stavObchodu();
        if (postup.zlato < st.vylepseni || st.uroven >= OBCHODNIK.maxUroven) return;
        postup.zlato -= st.vylepseni;
        st.vylepseni *= 2;
        st.uroven++;
        v.nabidkaObchodu = { patro: v.patro, polozky: sestavNabidku() };
        obchod.nabidka = v.nabidkaObchodu.polozky;
        ulozPostup(postup); ulozVypravu();
        vykresliObchod(`„Díky za investici! Teď vozím lepší zboží (úroveň ${st.uroven}).“`);
    }
    function vykresliObchod(zprava = "") {
        const vyb = vybaveneId();
        const naProdej = postup.batoh.filter(x => !vyb.has(x.id) && !x.radova);
        panel.innerHTML = `
            <p class="kobka-zprava"><strong>${OBCHODNIK.jmeno}:</strong> ${zprava || "„Á, poutník! Kup si něco, ať se tu nezdržuju.“"} <span class="kobka-zlato">${ikona("zlato", "Zlato")} ${postup.zlato}</span></p>
            <div class="kobka-zalozky">
                <button class="${obchod.zalozka === "koupit" ? "aktivni" : ""}" data-akce="obchod-zalozka" data-z="koupit">Koupit</button>
                <button class="${obchod.zalozka === "prodat" ? "aktivni" : ""}" data-akce="obchod-zalozka" data-z="prodat">Prodat (${naProdej.length})</button>
                <button data-akce="dal">Odejít ›</button>
            </div>
            ${(() => { const st = stavObchodu(); const max = st.uroven >= OBCHODNIK.maxUroven; return `<div class="kobka-obchod-sluzby">
                <button class="kobka-tlacitko" data-akce="obchod-roll" ${postup.zlato < st.roll ? "disabled" : ""} title="Obmění zboží v nabídce. Každá další obměna stojí dvakrát víc (i u dalších obchodníků).">🎲 Obměnit zboží · ${ikona("zlato", "Zlato")} ${st.roll}</button>
                <button class="kobka-tlacitko" data-akce="obchod-vylepsit" ${postup.zlato < st.vylepseni || max ? "disabled" : ""} title="Víc věcí v nabídce, lepší kvalita a častěji relikvie. Každé další vylepšení stojí dvakrát víc.">⬆ ${max ? "Obchodník je na nejvyšší úrovni" : `Vylepšit obchodníka (úr. ${st.uroven} → ${st.uroven + 1}) · ${ikona("zlato", "Zlato")} ${st.vylepseni}`}</button>
                <span class="kobka-pozn">Úroveň obchodníka: <strong>${st.uroven}</strong>/${OBCHODNIK.maxUroven}</span>
            </div>`; })()}
            <div class="kobka-obchod">
                ${obchod.zalozka === "koupit"
                    ? (obchod.nabidka.length ? obchod.nabidka.map(o => {
                        const tl = o.mapa && maMapu() ? `<button disabled>Už ho máš</button>`
                            : `<button data-akce="koupit" data-id="${o.id}" ${postup.zlato < cenaPo(o) ? "disabled" : ""}>🪙 ${cenaPo(o)}</button>`;
                        return o.typ === "vec" ? kartaVeci(o.vec, tl)
                            : `<div class="kobka-vec" style="--barva:${o.typ === "kamen" ? BARVY_KAMENU[o.kamen] : "#e0b040"}">
                                <span class="kobka-vec__ikona kobka-vec__ikona--znak" style="color:${o.typ === "kamen" ? BARVY_KAMENU[o.kamen] : "#e0b040"}">${o.typ === "kamen" ? ikona(`kamen-${o.kamen}`) : ikona("klic")}</span>
                                <div class="kobka-vec__text"><strong>${o.nazev}</strong><small>${o.popis}</small></div>
                                <div class="kobka-vec__akce">${tl}</div></div>`;
                    }).join("") : `<p class="kobka-pozn">Vykoupeno.</p>`)
                    : (naProdej.length ? naProdej.sort((a, b) => b.uroven - a.uroven).map(x =>
                        kartaVeci(x, `<button data-akce="prodat" data-vec="${x.id}">Prodat 🪙 ${OBCHODNIK.vykup(x.uroven, x.druh === "relikvie")}</button>`)).join("")
                        : `<p class="kobka-pozn">Nemáš nic na prodej (vybavené věci se neprodávají).</p>`)}
            </div>`;
        vykresliHud();
    }
    function koupit(idPolozky) {
        const o = obchod?.nabidka.find(x => x.id === idPolozky);
        if (!o || postup.zlato < cenaPo(o) || (o.mapa && maMapu())) return;
        postup.zlato -= cenaPo(o);
        // Astroláb zůstává v nabídce (dá se koupit znovu, když ho prodáš nebo spálíš)
        obchod.nabidka = o.mapa ? obchod.nabidka.map(x => x === o ? { ...o, id: noveId(), vec: { ...o.vec, id: noveId() } } : x) : obchod.nabidka.filter(x => x !== o);
        if (v.nabidkaObchodu) v.nabidkaObchodu.polozky = obchod.nabidka;
        if (o.typ === "kamen") v.kameny[o.kamen]++;
        if (o.typ === "klic") v.klice++;
        if (o.typ === "vec") doBatohu(o.vec);
        ulozPostup(postup);
        if (o.mapa) { ukazMapu = true; vykresliMapu(); }
        vykresliObchod(o.mapa ? "„Astroláb zeměměřiče! Teď už nezabloudíš – mapu máš vpravo nahoře.“" : "„Dobrá koupě!“");
    }
    // sleva u obchodníka (tiší rytíři a jejich strom)
    const cenaPo = o => o.pevnaCena ? o.cena : Math.max(1, Math.round(o.cena * (1 - Math.min(0.5, tal().sleva || 0))));
    function prodat(idVeci) {
        const vec = postup.batoh.find(x => x.id === idVeci);
        if (!vec || vec.radova || vybaveneId().has(vec.id)) return;
        postup.zlato += OBCHODNIK.vykup(vec.uroven, vec.druh === "relikvie");
        postup.batoh = postup.batoh.filter(x => x !== vec);
        ulozPostup(postup);
        vykresliObchod("„Hm, to se mi hodí.“");
    }

    // ---------- TAJNÉ DVEŘE ----------
    function tajneDvere() {
        v.klice--;
        v.hotovo.push(v.pos);
        sc.faze = "udalost"; sc.objekt = { typ: "dvere" }; sc.volby = null;
        const dvere = TAJNE_DVERE.find(d => !postup.dvere.includes(d.id));
        const vec = novaVec(v.hloubka, { bonus: 18, minUroven: 3 });
        v.poDverich = dvere;
        postup.zlato += 25;
        ukazKorist(vec, `Klíč zaskřípal a tajné dveře se otevřely. Uvnitř leží vzácné vybavení, 🪙 25${dvere ? " a <strong>tajný dárek</strong>" : ""}!`, "po-dverich");
    }
    async function poDverich() {
        const dvere = v.poDverich;
        v.poDverich = null;
        if (!dvere) return dale("Za dveřmi už nic dalšího není.");
        postup.dvere.push(dvere.id);
        ulozPostup(postup);
        udalost("kobka-tajne-dvere");
        panel.innerHTML = `<p class="kobka-zprava">Připisuji dárek na tvůj účet…</p>`;
        const vysledek = await pripisOdmenu(postup, dvere.id);
        const boss = dvere.boss && !postup.bossove.includes(dvere.boss) ? dvere.boss : null;
        v.bossZaDvermi = boss;
        panel.innerHTML = `<p class="kobka-zprava">🎁 <strong>${escapeHtml(dvere.darek)}</strong> – ${vysledek.stav === "ok" ? "připsáno na tvůj účet, ozveme se." : vysledek.stav === "prihlasit" ? "připíšeme ho po přihlášení." : "nepodařilo se připsat, zkusíme to příště."}</p>
            ${boss ? `<p class="kobka-zprava">Ze tmy za dárkem se zvedá postava v brnění…</p>` : ""}
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="${boss ? "boss-za-dvermi" : "dal"}">${boss ? "Postavit se mu" : "Pokračovat"}</button>`;
    }

    // ---------- SOUBOJ ----------
    function text(x, y, t, barva, velky = false) {
        sc.texty.push({ x: x + (Math.random() - 0.5) * 14, y, t, barva, zivot: 1.2, velky });
    }
    // Velká hláška (zuřivost, přivolání, první úder…) – lišta vlevo nahoře, nepřekrývá postavy
    function hlaska(t, barva) {
        sc.hlasky = (sc.hlasky || []).filter(h => h.t !== t);
        sc.hlasky.push({ t, barva, zivot: 2.6 });
        if (sc.hlasky.length > 3) sc.hlasky.shift();
    }
    function polohaCile(idCile) {
        if (idCile === "hrac") return { x: W / 2, y: H - 70 };
        const i = s ? s.nepratele.findIndex(n => n.id === idCile) : -1;
        const p = polohy[i];
        // čísla zásahů na těle nepřítele (ne přes jmenovku a ukazatel životů)
        return p ? { x: p.x, y: p.vrsek + Math.max(26, p.h * 0.38) } : { x: W / 2, y: 100 };
    }
    function zapis(radek) {
        log.unshift(radek);
        log = log.slice(0, 4);
    }
    const jmeno = id => id === "hrac" ? "Ty" : s?.nepratele.find(n => n.id === id)?.nazev || "?";

    function hracDoSouboje() {
        return {
            hp: v.hp, maxhp: v.maxhp, rytir: postup.rytir,
            zbran: postup.vybaveno.zbran, zbroj: postup.vybaveno.zbroj, relikvie: postup.vybaveno.relikvie,
            buff: v.buff, zivotPouzit: v.zivotPouzit, ruzePouzita: v.ruzePouzita, hloubka: v.hloubka, rad: postup.rad,
            talenty: talenty(), posledniDechPouzit: v.posledniDechPouzit, panosi: postup.panosi || []
        };
    }

    async function zacniSouboj(nepratele, moznosti = {}) {
        // boj bez daného směru (strážce, doupě…): když stojíš čelem ke zdi, otoč se do volné chodby –
        // natočení je skutečné, po boji už se nic samo nevrací
        if (!moznosti.bezOtoceni && v?.mapa && !v.anim && volnoVeSmeru(v.smer) === 0) {
            const nej = [1, 3, 2].map(d => (v.smer + d) % 4).sort((a, b) => volnoVeSmeru(b) - volnoVeSmeru(a))[0];
            if (volnoVeSmeru(nej) > 0) {
                faze = "udalost";
                return otocitSe(nej, () => zacniSouboj(nepratele, { ...moznosti, bezOtoceni: true }));
            }
        }
        faze = "souboj";
        sc.faze = "souboj"; sc.objekt = null; sc.volby = null;
        log = [];
        s = vytvorSouboj(hracDoSouboje(), nepratele, Math.random, n => novyPrivolany(n, v.hloubka), { prekvapeni: moznosti.prekvapeni });
        const tento = s;
        sc.nepratele = s.nepratele;
        cil = s.nepratele[0].id;
        const prvni = s.nepratele[0];
        zapis(prvni.boss ? `<strong>${escapeHtml(prvni.nazev)}</strong> ti zastoupil cestu!` : `Pozor! <strong>${escapeHtml(prvni.nazev)}</strong>!`);
        prvniUderCeka = moznosti.prekvapeni === "hrac";
        if (moznosti.prekvapeni === "hrac") { zapis("Zaútočil/a jsi první – <strong>první úder +50 %</strong>."); hlaska("PRVNÍ ÚDER! +50 %", "#ffd27a"); }
        // synergie zbraně a relikvie: krátké rozzáření obou rukou
        if (s.synergie?.length) { sc.synergie = 1; hlaska(`SYNERGIE: ${s.synergie.map(x => x.nazev).join(", ").toUpperCase()}`, "#f0c674"); }
        if (moznosti.prekvapeni === "nepratele") zapis("<strong>Přepadení!</strong> Nepřátelé jednají jako první.");
        if (prvni.boss) udalost("kobka-boss-souboj");
        vykresliSouboj();
        await prehraj(zacatekSouboje(s));
        aktualizujRuce();
        if (s !== tento) return;
        vykresliSouboj();
        await pauza(500);
        if (s === tento) pokracuj();
    }

    async function pokracuj() {
        const tento = s;
        while (s === tento && !s.konec) {
            await prehraj(dalsiTah(s));
            if (s !== tento || s.konec) break;
            vykresliSouboj();
            if (s.naTahu === "hrac") {
                // občas se na nepříteli objeví slabé místo (kliknutím = jistý kritický zásah)
                if (Math.random() < 0.4 + (tal().slabina || 0)) ukazSlabinu();
                return; // čekáme na hráče
            }
            await pauza(650);
            if (s !== tento) return;
            await prehraj(tahNepritele(s));
            vykresliSouboj();
            await pauza(350);
        }
        if (s === tento && s?.konec) konecSouboje();
    }

    let hracHraje = false;
    async function akceHrace(idAkce) {
        if (!s || s.naTahu !== "hrac" || hracHraje) return;
        hracHraje = true;
        slabina.hidden = true;
        const zivi = s.nepratele.filter(n => n.hp > 0);
        if (!zivi.some(n => n.id === cil)) cil = zivi[0]?.id;
        const udalosti = tahHrace(s, idAkce, cil);
        if (!udalosti.length) { hracHraje = false; return; }
        vykresliSouboj();
        await prehraj(udalosti);
        vykresliSouboj();
        await pauza(400);
        hracHraje = false;
        if (s?.konec) return konecSouboje();
        pokracuj();
    }

    function ukazSlabinu() {
        const i = s.nepratele.findIndex(n => n.hp > 0);
        const p = polohy[i];
        if (!p) return;
        slabina.style.left = `${(p.x + (Math.random() - 0.5) * p.w * 0.5) / W * 100}%`;
        slabina.style.top = `${(p.vrsek + p.h * (0.2 + Math.random() * 0.4)) / H * 100}%`;
        slabina.hidden = false;
        clearTimeout(ukazSlabinu.t);
        ukazSlabinu.t = setTimeout(() => { slabina.hidden = true; }, 1400);
    }

    // Přehraje události souboje jako animace
    async function prehraj(udalosti) {
        for (const u of udalosti) {
            if (!s) return;
            if (u.typ === "utok") {
                if (u.kdo === "hrac") {
                    sc.animUtok = 0.001;
                    sc.druhUtoku = druhUtoku(sc.zbran?.typ, u.dovednost);
                    // první úder ze zálohy: mohutnější výpad se zlatou stopou
                    sc.silaUtoku = s.bonusPrvni > 0 || prvniUderCeka ? 1.35 : 1;
                    prvniUderCeka = false;
                    zapis(`Použil/a jsi <strong>${DOVEDNOSTI[u.dovednost]?.nazev || "útok"}</strong>.`);
                } else {
                    const n = s.nepratele.find(x => x.id === u.kdo);
                    if (n) n.animUtok = 0.001;
                    zapis(`<strong>${escapeHtml(jmeno(u.kdo))}</strong> útočí.`);
                }
                await pauza(220);
            } else if (u.typ === "zasah") {
                const p = polohaCile(u.cil);
                if (u.cil === "hrac") {
                    sc.zasahHrac = 1;
                    sc.otres = 0.6;
                    // drtivý úder bosse: ruce odhodí dolů, obraz se otřese a zčervená
                    if (u.drtivy) { sc.drtivyZasah = 1; sc.otres = 1.4; sc.cervena = 1; }
                    text(p.x, p.y, `-${u.dmg}`, "#ff6b6b", true);
                    if (u.vybuch) text(p.x, p.y - 18, "VÝBUCH!", "#fb923c", true);
                } else {
                    const n = s.nepratele.find(x => x.id === u.cil);
                    if (n) n.animZasah = 1;
                    text(p.x, p.y, u.krit ? `KRITICKÝ! -${u.dmg}` : `-${u.dmg}`, u.krit ? "#fde047" : u.ohen ? "#ff8a30" : "#ffffff", u.krit);
                }
                await pauza(120);
            } else if (u.typ === "minul") {
                const p = polohaCile(u.cil);
                text(p.x, p.y, "VEDLE", "#aaaaaa");
            } else if (u.typ === "vykryto") {
                text(W / 2, H - 80, "VYKRYTO", "#9be15d", true);
            } else if (u.typ === "dot") {
                const p = polohaCile(u.cil);
                text(p.x, p.y + 12, `-${u.dmg}`, u.druh === "otrava" ? "#84cc16" : "#ef4444");
                if (u.cil === "hrac") sc.zasahHrac = 0.5;
                await pauza(250);
            } else if (u.typ === "efekt") {
                const p = polohaCile(u.cil);
                text(p.x, p.y - 14, u.text, "#c084fc");
                if (u.cil === "hrac") zapis(`Trpíš: <strong>${u.text.toLowerCase()}</strong>.`);
            } else if (u.typ === "smrt") {
                const n = s.nepratele.find(x => x.id === u.kdo);
                if (n) n.animSmrt = 1;
                zapis(`<strong>${escapeHtml(n?.nazev || "")}</strong> padl/a.`);
            } else if (u.typ === "vybuch") {
                sc.otres = 1;
            } else if (u.typ === "leceni") {
                sc.leceni = 1;
                text(W / 2 - 60, H - 80, `+${u.dmg}`, "#4ade80", true);
            } else if (u.typ === "relikvie") {
                sc.animRelikvie = 1;
                zapis(`Použil/a jsi relikvii: <strong>${RELIKVIE[u.relikvie].aktivni}</strong>.`);
                await pauza(300);
            } else if (u.typ === "postoj") {
                hlaska(DOVEDNOSTI[u.dovednost].nazev.toUpperCase(), "#e0b040");
                await pauza(260);
                zapis(`Použil/a jsi <strong>${DOVEDNOSTI[u.dovednost].nazev}</strong>.`);
            } else if (u.typ === "text") {
                hlaska(u.text, "#e0b040");
            } else if (u.typ === "faze") {
                // fáze bosse: zuřivost / poslední vzdor / nabíjení drtivého úderu
                hlaska(u.text, "#ff6a3a");
                zapis(u.zapis);
                sc.otres = Math.max(sc.otres || 0, 0.6);
                await pauza(600);
            } else if (u.typ === "omracen") {
                const p = polohaCile(u.kdo);
                text(p.x, p.y, "OMRÁČEN", "#c084fc");
                zapis(`<strong>${escapeHtml(jmeno(u.kdo))}</strong> je omráčený/á a vynechává tah.`);
                await pauza(400);
            } else if (u.typ === "fenix") {
                hlaska("FÉNIXOVO PÍRKO!", "#f472b6");
                zapis("Fénixovo pírko tě vrátilo do boje!");
                sc.leceni = 1;
            } else if (u.typ === "rozbiti") {
                text(W - 90, H - 90, "ZBRAŇ POŠKOZENA!", "#f97316", true);
                zapis(`Tvá zbraň je poškozená: teď je to <strong>${escapeHtml(nazevVeci(postup.vybaveno.zbran))}</strong>.`);
                ulozPostup(postup);
            } else if (u.typ === "klon") {
                text(W / 2 + 60, 60, "KLON!", "#c084fc", true);
                zapis("Nepřítel se rozdvojil!");
            } else if (u.typ === "kradez") {
                hlaska("UKRADENO!", "#fbbf24");
                zapis(`<strong>${escapeHtml(jmeno(u.kdo))}</strong> ti ukradl/a <strong>${escapeHtml(nazevVeci(u.vec))}</strong>! Poraz ho/ji a získáš ji zpět.`);
                aktualizujRuce();
            } else if (u.typ === "privolani") {
                const n = s.nepratele.find(x => x.id === u.novy);
                hlaska("PŘIVOLÁNÍ!", "#c084fc");
                zapis(`<strong>${escapeHtml(jmeno(u.kdo))}</strong> si přivolal/a pomoc: <strong>${escapeHtml(n?.nazev || "")}</strong>.`);
                if (n) n.animZasah = 1;
                await pauza(450);
            } else if (u.typ === "panos") {
                sc.animUtok = 0.001;
                sc.druhUtoku = null; sc.silaUtoku = 1;
                zapis(`Panoš <strong>${escapeHtml(u.jmeno)}</strong>: ${escapeHtml(u.utok)}.`);
                text(W / 2, H - 100, u.utok.toUpperCase(), "#8fd3ff", true);
                await pauza(250);
            } else if (u.typ === "tah") {
                for (const n of s.nepratele) n.naTahu = n.id === u.kdo;
            }
            vykresliHud();
        }
    }

    function vykresliSouboj() {
        if (!s) return;
        const naTahuHrac = s.naTahu === "hrac" && !hracHraje;
        const zivi = s.nepratele.filter(n => n.hp > 0);
        if (!zivi.some(n => n.id === cil)) cil = zivi[0]?.id;
        for (const n of s.nepratele) n.vybrany = n.id === cil;
        const akce = dostupneAkce(s);
        const st = statyHrace(s);
        const cilovy = s.nepratele.find(n => n.id === cil);
        // pořadí tahů
        const fronta = [s.naTahu, ...s.fronta].filter(Boolean);
        poradi.innerHTML = `<small>Pořadí</small>` + fronta.slice(0, 6).map((k, i) => `<span class="${i === 0 ? "na-tahu" : ""} ${k === "hrac" ? "hrac" : ""}">${escapeHtml(k === "hrac" ? "Ty" : jmeno(k))}</span>`).join("");
        poradi.hidden = false;
        panel.innerHTML = `
            <div class="kobka-boj">
                <div class="kobka-boj__nepratele">
                    ${zivi.map(n => `
                        <button class="kobka-nepritel ${n.id === cil ? "vybrany" : ""}" data-akce="cil" data-cil="${n.id}">
                            <span class="kobka-nepritel__jmeno">${escapeHtml(n.nazev)}${n.omracen ? " 💫" : ""}${n.dot.krvaceni ? " 🩸" : ""}</span>
                            <span class="kobka-zivoty kobka-zivoty--nepritel"><i style="width:${n.hp / n.maxhp * 100}%"></i><span>${Math.ceil(n.hp)} / ${n.maxhp}</span></span>
                            ${n.schopnosti.length ? `<span class="kobka-schopnosti">${n.schopnosti.map(x => `<b class="${SCHOPNOSTI[x].pokrocila ? "pokrocila" : ""}">${SCHOPNOSTI[x].nazev}</b>`).join("")}</span>` : ""}
                        </button>`).join("")}
                </div>
                <div class="kobka-boj__akce">
                    ${(() => { const c = s.nepratele.find(n => n.id === cil && n.hp > 0); return c ? `<p class="kobka-boj__cil">Cíl: <strong>${escapeHtml(c.nazev)}</strong>${c.schopnosti.length ? ` · ${c.schopnosti.map(x => SCHOPNOSTI[x].nazev).join(", ")}` : ""}</p>` : ""; })()}
                    <p class="kobka-boj__kdo">${naTahuHrac ? `<strong>Tvůj tah</strong>${zivi.length > 1 ? " · cíl vyber kliknutím na nepřítele" : ""}` : (s.naTahu && s.naTahu !== "hrac" ? `Na tahu: <strong>${escapeHtml(jmeno(s.naTahu))}</strong>` : "Chvilku…")}</p>
                    <div class="kobka-dovednosti">
                        ${akce.map((a, i) => {
                            const vypnuto = !naTahuHrac || a.pouzito;
                            const detail = a.typ === "utok" || a.typ === "panos"
                                ? `${a.dmg[0]}–${a.dmg[1]} · ${Math.max(5, Math.min(98, a.presnost - (a.cil === "vsichni" ? 0 : cilovy?.uhyb || 0)))} %${a.cil === "vsichni" ? " · všichni" : ""}`
                                : a.typ === "postoj" ? "postoj" : a.pouzito ? "použito" : "relikvie · 1× za souboj";
                            return `<button class="kobka-dovednost kobka-dovednost--${a.typ}" data-akce="dovednost" data-id="${a.id}" ${vypnuto ? "disabled" : ""} title="${escapeHtml(a.popis)}">
                                <kbd>${i + 1}</kbd><strong>${escapeHtml(a.nazev)}</strong><small>${detail}</small></button>`;
                        }).join("")}
                    </div>
                    <p class="kobka-pozn">${!s.hrac.zbran ? "Bojuješ holýma rukama – vybav si zbraň v batohu (mezi souboji)." : st.zdatnost > 1.05 ? `Zbraň ti sedí (+${Math.round((st.zdatnost - 1) * 100)} % poškození).` : st.zdatnost < 0.95 ? `Zbraň ti nesedí (−${Math.round((1 - st.zdatnost) * 100)} % poškození).` : ""}</p>
                </div>
                <div class="kobka-boj__log">${log.map(r => `<p>${r}</p>`).join("")}</div>
            </div>`;
        vykresliHud();
    }

    async function konecSouboje() {
        if (!s) return;
        slabina.hidden = true;
        poradi.hidden = true;
        const vysledek = s.konec;
        const nepratele = s.nepratele;
        const ukradeno = s.ukradeno;
        v.hp = s.hrac.hp;
        v.zivotPouzit = s.hrac.zivotPouzit;
        v.ruzePouzita = s.hrac.ruzePouzita;
        v.posledniDechPouzit = s.hrac.posledniDechPouzit;
        s = null;
        aktualizujRuce();
        if (vysledek === "prohra") return prohra(nepratele, ukradeno);
        faze = "udalost";
        await pauza(500);
        const hlavni = nepratele[0];
        const mince = postup.vybaveno.relikvie.find(r => r.typ === "zlato");
        const zlato = Math.round(nepratele.filter(n => !n.klon && !n.uprchl).reduce((a, n) => a + (n.zlato || 0), 0)
            * (1 + (tal().zlato || 0) + (mince ? 0.4 * silaRelikvie(mince, tal().relikvie || 0) : 0)));
        postup.zlato += zlato;
        v.trofeje += nepratele.filter(n => !n.klon && !n.privolany).length;
        const zaJednoho = n => n.uprchl || n.klon ? 0 : n.strazce ? XP.zaStrazce + XP.zaNepritele(v.hloubka) : n.boss ? XP.zaBosse : XP.zaNepritele(v.hloubka) * (XP.nasobek[n.varianta] ?? 1);
        const ziskaneXp = nepratele.reduce((a, n) => a + zaJednoho(n), 0) * (1 + (tal().xp || 0));
        const novaUroven = pridejXp(ziskaneXp);
        hlaska(`+${Math.round(ziskaneXp)} XP`, "#8fd3ff");
        if (novaUroven) {
            hlaska(`ÚROVEŇ ${uroven()}!`, "#fde047");
            setTimeout(() => panel.insertAdjacentHTML("afterbegin", `<p class="kobka-zprava kobka-zprava--uroven">⭐ Nová úroveň ${uroven()}! Bod do stromu dovedností utratíš v táboře (nebo hned v batohu).</p>`), 50);
        }
        sc.nepratele = null;
        ulozPostup(postup);
        vykresliHud();
        const vraceni = ukradeno ? `<p class="kobka-zprava">Získal/a jsi zpět: <strong>${escapeHtml(nazevVeci(ukradeno))}</strong>.</p>` : "";
        if (hlavni.strazce) {
            v.strazcePorazen = true;
            return ukazKorist(novaVec(v.hloubka, { bonus: 10 }), `${vraceni}☠ <strong>${escapeHtml(hlavni.nazev)}</strong> padl! Schody dolů jsou volné. +🪙 ${zlato}. Strážce u sebe měl:`);
        }
        if (hlavni.boss) { v.strazcePorazen = true; return vyhraNadBossem(hlavni, vraceni, zlato); }
        if (v.pokladStraz) {
            v.pokladStraz = false;
            v.predmety = v.predmety || {};
            v.predmety[v.pos] = { typ: "truhla", poklad: true };
            if (!v.hotovo.includes(v.pos)) v.hotovo.push(v.pos);
            return truhla(`${vraceni}Stráž padla (+🪙 ${zlato}). `);
        }
        if (Math.random() < SANCE_KORISTI) {
            return ukazKorist(novaVec(v.hloubka), `${vraceni}<strong>${escapeHtml(hlavni.nazev)}</strong> padl/a. +🪙 ${zlato}. Něco upustil/a:`);
        }
        dale(`${vraceni ? "Ukradená věc je zpět. " : ""}${nepratele.filter(n => !n.klon).length > 1 ? "Skupina je poražena" : `<strong>${escapeHtml(hlavni.nazev)}</strong> je poražen/a`}. +${nepratele.filter(n => !n.klon).length} 🏆, +🪙 ${zlato}.`);
    }

    async function vyhraNadBossem(boss, vraceni, zlato) {
        faze = "odmena";
        sc.faze = "udalost";
        const poprve = !postup.bossove.includes(boss.boss);
        if (poprve) postup.bossove.push(boss.boss);
        ulozPostup(postup);
        udalost("kobka-boss-porazen");
        const vec = novaVec(v.hloubka, { bonus: 30, druh: vahy({ zbran: 45, zbroj: 35, relikvie: 20 }), minUroven: Math.random() < 0.35 ? 5 : 4 });
        doBatohu(vec);
        let odmenaHtml = `<p class="kobka-pozn">Odměnu do obchodu už jsi za tohoto bosse dostal/a dřív.</p>`;
        if (poprve) {
            panel.innerHTML = `<p class="kobka-zprava">☠ <strong>${escapeHtml(boss.nazev)}</strong> je poražen/a! Připisuji odměnu…</p>`;
            const vysledek = await pripisOdmenu(postup, boss.boss);
            const o = vysledek.odmena;
            odmenaHtml = vysledek.stav === "ok"
                ? (o.typ === "sleva" ? `<div class="kobka-kod"><span>Sleva ${o.procent} % do obchodu VONDRLANDS</span><code>${o.kod}</code><small>Kód zadej v košíku. Najdeš ho i v Můj účet.</small></div>`
                    : `<div class="kobka-kod"><span>${escapeHtml(o.nazev)}</span><small>Připsáno na tvůj účet, ozveme se ti.</small></div>`)
                : vysledek.stav === "prihlasit"
                    ? `<div class="kobka-kod"><span>${o.typ === "sleva" ? `Sleva ${o.procent} %` : escapeHtml(o.nazev)}</span><small><a href="prihlaseni.html?zpet=111-ukolu.html">Přihlas se</a> a otevři hru znovu – odměnu ti připíšeme.</small></div>`
                    : `<div class="kobka-kod"><span>Odměnu se nepodařilo připsat.</span><small>Zkusíme to znovu při dalším otevření hry.</small></div>`;
        }
        panel.innerHTML = `${vraceni}<p class="kobka-zprava">☠ <strong>${escapeHtml(boss.nazev)}</strong> je poražen/a! +🪙 ${zlato}${boss.finale ? "" : " · schody dolů jsou volné"}</p>
            ${odmenaHtml}
            ${kartaVeci(vec)}
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vybavit-nove" data-vec="${vec.id}" data-dalsi="dal">Vybavit a pokračovat</button>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>
            </div>`;
        if (boss.finale) konecHry();
    }

    function prohra(nepratele, ukradeno) {
        if (ukradeno) {
            postup.batoh = postup.batoh.filter(x => x.id !== ukradeno.id);
            if (postup.vybaveno.zbran?.id === ukradeno.id) postup.vybaveno.zbran = null;
            postup.vybaveno.relikvie = postup.vybaveno.relikvie.filter(r => r.id !== ukradeno.id);
        }
        const ztraty = `${v.klice} klíčů, ${Object.values(v.kameny).reduce((a, n) => a + n, 0)} kamenů a ${v.trofeje} trofejí`;
        postup.vyprava = null;
        ulozPostup(postup);
        udalost("kobka-smrt");
        faze = "smrt";
        sc.faze = "smrt";
        v.hp = 0;
        vykresliHud();
        panel.innerHTML = `<p class="kobka-zprava kobka-zprava--smrt">Padl/a jsi v ${v.patro}. patře z ${POSLEDNI_PATRO}. Zabil/a tě: <strong>${escapeHtml(nepratele[0].nazev)}</strong>.</p>
            <p class="kobka-zprava">Ztrácíš ${ztraty}. Vybavení a zlato ti zůstávají${ukradeno ? ", kromě ukradené věci" : ""}.</p>
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="tabor">Zpět do tábora</button>`;
    }

    function pouzijKamen(druh) {
        if (!v || !v.kameny[druh] || faze === "smrt") return;
        v.kameny[druh]--;
        if (druh === "zdravi") {
            const plus = Math.round(v.maxhp * 0.4);
            if (s) s.hrac.hp = Math.min(v.maxhp, s.hrac.hp + plus);
            else v.hp = Math.min(v.maxhp, v.hp + plus);
            sc.leceni = 1;
            text(W / 2 - 60, H - 80, `+${plus}`, "#4ade80", true);
        } else {
            v.buff[druh]++;
            text(W / 2, H - 90, KAMENY[druh].nazev.toUpperCase(), BARVY_KAMENU[druh], true);
        }
        if (s) vykresliSouboj();
        else vykresliHud();
    }

    // snímek obrazovky pro animaci otočení
    let snimek = null;
    const pomocne = document.createElement("canvas");
    function sejmiSnimek() {
        snimek ||= document.createElement("canvas");
        snimek.width = platno.width; snimek.height = platno.height;
        snimek.getContext("2d").drawImage(platno, 0, 0);
    }

    // ---------- SMYČKA ----------
    function smycka(cas) {
        if (!bezi) return;
        if (koren.dataset.faze !== faze) koren.dataset.faze = faze;   // CSS podle fáze (průzkum, souboj…)
        const dt = Math.min(0.05, (cas - posledni) / 1000 || 0);
        posledni = cas;
        // animace kroku a otočení
        if (v?.anim && !pozastaveno) {
            const delka = v.anim.typ === "krok" ? 0.5 : v.anim.typ === "zpet" ? 0.45 : 0.3;
            v.anim.t += dt / delka;
            if (v.anim.t >= 1) dokonciAnimaci();
        }
        sc.pohled = sestavPohled();
        if (sc.pohled) sc.posun = sc.pohled.posun;
        sc.odbocky = null; sc.rovne = null;
        if (sc.animUtok > 0) { sc.animUtok += dt * 3; if (sc.animUtok >= 1) sc.animUtok = 0; }
        for (const k of ["animRelikvie", "zasahHrac", "leceni", "otres"]) if (sc[k] > 0) sc[k] = Math.max(0, sc[k] - dt * 2.5);
        // postoje rukou plynule dobíhají k cíli (Kryt, Úskok, Pokřik platí, dokud trvá jejich účinek)
        const cilPozy = { pozaKryt: s?.ef?.kryt ? 1 : 0, pozaUskok: s?.ef?.uskok ? 1 : 0, pozaPokrik: s?.ef?.pokrik > 0 && faze === "souboj" ? 0.6 : 0 };
        if (faze !== "souboj") cilPozy.pozaKryt = cilPozy.pozaUskok = 0;
        for (const [k, cil] of Object.entries(cilPozy)) sc[k] = (sc[k] || 0) + (cil - (sc[k] || 0)) * Math.min(1, dt * 7);
        for (const [k, rychl] of [["drtivyZasah", 0.9], ["lekl", 1.6], ["synergie", 0.8], ["cervena", 1.5]]) if (sc[k] > 0) sc[k] = Math.max(0, sc[k] - dt * rychl);
        for (const n of sc.nepratele || []) {
            if (n.animUtok > 0) { n.animUtok += dt * 3; if (n.animUtok >= 1) n.animUtok = 0; }
            if (n.animZasah > 0) n.animZasah = Math.max(0, n.animZasah - dt * 4);
            if (n.hp <= 0 && n.animSmrt > 0) n.animSmrt = Math.max(0, n.animSmrt - dt * 1.5);
        }
        for (const t of sc.texty) { t.zivot -= dt; t.y -= dt * 12; }
        if (sc.hlasky?.length) { for (const h of sc.hlasky) h.zivot -= dt; sc.hlasky = sc.hlasky.filter(h => h.zivot > 0); }
        sc.texty = sc.texty.filter(t => t.zivot > 0);
        polohy = kresliScenu(g, sc, cas);
        // otočení: starý pohled odjede stranou a nový přijede z druhé strany (ve 3D se otáčí kamera)
        if (v?.anim && v.anim.typ !== "krok" && snimek && !je3D()) {
            const t = hladce(Math.min(1, v.anim.t));
            const sirka = platno.width;
            pomocne.width = sirka; pomocne.height = platno.height;
            pomocne.getContext("2d").drawImage(platno, 0, 0);
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.fillStyle = "#000";
            g.fillRect(0, 0, sirka, platno.height);
            if (v.anim.typ === "zpet") {
                g.globalAlpha = 1 - t; g.drawImage(snimek, -t * sirka * 0.15, 0, sirka * (1 + t * 0.3), platno.height);
                g.globalAlpha = t; g.drawImage(pomocne, 0, 0);
                g.globalAlpha = 1;
            } else {
                const d = v.anim.d;
                g.drawImage(snimek, -d * t * sirka, 0);
                g.drawImage(pomocne, d * (1 - t) * sirka, 0);
            }
        }
        rafId = requestAnimationFrame(smycka);
    }

    // ---------- OVLÁDÁNÍ ----------
    koren.addEventListener("click", e => {
        const t = e.target.closest("[data-akce]");
        if (!t || t.disabled) return;
        const a = t.dataset.akce;
        if (a === "rytir") return zvolRytire(t.dataset.rytir);
        if (a === "rad") return zvolRad(t.dataset.rad);
        if (a === "menu") { if (faze === "souboj") return; return otevriMenu(); }
        if (a === "lore") return otevriLore();
        if (a === "menu-ulozit") return otevriMenu(ulozDoSlotu() ? "Hra je uložená." : `Máš plno (max. ${MAX_SLOTU} uložených her). Nějakou smaž.`);
        if (a === "menu-nova") {
            if (!t.dataset.potvrzeno) { t.dataset.potvrzeno = "1"; t.textContent = v ? "Opravdu? Výprava skončí" : "Opravdu? (současná hra se uloží)"; return; }
            return novaHra();
        }
        if (a === "menu-nacist") {
            if (v && !t.dataset.potvrzeno) { t.dataset.potvrzeno = "1"; t.textContent = "Výprava skončí – načíst?"; return; }
            return nactiSlot(t.dataset.slot);
        }
        if (a === "menu-smazat") {
            if (!t.dataset.potvrzeno) { t.dataset.potvrzeno = "1"; t.textContent = "Smazat?"; return; }
            postup.sloty = (postup.sloty || []).filter(x => x.id !== t.dataset.slot);
            if (postup.aktivniSlot === t.dataset.slot) postup.aktivniSlot = null;
            ulozPostup(postup);
            return otevriMenu("Uložená hra je smazaná.");
        }
        if (a === "setkani-pomoct") return setkaniPomoct();
        if (a === "setkani-prisaha") return setkaniPrisaha();
        if (a === "zmenit-rytire") return vyberRytire(true);
        if (a === "vstoupit") return vstoupit(Number(t.dataset.patro) || 1);
        if (a === "pokracovat") return pokracovatVeVyprave();
        if (a === "tabor") return tabor();
        if (a === "batoh") return otevriBatoh();
        if (a === "strom") return otevriStrom();
        if (a === "naucit") return naucit(t.dataset.uzel);
        if (a === "spalit") {
            const vec = postup.batoh.find(x => x.id === t.dataset.vec);
            if (!vec || vec.radova || vybaveneId().has(vec.id) || faze === "souboj") return;
            // první klik jen potvrzuje, druhý spálí
            if (!t.dataset.potvrzeno) { t.dataset.potvrzeno = "1"; t.textContent = "Spálit?"; t.classList.add("potvrdit"); return; }
            postup.batoh = postup.batoh.filter(x => x !== vec);
            ulozPostup(postup);
            return otevriBatoh();
        }
        if (a === "zavrit-batoh") return zavriBatoh();
        if (a === "dal") return dale();
        if (a === "finale-boj") return zacniSouboj([novyOdraz()]);
        if (a === "panos-prijmout" && v?.novyPanos) {
            postup.panosi = [...(postup.panosi || []), v.novyPanos].slice(0, MAX_PANOSU);
            const p = v.novyPanos;
            v.novyPanos = null;
            ulozPostup(postup);
            udalost("kobka-panos");
            return dale(`<strong>${p.jmeno}</strong> je teď tvůj panoš! Nový útok: <strong>${PANOSI[p.typ].utok}</strong>, batoh +10 míst.`);
        }
        if (a === "poklad-zpet") { v.pokladStraz = false; return dale("Necháváš truhlu truhlou."); }
        if (a === "poklad-boj") return zacniSouboj(oslab([novyNepritel(v.hloubka + 2), novyNepritel(v.hloubka + 2), novyNepritel(v.hloubka)]));
        if (a === "oltar-zivot" || a === "oltar-sila" || a === "oltar-obrana") {
            if (a === "oltar-zivot") v.hp = v.maxhp;
            if (a === "oltar-sila") v.kameny.sila++;
            if (a === "oltar-obrana") v.kameny.obrana++;
            vykresliHud();
            return dale("Oltář pohasl. Vracíš se na hlavní cestu…");
        }
        if (a === "krok") return krok();
        if (a === "otoc") return otoc(Number(t.dataset.d));
        if (a === "strazce-boj") {
            const boss = bossPatra(v.patro);
            return zacniSouboj([boss ? novyBoss(boss.id, v.hloubka, postup.bossove.length) : novyStrazce(v.patro, v.hloubka)]);
        }
        if (a === "schody") return schody();
        if (a === "obchod-otevrit") return obchodnik();
        if (a === "tajne-odemknout") { if (v.klice > 0) return tajneDvere(); return; }
        if (a === "mapa") { ukazMapu = !ukazMapu; return vykresliMapu(); }
        if (a === "otevrit") {
            const pr = v.predmety?.[v.pos];
            if (!pr || pr.typ !== "truhla" || v.klice <= 0) return;
            v.klice--;
            delete v.predmety[v.pos];
            if (pr.poklad) {
                const zlato = 30 + Math.round(Math.random() * 25 + v.hloubka * 1.5);
                postup.zlato += zlato;
                return ukazKorist(novaVec(v.hloubka, { bonus: 18, minUroven: 2 }), `Klíč cvakl a víko pokladnice se zvedá: 🪙 ${zlato} a:`);
            }
            const zlato = 8 + Math.round(Math.random() * 12 + v.hloubka * 0.6);
            postup.zlato += zlato;
            return ukazKorist(novaVec(v.hloubka, { bonus: 8 }), `Klíč cvakl. V truhle je 🪙 ${zlato} a:`);
        }
        if (a === "zautocit") { const n = soused(v.mapa, v.pos, v.smer); if (faze === "pruzkum" && v.skupiny?.[n]) utokNaSkupinu(n); return; }
        if (a === "po-dverich") return poDverich();
        if (a === "boss-za-dvermi") return zacniSouboj([novyBoss(v.bossZaDvermi, v.hloubka, postup.bossove.length)]);
        if (a === "kamen") return pouzijKamen(t.dataset.kamen);
        if (a === "cil") { cil = t.dataset.cil; return vykresliSouboj(); }
        if (a === "dovednost") return akceHrace(t.dataset.id);
        if (a === "obchod-zalozka") { obchod.zalozka = t.dataset.z; return vykresliObchod(); }
        if (a === "koupit") return koupit(t.dataset.id);
        if (a === "obchod-roll") return obmenitZbozi();
        if (a === "obchod-vylepsit") return vylepsitObchodnika();
        if (a === "prodat") return prodat(t.dataset.vec);
        if (a === "vybavit" || a === "vybavit-nove") {
            const vec = postup.batoh.find(x => x.id === t.dataset.vec);
            if (vec) {
                const uzMa = vybaveneId().has(vec.id);
                if (a === "vybavit" || !uzMa) prepniVybaveni(vec);
            }
            if (a === "vybavit") return otevriBatoh();
            if (t.dataset.dalsi === "po-dverich") return poDverich();
            if (t.dataset.dalsi === "tabor") return tabor("🏆 Kobka VONDRLANDS je dohraná. Gratulujeme!");
            return dale("Nové vybavení na sobě.");
        }
        if (a === "zahodit") {
            postup.batoh = postup.batoh.filter(x => x.id !== t.dataset.vec);
            ulozPostup(postup);
            return otevriBatoh();
        }
    });
    // klik na nepřítele ve scéně = výběr cíle (i na jeho jméno a ukazatel životů nad ním)
    function nepritelNaMiste(e) {
        if (!s) return -1;
        const r = platno.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
        let nej = -1;
        s.nepratele.forEach((n, i) => {
            const p = polohy[i];
            if (!p || n.hp <= 0) return;
            if (Math.abs(x - p.x) < Math.max(p.w / 2, 18) && y > p.vrsek - 24 && y < p.vrsek + p.h) {
                if (nej < 0 || p.h > polohy[nej].h) nej = i;   // přednější (větší) má přednost
            }
        });
        return nej;
    }
    platno.addEventListener("click", e => {
        const i = nepritelNaMiste(e);
        if (i >= 0) { cil = s.nepratele[i].id; vykresliSouboj(); }
    });
    platno.addEventListener("mousemove", e => {
        const i = nepritelNaMiste(e);
        sc.najeto = i;
        platno.style.cursor = i >= 0 ? "pointer" : "";
    });
    platno.addEventListener("mouseleave", () => { sc.najeto = -1; platno.style.cursor = ""; });
    slabina.addEventListener("pointerdown", e => {
        e.preventDefault();
        if (!s) return;
        s.ef.slabina = true;
        slabina.hidden = true;
        text(W / 2, 70, "✦", "#fde047", true);
    });
    // klávesy: 1–6 dovednosti / cesty, B batoh
    document.addEventListener("keydown", e => {
        if (!bezi || e.target.closest?.("input, textarea")) return;
        if ((e.key === "m" || e.key === "M") && faze !== "souboj" && postup) {
            if (!modal.hidden) return zavriBatoh();
            return otevriMenu();
        }
        if (e.key === "b" || e.key === "B") {
            if (!modal.hidden) return zavriBatoh();
            if (postup?.rytir && faze !== "vyber-rytire") return otevriBatoh();
            return;
        }
        if (faze === "pruzkum" && modal.hidden && v?.anim) {
            // během kroku / otáčení si klávesu zapamatuj – provede se hned po dokončení animace
            const k = { w: "w", arrowup: "w", a: "a", arrowleft: "a", d: "d", arrowright: "d", s: "s", arrowdown: "s" }[e.key.toLowerCase()];
            if (k) { e.preventDefault(); dalsiPohyb = k; return; }
        }
        if (faze === "pruzkum" && modal.hidden) {
            const k = e.key.toLowerCase();
            if (k === "w" || k === "arrowup") { e.preventDefault(); return krok(); }
            if (k === "a" || k === "arrowleft") { e.preventDefault(); return otoc(-1); }
            if (k === "d" || k === "arrowright") { e.preventDefault(); return otoc(1); }
            if (k === "s" || k === "arrowdown") { e.preventDefault(); return otoc(2); }
        }
        if ((e.key === "k" || e.key === "K") && v?.mapa) {
            if (!maMapu()) { text(W / 2, 60, "BEZ ASTROLÁBU NEMÁŠ MAPU", "#e0b040"); return; }
            ukazMapu = !ukazMapu; return vykresliMapu();
        }
        const n = Number(e.key);
        if (!n) return;
        if (faze === "souboj") panel.querySelectorAll("[data-akce='dovednost']")[n - 1]?.click();
    });

    return {
        async start() {
            bezi = true;
            posledni = performance.now();
            rafId = requestAnimationFrame(smycka);
            if (!postup) {
                panel.innerHTML = `<p class="kobka-zprava">Načítám tvůj postup…</p>`;
                postup = await nactiPostup();
                propoj();
                const pripsane = await vyzvedniNevyzvednute(postup);
                aktualizujRuce();
                if (!postup.rytir) { postup.cekaVyberRadu = postup.odemceneRady.length > 1; return vyberRytire(); }
                if (postup.vyprava?.mapa) return pokracovatVeVyprave(pripsane.length ? `Připsali jsme ti ${pripsane.length} odměn(y). Pokračuješ tam, kde jsi skončil/a.` : "Pokračuješ tam, kde jsi skončil/a.");
                return tabor(pripsane.length ? `Připsali jsme ti ${pripsane.length} odměn(y) z minulé hry bez přihlášení.` : "");
            }
        },
        stop() {
            bezi = false;
            cancelAnimationFrame(rafId);
            slabina.hidden = true;
        },
        // Jen pro testy na localhostu
        _test: {
            get postup() { return postup; }, get v() { return v; }, get sc() { return sc; }, get s() { return s; }, get faze() { return faze; },
            zacniSouboj, vstoupit, tabor, tajneDvere, obchodnik, otevriBatoh, mistoUdalost, finale, schody, otevriStrom, krok, otoc, pruzkum, vstupDoBunky,
            novyBoss: (id, h = 20) => novyBoss(id, h, postup.bossove.length), novyNepritel: h => novyNepritel(h ?? v.hloubka)
        }
    };
}
