// KOBKA – vygeneruje podklady a prompty pro Google FX / Flow do nastroje/GOOGLE_FX_PROMPTY.md
// Spuštění:  node nastroje/kobka_google_fx.mjs
// Prompty se skládají z dat ve hře (js/kobka/kombinace.js), takže po změně zbraní, relikvií
// nebo stavu obrázků stačí skript spustit znovu.
import { writeFileSync } from "node:fs";
import {
    KOMBINACE, PORADI_ZBRANI, PORADI_RELIKVII, RUKAVICE, HOTOVO, STYL_FX,
    promptKombinace, promptZbrane, promptNepritele, promptTextur
} from "../js/kobka/kombinace.js";
import { ZBRANE, RELIKVIE, NEPRATELE, BOSSOVE, RADY, PROSTREDI } from "../js/kobka/data.js";

// vzhled nepřátel (obměna – stejný malovaný rukopis jako ruce)
const NEPRATELE_FX = {
    netopyri: "a giant cave bat with leathery torn wings, red eyes and sharp fangs, hovering",
    goblini: "a scrawny green goblin with a rusty jagged knife, ragged leather armor and a wicked grin",
    banditi: "a hooded human bandit with a scarf over the face, studded leather and a short curved blade",
    pavouci: "a huge hairy dungeon spider with many glowing eyes and dripping venom fangs",
    kostlivci: "an undead skeleton warrior with a rusty sword and a cracked round shield",
    skorpioni: "a giant armored desert scorpion with a raised glowing venom stinger",
    zombie: "a rotting shambling zombie in torn peasant clothes with grey-green skin",
    "praseci-lide": "a hulking pig-man brute with tusks, crude iron armor and a heavy cleaver",
    kultiste: "a hooded dark cultist in a tattered robe holding a crooked staff with a glowing rune",
    "rybi-lide": "a fish-man with blue-green scales, fins and a rusty trident",
    duchove: "a translucent pale ghost in flowing tattered shroud, hollow glowing eyes"
};
const BOSSOVE_FX = {
    "vudce-banditu": "the bandit lord, a scarred huge man in a fur cloak and chainmail with two curved swords, gold trinkets",
    "goblini-saman": "a goblin shaman with a skull mask, bone staff with green fire, feathers and fetishes",
    upir: "an elegant pale vampire lord in a crimson-lined black cloak, clawed hands, glowing red eyes",
    "kral-skorpion": "the scorpion king, a giant golden-armored scorpion with a crown-like carapace and two huge pincers",
    "pavouci-kralovna": "the spider queen, a monstrous spider with a pale humanoid upper body, crown of chitin, webs",
    "praotec-prase": "the ancestral pig lord, an enormous boar-man in rusted plate with a huge spiked club",
    kostej: "Koschei the deathless, a gaunt skeletal sorcerer king in black and gold robes with a soul needle",
    nekromant: "a necromancer in black robes with a skull staff, green necrotic energy swirling around",
    "duch-more": "the sea ghost, a drowned captain specter dripping water, seaweed, a spectral cutlass",
    "vudce-kultistu": "the cult leader, a tall masked high priest in red and black robes, a ritual dagger and burning sigils",
    lich: "a crowned lich, an undead skeletal king in ornate dark armor with a glowing phylactery and staff",
    "bezejmenny-rytir": "the nameless knight, a tall knight in battered black plate without heraldry, a broken greatsword",
    "cerny-rytir": "a dark mirror reflection of a knight made of black smoke and shadow, glowing eyes, the same armor as the player"
};
const TEXTURY_FX = [
    ["large rough grey castle stone blocks with dark mortar, worn chipped edges, faint moss", "irregular grey castle flagstones with cracks and dirt", "dark grey stone bricks with old wooden beams"],
    ["mossy green cave rock with roots and lichen", "damp cave floor with moss patches and pebbles", "dripping mossy cave ceiling with roots"],
    ["pale crypt stone with carved burial niches", "worn crypt floor tiles with engraved names", "vaulted crypt ceiling stone"],
    ["slimy sewer brick wall with green stains", "wet sewer stone walkway with puddles", "arched sewer brick ceiling with drips"],
    ["dark forge stone wall with glowing lava cracks", "scorched iron-plated forge floor", "soot-black forge ceiling with embers"],
    ["abandoned mine wall with timber supports and ore veins", "dusty mine floor with old rails", "mine ceiling with wooden beams and rock"],
    ["blue glacial ice wall with frozen cracks", "frosted ice floor with snow dust", "icicle-covered ice ceiling"],
    ["purple fungal cave wall with glowing mushrooms", "mushroom-covered cave floor with spores", "glowing fungus ceiling with hanging caps"],
    ["sandstone tomb wall with hieroglyph-like carvings", "sandy tomb floor tiles", "sandstone tomb ceiling slabs"],
    ["black obsidian temple wall with violet runes", "polished obsidian floor with gold inlay", "obsidian temple ceiling with violet glow"],
    ["cracked void rock with violet energy veins", "broken abyss floor fragments floating over darkness", "dark void ceiling with violet crystals"]
];

const r = [];
const nadpis = (u, t) => r.push(`${"#".repeat(u)} ${t}`, "");
const blok = t => r.push("```", t, "```", "");

nadpis(1, "KOBKA – podklady a prompty pro Google FX / Flow");
r.push("Vygenerováno skriptem `node nastroje/kobka_google_fx.mjs` z dat hry (`js/kobka/kombinace.js`). Ručně neupravovat – upravte data a spusťte skript znovu.", "");
nadpis(2, "Jednotný styl");
r.push("Vzor: **Šavle + Krvavý korál (ID 75)** – pohled z první osoby, ručně malované tahy, škrábance a opotřebení kovu i kůže, hluboké stínování, čistě na černém pozadí.", "");
blok(STYL_FX);
nadpis(2, "Jak generovat");
r.push(
    "1. Google Flow → obrázek, model **Nano Banana**, poměr **16:9**, 1 obrázek na prompt. Před každým promptem textové pole vymazat (Ctrl+A), jinak se prompty slijí.",
    "2. Stáhnout jako `<zbraň>__<relikvie>.webp` (např. `savle__krvavy-koral.webp`).",
    "3. Vyříznout pravou ruku: `python3 nastroje/kobka_vyrez_ruky.py savle__krvavy-koral.webp savle krvavy-koral` → `img/kobka/ruce/prava/savle/krvavy-koral.webp`.",
    "4. Zapsat relikvii do `HOTOVO` v `js/kobka/kombinace.js` a znovu spustit tento skript (aktualizuje přehled).",
    "5. Rukavice řádu: stejný postup, výsledek do `img/kobka/ruce/rady/<řád>/…` (dokud tam nic není, hra malované rukavice jen jemně obarví barvami řádu).",
    "");

// přehled stavu
const pocty = { hotovo: 0, zaklad: 0, chybi: 0 };
for (const k of KOMBINACE) pocty[k.stav]++;
nadpis(2, "Stav 247 kombinací");
r.push(`- **hotovo** (vlastní malba kombinace): ${pocty.hotovo}`,
    `- **zaklad** (malovaná zbraň + záře relikvie ve hře): ${pocty.zaklad}`,
    `- **chybi** (zbraň zatím bez malby, kreslí se stará ruka): ${pocty.chybi}`, "");
r.push("| Zbraň | ID | Základní malba | Hotové varianty |", "|---|---|---|---|");
PORADI_ZBRANI.forEach((z, i) => {
    const h = HOTOVO[z] || [];
    r.push(`| ${ZBRANE[z].nazev} | ${i * 19 + 1}–${i * 19 + 19} | ${h.includes("prazdna") ? "✅" : "❌"} | ${h.filter(x => x !== "prazdna").length}/19 |`);
});
r.push("");

nadpis(2, "1. Základní zbraně (levá ruka prázdná)");
r.push("Tyhle mají přednost – bez nich se u zbraně kreslí stará jednoduchá ruka.", "");
for (const z of PORADI_ZBRANI) {
    nadpis(3, `${ZBRANE[z].nazev} – \`prava/${z}/prazdna.webp\` ${(HOTOVO[z] || []).includes("prazdna") ? "✅" : "❌"}`);
    blok(promptZbrane(z));
}

nadpis(2, "2. Všech 247 kombinací (ID 1–247)");
for (const z of PORADI_ZBRANI) {
    const i = PORADI_ZBRANI.indexOf(z);
    nadpis(3, `${ZBRANE[z].nazev} (${i * 19 + 1}–${i * 19 + 19})`);
    for (const k of KOMBINACE.filter(x => x.zbran === z)) {
        r.push(`**ID ${k.id} · ${ZBRANE[z].nazev} + ${RELIKVIE[k.relikvie].nazev}** · \`${k.soubor}\` · ${k.stav === "hotovo" ? "✅ hotovo" : k.stav === "zaklad" ? "🟡 základ" : "❌ chybí"}`, "");
        blok(promptKombinace(k.id));
    }
}

nadpis(2, "3. Rukavice rytířských řádů");
r.push("Každý řád má vlastní rukavice. Prompt níže je pro základní zbraň (Šavle); pro jinou zbraň nebo kombinaci použijte `promptZbrane(zbraň, řád)` / `promptKombinace(id, řád)` – stačí zaměnit popis zbraně.", "");
for (const [rad, ruk] of Object.entries(RUKAVICE)) {
    nadpis(3, `${RADY[rad]?.nazev || rad} – ${ruk.nazev}`);
    r.push(ruk.popis, "", `Dočasný nádech ve hře (CSS filtr): \`${ruk.filtr}\``, "");
    blok(promptZbrane("savle", rad));
    r.push("Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):", "");
    blok(promptKombinace(75, rad));
}

nadpis(2, "4. Nepřátelé (obměna ve stejném stylu)");
for (const [druh, n] of Object.entries(NEPRATELE)) {
    nadpis(3, `${n.nazev} – \`img/kobka/prisery/${druh}.webp\``);
    blok(promptNepritele(NEPRATELE_FX[druh] || n.nazev));
}
nadpis(3, "Přivolané jednotky");
r.push("Přivolaní pomocníci používají obrázek svého druhu se zelenavým nádechem; vlastní malbu lze doplnit jako `img/kobka/prisery/<druh>-privolany.webp`:", "");
blok(promptNepritele("a summoned spectral version of the creature, half-transparent with a green-violet ethereal glow and wisps, otherwise the same creature"));

nadpis(2, "5. Bossové");
r.push("Bossové mají 1,7× životů a 1,3× sílu, pod 50 % zuří (ohnivý obrys), od 50. patra a Tvůj odraz pod 25 % ohlašují drtivý úder (zlatá aura). Malba by měla působit mohutněji než běžní nepřátelé.", "");
for (const b of BOSSOVE) {
    nadpis(3, `${b.nazev}${b.patro ? ` (patro ${b.patro})` : ""} – \`img/kobka/prisery/${b.id}.webp\``);
    blok(promptNepritele(`a boss: ${BOSSOVE_FX[b.id] || b.nazev}, larger and more imposing, ornate details, menacing aura`));
}

nadpis(2, "6. Prostředí – 11 témat (každých 10 pater)");
r.push("Každý list = 3 čtverce (zeď, podlaha, strop) vedle sebe na černém pozadí. Rozřezání a navazující dlaždice: `nastroje/kobka_textury_flow.py`.", "");
PROSTREDI.forEach((nazev, i) => {
    nadpis(3, `${i * 10 + 1}–${i === 10 ? 111 : i * 10 + 10}. patro: ${nazev}`);
    blok(promptTextur(...TEXTURY_FX[i]));
});

writeFileSync(new URL("./GOOGLE_FX_PROMPTY.md", import.meta.url), r.join("\n"));
console.log(`Hotovo: ${KOMBINACE.length} kombinací (hotovo ${pocty.hotovo}, základ ${pocty.zaklad}, chybí ${pocty.chybi}).`);
