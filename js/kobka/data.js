// ==========================================
// KOBKA VONDRLANDS – herní data
// Tady se ladí obtížnost, rytíři, zbraně, dovednosti, nepřátelé, bossové a odměny.
//
// POZOR: odměny bossů (sleva v %) musí sedět s funkcí odmenyHry()
// ve firestore.rules – databáze jinou výši slevy nepřijme.
// ==========================================

// ---------- RYTÍŘI (postoje) ----------
// zdatnost: [násobek poškození, bonus k přesnosti] podle třídy zbraně
export const RYTIRI = {
    lehky: {
        nazev: "Lehký postoj", jmeno: "Vítek Rychlonohý",
        popis: "Rychlý a hbitý. Nejlíp mu sedí lehké zbraně, s těžkými se plácá.",
        zivoty: 55, iniciativa: 5, uhyb: 18, obrana: 0, krit: 8,
        zdatnost: { lehka: [1.2, 10], stredni: [1, 0], tezka: [0.75, -15] },
        dovednost: "uskok"
    },
    standardni: {
        nazev: "Standardní postoj", jmeno: "Bořek Spolehlivý",
        popis: "Vyvážený bojovník. Středně těžké zbraně ovládá nejlépe.",
        zivoty: 64, iniciativa: 3, uhyb: 8, obrana: 4, krit: 0,
        zdatnost: { lehka: [0.95, 0], stredni: [1.2, 8], tezka: [0.95, -5] },
        dovednost: "kryt"
    },
    silny: {
        nazev: "Silný postoj", jmeno: "Drahomír Medvěd",
        popis: "Pomalý obr. Těžké zbraně v jeho rukou drtí, lehké mu kloužou z prstů.",
        zivoty: 70, iniciativa: 1, uhyb: 3, obrana: 0, krit: 0,
        zdatnost: { lehka: [0.8, -5], stredni: [1, 0], tezka: [1.25, 5] },
        dovednost: "pokrik"
    }
};

export const HRAC = {
    odpocinek: 0.05,   // kolik životů se doplní v každé místnosti (5 %)
    krokMs: 1000,      // jak dlouho trvá projít jednu místnost
    presnost: 85,      // základní šance na zásah v %
    krit: 5,           // základní šance na kritický zásah v %
    kritNasobek: 1.8,
    pest: { dmg: [1, 3], trida: "lehka" }
};

// ---------- ÚROVNĚ VYBAVENÍ ----------
// kov: [barva, stín, odlesk] – jak předmět vypadá
export const UROVNE = [
    { id: "trash", nazev: "Trash", nasobek: 0.6, barva: "#8a8a8a", kov: ["#7a5a3e", "#4e3828", "#9a7a56"] },
    { id: "basic", nazev: "Basic", nasobek: 1, barva: "#e5e5e5", kov: ["#9aa0a8", "#5c6068", "#c4c8ce"] },
    { id: "mid", nazev: "Mid", nasobek: 1.35, barva: "#4ade80", kov: ["#c8d0d8", "#78808a", "#eef2f6"] },
    { id: "cool", nazev: "Cool", nasobek: 1.8, barva: "#60a5fa", kov: ["#7fb4ff", "#3a5f9a", "#cfe3ff"] },
    { id: "epic", nazev: "Epic", nasobek: 2.4, barva: "#c084fc", kov: ["#b98cff", "#5e3a9a", "#e9dbff"] },
    { id: "legendary", nazev: "Legendary", nasobek: 3.2, barva: "#fbbf24", kov: ["#ffd35a", "#a8761c", "#fff2b8"] },
    { id: "gods", nazev: "God's", nasobek: 4.4, barva: "#f87171", kov: ["#ff7a6a", "#a0242a", "#ffd8d0"] }
];

// ---------- ZBRANĚ ----------
// trida: lehka / stredni / tezka · dmg: [min, max] · iniciativa: bonus k rychlosti
// dovednosti: útoky, které zbraň umí (viz DOVEDNOSTI)
export const ZBRANE = {
    "dyka": { nazev: "Dýka", trida: "lehka", dmg: [3, 6], iniciativa: 3, krit: 10, dovednosti: ["bodnuti", "dvojity", "krvavy-rez"] },
    "kratky-mec": { nazev: "Krátký meč", trida: "lehka", dmg: [4, 7], iniciativa: 2, krit: 7, dovednosti: ["sek", "dvojity", "bodnuti"] },
    "rapir": { nazev: "Rapír", trida: "lehka", dmg: [5, 7], iniciativa: 3, krit: 12, dovednosti: ["bodnuti", "vypad", "slabina"] },
    "savle": { nazev: "Šavle", trida: "lehka", dmg: [5, 8], iniciativa: 2, krit: 8, dovednosti: ["sek", "krvavy-rez", "dvojity"] },
    "dlouhy-mec": { nazev: "Dlouhý meč", trida: "stredni", dmg: [6, 10], iniciativa: 1, krit: 6, dovednosti: ["sek", "bodnuti", "pruraz"] },
    "sekera": { nazev: "Sekera", trida: "stredni", dmg: [7, 10], iniciativa: 0, krit: 6, dovednosti: ["sek", "krvavy-rez", "drtivy"] },
    "palcat": { nazev: "Palcát", trida: "stredni", dmg: [6, 10], iniciativa: 0, krit: 5, dovednosti: ["drtivy", "omraceni", "pruraz"] },
    "kopi": { nazev: "Kopí", trida: "stredni", dmg: [6, 9], iniciativa: 1, krit: 6, dovednosti: ["bodnuti", "vypad", "pruraz"] },
    "obourucni-mec": { nazev: "Obouruční meč", trida: "tezka", dmg: [8, 12], iniciativa: -1, krit: 6, dovednosti: ["mocny", "rozmach", "sek"] },
    "valecna-sekera": { nazev: "Válečná sekera", trida: "tezka", dmg: [9, 13], iniciativa: -2, krit: 7, dovednosti: ["mocny", "krvavy-rez", "rozmach"] },
    "kladivo": { nazev: "Válečné kladivo", trida: "tezka", dmg: [9, 14], iniciativa: -2, krit: 5, dovednosti: ["mocny", "omraceni", "drtivy"] },
    "remdih": { nazev: "Řemdih", trida: "tezka", dmg: [8, 13], iniciativa: -1, krit: 8, dovednosti: ["rozmach", "omraceni", "mocny"] },
    "halapartna": { nazev: "Halapartna", trida: "tezka", dmg: [8, 11], iniciativa: -1, krit: 6, dovednosti: ["vypad", "rozmach", "pruraz"] }
};
export const TRIDY = { lehka: "Lehká", stredni: "Střední", tezka: "Těžká" };

// ---------- DOVEDNOSTI (útoky a postoje) ----------
// nasobek: poškození · presnost/krit: bonus v % · zasahy: kolikrát udeří · vsichni: všechny nepřátele
export const DOVEDNOSTI = {
    "sek": { nazev: "Sek", popis: "Obyčejná poctivá rána.", nasobek: 1 },
    "bodnuti": { nazev: "Bodnutí", popis: "Přesné bodnutí, vyšší šance na kritický zásah.", nasobek: 0.85, presnost: 5, krit: 10 },
    "dvojity": { nazev: "Dvojitý úder", popis: "Dvě rychlé rány.", nasobek: 0.6, zasahy: 2 },
    "krvavy-rez": { nazev: "Krvavý řez", popis: "Slabší rána, cíl 3 kola krvácí.", nasobek: 0.7, krvaceni: 3 },
    "vypad": { nazev: "Výpad", popis: "Dlouhý výpad, těžko se mu uhýbá.", nasobek: 1.1, presnost: 12 },
    "slabina": { nazev: "Mířený bod", popis: "Míří na slabinu, velká šance na kritický zásah.", nasobek: 0.7, krit: 30 },
    "pruraz": { nazev: "Průraz", popis: "Prorazí většinu zbroje.", nasobek: 0.9, pruraz: 0.6 },
    "drtivy": { nazev: "Drtivý úder", popis: "Natrvalo poškodí nepřítelovu zbroj.", nasobek: 1.15, presnost: -8, drtiZbroj: 0.3 },
    "omraceni": { nazev: "Omračující rána", popis: "Šance, že cíl vynechá tah.", nasobek: 0.7, omraceni: 45 },
    "mocny": { nazev: "Mocný úder", popis: "Obrovská rána, ale snadno mine.", nasobek: 1.55, presnost: -15 },
    "rozmach": { nazev: "Rozmach", popis: "Zasáhne všechny nepřátele.", nasobek: 0.7, vsichni: true },
    // dovednosti postojů (neútočí, chrání nebo posilují)
    "uskok": { nazev: "Úskok", popis: "Do tvého dalšího tahu +45 % úhyb.", postoj: true },
    "kryt": { nazev: "Kryt", popis: "Do tvého dalšího tahu o 60 % menší poškození.", postoj: true },
    "pokrik": { nazev: "Bojový pokřik", popis: "Na 3 kola +35 % poškození.", postoj: true }
};

// ---------- ZBROJE ----------
export const ZBROJE = {
    "lehka": { nazev: "Lehká zbroj", obrana: 3, iniciativa: 0, uhyb: 5 },
    "stredni": { nazev: "Střední zbroj", obrana: 6, iniciativa: -1, uhyb: 0 },
    "tezka": { nazev: "Těžká zbroj", obrana: 10, iniciativa: -3, uhyb: -5 }
};

// ---------- RELIKVIE (vzácné, nosí se max. 3, první je v levé ruce) ----------
// Pasivní účinek platí pořád, „aktivni“ jde v souboji použít jednou.
export const RELIKVIE = {
    "zivot": { nazev: "Fénixovo pírko", popis: "Jednou za výpravu tě vrátí do boje s polovinou životů (silnější pírko víc).", aktivni: null },
    "rychlost": { nazev: "Přesýpací hodiny", popis: "+2 rychlost. V souboji: zastavíš čas a hraješ ještě jednou.", aktivni: "Zastavit čas" },
    "ohen": { nazev: "Salamandří šupina", popis: "Odolnost proti výbuchům. V souboji: ohnivá vlna na všechny.", aktivni: "Ohnivá vlna" },
    "krvaceni": { nazev: "Obvazy svatého Rocha", popis: "Odolnost proti krvácení. V souboji: vyléčí 25 % životů.", aktivni: "Obvázat rány" },
    "otrava": { nazev: "Bezoár", popis: "Odolnost proti otravě. V souboji: vyléčí 20 % životů a jed.", aktivni: "Spolknout bezoár" },
    "kyselina": { nazev: "Olověný amulet", popis: "Odolnost proti kyselině. V souboji: +6 obrany na 3 kola.", aktivni: "Olověná kůže" },
    "autokryt": { nazev: "Prsten štítonoše", popis: "15% šance vykrýt útok. V souboji: vykryje další 2 útoky.", aktivni: "Kouzelný štít" },
    "lifesteal": { nazev: "Upíří zub", popis: "Šance vysát život. V souboji: útok, který tě vyléčí.", aktivni: "Upíří kousnutí" },
    "hrom": { nazev: "Hromový kámen", popis: "+5 % kritický zásah. V souboji: blesk, který cíl tvrdě zasáhne a omráčí.", aktivni: "Blesk" },
    "led": { nazev: "Ledové srdce", popis: "8% šance zmrazit cíl při zásahu. V souboji: zmrazí všechny nepřátele na jeden tah.", aktivni: "Mrazivý dech" },
    "trn": { nazev: "Trnitá koruna", popis: "Útočníkovi vrací 15 % poškození. V souboji: na 2 kola vrací 60 %.", aktivni: "Koruna trnů" },
    "krev": { nazev: "Kalich krve", popis: "Pod polovinou životů +15 % poškození. V souboji: obětuješ 15 % životů a další útok je dvojnásobný.", aktivni: "Krvavá oběť" },
    "stin": { nazev: "Stínový plášť", popis: "+6 % úhyb. V souboji: na 2 kola tě nepřátelé skoro nevidí.", aktivni: "Splynout se stíny" },
    "zlato": { nazev: "Hrabivá mince", popis: "+40 % zlata. V souboji: podplatíš jednoho nepřítele (ne bosse) a odejde.", aktivni: "Úplatek" },
    "lebka": { nazev: "Lebka nekromanta", popis: "Každé zabití tě vyléčí o 4 % životů. V souboji: prokletí – cíl na 3 kola útočí o 40 % slaběji.", aktivni: "Kletba" },
    "roh": { nazev: "Válečný roh", popis: "+2 rychlost. V souboji: zatroubíš a všichni panoši zaútočí najednou.", aktivni: "Zatroubit" }
};
// Relikvie mají vždy úroveň Epic, Legendary nebo God's – vyšší úroveň = silnější účinek.
export const MAX_RELIKVII = 3;

// ---------- KAMENY (ztratí se smrtí, použití nestojí tah) ----------
export const KAMENY = {
    "zdravi": { nazev: "Kámen zdraví", popis: "Doplní 40 % životů." },
    "sila": { nazev: "Kámen síly", popis: "+20 % poškození do konce výpravy." },
    "rychlost": { nazev: "Kámen rychlosti", popis: "+2 rychlost do konce výpravy." },
    "obrana": { nazev: "Kámen obrany", popis: "+4 obrany do konce výpravy." }
};

// ---------- SCHOPNOSTI NEPŘÁTEL ----------
export const SCHOPNOSTI = {
    krvaceni: { nazev: "Krvácení", pokrocila: false },
    otrava: { nazev: "Otrava", pokrocila: false },
    kyselina: { nazev: "Kyselina", pokrocila: false },
    unava: { nazev: "Únava", pokrocila: false },
    vybuch: { nazev: "Výbuch při smrti", pokrocila: true },
    lifesteal: { nazev: "Vysávání života", pokrocila: true },
    rozbiti: { nazev: "Rozbití zbraně", pokrocila: true },
    klon: { nazev: "Klon", pokrocila: true },
    kradez: { nazev: "Krádež vybavení", pokrocila: true },
    privolani: { nazev: "Přivolání pomoci", pokrocila: true }
};
export const ZAKLADNI = ["krvaceni", "otrava", "kyselina", "unava"];
export const POKROCILE = ["vybuch", "lifesteal", "rozbiti", "klon", "kradez"];

// ---------- NEPŘÁTELÉ ----------
// dmg: [min, max] · iniciativa: rychlost tahu · uhyb: % · od: od jaké hloubky
export const NEPRATELE = {
    netopyri: { nazev: "Netopýr", hp: 14, dmg: [2, 4], iniciativa: 6, obrana: 0, uhyb: 20, zakl: "krvaceni", pokr: "lifesteal", od: 0 },
    goblini: { nazev: "Goblin", hp: 18, dmg: [3, 5], iniciativa: 5, obrana: 1, uhyb: 10, zakl: "krvaceni", pokr: "kradez", od: 0 },
    banditi: { nazev: "Bandita", hp: 24, dmg: [3, 6], iniciativa: 4, obrana: 2, uhyb: 8, zakl: "krvaceni", pokr: "kradez", od: 0 },
    pavouci: { nazev: "Pavouk", hp: 16, dmg: [2, 4], iniciativa: 6, obrana: 1, uhyb: 15, zakl: "otrava", pokr: "klon", od: 2 },
    kostlivci: { nazev: "Kostlivec", hp: 22, dmg: [3, 5], iniciativa: 3, obrana: 4, uhyb: 5, zakl: "krvaceni", pokr: "rozbiti", od: 3 },
    skorpioni: { nazev: "Škorpion", hp: 20, dmg: [3, 5], iniciativa: 4, obrana: 5, uhyb: 5, zakl: "otrava", pokr: "rozbiti", od: 4 },
    zombie: { nazev: "Zombie", hp: 32, dmg: [3, 6], iniciativa: 1, obrana: 1, uhyb: 0, zakl: "otrava", pokr: "vybuch", od: 5 },
    "praseci-lide": { nazev: "Prasečí muž", hp: 34, dmg: [4, 7], iniciativa: 2, obrana: 3, uhyb: 3, zakl: "unava", pokr: "vybuch", od: 6 },
    kultiste: { nazev: "Kultista", hp: 22, dmg: [4, 6], iniciativa: 4, obrana: 1, uhyb: 8, zakl: "kyselina", pokr: "lifesteal", od: 8 },
    "rybi-lide": { nazev: "Rybí muž", hp: 26, dmg: [3, 5], iniciativa: 3, obrana: 2, uhyb: 8, zakl: "kyselina", pokr: "klon", od: 10 },
    duchove: { nazev: "Duch", hp: 18, dmg: [3, 5], iniciativa: 5, obrana: 5, uhyb: 25, zakl: "unava", pokr: "klon", od: 12 }
};
export const VARIANTY = {
    basic: { nazev: "", dmg: 1, obrana: 1, sance: 0.6 },
    killer: { nazev: "Zabiják", dmg: 1.45, obrana: 1, sance: 0.28 },
    demon: { nazev: "Démon", dmg: 1.45, obrana: 2, sance: 0.12 }
};
export const RUST = { hp: 0.09, dmg: 0.05 };  // o kolik nepřátelé sílí s každou hloubkou

// ---------- BOSSOVÉ ----------
// Boss s odměnou hlídá každé 10. patro („patro“). Odměnu dá jen poprvé za účet.
// „od“ = hloubka, na kterou jsou jeho statistiky naladěné (ve hře se přepočítají na skutečnou hloubku).
export const BOSS_OD_VYPRAVY = 2;
export const BOSSOVE = [
    { id: "vudce-banditu", patro: 10, nazev: "Vůdce banditů", druh: "banditi", hp: 90, dmg: [5, 8], iniciativa: 4, obrana: 4, od: 12, odmena: { typ: "sleva", procent: 5 } },
    { id: "goblini-saman", patro: 20, nazev: "Gobliní šaman", druh: "goblini", hp: 90, dmg: [5, 8], iniciativa: 5, obrana: 2, od: 14, odmena: { typ: "sleva", procent: 5 } },
    { id: "upir", patro: 30, nazev: "Upír", druh: "netopyri", hp: 125, dmg: [5, 8], iniciativa: 6, obrana: 3, od: 16, odmena: { typ: "sleva", procent: 6 } },
    { id: "kral-skorpion", patro: 40, nazev: "Král škorpion", druh: "skorpioni", hp: 110, dmg: [6, 8], iniciativa: 4, obrana: 9, od: 18, odmena: { typ: "sleva", procent: 6 } },
    { id: "pavouci-kralovna", patro: 50, nazev: "Pavoučí královna", druh: "pavouci", hp: 100, dmg: [5, 8], iniciativa: 6, obrana: 4, od: 20, odmena: { typ: "sleva", procent: 7 } },
    { id: "praotec-prase", patro: 60, nazev: "Praotec prase", druh: "praseci-lide", hp: 145, dmg: [7, 10], iniciativa: 2, obrana: 8, od: 23, odmena: { typ: "sleva", procent: 7 } },
    { id: "kostej", patro: 70, nazev: "Kostěj", druh: "kostlivci", hp: 140, dmg: [6, 9], iniciativa: 3, obrana: 12, od: 26, odmena: { typ: "sleva", procent: 8 } },
    { id: "nekromant", patro: 80, nazev: "Nekromant", druh: "zombie", hp: 150, dmg: [7, 9], iniciativa: 3, obrana: 6, od: 29, odmena: { typ: "sleva", procent: 9 } },
    { id: "duch-more", patro: 90, nazev: "Duch moře", druh: "rybi-lide", hp: 140, dmg: [6, 9], iniciativa: 4, obrana: 7, od: 32, odmena: { typ: "sleva", procent: 10 } },
    { id: "vudce-kultistu", patro: 100, nazev: "Vůdce kultistů", druh: "kultiste", hp: 175, dmg: [8, 10], iniciativa: 4, obrana: 6, od: 35, odmena: { typ: "sleva", procent: 10 } },
    { id: "lich", patro: 110, nazev: "Lich", druh: "duchove", hp: 160, dmg: [8, 10], iniciativa: 5, obrana: 10, od: 38, odmena: { typ: "sleva", procent: 12 } },
    // Speciální bossové bez zařazení
    { id: "bezejmenny-rytir", nazev: "Bezejmenný rytíř", druh: "rytir", hp: 95, dmg: [5, 7], iniciativa: 4, obrana: 7, od: 0, jenZaDvermi: true, odmena: { typ: "sleva", procent: 10 } },
    // Finále ve 111. patře: tvůj vlastní odraz s tvým vybavením (odměna se ukládá pod tímto ID)
    { id: "cerny-rytir", nazev: "Tvůj odraz", druh: "rytir", hp: 195, dmg: [8, 11], iniciativa: 4, obrana: 15, od: 55, finale: true, odmena: { typ: "produkt", nazev: "Unikátní předmět od VONDRLANDS" } }
];

// ---------- TAJNÉ DVEŘE ----------
// Každé dveře dají jednou za účet tajný dárek. Za třetími čeká Bezejmenný rytíř.
export const TAJNE_DVERE = [
    { id: "dvere-1", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-2", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-3", darek: "Tajný dárek k příští objednávce", boss: "bezejmenny-rytir" },
    { id: "dvere-4", darek: "Tajný dárek k příští objednávce" },
    { id: "dvere-5", darek: "Velký tajný dárek k příští objednávce" }
];

// ---------- OBCHODNÍK ----------
// Zlato se sbírá z nepřátel a truhel a zůstává i po smrti.
export const OBCHODNIK = {
    jmeno: "Kramář Vendelín",
    od: 3,            // od jaké hloubky se může objevit
    sance: 0.08,      // šance v každé místnosti
    ceny: { kamen: 20, klic: 35, relikvie: 160 },
    cenaVeci: uroven => Math.round(18 * (uroven + 1) ** 1.6),
    vykup: (uroven, relikvie) => (relikvie ? 60 : Math.round(6 * (uroven + 1) ** 1.5))
};

// ---------- CO SE DĚJE V MÍSTNOSTECH ----------
export const UDALOSTI = { nepritel: 42, truhla: 13, kamen: 10, klic: 5, nic: 30 };
export const DELKA_USEKU = [2, 4];          // kolik místností je mezi křižovatkami
export const SANCE_TAJNYCH_DVERI = 0.35;    // na křižovatce, když má hráč klíč
export const SANCE_KORISTI = 0.3;           // šance, že z nepřítele padne vybavení

// ---------- ZKUŠENOSTI A STROM DOVEDNOSTÍ ----------
// XP se získává za poražené nepřátele a zůstává i po smrti (každý rytíř má své).
// Každá úroveň dá 1 bod do stromu dovedností. Maximální úroveň je 25.
const URO = [0, 50, 140, 260, 400, 560, 740, 940, 1160, 1400];
while (URO.length < 25) URO.push(URO[URO.length - 1] + 260 + (URO.length - 9) * 70);
export const XP = {
    zaNepritele: hloubka => 5 + hloubka * 0.6,
    nasobek: { basic: 1, killer: 1.5, demon: 2, boss: 0, privolany: 0.3 },
    zaBosse: 80,
    zaStrazce: 30,
    urovne: URO        // XP potřebné na úroveň 1–25
};

// Každý postoj má 4 větve po 6 dovednostech. Další dovednost ve větvi jde vzít
// až po té předchozí. ef = co dovednost dělá (sčítá se):
//   uhyb, iniciativa, krit, presnost, obrana (body) · dmg (podíl, 0.1 = +10 %)
//   dmgTrida: { lehka/stredni/tezka: podíl } · zivoty (podíl) · kritNasobek (navíc)
//   uskok / kryt (síla dovednosti postoje) · krvaceniSila, krvaceniSance, omraceniSance (%)
//   omraceni (bonus % k omráčení) · drtivy (navíc drcení zbroje) · mocnyPresnost
//   leceniTah (podíl životů na začátku tahu) · odpocinek (navíc v místnosti) · dotOdolnost (podíl)
//   posledniDech (jednou za výpravu přežiješ smrtelnou ránu s 1 životem)
//   protiutok (% šance na protiútok po úhybu) · poprava (navíc poškození proti cíli pod 30 % životů)
//   vampir (podíl poškození, který tě vyléčí) · prvniUder (navíc poškození prvního útoku v souboji)
//   zlato, xp (navíc podíl) · panos (síla útoků panošů) · relikvie (síla relikvií)
const velitel = p => ({ nazev: "Velitel", uzly: [
    { id: `${p}-d1`, nazev: "Hrabivost", popis: "+20 % zlata.", ef: { zlato: 0.2 } },
    { id: `${p}-d2`, nazev: "Vůdce panošů", popis: "Útoky panošů o 25 % silnější.", ef: { panos: 0.25 } },
    { id: `${p}-d3`, nazev: "Strážce relikvií", popis: "Relikvie o 20 % silnější.", ef: { relikvie: 0.2 } },
    { id: `${p}-d4`, nazev: "Rychlé učení", popis: "+15 % XP.", ef: { xp: 0.15 } },
    { id: `${p}-d5`, nazev: "První úder", popis: "První útok v souboji o 40 % silnější.", ef: { prvniUder: 0.4 } },
    { id: `${p}-d6`, nazev: "Legenda kobky", popis: "Panoši +25 %, relikvie +20 %, zlato +20 %.", ef: { panos: 0.25, relikvie: 0.2, zlato: 0.2 } }
] });
export const STROMY = {
    lehky: [
        { nazev: "Hbitost", uzly: [
            { id: "l-a1", nazev: "Lehké nohy", popis: "+6 % úhyb.", ef: { uhyb: 6 } },
            { id: "l-a2", nazev: "Bleskový krok", popis: "+2 rychlost.", ef: { iniciativa: 2 } },
            { id: "l-a3", nazev: "Tanec ve stínu", popis: "+8 % úhyb, Úskok dává +20 % navíc.", ef: { uhyb: 8, uskok: 20 } },
            { id: "l-a4", nazev: "Vítr", popis: "+2 rychlost, +3 % úhyb.", ef: { iniciativa: 2, uhyb: 3 } },
            { id: "l-a5", nazev: "Protiútok", popis: "Po úhybu 30% šance na okamžitý protiútok.", ef: { protiutok: 30 } },
            { id: "l-a6", nazev: "Přízrak", popis: "+8 % úhyb a protiútok o dalších 20 %.", ef: { uhyb: 8, protiutok: 20 } }
        ] },
        { nazev: "Přesnost", uzly: [
            { id: "l-b1", nazev: "Bystré oko", popis: "+5 % kritický zásah.", ef: { krit: 5 } },
            { id: "l-b2", nazev: "Klidná ruka", popis: "+8 % přesnost.", ef: { presnost: 8 } },
            { id: "l-b3", nazev: "Smrtící bod", popis: "Kritické zásahy o 40 % silnější.", ef: { kritNasobek: 0.4 } },
            { id: "l-b4", nazev: "Slabá místa", popis: "+5 % kritický zásah.", ef: { krit: 5 } },
            { id: "l-b5", nazev: "Poprava", popis: "+35 % poškození proti nepříteli pod 30 % životů.", ef: { poprava: 0.35 } },
            { id: "l-b6", nazev: "Mistr kritu", popis: "Kritické zásahy o dalších 40 % silnější.", ef: { kritNasobek: 0.4 } }
        ] },
        { nazev: "Krev", uzly: [
            { id: "l-c1", nazev: "Hluboké řezy", popis: "Krvácení o 50 % silnější.", ef: { krvaceniSila: 0.5 } },
            { id: "l-c2", nazev: "Čepelník", popis: "+10 % poškození lehkými zbraněmi.", ef: { dmgTrida: { lehka: 0.1 } } },
            { id: "l-c3", nazev: "Tisíc ran", popis: "Každý zásah má 15% šanci způsobit krvácení.", ef: { krvaceniSance: 15 } },
            { id: "l-c4", nazev: "Krvavý tanec", popis: "5 % způsobeného poškození tě vyléčí.", ef: { vampir: 0.05 } },
            { id: "l-c5", nazev: "Rozpárání", popis: "Krvácení o dalších 50 % silnější.", ef: { krvaceniSila: 0.5 } },
            { id: "l-c6", nazev: "Mistr čepele", popis: "+15 % poškození lehkými zbraněmi.", ef: { dmgTrida: { lehka: 0.15 } } }
        ] },
        velitel("l")
    ],
    standardni: [
        { nazev: "Obrana", uzly: [
            { id: "s-a1", nazev: "Pevný postoj", popis: "+2 obrana.", ef: { obrana: 2 } },
            { id: "s-a2", nazev: "Otužilec", popis: "+10 % životů.", ef: { zivoty: 0.1 } },
            { id: "s-a3", nazev: "Hradba", popis: "Kryt snižuje poškození o 80 % (místo 60 %).", ef: { kryt: 20 } },
            { id: "s-a4", nazev: "Štítonoš", popis: "+3 obrana.", ef: { obrana: 3 } },
            { id: "s-a5", nazev: "Železná vůle", popis: "Krvácení a otrava ti ubírají o 40 % méně.", ef: { dotOdolnost: 0.4 } },
            { id: "s-a6", nazev: "Bašta", popis: "+15 % životů.", ef: { zivoty: 0.15 } }
        ] },
        { nazev: "Válečník", uzly: [
            { id: "s-b1", nazev: "Výcvik", popis: "+8 % poškození.", ef: { dmg: 0.08 } },
            { id: "s-b2", nazev: "Veterán", popis: "+5 % přesnost, +3 % kritický zásah.", ef: { presnost: 5, krit: 3 } },
            { id: "s-b3", nazev: "Mistr meče", popis: "+12 % poškození středními zbraněmi.", ef: { dmgTrida: { stredni: 0.12 } } },
            { id: "s-b4", nazev: "Taktik", popis: "+2 rychlost.", ef: { iniciativa: 2 } },
            { id: "s-b5", nazev: "Poprava", popis: "+30 % poškození proti nepříteli pod 30 % životů.", ef: { poprava: 0.3 } },
            { id: "s-b6", nazev: "Vojevůdce", popis: "+12 % poškození.", ef: { dmg: 0.12 } }
        ] },
        { nazev: "Vytrvalost", uzly: [
            { id: "s-c1", nazev: "Druhý dech", popis: "Na začátku každého tahu si vyléčíš 3 % životů.", ef: { leceniTah: 0.03 } },
            { id: "s-c2", nazev: "Táborník", popis: "V každé místnosti se vyléčíš o 3 % víc.", ef: { odpocinek: 0.03 } },
            { id: "s-c3", nazev: "Nezlomný", popis: "Jednou za výpravu přežiješ smrtelnou ránu s 1 životem.", ef: { posledniDech: 1 } },
            { id: "s-c4", nazev: "Polní lékař", popis: "Na začátku tahu dalších 2 % životů.", ef: { leceniTah: 0.02 } },
            { id: "s-c5", nazev: "Krev za krev", popis: "5 % způsobeného poškození tě vyléčí.", ef: { vampir: 0.05 } },
            { id: "s-c6", nazev: "Nesmrtelný", popis: "+10 % životů a v místnosti o 2 % víc.", ef: { zivoty: 0.1, odpocinek: 0.02 } }
        ] },
        velitel("s")
    ],
    silny: [
        { nazev: "Síla", uzly: [
            { id: "h-a1", nazev: "Býčí síla", popis: "+10 % poškození.", ef: { dmg: 0.1 } },
            { id: "h-a2", nazev: "Těžká ruka", popis: "+15 % poškození těžkými zbraněmi.", ef: { dmgTrida: { tezka: 0.15 } } },
            { id: "h-a3", nazev: "Drtivá přesnost", popis: "Mocný úder má +15 % přesnost.", ef: { mocnyPresnost: 15 } },
            { id: "h-a4", nazev: "Berserk", popis: "+10 % poškození.", ef: { dmg: 0.1 } },
            { id: "h-a5", nazev: "Poprava", popis: "+35 % poškození proti nepříteli pod 30 % životů.", ef: { poprava: 0.35 } },
            { id: "h-a6", nazev: "Titán", popis: "+20 % poškození těžkými zbraněmi.", ef: { dmgTrida: { tezka: 0.2 } } }
        ] },
        { nazev: "Železná kůže", uzly: [
            { id: "h-b1", nazev: "Tlustá kůže", popis: "+3 obrana.", ef: { obrana: 3 } },
            { id: "h-b2", nazev: "Hora svalů", popis: "+12 % životů.", ef: { zivoty: 0.12 } },
            { id: "h-b3", nazev: "Nezdolný", popis: "Krvácení a otrava ti ubírají o polovinu méně.", ef: { dotOdolnost: 0.5 } },
            { id: "h-b4", nazev: "Kamenná kůže", popis: "+4 obrana.", ef: { obrana: 4 } },
            { id: "h-b5", nazev: "Nezlomný", popis: "Jednou za výpravu přežiješ smrtelnou ránu s 1 životem.", ef: { posledniDech: 1 } },
            { id: "h-b6", nazev: "Kolos", popis: "+18 % životů.", ef: { zivoty: 0.18 } }
        ] },
        { nazev: "Drtič", uzly: [
            { id: "h-c1", nazev: "Otřes", popis: "+20 % šance omráčit.", ef: { omraceni: 20 } },
            { id: "h-c2", nazev: "Lamač zbrojí", popis: "Drtivý úder ničí zbroj o 50 % víc.", ef: { drtivy: 0.15 } },
            { id: "h-c3", nazev: "Zemětřesení", popis: "Každý zásah má 15% šanci omráčit.", ef: { omraceniSance: 15 } },
            { id: "h-c4", nazev: "Rozdrcení", popis: "Kritické zásahy o 30 % silnější.", ef: { kritNasobek: 0.3 } },
            { id: "h-c5", nazev: "Hromový úder", popis: "Dalších 10 % šance omráčit při každém zásahu.", ef: { omraceniSance: 10 } },
            { id: "h-c6", nazev: "Ničitel", popis: "Drtivý úder ničí zbroj ještě víc, +5 % poškození.", ef: { drtivy: 0.2, dmg: 0.05 } }
        ] },
        velitel("h")
    ]
};

// Sečte účinky vybraných dovedností ze stromu
export function efektyStromu(rytir, vybrane = []) {
    const ef = { dmgTrida: {} };
    for (const vetev of STROMY[rytir] || []) for (const u of vetev.uzly) {
        if (!vybrane.includes(u.id)) continue;
        for (const [k, hodnota] of Object.entries(u.ef)) {
            if (k === "dmgTrida") for (const [t, x] of Object.entries(hodnota)) ef.dmgTrida[t] = (ef.dmgTrida[t] || 0) + x;
            else ef[k] = (ef[k] || 0) + hodnota;
        }
    }
    return ef;
}
export function urovenZXp(xp) {
    let u = 1;
    while (u < XP.urovne.length && xp >= XP.urovne[u]) u++;
    return u;
}

// ---------- PATRA ----------
// Kobka má 111 pater. Každé patro = 10 dveří, na konci strážce patra.
// Každé 10. patro hlídá boss s odměnou do obchodu, ve 111. patře čeká tvůj vlastní odraz.
// Obtížnost (hloubka) roste pomalu, aby se dalo dojít až na konec.
export const POSLEDNI_PATRO = 111;
export const hloubkaPatra = (patro, dvere = 0) => (patro - 1) * 0.5 + dvere * 0.05;
export const bossPatra = patro => (patro % 10 === 0 ? BOSSOVE.filter(b => b.patro)[patro / 10 - 1] || null : null);

// ---------- PANOŠI ----------
// Panoš se dá najít v kobce (max. 3, každý jiný). Přidá útok do souboje a 10 míst v batohu.
export const BATOH_ZAKLAD = 40;
export const MAX_PANOSU = 3;
export const PANOSI = {
    lucistnik: { nazev: "Lučištník", utok: "Přesná střela", popis: "Nikdy nemine, +15 % kritický zásah.", nasobek: 0.55, jistota: true, krit: 15 },
    stitonos: { nazev: "Štítonoš", utok: "Úder štítem", popis: "Slabší rána, 40% šance omráčit.", nasobek: 0.45, omraceni: 40 },
    kopinik: { nazev: "Kopiník", utok: "Hod oštěpy", popis: "Zasáhne všechny nepřátele.", nasobek: 0.32, vsichni: true }
};
export const JMENA_PANOSU = ["Kuba", "Matěj", "Vojta", "Ondra", "Šimon", "Jíra", "Prokop", "Bětka", "Anežka", "Kačka", "Vít", "Lukáš"];

// ---------- SYNERGIE ZBRANÍ A RELIKVIÍ ----------
// Platí, když máš vybavenou zbraň daného typu a zároveň relikvii. Síla roste s úrovní relikvie.
// ef: dmg, krit, presnost, omraceniSance, krvaceniSila, uhyb, blok (% vykrytí), zmrazeni (% zmrazit), rozmach, dalsiUtok (%)
export const SYNERGIE = [
    { id: "zabijak-ze-stinu", nazev: "Zabiják ze stínů", zbrane: ["dyka", "rapir"], relikvie: "stin", popis: "+12 % kritický zásah.", ef: { krit: 12 } },
    { id: "krvava-zen", nazev: "Krvavá žeň", zbrane: ["sekera", "valecna-sekera", "savle"], relikvie: "krev", popis: "Krvácení dvakrát silnější.", ef: { krvaceniSila: 1 } },
    { id: "hromovy-uder", nazev: "Hromový úder", zbrane: ["kladivo", "palcat"], relikvie: "hrom", popis: "+20 % šance omráčit při zásahu.", ef: { omraceniSance: 20 } },
    { id: "plamenny-mec", nazev: "Plamenný meč", zbrane: ["dlouhy-mec", "obourucni-mec", "kratky-mec"], relikvie: "ohen", popis: "+18 % poškození.", ef: { dmg: 0.18 } },
    { id: "ledovy-hrot", nazev: "Ledový hrot", zbrane: ["kopi", "halapartna"], relikvie: "led", popis: "+10 % přesnost, 15% šance cíl zmrazit.", ef: { presnost: 10, zmrazeni: 15 } },
    { id: "ostnaty-vir", nazev: "Ostnatý vír", zbrane: ["remdih", "halapartna", "obourucni-mec"], relikvie: "trn", popis: "Útoky na všechny o 40 % silnější.", ef: { rozmach: 0.4 } },
    { id: "tanec-casu", nazev: "Tanec času", zbrane: ["rapir", "savle", "dyka"], relikvie: "rychlost", popis: "20% šance zaútočit ještě jednou.", ef: { dalsiUtok: 20 } },
    { id: "sermirska-obrana", nazev: "Šermířská obrana", zbrane: ["kratky-mec", "dlouhy-mec", "rapir"], relikvie: "autokryt", popis: "+12 % šance vykrýt útok.", ef: { blok: 12 } },
    { id: "upiri-cepel", nazev: "Upíří čepel", zbrane: ["savle", "dyka", "sekera"], relikvie: "lifesteal", popis: "Vysávání života dvakrát častější.", ef: { vampir: 0.08 } },
    { id: "kostilam", nazev: "Kostilam", zbrane: ["palcat", "kladivo", "remdih"], relikvie: "lebka", popis: "+25 % poškození proti nepříteli pod 30 % životů.", ef: { poprava: 0.25 } }
];
// síla relikvie podle úrovně (Epic, Legendary, God's)
export const SILA_RELIKVIE = { 4: 1, 5: 1.4, 6: 2 };
export const silaRelikvie = (vec, bonus = 0) => (SILA_RELIKVIE[vec?.uroven] || 1) * (1 + bonus);
export function aktivniSynergie(zbran, relikvie = []) {
    if (!zbran) return [];
    return SYNERGIE.filter(x => x.zbrane.includes(zbran.typ))
        .map(x => ({ ...x, rel: relikvie.find(r => r.typ === x.relikvie) }))
        .filter(x => x.rel);
}
