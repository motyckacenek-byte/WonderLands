// ==========================================
// KOBKA – kreslené příšery (obrázky v img/kobka/prisery/*.webp)
//
// Každá příšera má obrázek s průhledným pozadím, výšku ve světě (metry jako 3D kobka)
// a druh pohybu pro animaci v klidu. Klíč = druh nepřítele (data.js NEPRATELE)
// nebo ID bosse (data.js BOSSOVE). Když obrázek chybí, kreslí se starý pixelový sprite.
// ==========================================

// vyska: výška postavy ve světě (bossové se ještě zvětší), pohyb: chuze / let / duch / hmyz / stin
export const PRISERY = {
    // běžní nepřátelé
    netopyri: { vyska: 0.42, pohyb: "let" },
    goblini: { vyska: 0.78, pohyb: "chuze" },
    banditi: { vyska: 1.0, pohyb: "chuze" },
    pavouci: { vyska: 0.5, pohyb: "hmyz" },
    kostlivci: { vyska: 1.0, pohyb: "chuze" },
    skorpioni: { vyska: 0.6, pohyb: "hmyz" },
    zombie: { vyska: 1.0, pohyb: "chuze" },
    "praseci-lide": { vyska: 1.02, pohyb: "chuze" },
    kultiste: { vyska: 1.05, pohyb: "chuze" },
    "rybi-lide": { vyska: 1.08, pohyb: "chuze" },
    duchove: { vyska: 0.95, pohyb: "duch" },
    // bossové (každé 10. patro)
    "vudce-banditu": { vyska: 1.0, pohyb: "chuze" },
    "goblini-saman": { vyska: 0.85, pohyb: "chuze" },
    upir: { vyska: 1.02, pohyb: "chuze" },
    "kral-skorpion": { vyska: 0.78, pohyb: "hmyz" },
    "pavouci-kralovna": { vyska: 0.7, pohyb: "hmyz" },
    "praotec-prase": { vyska: 1.02, pohyb: "chuze" },
    kostej: { vyska: 1.05, pohyb: "chuze" },
    nekromant: { vyska: 1.02, pohyb: "chuze" },
    "duch-more": { vyska: 1.0, pohyb: "duch" },
    "vudce-kultistu": { vyska: 1.02, pohyb: "chuze" },
    lich: { vyska: 1.05, pohyb: "duch" },
    // zvláštní bossové
    "bezejmenny-rytir": { vyska: 1.05, pohyb: "chuze" },
    "cerny-rytir": { vyska: 1.05, pohyb: "stin" },
    // obchodník Vendelín (ručně kreslený, s nůší na zádech)
    obchodnik: { vyska: 0.95, pohyb: "chuze", pevna: true },
    // předměty v chodbě (img/kobka/predmety) – pevná velikost, nezvětšují se jako bossové
    truhla: { vyska: 0.52, pohyb: "predmet", slozka: "predmety", pevna: true },
    klic: { vyska: 0.34, pohyb: "predmet", slozka: "predmety", pevna: true },
    korist: { vyska: 0.46, pohyb: "predmet", slozka: "predmety", pevna: true },
    zlato: { vyska: 0.3, pohyb: "predmet", slozka: "predmety", pevna: true },
    "kamen-zdravi": { vyska: 0.32, pohyb: "krystal", slozka: "predmety", pevna: true, zare: "#ff5a6e" },
    "kamen-sila": { vyska: 0.32, pohyb: "krystal", slozka: "predmety", pevna: true, zare: "#ff9a3c" },
    "kamen-rychlost": { vyska: 0.32, pohyb: "krystal", slozka: "predmety", pevna: true, zare: "#5fd0ff" },
    "kamen-obrana": { vyska: 0.32, pohyb: "krystal", slozka: "predmety", pevna: true, zare: "#9be15d" }
};
/** Adresa obrázku předmětu pro HTML ikony (zlato, klíč, kameny) */
export const ikonaPredmetu = id => new URL(`../../img/kobka/predmety/${id}.webp`, import.meta.url).href;

const obrazky = {};
function nacti(id) {
    if (obrazky[id] || !PRISERY[id]) return obrazky[id];
    const o = obrazky[id] = { img: new Image(), hotovo: false };
    o.img.decoding = "async";
    o.img.onload = () => { o.hotovo = true; };
    o.img.src = new URL(`../../img/kobka/${PRISERY[id].slozka || "prisery"}/${id}.webp`, import.meta.url).href;
    return o;
}
/** Načte všechny obrázky dopředu (při otevření hry) */
export function nactiPrisery() { for (const id of Object.keys(PRISERY)) nacti(id); }
/** Obrázek příšery, nebo null (neexistuje nebo se ještě načítá) */
export function obrazekPrisery(id) {
    const o = nacti(id);
    return o?.hotovo ? o.img : null;
}

/**
 * Animace v klidu, při útoku, zásahu a smrti.
 * cas v ms, seme = pořadí ve skupině (ať se nehýbou všichni stejně),
 * utok 0..1 (výpad), zasah 0..1 (záblesk), smrt 0..1 (1 = ještě žije, 0 = zmizel)
 * Vrací posuny v násobcích výšky postavy: { dx, dy, sx, sy, rot, alfa, nadZemi }
 */
export function pohybPrisery(pohyb, cas, seme, utok = 0, zasah = 0, smrt = 1) {
    const t = cas / 1000 + seme * 1.7;
    let dx = 0, dy = 0, sx = 1, sy = 1, rot = 0, alfa = 1, nadZemi = 0;
    if (pohyb === "let") {
        // mávání křídly: rychlé smrštění do šířky, poletování nahoru a dolů
        const mav = Math.sin(t * 15);
        sx = 0.82 + 0.18 * Math.abs(mav);
        sy = 1 + 0.08 * (1 - Math.abs(mav));
        nadZemi = 1.15 + Math.sin(t * 2.6) * 0.18;
        dx = Math.sin(t * 1.3) * 0.25;
        rot = Math.sin(t * 2.1) * 0.08;
    } else if (pohyb === "duch") {
        nadZemi = 0.12 + Math.sin(t * 1.6) * 0.06;
        rot = Math.sin(t * 1.1) * 0.035;
        sx = 1 + Math.sin(t * 2.3) * 0.025;
        sy = 1 - Math.sin(t * 2.3) * 0.02;
        alfa = 0.78 + Math.sin(t * 3.7) * 0.08 + Math.sin(t * 9.1) * 0.04;
    } else if (pohyb === "hmyz") {
        // přešlapování nohou a krčení
        sy = 1 + Math.sin(t * 9) * 0.025;
        sx = 1 - Math.sin(t * 9) * 0.012;
        dx = Math.sin(t * 2.2) * 0.04 + (Math.sin(t * 23) > 0.7 ? 0.01 : 0);
    } else if (pohyb === "krystal") {
        // kámen se vznáší a pomalu se kývá
        nadZemi = 0.25 + Math.sin(t * 2) * 0.08;
        rot = Math.sin(t * 1.3) * 0.08;
        sx = 1 + Math.sin(t * 3.1) * 0.03;
    } else if (pohyb === "predmet") {
        sy = 1 + Math.sin(t * 1.8) * 0.006;
    } else if (pohyb === "stin") {
        sy = 1 + Math.sin(t * 2.2) * 0.02;
        rot = Math.sin(t * 0.9) * 0.02;
        alfa = 0.82 + Math.sin(t * 6.3) * 0.08 + (Math.sin(t * 17) > 0.9 ? -0.25 : 0);
    } else {
        // chůze na místě: dýchání a lehké pohupování
        sy = 1 + Math.sin(t * 2.4) * 0.016;
        sx = 1 - Math.sin(t * 2.4) * 0.008;
        rot = Math.sin(t * 0.9) * 0.022;
        dy = -Math.abs(Math.sin(t * 1.2)) * 0.008;
    }
    // výpad při útoku: zvětšení a poskočení dopředu
    if (utok > 0) {
        const v = Math.sin(utok * Math.PI);
        sx *= 1 + v * 0.1; sy *= 1 + v * 0.1;
        dy -= v * 0.06;
        rot += v * 0.06 * (seme % 2 ? 1 : -1);
    }
    // zásah: otřes do stran
    if (zasah > 0) dx += Math.sin(cas / 18) * 0.05 * zasah;
    // smrt: pád na bok a propad
    if (smrt < 1) {
        rot += (1 - smrt) * 0.9 * (seme % 2 ? 1 : -1);
        dy += (1 - smrt) * 0.15;
        nadZemi *= smrt;
    }
    return { dx, dy, sx, sy, rot, alfa, nadZemi };
}
