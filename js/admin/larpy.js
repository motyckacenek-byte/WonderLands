// ==========================================
// ADMINISTRACE – LARPY
// Úprava obsahu stránek jednotlivých světů (informace, pravidla, co s sebou, obtížnost…).
// ==========================================

import { db, collection, getDocs, doc, setDoc, serverTimestamp, writeBatch, query, where, increment, arrayUnion } from "../firebase.js";
import { escapeHtml, oznameni, prelozChybu } from "../utils.js";
import { SVETY, STAVY_LARPU, OBTIZNOSTI } from "../larpy-data.js";

// Svět s vlastními frakcemi (soubor js/svety/<id>.js) – kvůli zamykání frakcí
async function frakceSveta(id) {
    if (!SVETY.find(s => s.id === id)?.frakce) return null;
    try { return (await import(`../svety/${id}.js`)).FRAKCE; } catch { return null; }
}

const seznam = document.querySelector("[data-seznam-larpu]");
const modal = document.querySelector("[data-modal-larp]");
const form = modal.querySelector("[data-form-larp]");
let data = {};
let upravovany = null;

export function spustLarpy() {
    seznam.addEventListener("click", e => {
        const radek = e.target.closest("[data-svet]");
        if (radek) otevri(radek.dataset.svet);
    });
    form.addEventListener("submit", uloz);
    form.querySelector("[data-ukoncit-beh]").addEventListener("click", ukoncitBeh);
    nacti();
}

async function nacti() {
    try {
        const snap = await getDocs(collection(db, "larpy"));
        data = Object.fromEntries(snap.docs.map(d => [d.id, d.data()]));
        vykresli();
    } catch (chyba) {
        seznam.innerHTML = `<p class="prazdne">LARPy se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</p>`;
    }
}

function vykresli() {
    seznam.innerHTML = `
        <div class="tabulka-obal">
        <table class="tabulka">
            <tr><th>Svět</th><th>Název akce</th><th>Termín</th><th>Obtížnost</th><th>Stav</th><th></th></tr>
            ${SVETY.map(s => {
                const l = data[s.id] || {};
                return `<tr class="klikaci" data-svet="${s.id}">
                    <td><strong>${escapeHtml(s.nazevSveta)}</strong></td>
                    <td>${escapeHtml(l.nazev || "—")}</td>
                    <td>${escapeHtml(l.termin || "—")}</td>
                    <td>${l.obtiznost ? `${"●".repeat(l.obtiznost)}${"○".repeat(5 - l.obtiznost)}` : "—"}</td>
                    <td class="larp-radek__stav">${escapeHtml(STAVY_LARPU[l.stav] || STAVY_LARPU.pripravujeme)}</td>
                    <td><button class="tlacitko tlacitko--obrys tlacitko--male">Upravit</button></td>
                </tr>`;
            }).join("")}
        </table>
        </div>`;
}

async function otevri(id) {
    upravovany = SVETY.find(s => s.id === id);
    const l = data[id] || {};
    form.reset();
    modal.querySelector("[data-nadpis]").textContent = `Upravit LARP – ${upravovany.nazevSveta}`;
    modal.querySelector("[data-nahled]").href = upravovany.stranka;

    form.nazev.value = l.nazev || "";
    form.stav.value = l.stav || "pripravujeme";
    form.podtitul.value = l.podtitul || "";
    form.termin.value = l.termin || "";
    form.misto.value = l.misto || "";
    form.cena.value = l.cena || "";
    form.kapacita.value = l.kapacita || "";
    form.informace.value = l.informace || "";
    form.pravidla.value = l.pravidla || "";
    form.vybava.value = (l.vybava || []).join("\n");
    form.obtiznost.value = String(l.obtiznost || 3);
    form.obtiznostPopis.value = l.obtiznostPopis || "";
    form.zacatek.value = l.zacatek || "";
    form.poplatek.value = l.poplatek ?? "";
    form.slevaNazev.value = l.slevaNazev || "";
    form.poplatekSleva.value = l.poplatekSleva ?? "";

    // Zámky frakcí jen u světů, které frakce mají
    const frakce = await frakceSveta(id);
    const zamky = l.zamky || {};
    form.querySelector("[data-zamky]").hidden = !frakce;
    form.querySelector("[data-pevny-obsah]").hidden = !frakce;
    form.querySelector("[data-zamky-seznam]").innerHTML = frakce ? [...frakce, { id: "vlastni", nazev: "Vlastní postavy" }].map(f => `
        <label class="zaskrtavatko"><input type="checkbox" data-zamek="${f.id}" ${zamky[f.id] ? "checked" : ""}> ${escapeHtml(f.nazev)}</label>`).join("") : "";
    modal.hidden = false;
    form.nazev.focus();
}

async function uloz(e) {
    e.preventDefault();
    const zaznam = {
        nazev: form.nazev.value.trim(),
        stav: form.stav.value,
        podtitul: form.podtitul.value.trim(),
        termin: form.termin.value.trim(),
        misto: form.misto.value.trim(),
        cena: form.cena.value.trim(),
        kapacita: form.kapacita.value.trim(),
        informace: form.informace.value.trim(),
        pravidla: form.pravidla.value.trim(),
        vybava: form.vybava.value.split("\n").map(r => r.trim()).filter(Boolean),
        obtiznost: Number(form.obtiznost.value),
        obtiznostPopis: form.obtiznostPopis.value.trim(),
        zacatek: form.zacatek.value,
        poplatek: form.poplatek.value ? Number(form.poplatek.value) : null,
        slevaNazev: form.slevaNazev.value.trim(),
        poplatekSleva: form.poplatekSleva.value ? Number(form.poplatekSleva.value) : null,
        zamky: Object.fromEntries([...form.querySelectorAll("[data-zamek]")].map(z => [z.dataset.zamek, z.checked])),
        upraveno: serverTimestamp()
    };
    try {
        await setDoc(doc(db, "larpy", upravovany.id), zaznam);
        data[upravovany.id] = zaznam;
        vykresli();
        modal.hidden = true;
        oznameni(`${upravovany.nazevSveta} uložen.`);
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

export { OBTIZNOSTI };

// ==========================================
// UKONČENÍ BĚHU LARPU
// Hráči se zaplacenou přihláškou se zapíšou do historie svých hráčských profilů
// (počet LARPů → rank, postava), vznikne záznam běhu (podle něj se pak smí
// hodnotit spoluhráči) a přihlášky, obsazené postavy a seznam spoluhráčů se
// vyčistí pro další běh. Zdravotní a osobní údaje z přihlášek se tím smažou.
// ==========================================
async function ukoncitBeh() {
    const svet = upravovany;
    const id = svet.id;
    try {
        const snap = await getDocs(query(collection(db, "prihlasky"), where("larp", "==", id)));
        const vse = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        const hraci = vse.filter(p => p.stav === "zaplacena");
        if (!vse.length) return oznameni("Na tento LARP není nikdo přihlášený.", "chyba");
        if (!confirm(`Ukončit běh „${svet.nazevSveta}“?\n\n` +
            `• ${hraci.length} hráčů se zaplacenou přihláškou se zapíše do historie (LARP + postava).\n` +
            `• Všech ${vse.length} přihlášek se smaže (i s osobními údaji). Stáhněte si předtím CSV, pokud je potřebujete.\n` +
            `• Stav LARPu se přepne na „Proběhlo“.\n\nTohle nejde vrátit.`)) return;

        const l = data[id] || {};
        const dnes = new Date().toISOString().slice(0, 10);
        const idBehu = `${id}-${dnes}`;
        const batch = writeBatch(db);
        batch.set(doc(db, "behy", idBehu), {
            svet: id,
            nazev: svet.nazevSveta,
            termin: l.termin || dnes,
            ukonceno: serverTimestamp(),
            hraci: hraci.map(p => p.uzivatelId),
            postavy: Object.fromEntries(hraci.map(p => [p.uzivatelId, p.postavaNazev || ""]))
        });
        for (const p of hraci) {
            batch.set(doc(db, "hraciStaty", p.uzivatelId), {
                larpy: increment(1),
                historie: arrayUnion({ beh: idBehu, svet: id, nazev: svet.nazevSveta, termin: l.termin || dnes, postava: p.postavaNazev || "", frakce: p.frakce || "" })
            }, { merge: true });
        }
        for (const p of vse) {
            batch.delete(doc(db, "prihlasky", p.id));
            batch.delete(doc(db, "ucastnici", `${id}_${p.uzivatelId}`));
            if (p.postava) batch.delete(doc(db, "obsazene", `${id}__${p.postava}`));
        }
        batch.set(doc(db, "larpy", id), { stav: "probehlo" }, { merge: true });
        await batch.commit();
        data[id] = { ...l, stav: "probehlo" };
        form.stav.value = "probehlo";
        vykresli();
        oznameni(`Běh ukončen, ${hraci.length} hráčů zapsáno do historie.`);
    } catch (chyba) {
        console.error(chyba);
        oznameni(prelozChybu(chyba), "chyba");
    }
}
