// ==========================================
// KOBKA – zbraně × relikvie: 13 × 19 = 247 kombinací (ID 1–247),
// rukavice rytířských řádů a jednotný styl promptů pro Google FX / Flow.
//
// ID kombinace = pořadí zbraně × 19 + pořadí relikvie + 1
//   1–19 Dýka, 20–38 Krátký meč, 39–57 Rapír, 58–76 Šavle            (lehké)
//   77–95 Dlouhý meč, 96–114 Sekera, 115–133 Palcát, 134–152 Kopí     (střední)
//   153–171 Obouruční meč, 172–190 Válečná sekera, 191–209 Válečné kladivo,
//   210–228 Řemdih, 229–247 Halapartna                                  (těžké)
//   např. Šavle + Krvavý korál = ID 75 (vizuální vzor celého stylu)
//
// Obrázky (vyříznuté z kompozice 16:9, kde jsou obě ruce):
//   img/kobka/ruce/prava/<zbraň>/<relikvie>.webp  – pravá ruka se zbraní ve variantě k relikvii
//   img/kobka/ruce/prava/<zbraň>/prazdna.webp     – základní malovaná zbraň (když varianta chybí,
//                                                    kreslí se tahle a čepel dostane záři relikvie)
//   img/kobka/ruce/leva/<relikvie>.webp           – levá ruka s relikvií
//   img/kobka/ruce/rady/<řád>/…                   – stejné cesty pro rukavice konkrétního řádu
// Nový obrázek = soubor do složky + zápis do HOTOVO níže. Nic dalšího se měnit nemusí.
// ==========================================

export const PORADI_ZBRANI = ["dyka", "kratky-mec", "rapir", "savle", "dlouhy-mec", "sekera", "palcat", "kopi",
    "obourucni-mec", "valecna-sekera", "kladivo", "remdih", "halapartna"];
export const PORADI_RELIKVII = ["zivot", "rychlost", "ohen", "krvaceni", "otrava", "kyselina", "autokryt", "lifesteal",
    "hrom", "led", "trn", "krev", "stin", "zlato", "lebka", "roh", "cerna-ruze", "krvavy-koral", "mapa"];

export const idKombinace = (zbran, relikvie) => {
    const z = PORADI_ZBRANI.indexOf(zbran), r = PORADI_RELIKVII.indexOf(relikvie);
    return z < 0 || r < 0 ? null : z * PORADI_RELIKVII.length + r + 1;
};
export const kombinaceId = id => ({
    zbran: PORADI_ZBRANI[Math.floor((id - 1) / PORADI_RELIKVII.length)],
    relikvie: PORADI_RELIKVII[(id - 1) % PORADI_RELIKVII.length]
});

// Které obrázky pravé ruky už existují: zbraň → seznam relikvií (+ "prazdna" = základní zbraň)
export const HOTOVO = {
    dyka: [...PORADI_RELIKVII, "prazdna"],
    "kratky-mec": ["prazdna"],
    rapir: ["prazdna"],
    savle: ["prazdna", "krvavy-koral"],
    "dlouhy-mec": ["prazdna"],
    sekera: ["prazdna"],
    palcat: ["prazdna"],
    kopi: ["prazdna"],
    "obourucni-mec": [],
    "valecna-sekera": [],
    kladivo: [],
    remdih: [],
    halapartna: []
};
// levá ruka nakreslená přímo k dané zbrani (jinak obecná leva/<relikvie>)
export const LEVA_KE_ZBRANI = { savle: ["krvavy-koral"] };

/** Stav kombinace: "hotovo" (vlastní obrázek), "zaklad" (malovaná zbraň + záře relikvie), "chybi" */
export function stavKombinace(zbran, relikvie) {
    const h = HOTOVO[zbran] || [];
    if (h.includes(relikvie)) return "hotovo";
    return h.includes("prazdna") ? "zaklad" : "chybi";
}

// ---------- Popisy pro prompty (anglicky – generátory jim rozumí nejlépe) ----------
export const ZBRANE_FX = {
    dyka: "a long steel dagger with a short cross-guard, blade pointing up toward the center",
    "kratky-mec": "a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center",
    rapir: "a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center",
    savle: "a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center",
    "dlouhy-mec": "a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center",
    sekera: "a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right",
    palcat: "a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up",
    kopi: "a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center",
    "obourucni-mec": "a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center",
    "valecna-sekera": "a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up",
    kladivo: "a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up",
    remdih: "a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center",
    halapartna: "a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center"
};
// relikvie v levé ruce + jak se její síla projeví na zbrani
export const RELIKVIE_FX = {
    zivot: ["a glowing orange-red phoenix feather", "faint embers and a warm phoenix glow along the blade"],
    rychlost: ["a small brass hourglass with golden sand", "a pale golden shimmer and drifting sand motes around the weapon"],
    ohen: ["a large fiery salamander scale", "small flames licking the edge of the weapon"],
    krvaceni: ["rolled linen bandages of saint Roch with a holy seal", "a soft warm holy light on the steel"],
    otrava: ["a green bezoar stone", "dripping green poison along the edge"],
    kyselina: ["a heavy lead amulet on a chain", "hissing yellow-green acid droplets on the steel"],
    autokryt: ["a shieldbearer's silver signet ring with a blue gem", "a thin blue protective shimmer around the weapon"],
    lifesteal: ["a long vampire fang on a leather cord", "dark crimson mist curling around the blade"],
    hrom: ["a storm-blue thunderstone crackling with lightning", "small blue lightning arcs running along the weapon"],
    led: ["a frozen ice-blue crystal heart", "frost and ice crystals covering the steel"],
    trn: ["a crown of thorns of black iron", "black thorny vines wrapped around the grip"],
    krev: ["an ornate golden chalice filled with blood", "a deep red sheen and blood drops on the edge"],
    stin: ["a fold of a shadow cloak made of black smoke", "violet-black smoke trailing from the weapon"],
    zlato: ["a large greedy gold coin", "gold inlays glinting on the weapon"],
    lebka: ["a necromancer's skull with green glowing eyes", "ghostly green wisps around the weapon"],
    roh: ["a carved war horn with brass fittings", "a warm amber glow on the steel"],
    "cerna-ruze": ["a black rose with dark violet petals", "dark violet petals drifting around the blade"],
    "krvavy-koral": ["a branch of red blood coral", "a blood-red coral pattern grown into the steel"],
    mapa: ["a brass surveyor's astrolabe", "faint golden map lines etched on the steel"]
};

// ---------- Rukavice podle rytířského řádu ----------
// filtr = dočasný nádech malovaných rukavic, dokud řád nemá vlastní obrázky (img/kobka/ruce/rady/<řád>/)
export const RUKAVICE = {
    bloudivy: { nazev: "Rukavice poutníka", popis: "Ošoupaná ocel, záplatovaná kůže, provázky místo přezek.",
        fx: "worn mismatched plate gauntlets of a wandering knight, patched leather, rope ties instead of buckles, travel dust",
        filtr: "none", obrys: null },
    svaty: { nazev: "Pozlacené rukavice svatých", popis: "Světlá ocel s pozlacenými okraji, vyražené kříže a modlitební stužky.",
        fx: "bright polished plate gauntlets with gilded trim, engraved crosses and small parchment prayer ribbons, warm holy sheen",
        filtr: "sepia(0.35) saturate(1.35) brightness(1.08)", obrys: "rgba(255,214,120,0.35)" },
    tichy: { nazev: "Začerněné rukavice tichých", popis: "Černěná ocel, tlumené kožené podšívky, žádný lesk ani zvuk.",
        fx: "blackened matte steel gauntlets with silent felt-lined joints, dark leather, no shine, subtle silver rose engraving",
        filtr: "grayscale(0.5) brightness(0.72) contrast(1.15)", obrys: null },
    vrany: { nazev: "Rukavice krvavých vran", popis: "Tmavě rudá ocel, havraní pera u zápěstí, drápovité prsty.",
        fx: "dark blood-red tinted steel gauntlets with clawed fingertips and black raven feathers at the cuffs",
        filtr: "sepia(0.4) hue-rotate(-28deg) saturate(1.6) brightness(0.88)", obrys: "rgba(200,40,40,0.3)" },
    vsevidouci: { nazev: "Rukavice vševidoucích", popis: "Stříbřitá ocel s vyrytými očima a nitěmi osudu.",
        fx: "silvery blue-steel gauntlets engraved with watchful eyes and thin golden threads of fate wrapped around the fingers",
        filtr: "saturate(0.8) hue-rotate(185deg) sepia(0.15) brightness(1.04)", obrys: "rgba(150,190,255,0.3)" },
    vez: { nazev: "Bronzové rukavice Staré věže", popis: "Starý bronz se zelenou patinou a malými věžičkami na kloubech.",
        fx: "old bronze gauntlets with green verdigris patina and tiny tower-shaped knuckle guards",
        filtr: "sepia(0.7) saturate(1.2) hue-rotate(-8deg) brightness(0.95)", obrys: null }
};

// ---------- Jednotný styl (podle vzoru Šavle + Krvavý korál) ----------
export const STYL_FX = "Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, " +
    "scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, " +
    "isolated on a pure solid black background, no scenery, no text, no watermark";

const RUKY_FX = (rukavice, leva, prava) =>
    `${STYL_FX}. First-person view through a knight's eyes, 16:9. Two ${rukavice}. ` +
    `The left gauntlet enters from the bottom-left corner and ${leva}. ` +
    `The right gauntlet enters from the bottom-right corner and firmly grips ${prava}. ` +
    "Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.";
const ZAKLADNI_RUKAVICE = "heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms";

/** Prompt pro kombinaci ID 1–247 (případně v rukavicích daného řádu) */
export function promptKombinace(id, rad = null) {
    const { zbran, relikvie } = kombinaceId(id);
    const [predmet, ucinek] = RELIKVIE_FX[relikvie];
    return RUKY_FX(rad ? RUKAVICE[rad].fx : ZAKLADNI_RUKAVICE, `holds ${predmet} up, softly glowing`,
        `${ZBRANE_FX[zbran]}, with ${ucinek}`);
}
/** Prompt pro základní zbraň (levá ruka prázdná) */
export const promptZbrane = (zbran, rad = null) =>
    RUKY_FX(rad ? RUKAVICE[rad].fx : ZAKLADNI_RUKAVICE, "is open and empty, fingers relaxed, palm facing inward", ZBRANE_FX[zbran]);
/** Prompt pro nepřítele / bosse */
export const promptNepritele = popis =>
    `${STYL_FX}. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, ` +
    `standing in a slightly menacing pose, whole figure visible with feet, ${popis}. Single character, centered, 16:9.`;
/** Prompt pro texturový list prostředí */
export const promptTextur = (stena, podlaha, strop) =>
    "Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: " +
    `left square: ${stena}; middle square: ${podlaha}; right square: ${strop}. ` +
    "Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.";

/** Seznam všech 247 kombinací (pro přehled, nástroje a doplňování podkladů) */
export const KOMBINACE = Array.from({ length: PORADI_ZBRANI.length * PORADI_RELIKVII.length }, (_, i) => {
    const id = i + 1, { zbran, relikvie } = kombinaceId(id);
    return { id, zbran, relikvie, soubor: `img/kobka/ruce/prava/${zbran}/${relikvie}.webp`, stav: stavKombinace(zbran, relikvie) };
});
