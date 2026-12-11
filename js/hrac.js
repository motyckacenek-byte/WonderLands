// ==========================================
// PROFIL HRÁČE (hrac.html?id=<uid>)
// Kdokoli vidí přezdívku, avatar, hodnocení a koho hráč sleduje.
// Statistiky, ranky, historii a dotazník jen u veřejného profilu.
// Přihlášený hráč může profil sledovat a po společném LARPu i ohodnotit.
// ==========================================

import {
    auth, db, onAuthStateChanged, doc, getDoc, getDocs, setDoc, collection, query, where,
    serverTimestamp, arrayUnion, arrayRemove
} from "./firebase.js";
import { escapeHtml, oznameni, prelozChybu, parametr } from "./utils.js";
import { SVETY } from "./larpy-data.js";
import {
    AVATARY, DOTAZNIK, tier, avatarHtml, hvezdyHtml, nactiHrace, nactiStaty, nactiHodnoceni
} from "./hraci.js";

const misto = document.querySelector("[data-profil-hrace]");
let id = parametr("id");
let ja = null;          // přihlášený uživatel
let mujProfil = null;   // můj záznam v "hraci"

onAuthStateChanged(auth, async user => {
    ja = user;
    if (!id && user) id = user.uid;
    if (!id) {
        misto.innerHTML = `<div class="karta"><p class="prazdne">Profil nebyl nalezen.</p></div>`;
        return;
    }
    try {
        await vykresli();
    } catch (chyba) {
        console.error(chyba);
        misto.innerHTML = `<div class="hlaska hlaska--chyba">Profil se nepodařilo načíst: ${escapeHtml(prelozChybu(chyba))}</div>`;
    }
});

async function vykresli() {
    const hrac = await nactiHrace(id);
    if (!hrac) {
        misto.innerHTML = `<div class="karta"><p class="prazdne">Tento hráč zatím nemá aktivní hráčský profil.</p></div>`;
        return;
    }
    document.title = `${hrac.prezdivka} – Hráčský profil – VONDRLANDS`;

    const jeMuj = ja?.uid === id;
    const [staty, hodnoceni, sledujici, sledovani, mojeBehy] = await Promise.all([
        nactiStaty(id),
        nactiHodnoceni(id),
        getDocs(query(collection(db, "hraci"), where("sleduje", "array-contains", id))).then(s => s.size).catch(() => 0),
        Promise.all((hrac.sleduje || []).slice(0, 12).map(uid => nactiHrace(uid).catch(() => null))),
        ja && !jeMuj
            ? getDocs(query(collection(db, "behy"), where("hraci", "array-contains", ja.uid))).then(s => s.docs.map(d => ({ id: d.id, ...d.data() }))).catch(() => [])
            : []
    ]);
    if (ja && !jeMuj) mujProfil = await nactiHrace(ja.uid).catch(() => null);

    const skryty = staty === null || (hrac.verejny === false && !jeMuj);
    const s = staty || {};
    const spolecneBehy = mojeBehy.filter(b => (b.hraci || []).includes(id));
    const sleduju = (mujProfil?.sleduje || []).includes(id);
    const obrazek = AVATARY[hrac.avatar]?.obrazek || "img/zlodej.webp";

    misto.innerHTML = `
        <section class="profil-banner">
            <img class="profil-banner__obraz" src="${obrazek}" alt="">
            <div class="profil-banner__obsah">
                ${avatarHtml(hrac, "avatar--obri")}
                <div class="profil-banner__text">
                    <h1>${escapeHtml(hrac.prezdivka)}</h1>
                    ${hvezdyHtml(hodnoceni.prumer, hodnoceni.pocet)}
                    ${hrac.bio ? `<p class="profil-banner__bio">${escapeHtml(hrac.bio)}</p>` : ""}
                    <p class="profil-banner__meta">${sledujici} sledujících · sleduje ${(hrac.sleduje || []).length} · hráčem od ${hrac.vytvoreno?.seconds ? new Date(hrac.vytvoreno.seconds * 1000).toLocaleDateString("cs-CZ") : "—"}</p>
                </div>
                <div class="profil-banner__akce">
                    ${jeMuj ? `<a class="tlacitko tlacitko--obrys" href="ucet.html">Upravit profil</a>`
                        : ja ? `<button class="tlacitko ${sleduju ? "tlacitko--obrys" : ""}" data-sledovat>${sleduju ? "✓ Sleduješ" : "+ Sledovat"}</button>`
                        : `<a class="tlacitko tlacitko--obrys" href="prihlaseni.html?zpet=${encodeURIComponent(`hrac.html?id=${id}`)}">Přihlas se a sleduj</a>`}
                </div>
            </div>
        </section>

        <div class="profil-mrizka">
            <div class="profil-hlavni">
                ${skryty ? `<div class="karta"><p class="prazdne">🔒 Hráč má statistiky skryté.</p></div>` : `
                <div class="karta">
                    <h2>Odehrané LARPy</h2>
                    ${(s.historie || []).length ? `<div class="profil-historie">
                        ${[...s.historie].reverse().map(h => {
                            const svet = SVETY.find(x => x.id === h.svet);
                            return `<a class="profil-historie__polozka" href="${svet?.stranka || "svety.html"}">
                                <span class="profil-historie__svet">${escapeHtml(h.nazev || svet?.nazevSveta || h.svet)}</span>
                                <strong>${escapeHtml(h.postava || "Neznámá postava")}</strong>
                                <small>${escapeHtml(h.termin || "")}</small>
                            </a>`;
                        }).join("")}
                    </div>` : `<p class="prazdne">Zatím žádný odehraný LARP.</p>`}
                </div>
                ${s.dotaznik ? `<div class="karta">
                    <h2>Herní styl</h2>
                    ${Object.entries(DOTAZNIK).map(([klic, o]) => {
                        const hodnoty = [].concat(s.dotaznik[klic] || []).filter(Boolean);
                        return hodnoty.length ? `<p class="profil-styl"><span>${o.otazka}</span>${hodnoty.map(v => `<b class="cip">${escapeHtml(v)}</b>`).join("")}</p>` : "";
                    }).join("")}
                </div>` : ""}`}

                <div class="karta">
                    <h2>Hodnocení od spoluhráčů</h2>
                    ${hodnoceni.seznam.filter(h => h.text).length
                        ? hodnoceni.seznam.filter(h => h.text).slice(0, 10).map(h => `<p class="profil-hodnoceni"><b>${"★".repeat(h.hvezdy)}${"☆".repeat(5 - h.hvezdy)}</b> ${escapeHtml(h.text)}</p>`).join("")
                        : `<p class="prazdne">${hodnoceni.pocet ? "Spoluhráči hodnotili jen hvězdami." : "Zatím bez hodnocení."}</p>`}
                    ${spolecneBehy.length ? formularHodnoceni(spolecneBehy, hodnoceni.seznam) : ""}
                </div>
            </div>

            <aside class="profil-bok">
                ${skryty ? "" : `
                <div class="karta">
                    <h2>Ranky</h2>
                    <div class="hrac-tiery hrac-tiery--sloupec">
                        <div class="hrac-tier"><span>LARPy</span><strong>Tier ${tier(s.larpy, "larpy")}</strong><small>${s.larpy || 0} odehraných</small></div>
                        <div class="hrac-tier hrac-tier--obchod"><span>Obchod</span><strong>Tier ${tier(s.objednavky, "obchod")}</strong><small>${s.objednavky || 0} objednávek</small></div>
                    </div>
                </div>
                <div class="karta">
                    <h2>Statistiky</h2>
                    <dl class="profil-staty">
                        <dt>Odehrané LARPy</dt><dd>${s.larpy || 0}</dd>
                        <dt>Různé postavy</dt><dd>${new Set((s.historie || []).map(h => h.postava).filter(Boolean)).size}</dd>
                        <dt>Navštívené světy</dt><dd>${new Set((s.historie || []).map(h => h.svet)).size}</dd>
                        <dt>Hodnocení</dt><dd>${hodnoceni.pocet ? hodnoceni.prumer.toFixed(1) + " ★" : "—"}</dd>
                    </dl>
                </div>`}
                <div class="karta">
                    <h2>Sleduje</h2>
                    ${sledovani.filter(Boolean).length ? `<div class="profil-sledovani">
                        ${sledovani.filter(Boolean).map(h => `<a href="hrac.html?id=${h.uid}" title="${escapeHtml(h.prezdivka)}">${avatarHtml(h)}<span>${escapeHtml(h.prezdivka)}</span></a>`).join("")}
                    </div>` : `<p class="prazdne">Zatím nikoho.</p>`}
                </div>
            </aside>
        </div>`;

    misto.querySelector("[data-sledovat]")?.addEventListener("click", sledovat);
    misto.querySelector("[data-hodnoceni-form]")?.addEventListener("submit", ohodnotit);
    misto.querySelectorAll("[data-hvezda]").forEach(h => h.addEventListener("click", () => {
        misto.querySelector("[name=hvezdy]").value = h.dataset.hvezda;
        misto.querySelectorAll("[data-hvezda]").forEach(x => x.classList.toggle("plna", +x.dataset.hvezda <= +h.dataset.hvezda));
    }));
}

function formularHodnoceni(behy, seznam) {
    const beh = behy[behy.length - 1];
    const moje = seznam.find(h => h.od === ja.uid && h.beh === beh.id);
    return `
        <form class="profil-hodnotit" data-hodnoceni-form data-beh="${beh.id}">
            <h3>Ohodnoť spoluhráče</h3>
            <p class="pole__napoveda">Hráli jste spolu na LARPu ${escapeHtml(beh.nazev || "")}${beh.termin ? ` (${escapeHtml(beh.termin)})` : ""}.</p>
            <div class="profil-hodnotit__hvezdy">
                ${[1, 2, 3, 4, 5].map(n => `<button type="button" data-hvezda="${n}" class="${moje && n <= moje.hvezdy ? "plna" : ""}" aria-label="${n} hvězd">★</button>`).join("")}
            </div>
            <input type="hidden" name="hvezdy" value="${moje?.hvezdy || ""}">
            <textarea name="text" rows="2" maxlength="300" placeholder="Krátký komentář (nepovinné)">${escapeHtml(moje?.text || "")}</textarea>
            <button class="tlacitko tlacitko--male">${moje ? "Upravit hodnocení" : "Odeslat hodnocení"}</button>
        </form>`;
}

async function ohodnotit(e) {
    e.preventDefault();
    const form = e.target;
    const hvezdy = Number(form.hvezdy.value);
    if (!hvezdy) return oznameni("Vyber počet hvězd.", "chyba");
    const beh = form.dataset.beh;
    try {
        await setDoc(doc(db, "hodnoceni", `${beh}_${ja.uid}_${id}`), {
            beh, od: ja.uid, komu: id, hvezdy, text: form.text.value.trim(), vytvoreno: serverTimestamp()
        });
        oznameni("Díky za hodnocení!");
        vykresli();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}

async function sledovat() {
    if (!mujProfil) {
        oznameni("Nejdřív si aktivuj vlastní hráčský profil v Můj účet.", "chyba");
        return;
    }
    const sleduju = (mujProfil.sleduje || []).includes(id);
    try {
        await setDoc(doc(db, "hraci", ja.uid), { sleduje: sleduju ? arrayRemove(id) : arrayUnion(id) }, { merge: true });
        oznameni(sleduju ? "Už hráče nesleduješ." : "Sleduješ hráče.");
        vykresli();
    } catch (chyba) {
        oznameni(prelozChybu(chyba), "chyba");
    }
}
