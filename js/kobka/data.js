// ==========================================
// KOBKA VONDRLANDS – herní data
// Tady se ladí obtížnost, nepřátelé, bossové, vybavení a odměny.
//
// POZOR: odměny bossů (sleva v %) musí sedět s funkcí odmenyHry()
// ve firestore.rules – databáze jinou výši slevy nepřijme.
// ==========================================

// ---------- HRÁČ ----------
export const HRAC = {
    zivoty: 60,          // základní životy
    odpocinek: 0.05,     // kolik životů se doplní v každé místnosti (5 %)
    pestDmg: 2,          // poškození bez zbraně (když ji ukradnou)
    pestRychlost: 1.2,
    krokMs: 1100,        // jak dlouho trvá projít jednu místnost
    kritNasobek: 2.5     // kritický zásah při kliknutí na slabé místo
};

// ---------- ÚROVNĚ VYBAVENÍ ----------
export const UROVNE = [
    { id: "trash", nazev: "Trash", nasobek: 0.6, barva: "#8a8a8a" },
    { id: "basic", nazev: "Basic", nasobek: 1, barva: "#e5e5e5" },
    { id: "mid", nazev: "Mid", nasobek: 1.35, barva: "#4ade80" },
    { id: "cool", nazev: "Cool", nasobek: 1.8, barva: "#60a5fa" },
    { id: "epic", nazev: "Epic", nasobek: 2.4, barva: "#c084fc" },
    { id: "legendary", nazev: "Legendary", nasobek: 3.2, barva: "#fbbf24" },
    { id: "gods", nazev: "God's", nasobek: 4.4, barva: "#f87171" }
];

// ---------- ZBRANĚ (poškození, útoky za sekundu) ----------
export const ZBRANE = {
    "kratky-mec": { nazev: "Krátký meč", dmg: 5, rychlost: 1.5 },
    "dlouhy-mec": { nazev: "Dlouhý meč", dmg: 8, rychlost: 1.05 },
    "sekera": { nazev: "Sekera", dmg: 10, rychlost: 0.9 },
    "kladivo": { nazev: "Kladivo", dmg: 14, rychlost: 0.65 },
    "palcat": { nazev: "Palcát", dmg: 9, rychlost: 1 },
    "remdih": { nazev: "Řemdih", dmg: 12, rychlost: 0.8 }
};

// ---------- ZBROJE (obrana, násobek rychlosti útoku) ----------
export const ZBROJE = {
    "lehka": { nazev: "Lehká zbroj", obrana: 3, rychlost: 1 },
    "stredni": { nazev: "Střední zbroj", obrana: 6, rychlost: 0.88 },
    "tezka": { nazev: "Těžká zbroj", obrana: 10, rychlost: 0.72 }
};

// ---------- RELIKVIE (vzácné, nosí se max. 3) ----------
export const RELIKVIE = {
    "zivot": { nazev: "Fénixovo pírko", popis: "Život navíc – jednou za výpravu tě vrátí do boje." },
    "rychlost": { nazev: "Přesýpací hodiny", popis: "2× rychlejší útok." },
    "ohen": { nazev: "Salamandří šupina", popis: "Odolnost vůči ohni a výbuchům." },
    "krvaceni": { nazev: "Obvazy svatého Rocha", popis: "Odolnost vůči krvácení." },
    "otrava": { nazev: "Bezoár", popis: "Odolnost vůči otravě." },
    "kyselina": { nazev: "Olověný amulet", popis: "Odolnost vůči kyselině." },
    "autokryt": { nazev: "Prsten štítonoše", popis: "20% šance, že útok sám vykryješ." },
    "lifesteal": { nazev: "Upíří zub", popis: "Šance vysát život z nepřítele." }
};
export const MAX_RELIKVII = 3;

// ---------- KAMENY (ztratí se smrtí) ----------
export const KAMENY = {
    "zdravi": { nazev: "Kámen zdraví", popis: "Doplní 40 % životů." },
    "sila": { nazev: "Kámen síly", popis: "+20 % poškození do konce výpravy." },
    "rychlost": { nazev: "Kámen rychlosti", popis: "+15 % rychlosti útoku do konce výpravy." },
    "obrana": { nazev: "Kámen obrany", popis: "+4 obrany do konce výpravy." }
};

// ---------- SCHOPNOSTI NEPŘÁTEL ----------
export const SCHOPNOSTI = {
    // základní
    krvaceni: { nazev: "Krvácení", pokrocila: false },
    otrava: { nazev: "Otrava", pokrocila: false },
    kyselina: { nazev: "Kyselina", pokrocila: false },
    unava: { nazev: "Únava", pokrocila: false },
    // pokročilé
    vybuch: { nazev: "Výbuch při smrti", pokrocila: true },
    lifesteal: { nazev: "Vysávání života", pokrocila: true },
    rozbiti: { nazev: "Rozbití zbraně", pokrocila: true },
    klon: { nazev: "Klon", pokrocila: true },
    kradez: { nazev: "Krádež vybavení", pokrocila: true }
};
export const ZAKLADNI = ["krvaceni", "otrava", "kyselina", "unava"];
export const POKROCILE = ["vybuch", "lifesteal", "rozbiti", "klon", "kradez"];

// ---------- NEPŘÁTELÉ ----------
// od = od jaké hloubky se objevují, zakl/pokr = jejich typická schopnost
export const NEPRATELE = {
    netopyri: { nazev: "Netopýr", hp: 14, dmg: 3, rychlost: 1.6, obrana: 0, zakl: "krvaceni", pokr: "lifesteal", od: 0, boss: "upir" },
    goblini: { nazev: "Goblin", hp: 18, dmg: 4, rychlost: 1.3, obrana: 1, zakl: "krvaceni", pokr: "kradez", od: 0, boss: "goblini-saman" },
    banditi: { nazev: "Bandita", hp: 24, dmg: 5, rychlost: 1.1, obrana: 2, zakl: "krvaceni", pokr: "kradez", od: 0, boss: "vudce-banditu" },
    pavouci: { nazev: "Pavouk", hp: 16, dmg: 3, rychlost: 1.5, obrana: 1, zakl: "otrava", pokr: "klon", od: 2, boss: "pavouci-kralovna" },
    kostlivci: { nazev: "Kostlivec", hp: 22, dmg: 4, rychlost: 1, obrana: 3, zakl: "krvaceni", pokr: "rozbiti", od: 3, boss: "kostej" },
    skorpioni: { nazev: "Škorpion", hp: 20, dmg: 4, rychlost: 1.1, obrana: 4, zakl: "otrava", pokr: "rozbiti", od: 4, boss: "kral-skorpion" },
    zombie: { nazev: "Zombie", hp: 30, dmg: 4, rychlost: 0.7, obrana: 1, zakl: "otrava", pokr: "vybuch", od: 5, boss: "nekromant" },
    "praseci-lide": { nazev: "Prasečí muž", hp: 34, dmg: 6, rychlost: 0.8, obrana: 3, zakl: "unava", pokr: "vybuch", od: 6, boss: "praotec-prase" },
    kultiste: { nazev: "Kultista", hp: 22, dmg: 5, rychlost: 1, obrana: 1, zakl: "kyselina", pokr: "lifesteal", od: 8, boss: "vudce-kultistu" },
    "rybi-lide": { nazev: "Rybí muž", hp: 26, dmg: 4, rychlost: 1, obrana: 2, zakl: "kyselina", pokr: "klon", od: 10, boss: "duch-more" },
    duchove: { nazev: "Duch", hp: 18, dmg: 4, rychlost: 1.2, obrana: 5, zakl: "unava", pokr: "klon", od: 12, boss: "lich" }
};

// Varianty běžných nepřátel
export const VARIANTY = {
    basic: { nazev: "", dmg: 1, obrana: 1, sance: 0.6 },
    killer: { nazev: "Zabiják", dmg: 1.5, obrana: 1, sance: 0.28 },
    demon: { nazev: "Démon", dmg: 1.5, obrana: 2, sance: 0.12 }
};

// ---------- BOSSOVÉ ----------
// Každý jen jednou na účet. Řazeno od nejslabšího.
// odmena: sleva v % (musí sedět s firestore.rules), nebo unikátní produkt.
// od = nejmenší hloubka, odkud se může objevit cesta k bossovi.
export const BOSSOVE = [
    { id: "vudce-banditu", nazev: "Vůdce banditů", druh: "banditi", hp: 95, dmg: 5.5, rychlost: 1.1, obrana: 4, od: 5, odmena: { typ: "sleva", procent: 5 } },
    { id: "goblini-saman", nazev: "Gobliní šaman", druh: "goblini", hp: 100, dmg: 5, rychlost: 1.3, obrana: 2, od: 6, odmena: { typ: "sleva", procent: 5 } },
    { id: "upir", nazev: "Upír", druh: "netopyri", hp: 105, dmg: 4.5, rychlost: 1.4, obrana: 3, od: 8, odmena: { typ: "sleva", procent: 6 } },
    { id: "kral-skorpion", nazev: "Král škorpion", druh: "skorpioni", hp: 110, dmg: 5.5, rychlost: 1, obrana: 9, od: 10, odmena: { typ: "sleva", procent: 6 } },
    { id: "pavouci-kralovna", nazev: "Pavoučí královna", druh: "pavouci", hp: 125, dmg: 4.5, rychlost: 1.3, obrana: 4, od: 12, odmena: { typ: "sleva", procent: 7 } },
    { id: "praotec-prase", nazev: "Praotec prase", druh: "praseci-lide", hp: 125, dmg: 6, rychlost: 0.8, obrana: 8, od: 14, odmena: { typ: "sleva", procent: 7 } },
    { id: "kostej", nazev: "Kostěj", druh: "kostlivci", hp: 115, dmg: 5, rychlost: 1, obrana: 12, od: 16, odmena: { typ: "sleva", procent: 8 } },
    { id: "nekromant", nazev: "Nekromant", druh: "zombie", hp: 130, dmg: 5, rychlost: 0.9, obrana: 6, od: 18, odmena: { typ: "sleva", procent: 9 } },
    { id: "duch-more", nazev: "Duch moře", druh: "rybi-lide", hp: 150, dmg: 5, rychlost: 1, obrana: 7, od: 21, odmena: { typ: "sleva", procent: 10 } },
    { id: "vudce-kultistu", nazev: "Vůdce kultistů", druh: "kultiste", hp: 160, dmg: 4.5, rychlost: 1.1, obrana: 6, od: 24, odmena: { typ: "sleva", procent: 10 } },
    { id: "lich", nazev: "Lich", druh: "duchove", hp: 150, dmg: 4.5, rychlost: 1.2, obrana: 10, od: 28, odmena: { typ: "sleva", procent: 12 } },
    // Speciální bossové bez zařazení
    { id: "bezejmenny-rytir", nazev: "Bezejmenný rytíř", druh: "rytir", hp: 90, dmg: 4, rychlost: 1.1, obrana: 14, od: 0, jenZaDvermi: true, odmena: { typ: "sleva", procent: 10 } },
    { id: "cerny-rytir", nazev: "Černý rytíř", druh: "rytir", hp: 170, dmg: 5, rychlost: 1.1, obrana: 16, od: 34, odmena: { typ: "produkt", nazev: "Unikátní předmět od VONDRLANDS" } }
];

// ---------- TAJNÉ DVEŘE ----------
// Každé dveře dají jednou za účet tajný dárek (připíše se na účet, admin ho vyřídí).
// Za třetími dveřmi čeká Bezejmenný rytíř.
export const TAJNE_DVERE = [
    { id: "dvere-1", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-2", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-3", darek: "Tajný dárek k příští objednávce", boss: "bezejmenny-rytir" },
    { id: "dvere-4", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-5", darek: "Velký tajný dárek k příští objednávce" }
];

// ---------- CO SE DĚJE V MÍSTNOSTECH ----------
// Váhy náhodných událostí v chodbě (podle vybrané cesty se mírně mění)
export const UDALOSTI = { nepritel: 42, truhla: 13, kamen: 10, klic: 5, nic: 30 };
export const DELKA_USEKU = [2, 4];   // kolik místností je mezi křižovatkami
export const SANCE_TAJNYCH_DVERI = 0.35; // na křižovatce, když má hráč klíč
export const SANCE_KORISTI = 0.3;   // šance, že z nepřítele padne vybavení
export const NEPRATELE_RYCHLOST = 0.65; // celková rychlost útoků nepřátel (nižší = snazší)
export const NEPRATELE_SILA = 0.8;      // celkové poškození nepřátel (nižší = snazší)
