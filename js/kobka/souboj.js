// ==========================================
// KOBKA – TAHOVÝ SOUBOJ (čistá logika, bez kreslení)
//
// Každé kolo se všichni seřadí podle rychlosti (iniciativa + kostka).
// Hráč na svém tahu vybere útok zbraně, dovednost postoje nebo relikvii.
// Funkce vracejí seznam událostí, podle kterých hra kreslí animace.
// ==========================================

import { HRAC, RYTIRI, ZBRANE, ZBROJE, UROVNE, DOVEDNOSTI, RELIKVIE, PANOSI, efektyStromu, aktivniSynergie, silaRelikvie } from "./data.js";

const snizeni = obrana => Math.max(0, obrana) / (Math.max(0, obrana) + 15);
const mezi = (a, b, r) => a + r() * (b - a);
const sance = (procent, r) => r() * 100 < procent;

/**
 * hrac: { hp, maxhp, rytir, zbran, zbroj, relikvie: [], buff: {sila, rychlost, obrana}, zivotPouzit, hloubka,
 *         talenty: [ID dovedností ze stromu], posledniDechPouzit, panosi: [{ typ, jmeno }] }
 * privolej(nepritel) → nový slabší nepřítel (dodá hra, aby souboj zůstal čistou logikou)
 * nepratele: [{ nazev, hp, maxhp, dmg: [min,max], iniciativa, obrana, uhyb, schopnosti: [], boss? }]
 * moznosti.prekvapeni: "hrac" = hráč zaútočil první (hraje první a první úder +50 %),
 *                      "nepratele" = přepadení (v prvním kole hrají nejdřív nepřátelé)
 */
export function vytvorSouboj(hrac, nepratele, r = Math.random, privolej = null, moznosti = {}) {
    const tal = efektyStromu(hrac.rytir, hrac.talenty || [], hrac.rad);
    // synergie zbraně a relikvie – síla podle úrovně relikvie
    const syn = { dmg: 0, krit: 0, presnost: 0, omraceniSance: 0, krvaceniSila: 0, blok: 0, zmrazeni: 0, rozmach: 0, dalsiUtok: 0, vampir: 0, poprava: 0 };
    const synergie = aktivniSynergie(hrac.zbran, hrac.relikvie || []);
    for (const x of synergie) {
        const k = silaRelikvie(x.rel, tal.relikvie || 0);
        for (const [klic, hodnota] of Object.entries(x.ef)) syn[klic] = (syn[klic] || 0) + hodnota * k;
    }
    const s = {
        r, hrac, nepratele, privolej, syn, synergie,
        tal,
        kolo: 0, fronta: [], naTahu: null,
        ef: { krvaceni: 0, otrava: 0, kyselina: 0, unava: 0, uskok: false, kryt: false, pokrik: 0, olovo: 0, stit: 0, slabina: false, trny: 0, stin: 0, zurivost: false, ruze: false, krvavaOcel: 0 },
        zabito: 0,
        prvniUtok: true,
        prekvapeni: moznosti.prekvapeni || null,
        bonusPrvni: moznosti.prekvapeni === "hrac" ? 0.5 : 0,
        dotHrac: { krvaceni: 0, otrava: 0 },
        pouziteRelikvie: [],
        ukradeno: null,
        konec: null
    };
    for (const n of nepratele) Object.assign(n, { dot: { krvaceni: 0, krvaceniDmg: 0 }, omracen: false, id: n.id || Math.random().toString(36).slice(2, 7) });
    return s;
}

const maRelikvii = (s, typ) => s.hrac.relikvie.some(x => x.typ === typ && s.ukradeno?.id !== x.id);
// síla relikvie (1 = Epic, 1.4 = Legendary, 2 = God's) + bonus ze stromu; 0 = relikvii nemáš
const relK = (s, typ) => {
    const rel = s.hrac.relikvie.find(x => x.typ === typ && s.ukradeno?.id !== x.id);
    return rel ? silaRelikvie(rel, s.tal.relikvie || 0) : 0;
};
const zivi = s => s.nepratele.filter(n => n.hp > 0);

// ---------- ODVOZENÉ STATISTIKY HRÁČE ----------
export function statyHrace(s) {
    const h = s.hrac;
    const rytir = RYTIRI[h.rytir] || RYTIRI.standardni;
    const zbranVeci = h.zbran && s.ukradeno?.id !== h.zbran.id ? h.zbran : null;
    const z = zbranVeci ? ZBRANE[zbranVeci.typ] : HRAC.pest;
    const nasobekZ = zbranVeci ? UROVNE[zbranVeci.uroven].nasobek : 1;
    const [zdatDmg, zdatPresnost] = rytir.zdatnost[z.trida];
    const bZaklad = h.zbroj ? ZBROJE[h.zbroj.typ] : null;
    // Svatí rytíři: plátová zbroj je nezpomaluje
    const b = bZaklad && s.tal.tezkaZbroj ? { ...bZaklad, iniciativa: Math.max(0, bZaklad.iniciativa), uhyb: Math.max(0, bZaklad.uhyb) } : bZaklad;
    const nasobekB = h.zbroj ? UROVNE[h.zbroj.uroven].nasobek : 0;
    const t = s.tal;
    const krevK = relK(s, "krev");
    const silaBonus = (1 + 0.2 * h.buff.sila + (t.dmg || 0) + (t.dmgTrida[z.trida] || 0) + (zbranVeci ? s.syn.dmg + (t.zbrane?.[zbranVeci.typ] || 0) : 0)
        + Math.min(0.25, (t.krvaveOstri || 0) * s.zabito) + (s.ef.krvavaOcel > 0 ? 0.25 * relK(s, "krvavy-koral") : 0)
        + (krevK && h.hp < h.maxhp / 2 ? 0.15 * krevK : 0)) * (s.ef.pokrik > 0 ? 1.35 : 1);
    let obrana = (b ? b.obrana * nasobekB : 0) + (rytir.obrana || 0) + (t.obrana || 0) + 4 * h.buff.obrana + (s.ef.olovo > 0 ? (s.olovoSila || 6) : 0);
    if (s.ef.kyselina > 0) obrana *= 0.6;
    return {
        dmg: [z.dmg[0] * nasobekZ * zdatDmg * silaBonus, z.dmg[1] * nasobekZ * zdatDmg * silaBonus],
        presnost: HRAC.presnost + zdatPresnost + (t.presnost || 0) + s.syn.presnost,
        krit: HRAC.krit + (z.krit || 0) + (rytir.krit || 0) + (t.krit || 0) + s.syn.krit + 5 * relK(s, "hrom"),
        obrana,
        uhyb: rytir.uhyb + (b ? b.uhyb : 0) + (t.uhyb || 0) + 6 * relK(s, "stin") + (s.ef.uskok ? 45 + (t.uskok || 0) : 0),
        iniciativa: rytir.iniciativa + (z.iniciativa || 0) + (b ? b.iniciativa : 0) + 2 * h.buff.rychlost + (t.iniciativa || 0)
            + Math.round(2 * relK(s, "rychlost")) + (maRelikvii(s, "roh") ? 2 : 0) - (s.ef.unava > 0 ? 3 : 0),
        trida: z.trida,
        zdatnost: zdatDmg,
        dovednosti: zbranVeci ? z.dovednosti : ["sek"]
    };
}

// ---------- AKCE, KTERÉ MÁ HRÁČ K DISPOZICI ----------
export function dostupneAkce(s) {
    const st = statyHrace(s);
    const rytir = RYTIRI[s.hrac.rytir] || RYTIRI.standardni;
    const akce = st.dovednosti.map(id => {
        const d = DOVEDNOSTI[id];
        return {
            id, typ: "utok", nazev: d.nazev, popis: d.popis, cil: d.vsichni ? "vsichni" : "jeden",
            dmg: [Math.round(st.dmg[0] * d.nasobek), Math.round(st.dmg[1] * d.nasobek)],
            presnost: Math.min(98, st.presnost + (d.presnost || 0) + (id === "mocny" ? s.tal.mocnyPresnost || 0 : 0)),
            krit: st.krit + (d.krit || 0)
        };
    });
    const p = DOVEDNOSTI[rytir.dovednost];
    akce.push({ id: rytir.dovednost, typ: "postoj", nazev: p.nazev, popis: p.popis, cil: "sebe" });
    for (const p of s.hrac.panosi || []) {
        const info = PANOSI[p.typ];
        if (!info) continue;
        const nas = info.nasobek * (1 + (s.tal.panos || 0));
        akce.push({
            id: `panos:${p.typ}`, typ: "panos", nazev: info.utok, popis: `${p.jmeno} (${info.nazev.toLowerCase()}): ${info.popis}`,
            cil: info.vsichni ? "vsichni" : "jeden", jmeno: p.jmeno,
            dmg: [Math.round(st.dmg[0] * nas), Math.round(st.dmg[1] * nas)],
            presnost: info.jistota ? 100 : Math.min(98, st.presnost + 10), krit: st.krit + (info.krit || 0)
        });
    }
    for (const rel of s.hrac.relikvie) {
        const info = RELIKVIE[rel.typ];
        if (!info.aktivni || s.ukradeno?.id === rel.id) continue;
        akce.push({
            id: `relikvie:${rel.id}`, typ: "relikvie", relikvie: rel.typ, nazev: info.aktivni, popis: info.popis,
            cil: ["lifesteal", "hrom", "zlato", "lebka"].includes(rel.typ) ? "jeden" : "sebe", pouzito: s.pouziteRelikvie.includes(rel.id)
        });
    }
    return akce;
}

// ---------- PRŮBĚH KOL ----------
function noveKolo(s) {
    s.kolo++;
    const st = statyHrace(s);
    const ucastnici = [{ kdo: "hrac", ini: st.iniciativa + s.r() * 5 }];
    for (const n of zivi(s)) ucastnici.push({ kdo: n.id, ini: n.iniciativa + s.r() * 5 });
    s.fronta = ucastnici.sort((a, b) => b.ini - a.ini).map(u => u.kdo);
    // první kolo po přepadení / prvním úderu: kdo překvapil, jde první
    if (s.kolo === 1 && s.prekvapeni) {
        const nepr = s.fronta.filter(k => k !== "hrac");
        s.fronta = s.prekvapeni === "hrac" ? ["hrac", ...nepr] : [...nepr, "hrac"];
    }
}

/** Posune souboj na dalšího, kdo hraje. Vrátí události začátku tahu (krvácení, omráčení…). */
export function dalsiTah(s) {
    const udalosti = [];
    for (let pojistka = 0; pojistka < 50 && !s.konec; pojistka++) {
        if (!s.fronta.length) noveKolo(s);
        const kdo = s.fronta.shift();
        if (kdo === "hrac") {
            // efekty na hráči na začátku jeho tahu
            s.ef.uskok = false;
            s.ef.kryt = false;
            if (s.tal.leceniTah && s.hrac.hp < s.hrac.maxhp) {
                const plus = Math.max(1, Math.round(s.hrac.maxhp * s.tal.leceniTah));
                s.hrac.hp = Math.min(s.hrac.maxhp, s.hrac.hp + plus);
                udalosti.push({ typ: "leceni", dmg: plus });
            }
            for (const typ of ["krvaceni", "otrava"]) {
                if (s.ef[typ] > 0) {
                    s.ef[typ]--;
                    const dmg = Math.max(1, Math.round(s.dotHrac[typ] * (1 - (s.tal.dotOdolnost || 0))));
                    s.hrac.hp -= dmg;
                    udalosti.push({ typ: "dot", cil: "hrac", druh: typ, dmg });
                }
            }
            for (const k of ["kyselina", "unava", "pokrik", "olovo", "trny", "stin", "krvavaOcel"]) if (s.ef[k] > 0) s.ef[k]--;
            if (zkontrolujSmrtHrace(s, udalosti)) return udalosti;
            s.naTahu = "hrac";
            udalosti.push({ typ: "tah", kdo: "hrac" });
            return udalosti;
        }
        const n = s.nepratele.find(x => x.id === kdo);
        if (!n || n.hp <= 0) continue;
        if (n.dot.krvaceni > 0) {
            n.dot.krvaceni--;
            const dmg = Math.max(1, Math.round(n.dot.krvaceniDmg));
            n.hp -= dmg;
            udalosti.push({ typ: "dot", cil: n.id, druh: "krvaceni", dmg });
            if (n.hp <= 0) {
                smrtNepritele(s, n, udalosti);
                if (s.konec) return udalosti;
                continue;
            }
        }
        if (n.omracen) {
            n.omracen = false;
            udalosti.push({ typ: "omracen", kdo: n.id });
            continue;
        }
        s.naTahu = n.id;
        udalosti.push({ typ: "tah", kdo: n.id });
        return udalosti;
    }
    return udalosti;
}

// ---------- TAH HRÁČE ----------
export function tahHrace(s, idAkce, idCile) {
    const udalosti = [];
    const st = statyHrace(s);
    const cile = zivi(s);
    const cil = cile.find(n => n.id === idCile) || cile[0];

    if (idAkce.startsWith("relikvie:")) {
        const idRel = idAkce.slice(9);
        const rel = s.hrac.relikvie.find(x => x.id === idRel);
        if (!rel || s.pouziteRelikvie.includes(idRel)) return udalosti;
        s.pouziteRelikvie.push(idRel);
        udalosti.push({ typ: "relikvie", relikvie: rel.typ });
        const h = s.hrac;
        const k = silaRelikvie(rel, s.tal.relikvie || 0);
        if (rel.typ === "rychlost") {
            s.fronta.unshift("hrac");
            udalosti.push({ typ: "text", text: "Čas se zastavil!" });
        } else if (rel.typ === "ohen") {
            for (const n of cile) {
                const dmg = Math.round((8 + (h.hloubka || 0) * 1.6) * k);
                n.hp -= dmg;
                udalosti.push({ typ: "zasah", cil: n.id, dmg, ohen: true });
                if (n.hp <= 0) smrtNepritele(s, n, udalosti);
            }
        } else if (rel.typ === "krvaceni" || rel.typ === "otrava") {
            const plus = Math.round(h.maxhp * Math.min(0.6, (rel.typ === "krvaceni" ? 0.25 : 0.2) * k));
            h.hp = Math.min(h.maxhp, h.hp + plus);
            s.ef[rel.typ] = 0;
            udalosti.push({ typ: "leceni", dmg: plus });
        } else if (rel.typ === "kyselina") {
            s.ef.olovo = 3;
            s.olovoSila = Math.round(6 * k);
            s.ef.kyselina = 0;
            udalosti.push({ typ: "text", text: `+${s.olovoSila} obrany` });
        } else if (rel.typ === "autokryt") {
            s.ef.stit = Math.round(2 * k);
            udalosti.push({ typ: "text", text: "Kouzelný štít" });
        } else if (rel.typ === "lifesteal" && cil) {
            const dmg = zautoc(s, st, { ...DOVEDNOSTI.sek, nasobek: k }, cil, udalosti, { jistota: true });
            if (dmg > 0) {
                h.hp = Math.min(h.maxhp, h.hp + dmg);
                udalosti.push({ typ: "leceni", dmg });
            }
        } else if (rel.typ === "hrom" && cil) {
            udalosti.push({ typ: "text", text: "BLESK!" });
            zautoc(s, st, { nazev: "Blesk", nasobek: 1.6 * k, pruraz: 0.5 }, cil, udalosti, { jistota: true });
            if (cil.hp > 0 && (!cil.boss || sance(50, s.r))) { cil.omracen = true; udalosti.push({ typ: "efekt", cil: cil.id, text: "OMRÁČEN" }); }
        } else if (rel.typ === "led") {
            udalosti.push({ typ: "text", text: "MRÁZ!" });
            for (const n of cile) if (!n.boss || sance(40 * k, s.r)) { n.omracen = true; udalosti.push({ typ: "efekt", cil: n.id, text: "ZMRZLÝ" }); }
        } else if (rel.typ === "trn") {
            s.ef.trny = 2;
            udalosti.push({ typ: "text", text: "Koruna trnů" });
        } else if (rel.typ === "krev") {
            const obet = Math.round(h.maxhp * 0.15);
            h.hp = Math.max(1, h.hp - obet);
            s.ef.zurivost = true;
            udalosti.push({ typ: "zasah", cil: "hrac", dmg: obet });
            udalosti.push({ typ: "text", text: "Krvavá oběť" });
        } else if (rel.typ === "stin") {
            s.ef.stin = Math.round(2 * Math.min(1.5, k));
            udalosti.push({ typ: "text", text: "Splynul/a jsi se stíny" });
        } else if (rel.typ === "zlato" && cil) {
            if (cil.boss) {
                udalosti.push({ typ: "efekt", cil: cil.id, text: "NEUPLATITELNÝ" });
            } else {
                cil.uprchl = true;
                udalosti.push({ typ: "efekt", cil: cil.id, text: "BERE ZLATO A MIZÍ" });
                smrtNepritele(s, cil, udalosti);
            }
        } else if (rel.typ === "lebka" && cil) {
            cil.kletba = 3;
            udalosti.push({ typ: "efekt", cil: cil.id, text: "PROKLET" });
        } else if (rel.typ === "cerna-ruze") {
            s.ef.ruze = true;
            udalosti.push({ typ: "text", text: "Šepot růže…" });
        } else if (rel.typ === "krvavy-koral") {
            s.ef.krvavaOcel = 3;
            udalosti.push({ typ: "text", text: "Krvavá ocel!" });
        } else if (rel.typ === "roh") {
            udalosti.push({ typ: "text", text: "Zatroubení!" });
            if (!(h.panosi || []).length) { s.ef.pokrik = 4; }
            for (const p of h.panosi || []) utokPanose(s, st, p, cil, udalosti, k * 0.8);
        }
        konecTahuHrace(s, udalosti);
        return udalosti;
    }

    if (idAkce.startsWith("panos:")) {
        const p = (s.hrac.panosi || []).find(x => x.typ === idAkce.slice(6));
        if (!p) return udalosti;
        utokPanose(s, st, p, cil, udalosti, 1);
        konecTahuHrace(s, udalosti);
        return udalosti;
    }

    const d = DOVEDNOSTI[idAkce];
    if (!d) return udalosti;
    if (d.postoj) {
        if (idAkce === "uskok") s.ef.uskok = true;
        if (idAkce === "kryt") s.ef.kryt = true;
        if (idAkce === "pokrik") s.ef.pokrik = 4;
        udalosti.push({ typ: "postoj", dovednost: idAkce });
        konecTahuHrace(s, udalosti);
        return udalosti;
    }
    udalosti.push({ typ: "utok", kdo: "hrac", dovednost: idAkce });
    const terce = d.vsichni ? cile : [cil];
    const dd = d.vsichni && s.syn.rozmach ? { ...d, nasobek: d.nasobek * (1 + s.syn.rozmach) } : d;
    for (const t of terce) {
        for (let i = 0; i < (d.zasahy || 1); i++) {
            if (t.hp > 0) zautoc(s, st, dd, t, udalosti);
        }
    }
    // synergie Tanec času: šance na další útok
    if (s.syn.dalsiUtok && !d.vsichni && sance(s.syn.dalsiUtok, s.r)) {
        const dalsi = zivi(s).find(n => n.id === cil?.id) || zivi(s)[0];
        if (dalsi) { udalosti.push({ typ: "text", text: "Tanec času!" }); zautoc(s, st, d, dalsi, udalosti); }
    }
    konecTahuHrace(s, udalosti);
    return udalosti;
}

function zautoc(s, st, d, cil, udalosti, { jistota = false } = {}) {
    const presnost = Math.min(98, st.presnost + (d.presnost || 0) + (d === DOVEDNOSTI.mocny ? s.tal.mocnyPresnost || 0 : 0) - (cil.uhyb || 0));
    if (!jistota && !sance(presnost, s.r)) {
        udalosti.push({ typ: "minul", cil: cil.id });
        return 0;
    }
    const ruze = s.ef.ruze && !d.panos;
    if (ruze) s.ef.ruze = false;
    const krit = ruze || s.ef.slabina || sance(st.krit + (d.krit || 0), s.r);
    s.ef.slabina = false;
    let dmg = mezi(st.dmg[0], st.dmg[1], s.r) * (d.nasobek || 1) * (krit ? HRAC.kritNasobek + (s.tal.kritNasobek || 0) : 1);
    if (cil.hp < cil.maxhp * 0.3) dmg *= 1 + (s.tal.poprava || 0) + (s.syn.poprava || 0);
    if (s.prvniUtok && !d.panos) { dmg *= 1 + (s.tal.prvniUder || 0); s.prvniUtok = false; }
    if (s.bonusPrvni && !d.panos) { dmg *= 1 + s.bonusPrvni; s.bonusPrvni = 0; }   // útok ze zálohy
    if (s.ef.zurivost && !d.panos) { dmg *= 2; s.ef.zurivost = false; }
    if (s.tal.protiZlu && (cil.boss || cil.varianta === "demon" || cil.varianta === "killer")) dmg *= 1 + s.tal.protiZlu;
    const pruraz = ruze ? 1 : d.pruraz || (krit ? 0.3 : 0);
    dmg = Math.max(1, Math.round(dmg * (1 - snizeni(cil.obrana) * (1 - pruraz))));
    cil.hp -= dmg;
    udalosti.push({ typ: "zasah", cil: cil.id, dmg, krit });
    const vampir = (s.tal.vampir || 0) + (s.syn.vampir || 0);
    if (vampir > 0 && s.hrac.hp < s.hrac.maxhp) {
        const plus = Math.max(1, Math.round(dmg * vampir));
        s.hrac.hp = Math.min(s.hrac.maxhp, s.hrac.hp + plus);
        udalosti.push({ typ: "leceni", dmg: plus });
    }
    const koral = relK(s, "krvavy-koral");
    if (d.krvaceni || (s.tal.krvaceniSance && sance(s.tal.krvaceniSance, s.r)) || (koral && (s.ef.krvavaOcel > 0 || sance(20 * koral, s.r)))) {
        cil.dot.krvaceni = d.krvaceni || 3;
        cil.dot.krvaceniDmg = Math.max(1, dmg * 0.35 * (1 + (s.tal.krvaceniSila || 0) + (s.syn.krvaceniSila || 0)));
        udalosti.push({ typ: "efekt", cil: cil.id, text: "KRVÁCÍ" });
    }
    if (d.drtiZbroj && cil.obrana > 0) {
        cil.obrana *= 1 - Math.min(0.9, d.drtiZbroj + (s.tal.drtivy || 0));
        udalosti.push({ typ: "efekt", cil: cil.id, text: "ZBROJ PRASKLA" });
    }
    const sanceOmraceni = (d.omraceni ? d.omraceni + (s.tal.omraceni || 0) : (s.tal.omraceniSance || 0)) + (d.panos ? 0 : s.syn.omraceniSance || 0);
    if (sanceOmraceni && sance(cil.boss ? sanceOmraceni / 2 : sanceOmraceni, s.r) && cil.hp > 0) {
        cil.omracen = true;
        udalosti.push({ typ: "efekt", cil: cil.id, text: "OMRÁČEN" });
    }
    // zmrazení (Ledové srdce, synergie Ledový hrot)
    const sanceZmrazeni = 8 * relK(s, "led") + (s.syn.zmrazeni || 0);
    if (sanceZmrazeni && !cil.omracen && cil.hp > 0 && sance(cil.boss ? sanceZmrazeni / 2 : sanceZmrazeni, s.r)) {
        cil.omracen = true;
        udalosti.push({ typ: "efekt", cil: cil.id, text: "ZMRZLÝ" });
    }
    // pasivní upíří zub
    if (maRelikvii(s, "lifesteal") && sance(Math.min(60, 20 * relK(s, "lifesteal")), s.r)) {
        const plus = Math.round(dmg * 0.3);
        s.hrac.hp = Math.min(s.hrac.maxhp, s.hrac.hp + plus);
        udalosti.push({ typ: "leceni", dmg: plus });
    }
    if (cil.hp <= 0) smrtNepritele(s, cil, udalosti);
    return dmg;
}

function utokPanose(s, st, p, cil, udalosti, nasobek) {
    const info = PANOSI[p.typ];
    if (!info) return;
    udalosti.push({ typ: "panos", jmeno: p.jmeno, utok: info.utok });
    const d = { panos: true, nasobek: info.nasobek * (1 + (s.tal.panos || 0)) * nasobek, krit: info.krit || 0, omraceni: info.omraceni || 0, presnost: 10 };
    const terce = info.vsichni ? zivi(s) : [zivi(s).find(n => n.id === cil?.id) || zivi(s)[0]].filter(Boolean);
    for (const t of terce) if (t.hp > 0) zautoc(s, st, d, t, udalosti, { jistota: !!info.jistota });
}

function konecTahuHrace(s, udalosti) {
    s.naTahu = null;
    if (!zivi(s).length) {
        s.konec = "vyhra";
        udalosti.push({ typ: "konec", vysledek: "vyhra" });
    }
}

function smrtNepritele(s, n, udalosti) {
    n.hp = 0;
    if (!n.uprchl) s.zabito++;
    udalosti.push({ typ: "smrt", kdo: n.id });
    const lebka = relK(s, "lebka");
    if (lebka && !n.uprchl && s.hrac.hp < s.hrac.maxhp) {
        const plus = Math.max(1, Math.round(s.hrac.maxhp * 0.04 * lebka));
        s.hrac.hp = Math.min(s.hrac.maxhp, s.hrac.hp + plus);
        udalosti.push({ typ: "leceni", dmg: plus });
    }
    s.fronta = s.fronta.filter(k => k !== n.id);
    if (n.schopnosti.includes("vybuch")) {
        udalosti.push({ typ: "vybuch", kdo: n.id });
        if (!maRelikvii(s, "ohen")) {
            const dmg = Math.round(s.hrac.maxhp * 0.15 + n.dmg[1]);
            s.hrac.hp -= dmg;
            udalosti.push({ typ: "zasah", cil: "hrac", dmg, vybuch: true });
            if (zkontrolujSmrtHrace(s, udalosti)) return;
        }
    }
    if (!zivi(s).length && !s.konec) {
        s.konec = "vyhra";
        udalosti.push({ typ: "konec", vysledek: "vyhra" });
    }
}

function zkontrolujSmrtHrace(s, udalosti) {
    if (s.hrac.hp > 0) return false;
    if (s.tal.posledniDech && !s.hrac.posledniDechPouzit) {
        s.hrac.posledniDechPouzit = true;
        s.hrac.hp = 1;
        udalosti.push({ typ: "text", text: "NEZLOMNÝ!" });
        return false;
    }
    if (maRelikvii(s, "cerna-ruze") && !s.hrac.ruzePouzita) {
        s.hrac.ruzePouzita = true;
        s.hrac.hp = Math.round(s.hrac.maxhp * 0.3);
        udalosti.push({ typ: "text", text: "ČERNÁ RŮŽE TĚ ZACHRÁNILA" });
        return false;
    }
    if (maRelikvii(s, "zivot") && !s.hrac.zivotPouzit) {
        s.hrac.zivotPouzit = true;
        s.hrac.hp = Math.round(s.hrac.maxhp * Math.min(1, 0.5 * relK(s, "zivot")));
        s.ef.krvaceni = s.ef.otrava = 0;
        udalosti.push({ typ: "fenix" });
        return false;
    }
    s.konec = "prohra";
    udalosti.push({ typ: "konec", vysledek: "prohra" });
    return true;
}

// ---------- TAH NEPŘÍTELE ----------
export function tahNepritele(s) {
    const udalosti = [];
    const n = s.nepratele.find(x => x.id === s.naTahu);
    s.naTahu = null;
    if (!n || n.hp <= 0) return udalosti;
    const st = statyHrace(s);
    if (n.kletba > 0) n.kletba--;
    // ---------- FÁZE BOSSŮ ----------
    if (n.fazeMax) {
        // 2. fáze (pod 50 % životů): zuřivost – silnější, rychlejší a přivolá pomoc
        if (n.faze === 1 && n.hp <= n.maxhp * 0.5) {
            n.faze = 2;
            n.dmg = n.dmg.map(x => x * 1.3);
            n.iniciativa += 2;
            udalosti.push({ typ: "faze", kdo: n.id, text: "ZUŘIVOST!", zapis: `<strong>${n.nazev}</strong> zuří! Je silnější a rychlejší.` });
            if (s.privolej && zivi(s).length < 4) {
                const novy = s.privolej(n);
                if (novy) {
                    Object.assign(novy, { dot: { krvaceni: 0, krvaceniDmg: 0 }, omracen: false, id: novy.id || Math.random().toString(36).slice(2, 7) });
                    s.nepratele.push(novy);
                    udalosti.push({ typ: "privolani", kdo: n.id, novy: novy.id });
                }
            }
            return udalosti;
        }
        // 3. fáze (pod 25 %, hlubší bossové): každý 3. tah ohlášený drtivý úder
        if (n.fazeMax >= 3 && n.faze === 2 && n.hp <= n.maxhp * 0.25) {
            n.faze = 3;
            n.citacUderu = 0;
            udalosti.push({ typ: "faze", kdo: n.id, text: "POSLEDNÍ VZDOR!", zapis: `<strong>${n.nazev}</strong> sbírá poslední síly – chystá drtivé údery!` });
        }
        if (n.faze === 3) {
            if (n.nabiti) {
                // drtivý úder: dvojnásobná síla, jde zčásti přes zbroj; postoj Kryt a úskok pomáhají
                n.nabiti = false;
                udalosti.push({ typ: "utok", kdo: n.id });
                if (s.ef.uskok && sance(60, s.r)) { udalosti.push({ typ: "minul", cil: "hrac", kdo: n.id }); return udalosti; }
                let dmg = mezi(n.dmg[0], n.dmg[1], s.r) * 2.2 * (1 - snizeni(st.obrana) * 0.5) * (s.ef.kryt ? 0.35 : 1);
                dmg = Math.max(1, Math.round(dmg));
                s.hrac.hp -= dmg;
                udalosti.push({ typ: "text", text: "DRTIVÝ ÚDER!" });
                udalosti.push({ typ: "zasah", cil: "hrac", dmg, kdo: n.id, drtivy: true });
                zkontrolujSmrtHrace(s, udalosti);
                return udalosti;
            }
            n.citacUderu = (n.citacUderu || 0) + 1;
            if (n.citacUderu % 3 === 1) {
                n.nabiti = true;
                udalosti.push({ typ: "faze", kdo: n.id, text: "NABÍRÁ SÍLU…", zapis: `<strong>${n.nazev}</strong> se napřahuje k drtivému úderu! Příští tah se kryj (postoj Kryt nebo Úskok).` });
                return udalosti;
            }
        }
    }
    // přivolání pomoci: místo útoku si zavolá slabšího pomocníka (max. 4 nepřátelé naráz)
    n.cekaniPrivolani = Math.max(0, (n.cekaniPrivolani || 0) - 1);
    if (n.schopnosti.includes("privolani") && s.privolej && !n.cekaniPrivolani && zivi(s).length < 4 && sance(n.boss ? 40 : 30, s.r)) {
        const novy = s.privolej(n);
        if (novy) {
            Object.assign(novy, { dot: { krvaceni: 0, krvaceniDmg: 0 }, omracen: false, id: novy.id || Math.random().toString(36).slice(2, 7) });
            s.nepratele.push(novy);
            n.cekaniPrivolani = 3;
            udalosti.push({ typ: "privolani", kdo: n.id, novy: novy.id });
            return udalosti;
        }
    }
    udalosti.push({ typ: "utok", kdo: n.id });
    const presnost = 78 + (n.boss ? 6 : 0) - st.uhyb - (s.ef.stin > 0 ? 50 : 0);
    if (!sance(presnost, s.r)) {
        udalosti.push({ typ: "minul", cil: "hrac", kdo: n.id });
        // protiútok po úhybu
        if (s.tal.protiutok && sance(s.tal.protiutok, s.r) && n.hp > 0) {
            udalosti.push({ typ: "text", text: "Protiútok!" });
            zautoc(s, st, DOVEDNOSTI.sek, n, udalosti);
        }
        return udalosti;
    }
    const sanceBloku = (maRelikvii(s, "autokryt") ? 15 * relK(s, "autokryt") : 0) + (s.syn.blok || 0);
    if (s.ef.stit > 0 || (sanceBloku && sance(Math.min(60, sanceBloku), s.r))) {
        if (s.ef.stit > 0) s.ef.stit--;
        udalosti.push({ typ: "vykryto", kdo: n.id });
        return udalosti;
    }
    let dmg = mezi(n.dmg[0], n.dmg[1], s.r) * (1 - snizeni(st.obrana)) * (s.ef.kryt ? 0.4 - (s.tal.kryt || 0) / 100 : 1) * (n.kletba > 0 ? 0.6 : 1);
    dmg = Math.max(1, Math.round(dmg));
    s.hrac.hp -= dmg;
    udalosti.push({ typ: "zasah", cil: "hrac", dmg, kdo: n.id });
    // trny vrací část poškození
    const trny = s.ef.trny > 0 ? 0.6 : 0.15 * relK(s, "trn");
    if (trny > 0 && n.hp > 0) {
        const zpet = Math.max(1, Math.round(dmg * trny));
        n.hp -= zpet;
        udalosti.push({ typ: "zasah", cil: n.id, dmg: zpet, trny: true });
        if (n.hp <= 0) smrtNepritele(s, n, udalosti);
    }

    for (const sch of n.schopnosti) {
        if (sch === "krvaceni" && !maRelikvii(s, "krvaceni") && sance(40, s.r)) {
            s.ef.krvaceni = 3; s.dotHrac.krvaceni = Math.max(1, n.dmg[1] * 0.3);
            udalosti.push({ typ: "efekt", cil: "hrac", text: "KRVÁCENÍ" });
        }
        if (sch === "otrava" && !maRelikvii(s, "otrava") && sance(40, s.r)) {
            s.ef.otrava = 4; s.dotHrac.otrava = Math.max(1, n.dmg[1] * 0.2);
            udalosti.push({ typ: "efekt", cil: "hrac", text: "OTRAVA" });
        }
        if (sch === "kyselina" && !maRelikvii(s, "kyselina") && sance(35, s.r)) {
            s.ef.kyselina = 3;
            udalosti.push({ typ: "efekt", cil: "hrac", text: "KYSELINA" });
        }
        if (sch === "unava" && sance(35, s.r)) {
            s.ef.unava = 2;
            udalosti.push({ typ: "efekt", cil: "hrac", text: "ÚNAVA" });
        }
        if (sch === "lifesteal") {
            n.hp = Math.min(n.maxhp, n.hp + dmg * 0.3);
        }
        if (sch === "rozbiti") {
            const z = s.hrac.zbran;
            if (z && z.uroven > 0 && s.ukradeno?.id !== z.id && sance(12 * (1 - z.uroven * 0.12), s.r)) {
                z.uroven--;
                udalosti.push({ typ: "rozbiti" });
            }
        }
    }
    zkontrolujSmrtHrace(s, udalosti);
    return udalosti;
}

// ---------- ZAČÁTEK SOUBOJE: klon a krádež ----------
export function zacatekSouboje(s) {
    const udalosti = [];
    const prvni = s.nepratele[0];
    if (prvni.schopnosti.includes("klon")) {
        const klon = {
            ...prvni, id: prvni.id + "k", nazev: `${prvni.nazev} (klon)`, klon: true, boss: null, fazeMax: 0, faze: 0, nabiti: false,
            hp: Math.round(prvni.maxhp * (prvni.boss ? 0.35 : 0.6)), maxhp: Math.round(prvni.maxhp * (prvni.boss ? 0.35 : 0.6)),
            schopnosti: prvni.schopnosti.filter(x => x !== "klon"),
            dot: { krvaceni: 0, krvaceniDmg: 0 }, omracen: false
        };
        s.nepratele.push(klon);
        udalosti.push({ typ: "klon", kdo: klon.id });
    }
    if (prvni.schopnosti.includes("kradez") && sance(60, s.r)) {
        const moznosti = [s.hrac.zbran, ...s.hrac.relikvie].filter(Boolean);
        if (moznosti.length) {
            const vec = moznosti[Math.floor(s.r() * moznosti.length)];
            s.ukradeno = vec;
            prvni.dmg = prvni.dmg.map(x => x * 1.25);
            udalosti.push({ typ: "kradez", kdo: prvni.id, vec });
        }
    }
    return udalosti;
}
