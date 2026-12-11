// ==========================================
// KOBKA VONDRLANDS – herní logika
//
// Hráč jde kobkou sám, rozhoduje jen na křižovatkách (2–3 cesty).
// Po cestě: nepřátelé, truhly, klíče, kameny, tajné dveře a bossové.
// Souboj běží sám podle vybavení (rychlejší zbraň = víc úderů za sebou).
// Při smrti zůstává vybavení, ztrácí se klíče, kameny a trofeje.
// ==========================================

import {
    HRAC, UROVNE, ZBRANE, ZBROJE, RELIKVIE, MAX_RELIKVII, KAMENY, SCHOPNOSTI, ZAKLADNI, POKROCILE,
    NEPRATELE, VARIANTY, BOSSOVE, TAJNE_DVERE, UDALOSTI, DELKA_USEKU, SANCE_TAJNYCH_DVERI, SANCE_KORISTI,
    NEPRATELE_RYCHLOST, NEPRATELE_SILA
} from "./data.js";
import { kresli, kresliChodbu, rohy, koruna, BARVY_KAMENU } from "./sprity.js";
import { nactiPostup, ulozPostup, pripisOdmenu, vyzvedniNevyzvednute, jePrihlaseny } from "./ulozeni.js";
import { escapeHtml, udalost } from "../utils.js";

const W = 320, H = 180;
const nahoda = (a, b) => a + Math.random() * (b - a);
const vyber = pole => pole[Math.floor(Math.random() * pole.length)];
const vahy = mapa => {
    const celkem = Object.values(mapa).reduce((s, v) => s + v, 0);
    let r = Math.random() * celkem;
    for (const [k, v] of Object.entries(mapa)) if ((r -= v) < 0) return k;
    return Object.keys(mapa)[0];
};
const id = () => Math.random().toString(36).slice(2, 10);

export function vytvorKobku(koren, { zavrit }) {
    koren.innerHTML = `
        <div class="kobka__hud" data-hud></div>
        <div class="kobka__scena">
            <canvas class="kobka__platno" data-platno width="${W}" height="${H}"></canvas>
            <button class="kobka__slabina" data-slabina hidden aria-label="Slabé místo"></button>
        </div>
        <div class="kobka__panel" data-panel aria-live="polite"></div>`;
    const platno = koren.querySelector("[data-platno]");
    const g = platno.getContext("2d");
    const hud = koren.querySelector("[data-hud]");
    const panel = koren.querySelector("[data-panel]");
    const slabina = koren.querySelector("[data-slabina]");

    let postup = null;
    let v = null;            // aktuální výprava
    let faze = "nacitani";
    let souboj = null;
    let scena = { posun: 0, objekt: null, texty: [], otres: 0 };
    let bezi = false, posledni = 0, rafId = 0;
    let casChuze = 0;

    // ---------- VYBAVENÍ ----------
    function nazevVeci(vec) {
        const u = UROVNE[vec.uroven];
        const zaklad = vec.druh === "zbran" ? ZBRANE[vec.typ].nazev : vec.druh === "zbroj" ? ZBROJE[vec.typ].nazev : RELIKVIE[vec.typ].nazev;
        return vec.druh === "relikvie" ? zaklad : `${u.nazev} ${zaklad.toLowerCase()}`;
    }
    function popisVeci(vec) {
        const u = UROVNE[vec.uroven];
        if (vec.druh === "zbran") {
            const z = ZBRANE[vec.typ];
            return `Poškození ${Math.round(z.dmg * u.nasobek)} · ${z.rychlost.toFixed(2)} úderu/s`;
        }
        if (vec.druh === "zbroj") {
            const z = ZBROJE[vec.typ];
            return `Obrana ${Math.round(z.obrana * u.nasobek)} · rychlost útoku ${Math.round(z.rychlost * 100)} %`;
        }
        return RELIKVIE[vec.typ].popis;
    }
    const barvaVeci = vec => vec.druh === "relikvie" ? "#f472b6" : UROVNE[vec.uroven].barva;
    function vecHtml(vec, tlacitka = "") {
        return `<div class="kobka-vec" style="--barva:${barvaVeci(vec)}">
            <strong>${escapeHtml(nazevVeci(vec))}</strong><small>${escapeHtml(popisVeci(vec))}</small>${tlacitka}</div>`;
    }

    function nahodnaUroven(bonus = 0) {
        const skore = v.hloubka * 1.3 + bonus + Math.random() * 12;
        const hranice = [7, 15, 25, 37, 51, 67];
        let i = 0;
        while (i < hranice.length && skore >= hranice[i]) i++;
        return i;
    }
    function novaVec(bonus = 0, druh = null, minUroven = 0) {
        druh ||= vahy({ zbran: 45, zbroj: 40, relikvie: 15 });
        const typ = vyber(Object.keys(druh === "zbran" ? ZBRANE : druh === "zbroj" ? ZBROJE : RELIKVIE));
        return { id: id(), druh, typ, uroven: druh === "relikvie" ? 4 : Math.max(minUroven, nahodnaUroven(bonus)) };
    }
    function doBatohu(vec) {
        postup.batoh.push(vec);
        // Batoh má 40 míst – přebytečné nejhorší věci se zahodí
        const vybavene = new Set([postup.vybaveno.zbran?.id, postup.vybaveno.zbroj?.id, ...postup.vybaveno.relikvie.map(r => r.id)]);
        while (postup.batoh.length > 40) {
            const nejhorsi = postup.batoh.filter(x => !vybavene.has(x.id) && x.druh !== "relikvie").sort((a, b) => a.uroven - b.uroven)[0];
            if (!nejhorsi) break;
            postup.batoh = postup.batoh.filter(x => x !== nejhorsi);
        }
        ulozPostup(postup);
    }
    function vybavit(vec) {
        if (vec.druh === "relikvie") {
            const r = postup.vybaveno.relikvie;
            if (r.some(x => x.id === vec.id)) postup.vybaveno.relikvie = r.filter(x => x.id !== vec.id);
            else {
                if (r.length >= MAX_RELIKVII) r.shift();
                r.push(vec);
            }
        } else {
            postup.vybaveno[vec.druh] = postup.vybaveno[vec.druh]?.id === vec.id ? null : vec;
        }
        ulozPostup(postup);
    }
    const maRelikvii = typ => postup.vybaveno.relikvie.some(r => r.typ === typ);

    // ---------- STATISTIKY HRÁČE ----------
    function staty() {
        const z = postup.vybaveno.zbran, b = postup.vybaveno.zbroj;
        const ukradena = souboj?.ukradeno?.druh === "zbran";
        const zbran = z && !ukradena ? ZBRANE[z.typ] : null;
        const nasobekZ = z && !ukradena ? UROVNE[z.uroven].nasobek : 1;
        let dmg = (zbran ? zbran.dmg * nasobekZ : HRAC.pestDmg) * (1 + 0.2 * v.buff.sila);
        let rychlost = (zbran ? zbran.rychlost : HRAC.pestRychlost) * (b ? ZBROJE[b.typ].rychlost : 1) * (1 + 0.15 * v.buff.rychlost);
        if (maRelikvii("rychlost") && souboj?.ukradeno?.typ !== "rychlost") rychlost *= 2;
        if (souboj?.unava > 0) rychlost *= 0.7;
        let obrana = (b ? ZBROJE[b.typ].obrana * UROVNE[b.uroven].nasobek : 0) + 4 * v.buff.obrana;
        if (souboj?.kyselina) obrana *= 0.6;
        return { dmg, rychlost, obrana };
    }
    const snizeni = obrana => obrana / (obrana + 15);

    // ---------- TÁBOR ----------
    function tabor(zprava = "") {
        faze = "tabor";
        v = null;
        souboj = null;
        scena.objekt = null;
        slabina.hidden = true;
        hud.innerHTML = `<strong>KOBKA VONDRLANDS</strong><span>Nejhlouběji: ${postup.nejhloubeji}</span><span>Výpravy: ${postup.vypravy}</span>`;
        const vyb = postup.vybaveno;
        const vybaveneId = new Set([vyb.zbran?.id, vyb.zbroj?.id, ...vyb.relikvie.map(r => r.id)]);
        const batoh = [...postup.batoh].sort((a, b) => (a.druh > b.druh ? 1 : a.druh < b.druh ? -1 : b.uroven - a.uroven));
        panel.innerHTML = `
            ${zprava ? `<p class="kobka-zprava">${zprava}</p>` : ""}
            <div class="kobka-tabor">
                <section>
                    <h3>Vybavení</h3>
                    ${vyb.zbran ? vecHtml(vyb.zbran) : `<div class="kobka-vec kobka-vec--prazdna">Bez zbraně (pěsti)</div>`}
                    ${vyb.zbroj ? vecHtml(vyb.zbroj) : `<div class="kobka-vec kobka-vec--prazdna">Bez zbroje</div>`}
                    ${vyb.relikvie.map(r => vecHtml(r)).join("") || `<div class="kobka-vec kobka-vec--prazdna">Žádná relikvie (max. ${MAX_RELIKVII})</div>`}
                    <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vstoupit">Vstoupit do kobky</button>
                    ${jePrihlaseny() ? "" : `<p class="kobka-pozn">Nejsi přihlášený/á. Postup se ukládá jen v tomto prohlížeči a odměny ti připíšeme, až se přihlásíš.</p>`}
                </section>
                <section>
                    <h3>Batoh (${postup.batoh.length}/40)</h3>
                    <div class="kobka-batoh">
                        ${batoh.length ? batoh.map(x => vecHtml(x, `<span class="kobka-vec__akce">
                            <button data-akce="vybavit" data-vec="${x.id}">${vybaveneId.has(x.id) ? "Sundat" : "Vybavit"}</button>
                            ${vybaveneId.has(x.id) ? "" : `<button data-akce="zahodit" data-vec="${x.id}" aria-label="Zahodit">✕</button>`}
                        </span>`)).join("") : `<p class="kobka-pozn">Prázdný. Vybavení najdeš v truhlách a u nepřátel.</p>`}
                    </div>
                </section>
                <section>
                    <h3>Bossové (${postup.bossove.length}/${BOSSOVE.length})</h3>
                    <div class="kobka-bossove">
                        ${BOSSOVE.map(b => postup.bossove.includes(b.id)
                            ? `<span class="porazen" title="Poražen">☠ ${escapeHtml(b.nazev)}</span>`
                            : `<span title="Ještě nepotkán">？ ???</span>`).join("")}
                    </div>
                    <h3>Odměny</h3>
                    ${postup.odmeny.length ? postup.odmeny.map(o => `<div class="kobka-odmena"><strong>${escapeHtml(o.nazev)}</strong>${o.kod ? `<code>${o.kod}</code>` : ""}</div>`).join("")
                        : `<p class="kobka-pozn">Poraž bosse a získej slevu do obchodu VONDRLANDS.</p>`}
                    ${postup.nevyzvednute.length ? `<p class="kobka-pozn">Čeká na připsání: ${postup.nevyzvednute.length}. <a href="prihlaseni.html?zpet=111-ukolu.html">Přihlas se</a> a otevři hru znovu.</p>` : ""}
                </section>
            </div>`;
    }

    // ---------- VÝPRAVA ----------
    function vstoupit() {
        souboj = null;
        slabina.hidden = true;
        v = {
            hloubka: 0,
            hp: HRAC.zivoty, maxhp: HRAC.zivoty,
            klice: 0, trofeje: 0,
            kameny: { zdravi: 0, sila: 0, rychlost: 0, obrana: 0 },
            buff: { sila: 0, rychlost: 0, obrana: 0 },
            zivotPouzit: false,
            useku: 2,
            cesta: { nepritel: 1, truhla: 1, kamen: 1, klic: 1, nic: 1 }
        };
        postup.vypravy++;
        ulozPostup(postup);
        udalost("kobka-vyprava");
        chuze("Vstupuješ do kobky. Pochodně praskají, někde v dálce kape voda…");
    }

    function vykresliHud() {
        if (!v) return;
        const procento = Math.max(0, v.hp / v.maxhp * 100);
        hud.innerHTML = `
            <div class="kobka-zivoty" title="Životy"><i style="width:${procento}%"></i><span>${Math.ceil(v.hp)} / ${v.maxhp}</span></div>
            <span title="Hloubka">⬇ ${v.hloubka}</span>
            <span title="Klíče">🗝 ${v.klice}</span>
            <span title="Trofeje z nepřátel">🏆 ${v.trofeje}</span>
            <span class="kobka-kameny">${Object.entries(v.kameny).map(([k, n]) =>
                `<button data-akce="kamen" data-kamen="${k}" ${n ? "" : "disabled"} title="${KAMENY[k].nazev}: ${KAMENY[k].popis}" style="--barva:${BARVY_KAMENU[k]}">◆<b>${n}</b></button>`).join("")}</span>`;
    }

    function chuze(text) {
        faze = "chuze";
        scena.objekt = null;
        casChuze = 0;
        panel.innerHTML = `<p class="kobka-zprava">${text}</p>`;
        vykresliHud();
    }

    function dalsiMistnost() {
        v.hloubka++;
        v.hp = Math.min(v.maxhp, v.hp + v.maxhp * HRAC.odpocinek);
        if (v.hloubka > postup.nejhloubeji) postup.nejhloubeji = v.hloubka;
        if (v.useku <= 0) return krizovatka();
        v.useku--;
        const typ = vahy(Object.fromEntries(Object.entries(UDALOSTI).map(([k, w]) => [k, w * (v.cesta[k] || 1)])));
        if (typ === "nepritel") return zacniSouboj([novyNepritel()]);
        if (typ === "truhla") return truhla();
        if (typ === "kamen") return nalez("kamen");
        if (typ === "klic") return nalez("klic");
        chuze(vyber(["Chodba se táhne dál…", "Pod nohama křupou kosti.", "Ze stěn kape voda.", "Ozvěna tvých kroků.", "Někde zapískala krysa."]));
    }

    // ---------- KŘIŽOVATKA ----------
    const CESTY = [
        { hint: "Ticho a chlad.", mod: { nepritel: 0.6 } },
        { hint: "Slyšíš řinčení a skřeky.", mod: { nepritel: 1.7, truhla: 1.6 } },
        { hint: "Zahlédneš záblesk zlata.", mod: { truhla: 2.2, nepritel: 1.1 } },
        { hint: "Kape voda, něco se třpytí.", mod: { kamen: 2.5 } },
        { hint: "Úplná tma.", mod: { klic: 2.5, nepritel: 1.2 } },
        { hint: "Cítíš hnilobu.", mod: { nepritel: 1.4, kamen: 1.4 } }
    ];
    function krizovatka() {
        faze = "krizovatka";
        const smery = vyber([["Vlevo", "Vpravo"], ["Vlevo", "Rovně", "Vpravo"], ["Rovně", "Vpravo"], ["Vlevo", "Rovně"]]);
        const zamichane = [...CESTY].sort(() => Math.random() - 0.5);
        const volby = smery.map((s, i) => ({ druh: "cesta", smer: s, ...zamichane[i] }));
        // Tajné dveře jen s klíčem
        if (v.klice > 0 && Math.random() < SANCE_TAJNYCH_DVERI) volby.push({ druh: "dvere", smer: "Tajné dveře", hint: "Ve zdi je zámek, do kterého pasuje tvůj klíč." });
        // Cesta k bossovi
        const boss = BOSSOVE.find(b => !b.jenZaDvermi && !postup.bossove.includes(b.id) && v.hloubka >= b.od);
        if (boss && Math.random() < 0.45) volby.push({ druh: "boss", smer: "Brána", hint: "Odtud se ozývá hrozivý řev…", boss: boss.id });
        v.volby = volby;
        panel.innerHTML = `
            <p class="kobka-zprava">Křižovatka. Kudy dál?</p>
            <div class="kobka-volby">
                ${volby.map((c, i) => `<button class="kobka-tlacitko ${c.druh !== "cesta" ? "kobka-tlacitko--zvlastni" : ""}" data-akce="cesta" data-i="${i}">
                    <strong>${c.druh === "dvere" ? "🗝 " : c.druh === "boss" ? "☠ " : ""}${c.smer}</strong><small>${c.hint}</small></button>`).join("")}
            </div>`;
        vykresliHud();
    }
    function zvolCestu(i) {
        const c = v.volby[i];
        if (c.druh === "boss") return zacniSouboj([novyBoss(c.boss)]);
        if (c.druh === "dvere") return tajneDvere();
        v.cesta = { nepritel: 1, truhla: 1, kamen: 1, klic: 1, nic: 1, ...c.mod };
        v.useku = Math.round(nahoda(DELKA_USEKU[0], DELKA_USEKU[1]));
        chuze(`Jdeš: ${c.smer.toLowerCase()}. ${c.hint}`);
    }

    // ---------- NÁLEZY ----------
    function nalez(co) {
        faze = "udalost";
        if (co === "klic") {
            scena.objekt = { sprite: "klic" };
            v.klice++;
            panel.innerHTML = `<p class="kobka-zprava">Na zemi leží rezavý <strong>klíč</strong>. Kdo ví, co odemyká…</p>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>`;
        } else {
            const druh = vahy({ zdravi: 40, sila: 20, rychlost: 20, obrana: 20 });
            scena.objekt = { sprite: "kamen", barva: BARVY_KAMENU[druh] };
            v.kameny[druh]++;
            panel.innerHTML = `<p class="kobka-zprava">Našel/a jsi <strong>${KAMENY[druh].nazev}</strong>. ${KAMENY[druh].popis} Použiješ ho kliknutím nahoře.</p>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>`;
        }
        vykresliHud();
    }

    function truhla() {
        faze = "udalost";
        scena.objekt = { sprite: "truhla" };
        panel.innerHTML = `<p class="kobka-zprava">V koutě stojí <strong>truhla</strong>.</p>
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="otevrit">Otevřít</button>`;
        vykresliHud();
    }
    function ukazKorist(vec, uvod, dalsi = "dal") {
        faze = "udalost";
        doBatohu(vec);
        panel.innerHTML = `<p class="kobka-zprava">${uvod}</p>
            ${vecHtml(vec)}
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vybavit-nove" data-vec="${vec.id}" data-dalsi="${dalsi}">Vybavit</button>
                <button class="kobka-tlacitko" data-akce="${dalsi}">Do batohu</button>
            </div>`;
    }

    // ---------- TAJNÉ DVEŘE ----------
    function tajneDvere() {
        v.klice--;
        faze = "udalost";
        scena.objekt = { sprite: "dvere" };
        const dvere = TAJNE_DVERE.find(d => !postup.dvere.includes(d.id));
        const vec = novaVec(18, null, 3);
        v.poDverich = dvere;
        doBatohu(vec);
        panel.innerHTML = `<p class="kobka-zprava">Klíč zaskřípal a tajné dveře se otevřely. Uvnitř leží vzácné vybavení${dvere ? " a <strong>tajný dárek</strong>" : ""}!</p>
            ${vecHtml(vec)}
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vybavit-nove" data-vec="${vec.id}" data-dalsi="po-dverich">Vybavit</button>
                <button class="kobka-tlacitko" data-akce="po-dverich">Do batohu</button>
            </div>`;
        vykresliHud();
    }
    async function poDverich() {
        const dvere = v.poDverich;
        v.poDverich = null;
        if (!dvere) return chuze("Za dveřmi už nic dalšího není. Pokračuješ.");
        postup.dvere.push(dvere.id);
        ulozPostup(postup);
        udalost("kobka-tajne-dvere");
        panel.innerHTML = `<p class="kobka-zprava">Připisuji dárek na tvůj účet…</p>`;
        const vysledek = await pripisOdmenu(postup, dvere.id);
        const boss = dvere.boss && !postup.bossove.includes(dvere.boss) ? dvere.boss : null;
        panel.innerHTML = `<p class="kobka-zprava">🎁 <strong>${escapeHtml(dvere.darek)}</strong> – ${vysledek.stav === "ok" ? "připsáno na tvůj účet, ozveme se." : vysledek.stav === "prihlasit" ? "připíšeme ho po přihlášení." : "nepodařilo se připsat, zkusíme to příště."}</p>
            ${boss ? `<p class="kobka-zprava">Ze tmy za dárkem se zvedá postava v brnění…</p>` : ""}
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="${boss ? "boss-za-dvermi" : "dal"}">${boss ? "Postavit se mu" : "Pokračovat"}</button>`;
        v.bossZaDvermi = boss;
    }

    // ---------- NEPŘÁTELÉ ----------
    function novyNepritel() {
        const druhy = Object.entries(NEPRATELE).filter(([, n]) => n.od <= v.hloubka);
        const [druh, n] = vyber(druhy);
        const varianta = v.hloubka < 3 ? "basic" : vahy({
            basic: VARIANTY.basic.sance, killer: VARIANTY.killer.sance + v.hloubka * 0.004, demon: VARIANTY.demon.sance + v.hloubka * 0.006
        });
        const va = VARIANTY[varianta];
        const hp = Math.round(n.hp * (1 + v.hloubka * 0.09));
        const schopnosti = varianta === "killer" ? [n.zakl] : varianta === "demon" ? [n.zakl, n.pokr] : [];
        return {
            druh, sprite: druh, varianta,
            nazev: `${va.nazev ? va.nazev + " " : ""}${n.nazev.toLowerCase()}`.replace(/^./, c => c.toUpperCase()),
            hp, maxhp: hp,
            dmg: n.dmg * (1 + v.hloubka * 0.07) * va.dmg * NEPRATELE_SILA,
            rychlost: n.rychlost * NEPRATELE_RYCHLOST,
            obrana: n.obrana * va.obrana + (varianta === "demon" ? 3 : 0),
            schopnosti, casovac: nahoda(0, 0.6)
        };
    }
    function novyBoss(idBosse) {
        const b = BOSSOVE.find(x => x.id === idBosse);
        const druh = NEPRATELE[b.druh];
        const porazeno = postup.bossove.length;
        const zakl = [druh?.zakl || vyber(ZAKLADNI)];
        while (zakl.length < 2) { const s = vyber(ZAKLADNI); if (!zakl.includes(s)) zakl.push(s); }
        const pokr = [druh?.pokr || vyber(POKROCILE)];
        // Čím víc poražených bossů, tím víc schopností
        const navic = Math.floor(porazeno / 3);
        const vse = [...zakl, ...pokr];
        for (let i = 0; i < navic; i++) {
            const kandidati = [...ZAKLADNI, ...POKROCILE].filter(s => !vse.includes(s));
            if (kandidati.length) vse.push(vyber(kandidati));
        }
        const hp = Math.round(b.hp * (1 + v.hloubka * 0.03));
        return {
            druh: b.druh, sprite: b.druh, varianta: "boss", boss: b.id,
            nazev: b.nazev, hp, maxhp: hp,
            dmg: b.dmg * (1 + v.hloubka * 0.03) * NEPRATELE_SILA, rychlost: b.rychlost * NEPRATELE_RYCHLOST, obrana: b.obrana,
            schopnosti: vse, casovac: 0.8
        };
    }

    // ---------- SOUBOJ ----------
    function zacniSouboj(nepratele) {
        faze = "souboj";
        scena.objekt = null;
        souboj = {
            nepratele, casovac: 0, efekty: [], kyselina: false, unava: 0, ukradeno: null,
            dalsiSlabina: nahoda(1.8, 3.2), slabinaDo: 0, vypad: { hrac: 0, nepritel: [0, 0] }
        };
        const prvni = nepratele[0];
        // Klon a krádež na začátku souboje
        if (prvni.schopnosti.includes("klon")) {
            nepratele.push({ ...prvni, nazev: `${prvni.nazev} (klon)`, hp: Math.round(prvni.maxhp * 0.6), maxhp: Math.round(prvni.maxhp * 0.6), boss: null, schopnosti: prvni.schopnosti.filter(s => s !== "klon"), klon: true, casovac: 0.4 });
            text(260, 40, "KLON!", "#c084fc");
        }
        if (prvni.schopnosti.includes("kradez")) ukrast(prvni);
        if (prvni.boss) udalost("kobka-boss-souboj");
        vykresliSouboj(prvni.boss ? `<strong>${escapeHtml(prvni.nazev)}</strong> ti zastoupil cestu!` : `Pozor! <strong>${escapeHtml(prvni.nazev)}</strong>!`);
    }

    function ukrast(zlodej) {
        const moznosti = [];
        if (postup.vybaveno.zbran) moznosti.push(postup.vybaveno.zbran);
        moznosti.push(...postup.vybaveno.relikvie);
        if (!moznosti.length || Math.random() > 0.6) return;
        const vec = vyber(moznosti);
        souboj.ukradeno = vec;
        zlodej.dmg *= 1.25;
        text(250, 40, "UKRADENO!", "#fbbf24");
        souboj.zprava = `${zlodej.nazev} ti ukradl/a <strong>${escapeHtml(nazevVeci(vec))}</strong> a používá ji proti tobě! Poraz ho/ji a získáš ji zpět.`;
    }

    function vykresliSouboj(uvod = "") {
        const zivi = souboj.nepratele.filter(n => n.hp > 0);
        panel.innerHTML = `
            ${uvod || souboj.zprava ? `<p class="kobka-zprava">${uvod || souboj.zprava}</p>` : ""}
            ${zivi.map(n => `<div class="kobka-nepritel">
                <span>${escapeHtml(n.nazev)}</span>
                <div class="kobka-zivoty kobka-zivoty--nepritel"><i style="width:${n.hp / n.maxhp * 100}%"></i></div>
                ${n.schopnosti.length ? `<span class="kobka-schopnosti">${n.schopnosti.map(s => `<b class="${SCHOPNOSTI[s].pokrocila ? "pokrocila" : ""}">${SCHOPNOSTI[s].nazev}</b>`).join("")}</span>` : ""}
            </div>`).join("")}`;
        souboj.zprava = "";
        vykresliHud();
    }

    function poskodHrace(dmg, zdroj) {
        if (maRelikvii("autokryt") && Math.random() < 0.2) {
            text(70, 70, "VYKRYTO", "#9be15d");
            return 0;
        }
        const st = staty();
        const skutecne = Math.max(1, dmg * nahoda(0.85, 1.15) * (1 - snizeni(st.obrana)));
        v.hp -= skutecne;
        text(70, 72, `-${Math.round(skutecne)}`, "#ff6b6b");
        scena.otres = 0.15;
        if (zdroj?.schopnosti.includes("lifesteal")) zdroj.hp = Math.min(zdroj.maxhp, zdroj.hp + skutecne * 0.25);
        return skutecne;
    }

    function efektNaHrace(nepritel) {
        for (const s of nepritel.schopnosti) {
            if (s === "krvaceni" && !maRelikvii("krvaceni") && Math.random() < 0.35) {
                souboj.efekty.push({ typ: "krvaceni", tiky: 3, dmg: nepritel.dmg * 0.25, dalsi: 1 });
                text(70, 56, "KRVÁCENÍ", "#ef4444");
            }
            if (s === "otrava" && !maRelikvii("otrava") && Math.random() < 0.35) {
                souboj.efekty.push({ typ: "otrava", tiky: 6, dmg: nepritel.dmg * 0.12, dalsi: 1 });
                text(70, 56, "OTRAVA", "#84cc16");
            }
            if (s === "kyselina" && !maRelikvii("kyselina") && !souboj.kyselina && Math.random() < 0.3) {
                souboj.kyselina = true;
                text(70, 56, "KYSELINA", "#a3e635");
            }
            if (s === "unava" && Math.random() < 0.3) {
                souboj.unava = 4;
                text(70, 56, "ÚNAVA", "#94a3b8");
            }
            if (s === "rozbiti" && postup.vybaveno.zbran && souboj.ukradeno?.druh !== "zbran") {
                const z = postup.vybaveno.zbran;
                if (z.uroven > 0 && Math.random() < 0.09 * (1 - z.uroven * 0.12)) {
                    z.uroven--;
                    const vBatohu = postup.batoh.find(x => x.id === z.id);
                    if (vBatohu) vBatohu.uroven = z.uroven;
                    ulozPostup(postup);
                    text(70, 46, "ZBRAŇ POŠKOZENA!", "#f97316");
                    souboj.zprava = `${nepritel.nazev} poškodil/a tvou zbraň: teď je to ${escapeHtml(nazevVeci(z))}.`;
                }
            }
        }
    }

    function zasahniNepritele(n, krit = false) {
        const st = staty();
        let dmg = st.dmg * nahoda(0.85, 1.15) * (krit ? HRAC.kritNasobek : 1);
        const skutecne = Math.max(1, dmg * (1 - snizeni(n.obrana) * (krit ? 0.5 : 1)));
        n.hp -= skutecne;
        n.zasah = 0.12;
        const i = souboj.nepratele.indexOf(n);
        text(i ? 275 : 235, 62, krit ? `KRITICKÝ ZÁSAH! -${Math.round(skutecne)}` : `-${Math.round(skutecne)}`, krit ? "#fde047" : "#ffffff");
        if (maRelikvii("lifesteal") && Math.random() < 0.25) {
            v.hp = Math.min(v.maxhp, v.hp + skutecne * 0.5);
            text(70, 60, `+${Math.round(skutecne * 0.5)}`, "#4ade80");
        }
        if (n.hp <= 0) smrtNepritele(n);
    }

    function smrtNepritele(n) {
        n.hp = 0;
        if (n.schopnosti.includes("vybuch")) {
            text(240, 50, "VÝBUCH!", "#fb923c");
            scena.otres = 0.35;
            if (!maRelikvii("ohen")) poskodHrace(v.maxhp * 0.2 + n.dmg, null);
        }
    }

    function tikSouboje(dt) {
        const st = staty();
        const zivi = souboj.nepratele.filter(n => n.hp > 0);
        // hráč útočí
        souboj.casovac += dt;
        const interval = 1 / st.rychlost;
        if (zivi.length && souboj.casovac >= interval) {
            souboj.casovac -= interval;
            souboj.vypad.hrac = 0.12;
            zasahniNepritele(zivi[0]);
        }
        // nepřátelé útočí
        for (const n of souboj.nepratele) {
            if (n.hp <= 0) continue;
            n.casovac += dt;
            if (n.zasah > 0) n.zasah -= dt;
            if (n.casovac >= 1 / n.rychlost) {
                n.casovac -= 1 / n.rychlost;
                n.vypad = 0.12;
                if (poskodHrace(n.dmg, n) > 0) efektNaHrace(n);
            }
            if (n.vypad > 0) n.vypad -= dt;
        }
        if (souboj.vypad.hrac > 0) souboj.vypad.hrac -= dt;
        if (souboj.unava > 0) souboj.unava -= dt;
        // krvácení a otrava
        for (const e of souboj.efekty) {
            e.dalsi -= dt;
            if (e.dalsi <= 0 && e.tiky > 0) {
                e.dalsi = 1;
                e.tiky--;
                v.hp -= e.dmg;
                text(70, 80, `-${Math.max(1, Math.round(e.dmg))}`, e.typ === "otrava" ? "#84cc16" : "#ef4444");
            }
        }
        souboj.efekty = souboj.efekty.filter(e => e.tiky > 0);
        // slabé místo
        souboj.dalsiSlabina -= dt;
        if (souboj.slabinaDo > 0) {
            souboj.slabinaDo -= dt;
            if (souboj.slabinaDo <= 0) slabina.hidden = true;
        } else if (souboj.dalsiSlabina <= 0 && zivi.length) {
            souboj.dalsiSlabina = nahoda(2.2, 4);
            souboj.slabinaDo = 0.95;
            const i = souboj.nepratele.indexOf(zivi[0]);
            const velky = zivi[0].boss ? 1.6 : 1;
            slabina.style.left = `${((i ? 275 : 235) + nahoda(-10, 10) * velky) / W * 100}%`;
            slabina.style.top = `${(118 - nahoda(10, 40) * velky) / H * 100}%`;
            slabina.hidden = false;
        }
        // konec
        if (v.hp <= 0) return prohra();
        if (!souboj.nepratele.some(n => n.hp > 0)) return vyhra();
        if (Math.random() < dt * 4) vykresliSouboj();
    }

    function kliknutiNaSlabinu() {
        if (faze !== "souboj") return;
        slabina.hidden = true;
        souboj.slabinaDo = 0;
        const cil = souboj.nepratele.find(n => n.hp > 0);
        if (cil) zasahniNepritele(cil, true);
    }

    async function vyhra() {
        slabina.hidden = true;
        const nepratele = souboj.nepratele;
        const hlavni = nepratele[0];
        const vraceno = souboj.ukradeno;
        souboj = null;
        v.trofeje += nepratele.filter(n => !n.klon).length;
        vykresliHud();
        const vraceniText = vraceno ? `<p class="kobka-zprava">Získal/a jsi zpět: <strong>${escapeHtml(nazevVeci(vraceno))}</strong>.</p>` : "";
        if (hlavni.boss) return vyhraNadBossem(hlavni, vraceniText);
        if (Math.random() < SANCE_KORISTI) {
            return ukazKorist(novaVec(0), `${vraceniText ? vraceniText + " " : ""}<strong>${escapeHtml(hlavni.nazev)}</strong> padl/a a něco upustil/a:`);
        }
        faze = "udalost";
        panel.innerHTML = `${vraceniText}<p class="kobka-zprava"><strong>${escapeHtml(hlavni.nazev)}</strong> je poražen/a. +1 trofej.</p>
            <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>`;
        // krátká pauza a pak se jde dál samo
        setTimeout(() => { if (faze === "udalost" && v && panel.querySelector('[data-akce="dal"]') && !panel.querySelector(".kobka-vec")) chuze("Jdeš dál."); }, 1400);
    }

    async function vyhraNadBossem(boss, vraceniText) {
        faze = "odmena";
        postup.bossove.push(boss.boss);
        ulozPostup(postup);
        udalost("kobka-boss-porazen");
        const vec = novaVec(30, vahy({ zbran: 50, zbroj: 50 }), Math.random() < 0.35 ? 5 : 4);
        doBatohu(vec);
        panel.innerHTML = `<p class="kobka-zprava">☠ <strong>${escapeHtml(boss.nazev)}</strong> je poražen/a! Připisuji odměnu…</p>`;
        const vysledek = await pripisOdmenu(postup, boss.boss);
        const o = vysledek.odmena;
        const odmenaHtml = vysledek.stav === "ok"
            ? (o.typ === "sleva" ? `<div class="kobka-kod"><span>Sleva ${o.procent} % do obchodu VONDRLANDS</span><code>${o.kod}</code><small>Kód zadej v košíku. Najdeš ho i v Můj účet.</small></div>`
                : `<div class="kobka-kod"><span>${escapeHtml(o.nazev)}</span><small>Připsáno na tvůj účet, ozveme se ti.</small></div>`)
            : vysledek.stav === "prihlasit"
                ? `<div class="kobka-kod"><span>${o.typ === "sleva" ? `Sleva ${o.procent} %` : escapeHtml(o.nazev)}</span><small><a href="prihlaseni.html?zpet=111-ukolu.html">Přihlas se</a> a otevři hru znovu – odměnu ti připíšeme.</small></div>`
                : `<div class="kobka-kod"><span>Odměnu se nepodařilo připsat.</span><small>Zkusíme to znovu při dalším otevření hry.</small></div>`;
        panel.innerHTML = `${vraceniText}<p class="kobka-zprava">☠ <strong>${escapeHtml(boss.nazev)}</strong> je poražen/a a už se nevrátí!</p>
            ${odmenaHtml}
            ${vecHtml(vec)}
            <div class="kobka-volby">
                <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="vybavit-nove" data-vec="${vec.id}" data-dalsi="dal">Vybavit a pokračovat</button>
                <button class="kobka-tlacitko" data-akce="dal">Pokračovat</button>
            </div>`;
    }

    function prohra() {
        slabina.hidden = true;
        if (maRelikvii("zivot") && !v.zivotPouzit) {
            v.zivotPouzit = true;
            v.hp = Math.round(v.maxhp * 0.5);
            souboj.efekty = [];
            text(70, 50, "FÉNIXOVO PÍRKO!", "#f472b6");
            souboj.zprava = "Fénixovo pírko tě vrátilo do boje!";
            return;
        }
        // ukradená věc je pryč
        if (souboj.ukradeno) {
            const pryc = souboj.ukradeno;
            postup.batoh = postup.batoh.filter(x => x.id !== pryc.id);
            if (postup.vybaveno.zbran?.id === pryc.id) postup.vybaveno.zbran = null;
            postup.vybaveno.relikvie = postup.vybaveno.relikvie.filter(r => r.id !== pryc.id);
        }
        const kdo = souboj.nepratele[0].nazev;
        const ztraty = `${v.klice} klíčů, ${Object.values(v.kameny).reduce((s, n) => s + n, 0)} kamenů a ${v.trofeje} trofejí`;
        const hloubka = v.hloubka;
        souboj = null;
        ulozPostup(postup);
        udalost("kobka-smrt");
        faze = "smrt";
        v.hp = 0;
        vykresliHud();
        panel.innerHTML = `<p class="kobka-zprava kobka-zprava--smrt">Padl/a jsi v hloubce ${hloubka}. Zabil/a tě: <strong>${escapeHtml(kdo)}</strong>.</p>
            <p class="kobka-zprava">Ztrácíš ${ztraty}. Vybavení ti zůstává.</p>
            <button class="kobka-tlacitko kobka-tlacitko--hlavni" data-akce="tabor">Zpět do tábora</button>`;
    }

    function pouzijKamen(druh) {
        if (!v || !v.kameny[druh]) return;
        v.kameny[druh]--;
        if (druh === "zdravi") {
            const plus = Math.round(v.maxhp * 0.4);
            v.hp = Math.min(v.maxhp, v.hp + plus);
            text(70, 60, `+${plus}`, "#4ade80");
        } else {
            v.buff[druh]++;
            text(70, 60, KAMENY[druh].nazev.toUpperCase(), BARVY_KAMENU[druh]);
        }
        vykresliHud();
    }

    // ---------- KRESLENÍ ----------
    function text(x, y, t, barva) {
        scena.texty.push({ x: x + nahoda(-6, 6), y, t, barva, zivot: 1.1 });
    }

    function kresliScenu(dt, cas) {
        const otres = scena.otres > 0 ? nahoda(-2, 2) : 0;
        if (scena.otres > 0) scena.otres -= dt;
        g.save();
        g.translate(otres, 0);
        const podlaha = kresliChodbu(g, W, H, scena.posun, cas);
        const chuzeAni = faze === "chuze" ? Math.abs(Math.sin(cas / 120)) * 2 : 0;
        const vypad = souboj?.vypad.hrac > 0 ? 8 : 0;
        if (faze !== "tabor" || true) kresli(g, "hrdina", 70 + vypad, podlaha + 4 - chuzeAni, 3.2, { alfa: v && v.hp <= 0 ? 0.35 : 1 });
        // nepřátelé
        if (souboj) {
            souboj.nepratele.forEach((n, i) => {
                if (n.hp <= 0) return;
                const boss = !!n.boss;
                const m = boss ? 5 : n.klon ? 2.6 : 3.2;
                const x = (i ? 275 : 235) - (n.vypad > 0 ? 8 : 0);
                const obrys = boss ? "#e0b040" : n.varianta === "killer" ? "#d22" : n.varianta === "demon" ? "#8b2fc9" : null;
                kresli(g, n.sprite, x, podlaha + 4, m, { obrys, zrcadlit: n.sprite === "rytir", alfa: n.klon ? 0.7 : n.zasah > 0 ? 0.55 : 1 });
                const vrsek = podlaha + 4 - 14 * m;
                if (boss) koruna(g, x, vrsek + 2 * m, m * 0.8);
                else if (n.varianta === "demon") rohy(g, x, vrsek + 2 * m, m * 0.7);
            });
        } else if (faze === "krizovatka" && v?.volby) {
            // temné průchody ve zdi podle počtu cest
            v.volby.forEach((c, i) => {
                const x = 150 + i * 52;
                g.fillStyle = c.druh === "boss" ? "#2a0a10" : c.druh === "dvere" ? "#1d1030" : "#050407";
                g.fillRect(x - 14, podlaha - 52, 28, 52);
                g.beginPath();
                g.arc(x, podlaha - 52, 14, Math.PI, 0);
                g.fill();
                g.fillStyle = "rgba(255,255,255,0.08)";
                g.fillRect(x - 15, podlaha - 52, 1, 52);
                g.fillRect(x + 14, podlaha - 52, 1, 52);
            });
        } else if (scena.objekt) {
            kresli(g, scena.objekt.sprite, 230, podlaha + 4, 3, { prebarvit: scena.objekt.barva || null });
        }
        // plovoucí čísla
        g.textAlign = "center";
        g.font = "bold 9px monospace";
        for (const t of scena.texty) {
            t.zivot -= dt;
            t.y -= dt * 18;
            g.globalAlpha = Math.max(0, Math.min(1, t.zivot * 1.5));
            g.fillStyle = "#000";
            g.fillText(t.t, t.x + 1, t.y + 1);
            g.fillStyle = t.barva;
            g.fillText(t.t, t.x, t.y);
        }
        g.globalAlpha = 1;
        scena.texty = scena.texty.filter(t => t.zivot > 0);
        g.restore();
    }

    function smycka(cas) {
        if (!bezi) return;
        const dt = Math.min(0.05, (cas - posledni) / 1000 || 0);
        posledni = cas;
        if (faze === "chuze") {
            scena.posun += dt * 60;
            casChuze += dt * 1000;
            if (casChuze >= HRAC.krokMs) {
                casChuze = 0;
                dalsiMistnost();
            }
        }
        if (faze === "souboj" && souboj) tikSouboje(dt);
        kresliScenu(dt, cas);
        rafId = requestAnimationFrame(smycka);
    }

    // ---------- OVLÁDÁNÍ ----------
    koren.addEventListener("click", async e => {
        const t = e.target.closest("[data-akce]");
        if (!t) return;
        const akce = t.dataset.akce;
        if (akce === "vstoupit") return vstoupit();
        if (akce === "tabor") return tabor();
        if (akce === "dal") return chuze("Jdeš dál.");
        if (akce === "cesta") return zvolCestu(Number(t.dataset.i));
        if (akce === "otevrit") return ukazKorist(novaVec(4), "V truhle je:");
        if (akce === "po-dverich") return poDverich();
        if (akce === "boss-za-dvermi") return zacniSouboj([novyBoss(v.bossZaDvermi)]);
        if (akce === "kamen") return pouzijKamen(t.dataset.kamen);
        if (akce === "vybavit" || akce === "vybavit-nove") {
            const vec = postup.batoh.find(x => x.id === t.dataset.vec);
            if (vec) {
                if (akce === "vybavit-nove") {
                    const uzMa = postup.vybaveno.relikvie.some(r => r.id === vec.id) || postup.vybaveno[vec.druh]?.id === vec.id;
                    if (!uzMa) vybavit(vec);
                } else vybavit(vec);
            }
            if (akce === "vybavit") return tabor();
            const dalsi = t.dataset.dalsi;
            if (dalsi === "po-dverich") return poDverich();
            return chuze("Nové vybavení na sobě. Jdeš dál.");
        }
        if (akce === "zahodit") {
            postup.batoh = postup.batoh.filter(x => x.id !== t.dataset.vec);
            ulozPostup(postup);
            return tabor();
        }
    });
    slabina.addEventListener("pointerdown", e => { e.preventDefault(); kliknutiNaSlabinu(); });

    return {
        async start() {
            bezi = true;
            posledni = performance.now();
            rafId = requestAnimationFrame(smycka);
            if (!postup) {
                panel.innerHTML = `<p class="kobka-zprava">Načítám tvůj postup…</p>`;
                postup = await nactiPostup();
                // První návštěva: základní výbava
                if (!postup.batoh.length && !postup.vybaveno.zbran) {
                    const mec = { id: id(), druh: "zbran", typ: "kratky-mec", uroven: 1 };
                    const zbroj = { id: id(), druh: "zbroj", typ: "lehka", uroven: 0 };
                    postup.batoh.push(mec, zbroj);
                    postup.vybaveno.zbran = mec;
                    postup.vybaveno.zbroj = zbroj;
                    ulozPostup(postup);
                }
                const pripsane = await vyzvedniNevyzvednute(postup);
                return tabor(pripsane.length ? `Připsali jsme ti ${pripsane.length} odměn(y) z minulé hry bez přihlášení.` : "");
            }
            if (faze === "nacitani") tabor();
        },
        stop() {
            bezi = false;
            cancelAnimationFrame(rafId);
            slabina.hidden = true;
        },
        // Jen pro testy na localhostu
        _test: { get postup() { return postup; }, get v() { return v; }, get faze() { return faze; }, zacniSouboj, novyBoss, novyNepritel, krizovatka, vstoupit, tabor, tajneDvere }
    };
}
