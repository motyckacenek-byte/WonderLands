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
    "dlouhy-mec": { nazev: "Dlouhý meč", trida: "stredni", dmg: [6, 10], iniciativa: 1, krit: 6, dovednosti: ["sek", "bodnuti", "pruraz", "siroky-sek"] },
    "sekera": { nazev: "Sekera", trida: "stredni", dmg: [7, 10], iniciativa: 0, krit: 6, dovednosti: ["sek", "krvavy-rez", "drtivy"] },
    "palcat": { nazev: "Palcát", trida: "stredni", dmg: [6, 10], iniciativa: 0, krit: 5, dovednosti: ["drtivy", "omraceni", "pruraz"] },
    "kopi": { nazev: "Kopí", trida: "stredni", dmg: [6, 9], iniciativa: 1, krit: 6, dovednosti: ["bodnuti", "vypad", "pruraz", "zametani"] },
    "obourucni-mec": { nazev: "Obouruční meč", trida: "tezka", dmg: [8, 12], iniciativa: -1, krit: 6, dovednosti: ["mocny", "rozmach", "sek"] },
    "valecna-sekera": { nazev: "Válečná sekera", trida: "tezka", dmg: [9, 13], iniciativa: -2, krit: 7, dovednosti: ["mocny", "krvavy-rez", "rozmach"] },
    "kladivo": { nazev: "Válečné kladivo", trida: "tezka", dmg: [9, 14], iniciativa: -2, krit: 5, dovednosti: ["mocny", "omraceni", "drtivy", "otres-zeme"] },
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
    "siroky-sek": { nazev: "Široký sek", popis: "Dlouhá čepel zasáhne všechny nepřátele.", nasobek: 0.62, vsichni: true },
    "zametani": { nazev: "Zametení", popis: "Švih ratištěm přes všechny nepřátele.", nasobek: 0.58, presnost: 5, vsichni: true },
    "otres-zeme": { nazev: "Otřes země", popis: "Úder do země zasáhne všechny, 20% šance omráčit.", nasobek: 0.52, omraceni: 20, vsichni: true },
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
    // Řádové relikvie – dostane je rytíř řádu, nejdou odložit, spálit ani prodat
    "cerna-ruze": { nazev: "Černá růže", radova: "tichy", popis: "Jednou za výpravu tě zachrání před smrtí (vrátí 30 % životů). V souboji: šepot růže – další útok je jistý kritický zásah a projde zbrojí.", aktivni: "Šepot růže" },
    "krvavy-koral": { nazev: "Krvavý korál", radova: "vrany", popis: "Zásahy mají 20% šanci způsobit krvácení. V souboji: krvavá ocel – na 3 kola +25 % poškození a každý zásah krvácí.", aktivni: "Krvavá ocel" },
    "roh": { nazev: "Válečný roh", popis: "+2 rychlost. V souboji: zatroubíš a všichni panoši zaútočí najednou.", aktivni: "Zatroubit" },
    // Relikvie na mapu – jen u obchodníka (vždy v nabídce za pevnou cenu), z nepřátel ani truhel nepadá.
    // Bez ní se mapa patra nezobrazuje. Stačí ji mít v batohu, nemusí být vybavená.
    "mapa": { nazev: "Astroláb zeměměřiče", obchodni: true, popis: "Kreslí mapu prošlých chodeb (vpravo nahoře, klávesa K). Stačí ho mít v batohu.", aktivni: null }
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
    ceny: { kamen: 20, klic: 35, relikvie: 160, mapa: 1000 },   // mapa = Astroláb zeměměřiče, pevná cena bez slev
    // obměna zboží (roll) a vylepšení obchodníka: počáteční ceny, každý další nákup ×2 (platí celou výpravu)
    roll: 100,
    vylepseni: 5000,
    maxUroven: 5,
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
export function efektyStromu(rytir, vybrane = [], rad = null) {
    const ef = { dmgTrida: {}, zbrane: {} };
    const pridej = zdroj => {
        for (const [k, hodnota] of Object.entries(zdroj)) {
            if (k === "dmgTrida" || k === "zbrane") for (const [t, x] of Object.entries(hodnota)) ef[k][t] = (ef[k][t] || 0) + x;
            else ef[k] = (ef[k] || 0) + hodnota;
        }
    };
    for (const vetev of stromRytire(rytir, rad)) for (const u of vetev.uzly) if (vybrane.includes(u.id)) pridej(u.ef);
    if (rad && RADY[rad]) pridej(RADY[rad].ef);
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
    { id: "tichy-trn", nazev: "Tichý trn", zbrane: ["dyka", "rapir", "kratky-mec"], relikvie: "cerna-ruze", popis: "+10 % kritický zásah, kritické zásahy silnější.", ef: { krit: 10 } },
    { id: "krvava-ocel", nazev: "Zbraň z krvavé oceli", zbrane: ["sekera", "valecna-sekera", "obourucni-mec", "dlouhy-mec"], relikvie: "krvavy-koral", popis: "+15 % poškození, krvácení silnější.", ef: { dmg: 0.15, krvaceniSila: 0.5 } },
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

// ==========================================
// ŘÁDY – lore a schopnosti
// Svět: rytíři slouží Bohu války. Většina ozbrojených sil federace je náboženského založení,
// na severu u města Železná koruna se válčí o horské průsmyky s kočičím lidem.
// Kobka je „Zkouška 111 úkolů“ – kdo chce poklesnout v katedrále války, musí sestoupit až na dno.
// ==========================================
export const LORE_UVOD = [
    "Pod katedrálou války leží kobka, kterou rytíři nazývají prostě Zkouška. Říká se, že ji vyhloubil sám Bůh války, aby poznal, kdo z lidí je hoden nosit meč v jeho jménu.",
    "Kdo chce vstoupit do Řádu svatých rytířů, musí projít 111 úkoly. Starší rytíři tvrdí, že každé patro kobky je jedním z nich – a na posledním čeká ten nejtěžší soupeř: ty sám.",
    "Do Zkoušky ale nesestupují jen svatí. Bloudiví rytíři sem chodí hledat novou cestu, tiší rytíři střeží v hlubinách svá tajemství, krvavé vrány sbírají krev pro svou ocel a Vševidoucí meče tu čtou nitě osudu."
];

// ef: stejné klíče jako strom dovedností + navíc:
//   protiZlu (navíc poškození proti démonům, zabijákům a bossům) · zbrane: { typ: podíl } · tezkaZbroj (těžká zbroj bez postihu)
//   krvaveOstri (každé zabití v souboji +podíl poškození, max. 25 %) · slabina (častější slabé místo) · sleva (u obchodníka)
// skin: barvy rukavic a znak na pěsti
export const RADY = {
    bloudivy: {
        nazev: "Bloudiví rytíři", kratce: "Kdo hledá novou cestu",
        lore: "Největší a nejméně spořádané sdružení rytířů. Přijmou každého, kdo hledá novou cestu – a mladí bojovníci to často považují za snadnější volbu. Zasvěcení přísahají chránit nevinné a bojovat proti všemu zlu. Řád jim dá základní výzbroj a postará se o ni, jinak ale žijí ze svých skutků nebo z peněz svých rodin.",
        schopnosti: ["Proti všemu zlu: +15 % poškození proti démonům, zabijákům a bossům.", "Ze svých skutků: +10 % zlata."],
        ef: { protiZlu: 0.15, zlato: 0.1 },
        setkani: "U ohniště sedí otrhaný rytíř bez erbu a hřeje si ruce.",
        skin: { plat: ["#9aa2ad", "#6b727e", "#30343c"], pest: ["#b8c0cb", "#5b626e"], klouby: "#d3dae3", manzeta: ["#3c414b", "#a9b1bc"], retez: "#2c2f37", remen: "#6a4426", prezka: "#b08a3a", nyty: "#c9a24a", znak: null }
    },
    svaty: {
        nazev: "Řád svatých rytířů", kratce: "111 úkolů a katedrála války",
        lore: "Největší náboženské uskupení kontinentu. Jejich kancelář je skoro v každém větším městě a říká se, že kdyby se všichni svatí rytíři sjednotili, žádné z království federace by je nezastavilo. Každý adept musí projít 111 úkoly a pak poklekne v katedrále války v hlavním městě, kde složí přísahu a vzdá se všech pozemských majetků. Obvyklou výzbrojí je halapartna, krátký meč a plátová zbroj. Erbem jsou dva zkřížené meče, barvy podle řádové školy.",
        schopnosti: ["Halapartna a krátký meč: +15 % poškození.", "Plátová zbroj: těžká zbroj tě nezpomaluje.", "Víra: +10 % životů.", "Přísaha chudoby: o 30 % méně zlata."],
        ef: { zbrane: { halapartna: 0.15, "kratky-mec": 0.15 }, tezkaZbroj: 1, zivoty: 0.1, zlato: -0.3 },
        setkani: "U zdi leží zraněná rytířka s erbem dvou zkřížených mečů. Šeptá, že plní svůj 87. úkol.",
        dar: "Vděčně ti dá kámen zdraví ze své brašny.",
        skin: { plat: ["#eef2f7", "#aab4c2", "#4a5466"], pest: ["#f4f7fb", "#8592a6"], klouby: "#ffffff", manzeta: ["#1e3a8a", "#e0b040"], retez: "#3a4252", remen: "#1e3a8a", prezka: "#e0b040", nyty: "#e0b040", znak: "mece", barvaZnaku: "#e0b040" }
    },
    tichy: {
        nazev: "Řád tichých rytířů", kratce: "Strážci peněz a tajemství",
        lore: "Malý řád, který přesto vládne jedné věci: bezpečným pevnostem, kam se dají uložit nebo vybrat peníze. Jsou strážci peněz i tajemství, komu patří. Pevnosti opouštějí jen zřídka – a pokud ano, je i jediný tichý rytíř ve družině důkazem velkého bohatství. Mají špičkové vybavení a bojem převyšují mnohé. Každý nosí černou růži. Její ztráta je horší než smrt, ale málokdo ví proč.",
        schopnosti: ["Strážci pokladů: +40 % zlata.", "Obchodníci jim dávají o 20 % lepší ceny.", "Černá růže: řádová relikvie, která nejde odložit."],
        ef: { zlato: 0.4, sleva: 0.2 },
        relikvie: "cerna-ruze",
        setkani: "Ve stínu stojí muž v černém plášti. Na prsou mu vadne černá růže a z boku mu teče krev.",
        dar: "Beze slova ti vtiskne do dlaně měšec se 60 zlaťáky.",
        skin: { plat: ["#4a4652", "#24222a", "#0c0b10"], pest: ["#55505e", "#16151b"], klouby: "#8a8494", manzeta: ["#121116", "#b9bcc6"], retez: "#141318", remen: "#2a1a22", prezka: "#b9bcc6", nyty: "#b9bcc6", znak: "ruze", barvaZnaku: "#8a1424" }
    },
    vrany: {
        nazev: "Řád krvavých vran", kratce: "Zbraně z krvavé oceli",
        lore: "Bojovníci cvičení od útlého věku. Jejich prvním a jediným úkolem je nasbírat dost krve pro zrození zbraně hodné jejich moci – zbraně z krvavé oceli s temným žilkováním, která ve správném světle rudě září. Postup kování si řád úzkostlivě střeží a do čepelí přidává magické a neobvyklé kovy z cest. Řád založili váleční bratři z rodů Bjolfürgů, Dražiců a Reců a jejich potomci ho po generace udržují a financují.",
        schopnosti: ["Krev pro ocel: každé zabití v souboji +5 % poškození (max. 25 %).", "Krvácení, které způsobíš, je o 50 % silnější.", "Krvavý korál: řádová relikvie, která nejde odložit."],
        ef: { krvaveOstri: 0.05, krvaceniSila: 0.5 },
        relikvie: "krvavy-koral",
        setkani: "Na hromadě mrtvých goblinů klečí válečník v černé zbroji s rudými žilkami a stírá krev z čepele do kamenné misky.",
        dar: "Kývne a nechá tě napít z misky. Krev tě zahřeje (+30 % životů).",
        skin: { plat: ["#5a2228", "#2a0e12", "#0e0405"], pest: ["#6a2a30", "#1a0809"], klouby: "#a33a40", manzeta: ["#160708", "#c0392b"], retez: "#1a0c0e", remen: "#3a1a14", prezka: "#7a1a1a", nyty: "#c0392b", znak: "vrana", barvaZnaku: "#120606", zilky: "#ff3b3b" }
    },
    vsevidouci: {
        nazev: "Vševidoucí meče", kratce: "Čtou nitě osudu",
        lore: "Nejvíce magický řád ve službách Boha války, působící napříč královstvími. Spojuje kouzla s bojovým uměním. Nejvýš stojí ti, kdo čtou nitě osudu: do boje vstupují v transu a meč nechávají zcela v rukou instinktu. Řád založil slepý Bojechtíč, který i bez zraku neprohrál jedinou bitvu svého života. Jeho rytíře najímají jako prvotřídní ochránce i jako rádce.",
        schopnosti: ["Trans: +10 % přesnost a +6 % úhyb.", "Čtení nití: slabé místo nepřítele se ukáže častěji."],
        ef: { presnost: 10, uhyb: 6, slabina: 0.3 },
        setkani: "Uprostřed chodby sedí se zavřenýma očima žena s mečem v klíně. Promluví dřív, než stihneš cokoliv říct: „Čekala jsem tě.“",
        dar: "Dotkne se tvého čela a ukáže ti útržky budoucích bojů (+XP).",
        skin: { plat: ["#5a6a9a", "#2a3460", "#0e1430"], pest: ["#6a7aaa", "#1e2648"], klouby: "#9fb3ff", manzeta: ["#141a3a", "#7dd3fc"], retez: "#161c38", remen: "#2a2440", prezka: "#7dd3fc", nyty: "#7dd3fc", znak: "oko", barvaZnaku: "#7dd3fc", runy: "#7dd3fc" }
    },
    vez: {
        nazev: "Řád Staré věže", kratce: "Malý řád blízký svému bohu",
        lore: "Jeden z mnoha malých řádů, které drží jedinou starou pevnost – tenhle hlídá rozpadlou věž nad brodem. Jeho rytíři nejsou nijak slavní a jejich výzbroj pamatuje lepší časy. O to víc se ale svému bohu přibližují: modlí se před každým bojem a věří, že Bůh války je silou, ne krutostí.",
        schopnosti: ["Modlitba: na začátku každého tahu si vyléčíš 2 % životů.", "Dovednost postoje je silnější (úskok a kryt +15 %).", "V každé místnosti se vyléčíš o 2 % víc."],
        ef: { leceniTah: 0.02, uskok: 15, kryt: 15, odpocinek: 0.02 },
        setkani: "Ve výklenku se modlí starý rytíř v záplatované zbroji. Na štítu má vybledlou věž.",
        dar: "Pomodlí se za tebe. Cítíš, jak se ti rány zavírají (plné životy).",
        skin: { plat: ["#b08a5a", "#7a5a32", "#3a2814"], pest: ["#c09a6a", "#6a4a26"], klouby: "#e0c090", manzeta: ["#4a3420", "#c8a870"], retez: "#3a3024", remen: "#5a3a1e", prezka: "#8a7a5a", nyty: "#6a5a3a", znak: "vez", barvaZnaku: "#3a2814" }
    }
};
export const VYCHOZI_RAD = "bloudivy";

// Řádové větve stromu dovedností (nahradí větev „Velitel“)
export const STROMY_RADU = {
    svaty: { nazev: "Přísaha 111 úkolů", uzly: [
        { id: "svaty-1", nazev: "Pokora", popis: "+8 % životů.", ef: { zivoty: 0.08 } },
        { id: "svaty-2", nazev: "Halapartník", popis: "+15 % poškození halapartnou.", ef: { zbrane: { halapartna: 0.15 } } },
        { id: "svaty-3", nazev: "Plátová víra", popis: "+3 obrana.", ef: { obrana: 3 } },
        { id: "svaty-4", nazev: "Katedrála války", popis: "+10 % poškození proti zlu (démoni, zabijáci, bossové).", ef: { protiZlu: 0.1 } },
        { id: "svaty-5", nazev: "Svatá přísaha", popis: "Jednou za výpravu přežiješ smrtelnou ránu s 1 životem.", ef: { posledniDech: 1 } },
        { id: "svaty-6", nazev: "Zkřížené meče", popis: "+10 % poškození, +5 % kritický zásah.", ef: { dmg: 0.1, krit: 5 } }
    ] },
    tichy: { nazev: "Strážci tajemství", uzly: [
        { id: "tichy-1", nazev: "Pokladník", popis: "+20 % zlata.", ef: { zlato: 0.2 } },
        { id: "tichy-2", nazev: "Tichý krok", popis: "+5 % úhyb.", ef: { uhyb: 5 } },
        { id: "tichy-3", nazev: "Smlouvání", popis: "U obchodníka o dalších 10 % levněji.", ef: { sleva: 0.1 } },
        { id: "tichy-4", nazev: "Tajemství", popis: "+6 % kritický zásah.", ef: { krit: 6 } },
        { id: "tichy-5", nazev: "Trn růže", popis: "Kritické zásahy o 35 % silnější.", ef: { kritNasobek: 0.35 } },
        { id: "tichy-6", nazev: "Bezpečná pevnost", popis: "+3 obrana, +10 % životů.", ef: { obrana: 3, zivoty: 0.1 } }
    ] },
    vrany: { nazev: "Krvavá ocel", uzly: [
        { id: "vrany-1", nazev: "Krev pro ocel", popis: "Krvácení o 40 % silnější.", ef: { krvaceniSila: 0.4 } },
        { id: "vrany-2", nazev: "Temné žilkování", popis: "+8 % poškození.", ef: { dmg: 0.08 } },
        { id: "vrany-3", nazev: "Rod Bjolfürgů", popis: "+10 % životů.", ef: { zivoty: 0.1 } },
        { id: "vrany-4", nazev: "Rudý lesk", popis: "Každý zásah má 15% šanci způsobit krvácení.", ef: { krvaceniSance: 15 } },
        { id: "vrany-5", nazev: "Rod Dražiců", popis: "Krev pro ocel: +3 % za zabití navíc.", ef: { krvaveOstri: 0.03 } },
        { id: "vrany-6", nazev: "Rod Reců", popis: "6 % způsobeného poškození tě vyléčí.", ef: { vampir: 0.06 } }
    ] },
    vsevidouci: { nazev: "Nitě osudu", uzly: [
        { id: "vsevidouci-1", nazev: "Trans", popis: "+6 % přesnost.", ef: { presnost: 6 } },
        { id: "vsevidouci-2", nazev: "Slepý instinkt", popis: "+6 % úhyb. Bojechtíč neviděl, a přesto neprohrál.", ef: { uhyb: 6 } },
        { id: "vsevidouci-3", nazev: "Čtení nití", popis: "Slabé místo se ukáže ještě častěji.", ef: { slabina: 0.2 } },
        { id: "vsevidouci-4", nazev: "Rádce", popis: "+15 % XP.", ef: { xp: 0.15 } },
        { id: "vsevidouci-5", nazev: "Předtucha", popis: "Po úhybu 25% šance na protiútok.", ef: { protiutok: 25 } },
        { id: "vsevidouci-6", nazev: "Neporažený", popis: "+8 % kritický zásah, +4 % úhyb.", ef: { krit: 8, uhyb: 4 } }
    ] }
};
// Strom konkrétního rytíře: 3 větve postoje + řádová větev (nebo Velitel)
export function stromRytire(rytir, rad) {
    const zaklad = STROMY[rytir] || [];
    return STROMY_RADU[rad] ? [...zaklad.slice(0, 3), STROMY_RADU[rad]] : zaklad;
}

// Názvy prostředí – mění se každých 10 pater (stejné pořadí jako TEMATA ve scena3d.js)
export const PROSTREDI = ["Hradní sklepení", "Mechové jeskyně", "Krypta", "Stoky", "Výhně", "Opuštěné doly",
    "Ledové síně", "Houbová hlubina", "Písečná hrobka", "Obsidiánový chrám", "Propast"];
export const prostrediPatra = patro => Math.min(PROSTREDI.length, Math.floor(((patro || 1) - 1) / 10) + 1);
