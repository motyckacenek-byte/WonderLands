// ==========================================
// KOBKA – TAHOVÝ SOUBOJ (čistá logika, bez kreslení)
//
// Každé kolo se všichni seřadí podle rychlosti (iniciativa + kostka).
// Hráč na svém tahu vybere útok zbraně, dovednost postoje nebo relikvii.
// Funkce vracejí seznam událostí, podle kterých hra kreslí animace.
// ==========================================

import { HRAC, RYTIRI, ZBRANE, ZBROJE, UROVNE, DOVEDNOSTI, RELIKVIE, efektyStromu } from "./data.js";

const snizeni = obrana => Math.max(0, obrana) / (Math.max(0, obrana) + 15);
const mezi = (a, b, r) => a + r() * (b - a);
const sance = (procent, r) => r() * 100 < procent;

/**
 * hrac: { hp, maxhp, rytir, zbran, zbroj, relikvie: [], buff: {sila, rychlost, obrana}, zivotPouzit, hloubka,
 *         talenty: [ID dovedností ze stromu], posledniDechPouzit }
 * nepratele: [{ nazev, hp, maxhp, dmg: [min,max], iniciativa, obrana, uhyb, schopnosti: [], boss? }]
 */
export function vytvorSouboj(hrac, nepratele, r = Math.random) {
    const s = {
        r, hrac, nepratele,
        tal: efektyStromu(hrac.rytir, hrac.talenty || []),
        kolo: 0, fronta: [], naTahu: null,
        ef: { krvaceni: 0, otrava: 0, kyselina: 0, unava: 0, uskok: false, kryt: false, pokrik: 0, olovo: 0, stit: 0, slabina: false },
        dotHrac: { krvaceni: 0, otrava: 0 },
        pouziteRelikvie: [],
        ukradeno: null,
        konec: null
    };
    for (const n of nepratele) Object.assign(n, { dot: { krvaceni: 0, krvaceniDmg: 0 }, omracen: false, id: n.id || Math.random().toString(36).slice(2, 7) });
    return s;
}

const maRelikvii = (s, typ) => s.hrac.relikvie.some(x => x.typ === typ && s.ukradeno?.id !== x.id);
const zivi = s => s.nepratele.filter(n => n.hp > 0);

// ---------- ODVOZENÉ STATISTIKY HRÁČE ----------
export function statyHrace(s) {
    const h = s.hrac;
    const rytir = RYTIRI[h.rytir] || RYTIRI.standardni;
    const zbranVeci = h.zbran && s.ukradeno?.id !== h.zbran.id ? h.zbran : null;
    const z = zbranVeci ? ZBRANE[zbranVeci.typ] : HRAC.pest;
    const nasobekZ = zbranVeci ? UROVNE[zbranVeci.uroven].nasobek : 1;
    const [zdatDmg, zdatPresnost] = rytir.zdatnost[z.trida];
    const b = h.zbroj ? ZBROJE[h.zbroj.typ] : null;
    const nasobekB = h.zbroj ? UROVNE[h.zbroj.uroven].nasobek : 0;
    const t = s.tal;
    const silaBonus = (1 + 0.2 * h.buff.sila + (t.dmg || 0) + (t.dmgTrida[z.trida] || 0)) * (s.ef.pokrik > 0 ? 1.35 : 1);
    let obrana = (b ? b.obrana * nasobekB : 0) + (rytir.obrana || 0) + (t.obrana || 0) + 4 * h.buff.obrana + (s.ef.olovo > 0 ? 6 : 0);
    if (s.ef.kyselina > 0) obrana *= 0.6;
    return {
        dmg: [z.dmg[0] * nasobekZ * zdatDmg * silaBonus, z.dmg[1] * nasobekZ * zdatDmg * silaBonus],
        presnost: HRAC.presnost + zdatPresnost + (t.presnost || 0),
        krit: HRAC.krit + (z.krit || 0) + (rytir.krit || 0) + (t.krit || 0),
        obrana,
        uhyb: rytir.uhyb + (b ? b.uhyb : 0) + (t.uhyb || 0) + (s.ef.uskok ? 45 + (t.uskok || 0) : 0),
        iniciativa: rytir.iniciativa + (z.iniciativa || 0) + (b ? b.iniciativa : 0) + 2 * h.buff.rychlost + (t.iniciativa || 0)
            + (maRelikvii(s, "rychlost") ? 2 : 0) - (s.ef.unava > 0 ? 3 : 0),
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
    for (const rel of s.hrac.relikvie) {
        const info = RELIKVIE[rel.typ];
        if (!info.aktivni || s.ukradeno?.id === rel.id) continue;
        akce.push({
            id: `relikvie:${rel.id}`, typ: "relikvie", relikvie: rel.typ, nazev: info.aktivni, popis: info.popis,
            cil: rel.typ === "lifesteal" ? "jeden" : "sebe", pouzito: s.pouziteRelikvie.includes(rel.id)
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
            for (const k of ["kyselina", "unava", "pokrik", "olovo"]) if (s.ef[k] > 0) s.ef[k]--;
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
        if (rel.typ === "rychlost") {
            s.fronta.unshift("hrac");
            udalosti.push({ typ: "text", text: "Čas se zastavil!" });
        } else if (rel.typ === "ohen") {
            for (const n of cile) {
                const dmg = Math.round(8 + (h.hloubka || 0) * 1.2);
                n.hp -= dmg;
                udalosti.push({ typ: "zasah", cil: n.id, dmg, ohen: true });
                if (n.hp <= 0) smrtNepritele(s, n, udalosti);
            }
        } else if (rel.typ === "krvaceni" || rel.typ === "otrava") {
            const plus = Math.round(h.maxhp * (rel.typ === "krvaceni" ? 0.25 : 0.2));
            h.hp = Math.min(h.maxhp, h.hp + plus);
            s.ef[rel.typ] = 0;
            udalosti.push({ typ: "leceni", dmg: plus });
        } else if (rel.typ === "kyselina") {
            s.ef.olovo = 3;
            s.ef.kyselina = 0;
            udalosti.push({ typ: "text", text: "+6 obrany" });
        } else if (rel.typ === "autokryt") {
            s.ef.stit = 2;
            udalosti.push({ typ: "text", text: "Kouzelný štít" });
        } else if (rel.typ === "lifesteal" && cil) {
            const dmg = zautoc(s, st, DOVEDNOSTI.sek, cil, udalosti, { jistota: true });
            if (dmg > 0) {
                h.hp = Math.min(h.maxhp, h.hp + dmg);
                udalosti.push({ typ: "leceni", dmg });
            }
        }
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
    for (const t of terce) {
        for (let i = 0; i < (d.zasahy || 1); i++) {
            if (t.hp > 0) zautoc(s, st, d, t, udalosti);
        }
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
    const krit = s.ef.slabina || sance(st.krit + (d.krit || 0), s.r);
    s.ef.slabina = false;
    let dmg = mezi(st.dmg[0], st.dmg[1], s.r) * (d.nasobek || 1) * (krit ? HRAC.kritNasobek + (s.tal.kritNasobek || 0) : 1);
    const pruraz = d.pruraz || (krit ? 0.3 : 0);
    dmg = Math.max(1, Math.round(dmg * (1 - snizeni(cil.obrana) * (1 - pruraz))));
    cil.hp -= dmg;
    udalosti.push({ typ: "zasah", cil: cil.id, dmg, krit });
    if (d.krvaceni || (s.tal.krvaceniSance && sance(s.tal.krvaceniSance, s.r))) {
        cil.dot.krvaceni = d.krvaceni || 3;
        cil.dot.krvaceniDmg = Math.max(1, dmg * 0.35 * (1 + (s.tal.krvaceniSila || 0)));
        udalosti.push({ typ: "efekt", cil: cil.id, text: "KRVÁCÍ" });
    }
    if (d.drtiZbroj && cil.obrana > 0) {
        cil.obrana *= 1 - Math.min(0.9, d.drtiZbroj + (s.tal.drtivy || 0));
        udalosti.push({ typ: "efekt", cil: cil.id, text: "ZBROJ PRASKLA" });
    }
    const sanceOmraceni = d.omraceni ? d.omraceni + (s.tal.omraceni || 0) : (s.tal.omraceniSance || 0);
    if (sanceOmraceni && sance(cil.boss ? sanceOmraceni / 2 : sanceOmraceni, s.r) && cil.hp > 0) {
        cil.omracen = true;
        udalosti.push({ typ: "efekt", cil: cil.id, text: "OMRÁČEN" });
    }
    // pasivní upíří zub
    if (maRelikvii(s, "lifesteal") && sance(20, s.r)) {
        const plus = Math.round(dmg * 0.3);
        s.hrac.hp = Math.min(s.hrac.maxhp, s.hrac.hp + plus);
        udalosti.push({ typ: "leceni", dmg: plus });
    }
    if (cil.hp <= 0) smrtNepritele(s, cil, udalosti);
    return dmg;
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
    udalosti.push({ typ: "smrt", kdo: n.id });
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
    if (maRelikvii(s, "zivot") && !s.hrac.zivotPouzit) {
        s.hrac.zivotPouzit = true;
        s.hrac.hp = Math.round(s.hrac.maxhp * 0.5);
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
    udalosti.push({ typ: "utok", kdo: n.id });
    const presnost = 78 + (n.boss ? 6 : 0) - st.uhyb;
    if (!sance(presnost, s.r)) {
        udalosti.push({ typ: "minul", cil: "hrac", kdo: n.id });
        return udalosti;
    }
    if (s.ef.stit > 0 || (maRelikvii(s, "autokryt") && sance(15, s.r))) {
        if (s.ef.stit > 0) s.ef.stit--;
        udalosti.push({ typ: "vykryto", kdo: n.id });
        return udalosti;
    }
    let dmg = mezi(n.dmg[0], n.dmg[1], s.r) * (1 - snizeni(st.obrana)) * (s.ef.kryt ? 0.4 - (s.tal.kryt || 0) / 100 : 1);
    dmg = Math.max(1, Math.round(dmg));
    s.hrac.hp -= dmg;
    udalosti.push({ typ: "zasah", cil: "hrac", dmg, kdo: n.id });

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
            ...prvni, id: prvni.id + "k", nazev: `${prvni.nazev} (klon)`, klon: true, boss: null,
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
