// ==========================================
// KOBKA – skutečné 3D bludiště (Three.js)
//
// Z mapy patra (bludiste.js) postaví zdi, sloupy, podlahu, strop, klenuté dveře,
// pochodně, modré značky VONDRLANDS, tajné zámky a schodiště dolů.
// Světlo: lucerna v ruce hráče + pár nejbližších pochodní, k tomu mlha.
// Kamera má stejnou projekci jako 2D vrstva (scena.js), takže nepřátelé,
// ruce a texty z 2D plátna sedí přesně na podlaze 3D chodby.
// Textury: Poly Haven (CC0), img/kobka/3d – stahuje nastroje/kobka_polyhaven.py
// ==========================================

import {
    WebGLRenderer, Scene, PerspectiveCamera, FogExp2, Color, Group, Mesh, Sprite,
    PlaneGeometry, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Shape, Path,
    BufferGeometry, BufferAttribute, MeshStandardMaterial, MeshBasicMaterial, SpriteMaterial,
    PointLight, HemisphereLight, TextureLoader, CanvasTexture, RepeatWrapping, SRGBColorSpace,
    AdditiveBlending, ACESFilmicToneMapping, Vector2
} from "../vendor/three.min.js";
import { DX, DY, otevreno, idx, klicHrany } from "./bludiste.js";
import { BARVA_RELIKVIE } from "./ruce.js";

// Rozměry světa v metrech – shodné s 2D projekcí (scena.js: SIRKA, STROP, PODLAHA, hra.js: BUNKA)
const B = 2.1;            // velikost políčka
const OKO = 0.78;         // výška očí nad podlahou
const VYSKA = 0.78 + 0.95; // výška stropu
const SLOUP = 0.24;       // tloušťka sloupů v rozích
const OTVOR = 0.6;        // polovina šířky klenutých dveří
const ROVNE = 0.9;        // výška rovné části otvoru (pak oblouk)
const TL_RAMU = 0.3;      // tloušťka kamenného rámu dveří

// 2D projekce (scena.js): W × H logických pixelů, střed CX, CY, ohnisko F
const W = 400, H = 225, CX = 200, CY = 98, F = 172;   // F = užší záběr, boční zdi se u okrajů neroztahují

// Témata prostředí – mění se každých 10 pater (1–10, 11–20, …, 101–111).
// Složka s ručně malovanými texturami, barva mlhy, odstín povrchů, barva pochodní, lucerny a okolního světla.
export const TEMATA = [
    null,
    { nazev: "Hradní sklepení",   slozka: "sada1",           mlha: 0x07050a, zed: 0xffffff, podlaha: 0xf2e8dc, strop: 0xd8ccc0, pochoden: 0xff9a45, lucerna: 0xffb46a, okoli: 0x3a2a20 },
    { nazev: "Mechové jeskyně",   slozka: "tema02_mech",     mlha: 0x050806, zed: 0xf0f6e4, podlaha: 0xeef2dc, strop: 0xd8e0c8, pochoden: 0xffa050, lucerna: 0xffbe78, okoli: 0x24301c },
    { nazev: "Krypta",            slozka: "tema03_krypta",   mlha: 0x05060a, zed: 0xd8deea, podlaha: 0xd0d6e2, strop: 0xb8bece, pochoden: 0xe8c890, lucerna: 0xf0d4a0, okoli: 0x1c2232 },
    { nazev: "Stoky",             slozka: "tema04_stoky",    mlha: 0x050805, zed: 0xe0ead0, podlaha: 0xd8e4c4, strop: 0xc0ccb0, pochoden: 0xd8e070, lucerna: 0xf0e8a0, okoli: 0x1c2a14 },
    { nazev: "Výhně",             slozka: "tema05_kovarny",  mlha: 0x0c0403, zed: 0xffe0d0, podlaha: 0xffffff, strop: 0xe0b0a0, pochoden: 0xff6a28, lucerna: 0xffa060, okoli: 0x401408 },
    { nazev: "Opuštěné doly",     slozka: "tema06_doly",     mlha: 0x080604, zed: 0xf6eadc, podlaha: 0xf0e4d0, strop: 0xe0d0bc, pochoden: 0xffb060, lucerna: 0xffc080, okoli: 0x302214 },
    { nazev: "Ledové síně",       slozka: "tema07_led",      mlha: 0x04070c, zed: 0xd8e8ff, podlaha: 0xe4eeff, strop: 0xc8dcf4, pochoden: 0x96c8ff, lucerna: 0xd8e8ff, okoli: 0x142640 },
    { nazev: "Houbová hlubina",   slozka: "tema08_houby",    mlha: 0x06040a, zed: 0xf0e8ff, podlaha: 0xe8f4e8, strop: 0xe0d4f4, pochoden: 0x7ef0c8, lucerna: 0xc8ffe8, okoli: 0x1a2430 },
    { nazev: "Písečná hrobka",    slozka: "tema09_hrobka",   mlha: 0x0a0704, zed: 0xf4e8d0, podlaha: 0xf0e4c8, strop: 0xe0d0b4, pochoden: 0xffb44a, lucerna: 0xffcc80, okoli: 0x3a2a14 },
    { nazev: "Obsidiánový chrám", slozka: "tema10_obsidian", mlha: 0x05030a, zed: 0xe8e0ff, podlaha: 0xf0e8ff, strop: 0xf0e0ff, pochoden: 0xc08cff, lucerna: 0xe0c0ff, okoli: 0x24123c },
    { nazev: "Propast",           slozka: "tema11_propast",  mlha: 0x04020a, zed: 0xe0d4ff, podlaha: 0xd8ccf4, strop: 0xf0e0ff, pochoden: 0xa070ff, lucerna: 0xd8b8ff, okoli: 0x1c0c34 }
];
const NALADA = TEMATA;
export const POCET_TEMAT = TEMATA.length - 1;

const hladce = t => t * t * (3 - 2 * t);
export const sadaPatra = patro => Math.min(POCET_TEMAT, Math.floor(((patro || 1) - 1) / 10) + 1);

// ---------- POMOCNÉ GEOMETRIE ----------
// Sloučí geometrie (už posunuté na místo) do jedné – celé patro je pak jen pár vykreslení
function slouc(casti) {
    if (!casti.length) return null;
    let nV = 0, nI = 0;
    for (const g of casti) {
        nV += g.attributes.position.count;
        nI += g.index ? g.index.count : g.attributes.position.count;
    }
    const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = new Float32Array(nV * 2);
    const ind = new Uint32Array(nI);
    let ov = 0, oi = 0;
    for (const g of casti) {
        const c = g.attributes.position.count;
        pos.set(g.attributes.position.array, ov * 3);
        nor.set(g.attributes.normal.array, ov * 3);
        uv.set(g.attributes.uv.array, ov * 2);
        if (g.index) {
            const a = g.index.array;
            for (let i = 0; i < a.length; i++) ind[oi + i] = a[i] + ov;
            oi += a.length;
        } else {
            for (let i = 0; i < c; i++) ind[oi + i] = ov + i;
            oi += c;
        }
        ov += c;
        g.dispose();
    }
    const out = new BufferGeometry();
    out.setAttribute("position", new BufferAttribute(pos, 3));
    out.setAttribute("normal", new BufferAttribute(nor, 3));
    out.setAttribute("uv", new BufferAttribute(uv, 2));
    out.setIndex(new BufferAttribute(ind, 1));
    out.computeBoundingSphere();
    return out;
}
function upravUV(geo, su, sv, ou = 0, ovv = 0) {
    const a = geo.attributes.uv.array;
    for (let i = 0; i < a.length; i += 2) { a[i] = a[i] * su + ou; a[i + 1] = a[i + 1] * sv + ovv; }
    return geo;
}
// Souvislé souřadnice textury podle polohy ve světě: sousední úseky zdi a sloupy na sebe
// navazují bez zlomů a pruhů (dřív měl každý úsek náhodný posun textury).
function uvSvetove(geo) {
    const p = geo.attributes.position.array, n = geo.attributes.normal.array, uv = geo.attributes.uv.array;
    for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
        const nx = n[i], ny = n[i + 1], nz = n[i + 2];
        if (Math.abs(ny) > 0.5) continue;                      // horní/spodní stěny sloupů nejsou vidět
        uv[j] = (p[i] * nz - p[i + 2] * nx) / B;               // tečna ve vodorovné rovině
        uv[j + 1] = p[i + 1] / B;
    }
    geo.attributes.uv.needsUpdate = true;
    return geo;
}
// místní rovina „severní zdi“ → otočit na stranu s a posunout do políčka
const naMisto = (geo, s, x, z) => geo.rotateY(-s * Math.PI / 2).translate(x, 0, z);

// ---------- TEXTURY Z PLÁTNA ----------
function texturaPlamene() {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 92, 2, 32, 80, 56);
    gr.addColorStop(0, "rgba(255,255,235,1)");
    gr.addColorStop(0.2, "rgba(255,220,140,0.95)");
    gr.addColorStop(0.5, "rgba(255,140,40,0.55)");
    gr.addColorStop(1, "rgba(180,40,0,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(32, 4);
    g.bezierCurveTo(52, 50, 60, 84, 46, 112);
    g.quadraticCurveTo(32, 124, 18, 112);
    g.bezierCurveTo(4, 84, 12, 50, 32, 4);
    g.fill();
    return new CanvasTexture(c);
}
function texturaZare() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,0.9)");
    gr.addColorStop(0.3, "rgba(255,255,255,0.35)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new CanvasTexture(c);
}
// Znak VONDRLANDS (kosočtverec s V) – svítící modrá značka hlavní trasy
function texturaZnaku() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    g.strokeStyle = "#9be3ff";
    g.shadowColor = "#38bdf8";
    g.shadowBlur = 14;
    g.lineWidth = 7;
    g.lineJoin = "round";
    for (let i = 0; i < 2; i++) {
        g.beginPath();
        g.moveTo(64, 14); g.lineTo(114, 64); g.lineTo(64, 114); g.lineTo(14, 64); g.closePath();
        g.moveTo(42, 46); g.lineTo(64, 86); g.lineTo(86, 46);
        g.stroke();
    }
    return new CanvasTexture(c);
}
// Fialový zámek tajných dveří
function texturaZamku() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(200,140,255,0.9)");
    gr.addColorStop(0.45, "rgba(168,85,247,0.45)");
    gr.addColorStop(1, "rgba(120,40,200,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#12081c";
    g.beginPath(); g.arc(64, 54, 14, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(56, 60); g.lineTo(72, 60); g.lineTo(76, 94); g.lineTo(52, 94); g.closePath(); g.fill();
    return new CanvasTexture(c);
}
// Cedulka s číslem dveří „3/10“
function texturaCedulky(cislo) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#2a1c12";
    g.fillRect(0, 0, 128, 64);
    g.strokeStyle = "#8a6a3a";
    g.lineWidth = 4;
    g.strokeRect(4, 4, 120, 56);
    g.fillStyle = "#f0d48a";
    g.font = "bold 34px Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(`${cislo}/10`, 64, 34);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return t;
}

// ---------- TVARY DVEŘÍ ----------
function tvarOtvoru(cesta) {
    cesta.moveTo(-OTVOR, 0);
    cesta.lineTo(OTVOR, 0);
    cesta.lineTo(OTVOR, ROVNE);
    cesta.absarc(0, ROVNE, OTVOR, 0, Math.PI, false);
    cesta.lineTo(-OTVOR, 0);
    return cesta;
}
// Kamenný rám = zeď přes celou šířku políčka s klenutým otvorem (místně: rovina z = 0, tloušťka TL_RAMU)
function geometrieRamu() {
    const s = new Shape();
    s.moveTo(-B / 2, 0); s.lineTo(B / 2, 0); s.lineTo(B / 2, VYSKA); s.lineTo(-B / 2, VYSKA); s.lineTo(-B / 2, 0);
    s.holes.push(tvarOtvoru(new Path()));
    const geo = new ExtrudeGeometry(s, { depth: TL_RAMU, bevelEnabled: false, curveSegments: 14 });
    geo.translate(0, 0, -TL_RAMU / 2);
    return upravUV(geo, 1 / B, 1 / B);
}
// Křídlo dveří: strana -1 = levé (pant vlevo). Pant je v počátku, křídlo míří ke středu.
function geometrieKridla(strana) {
    const s = new Shape();
    const x0 = strana < 0 ? -OTVOR : 0, x1 = strana < 0 ? 0 : OTVOR;
    s.moveTo(x0, 0); s.lineTo(x1, 0);
    if (strana < 0) {
        s.lineTo(0, ROVNE + OTVOR - 0.005);
        s.absarc(0, ROVNE, OTVOR - 0.005, Math.PI / 2, Math.PI, false);
    } else {
        s.lineTo(OTVOR - 0.005, ROVNE);
        s.absarc(0, ROVNE, OTVOR - 0.005, 0, Math.PI / 2, false);
    }
    s.lineTo(x0, 0);
    const geo = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 10 });
    geo.translate(0, 0, -0.035);
    // textura dveří: levé křídlo = levá půlka obrázku
    const p = geo.attributes.position.array, uv = geo.attributes.uv.array;
    for (let i = 0, j = 0; i < p.length; i += 3, j += 2) {
        uv[j] = (p[i] + OTVOR) / (2 * OTVOR);
        uv[j + 1] = p[i + 1] / (ROVNE + OTVOR);
    }
    geo.translate(-strana * OTVOR, 0, 0);  // pant do počátku
    return geo;
}

// ---------- RENDERER ----------
export function vytvorSvet3D(platno) {
    let renderer;
    try {
        renderer = new WebGLRenderer({ canvas: platno, antialias: true, powerPreference: "high-performance" });
    } catch {
        return null;
    }
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.setPixelRatio(1);
    const anizotropie = Math.min(16, renderer.capabilities.getMaxAnisotropy());

    const scena = new Scene();
    scena.fog = new FogExp2(0x000000, 0.12);
    scena.background = new Color(0x000000);
    const kamera = new PerspectiveCamera(70, W / H, 0.05, 60);
    // stejná projekce jako 2D vrstva (střed obrazu není uprostřed výšky)
    const blizko = 0.05;
    kamera.projectionMatrix.makePerspective(-CX / F * blizko, (W - CX) / F * blizko, CY / F * blizko, -(H - CY) / F * blizko, blizko, 60);
    kamera.projectionMatrixInverse.copy(kamera.projectionMatrix).invert();
    kamera.updateProjectionMatrix = () => {};   // nikdy nepřepočítávat
    scena.add(kamera);

    // světla
    const okoli = new HemisphereLight(0x2a2030, 0x080608, 0.25);
    scena.add(okoli);
    const lucerna = new PointLight(0xffb46a, 4, 0, 1.7);
    lucerna.position.set(-0.32, -0.28, -0.25);   // levá ruka
    kamera.add(lucerna);
    const POCHODNE_SVETEL = 4, MODRYCH_SVETEL = 2;
    const svetlaPochodni = Array.from({ length: POCHODNE_SVETEL }, () => new PointLight(0xff9a45, 0, 7, 1.8));
    const svetlaModra = Array.from({ length: MODRYCH_SVETEL }, () => new PointLight(0x4aa8ff, 0, 4, 2));
    for (const l of [...svetlaPochodni, ...svetlaModra]) scena.add(l);
    const schodySvetlo = new PointLight(0xff5a20, 0, 4, 2);
    scena.add(schodySvetlo);

    // sdílené textury a materiály
    const nacitac = new TextureLoader();
    const texPlamen = texturaPlamene(), texZare = texturaZare(), texZnak = texturaZnaku(), texZamek = texturaZamku();
    const matPovrch = {
        zed: new MeshStandardMaterial({ roughness: 0.92, metalness: 0, color: 0x6a6058 }),
        podlaha: new MeshStandardMaterial({ roughness: 0.85, metalness: 0, color: 0x5a524a }),
        strop: new MeshStandardMaterial({ roughness: 0.95, metalness: 0, color: 0x4a4440 })
    };
    const matDvere = new MeshStandardMaterial({ roughness: 0.8, metalness: 0, color: 0x6a4a30 });   // po načtení textury mírně ztlumená barva
    const matZelezo = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.7, color: 0x2c2824 });
    const matDrevo = new MeshStandardMaterial({ roughness: 0.9, metalness: 0, color: 0x4a3020 });
    // ručně malované pochodně (oranžová = běžná, modrá = značka hlavní trasy); obrázek je zároveň jemně svítící
    const malovanaPochoden = soubor => {
        const tex = nacitac.load(`../../img/kobka/3d/${soubor}.webp`);
        tex.colorSpace = SRGBColorSpace;
        return new MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.3, transparent: true, alphaTest: 0.35, roughness: 0.85, metalness: 0 });
    };
    const matPochoden = malovanaPochoden("pochoden"), matPochodenModra = malovanaPochoden("pochoden-modra");
    const matTma = new MeshBasicMaterial({ color: 0x000000 });
    const matZnak = new MeshBasicMaterial({ map: texZnak, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false });
    const matZamek = new MeshBasicMaterial({ map: texZamek, transparent: true, blending: AdditiveBlending, depthWrite: false });

    function nactiTexturu(cesta, barevna, cil, klic) {
        nacitac.load(new URL(cesta, import.meta.url).href, t => {
            t.wrapS = t.wrapT = RepeatWrapping;
            t.anisotropy = anizotropie;
            if (barevna) t.colorSpace = SRGBColorSpace;
            cil[klic] = t;
            cil.zbyva--;
            if (cil.zbyva === 0) cil.hotovo = true;
        }, undefined, () => { cil.zbyva--; if (cil.zbyva === 0) cil.hotovo = true; });
    }
    const sady = {};
    function sadaTextur(sada) {
        if (sady[sada]) return sady[sada];
        const s = sady[sada] = { zbyva: 6, hotovo: false };
        for (const j of ["zed", "podlaha", "strop"]) {
            nactiTexturu(`../../img/kobka/3d/${NALADA[sada].slozka}/${j}_barva.jpg`, true, s, `${j}_barva`);
            nactiTexturu(`../../img/kobka/3d/${NALADA[sada].slozka}/${j}_normala.jpg`, false, s, `${j}_normala`);
        }
        return s;
    }
    const dvereTex = { zbyva: 2, hotovo: false };
    nactiTexturu("../../img/kobka/3d/dvere_barva.jpg", true, dvereTex, "barva");
    nactiTexturu("../../img/kobka/3d/dvere_normala.jpg", false, dvereTex, "normala");
    let dvereNasazeny = false;

    let aktSada = 0, nasazenaSada = 0;
    function nasadSadu(sada) {
        const s = sadaTextur(sada);
        if (sada !== aktSada) {
            aktSada = sada;
            const n = NALADA[sada];
            scena.fog.color.setHex(n.mlha);
            scena.background.setHex(n.mlha);
            lucerna.userData.barva = new Color(n.lucerna);
            for (const l of svetlaPochodni) l.color.setHex(n.pochoden);
            okoli.color.setHex(n.okoli);
        }
        if (s.hotovo && nasazenaSada !== sada) {
            nasazenaSada = sada;
            const n = NALADA[sada];
            for (const j of ["zed", "podlaha", "strop"]) {
                const m = matPovrch[j];
                m.map = s[`${j}_barva`] || null;
                m.normalMap = s[`${j}_normala`] || null;
                // malované textury mají stíny už namalované – normála jen jemně dokresluje reliéf
                m.normalScale = new Vector2(NALADA[sada].slozka.startsWith("tema") ? 0.45 : 1.2, NALADA[sada].slozka.startsWith("tema") ? 0.45 : 1.2);
                m.color.setHex(n[j]);
                m.needsUpdate = true;
            }
        }
        // další téma načti dopředu (patro 9, 19, …)
        if (sada < POCET_TEMAT) sadaTextur(sada + 1);
        if (dvereTex.hotovo && !dvereNasazeny) {
            dvereNasazeny = true;
            matDvere.map = dvereTex.barva || null;
            matDvere.normalMap = dvereTex.normala || null;
            matDvere.color.setHex(0xe8dccc);
            matDvere.needsUpdate = true;
        }
    }

    // ---------- STAVBA PATRA ----------
    let svet = null;       // { klic, skupina, dvere[], pochodne[], modre[], zamky[], ... }
    function zrusSvet() {
        if (!svet) return;
        scena.remove(svet.skupina);
        svet.skupina.traverse(o => {
            if (o.geometry) o.geometry.dispose();
            if (o.material?.userData?.vlastni) {
                if (o.material.userData.vlastniMapa) o.material.map?.dispose();
                o.material.dispose();
            }
        });
        svet = null;
    }

    function postavPatro(mapa) {
        zrusSvet();
        const skupina = new Group();
        const zdi = [], podlahy = [], stropy = [], zelezo = [], drevo = [], tma = [], plochyPochodni = [], plochyModrych = [];
        const pochodne = [], modre = [], zamky = [], dvere = [];
        const otevrenaHrana = (c, s) => otevreno(mapa, c % mapa.w, Math.floor(c / mapa.w), s);
        const stred = c => [(c % mapa.w) * B, Math.floor(c / mapa.w) * B];
        const zavreneStrany = c => [0, 1, 2, 3].filter(s => !otevrenaHrana(c, s));
        const znacky = new Set(mapa.znacky);

        // strana pro schody: zavřená zeď naproti jedinému vchodu (nebo první zavřená)
        let schodyStrana = -1;
        {
            const z = zavreneStrany(mapa.konec);
            const vchody = [0, 1, 2, 3].filter(s => otevrenaHrana(mapa.konec, s));
            schodyStrana = vchody.length === 1 && z.includes((vchody[0] + 2) % 4) ? (vchody[0] + 2) % 4 : z[0] ?? -1;
        }

        for (let c = 0; c < mapa.w * mapa.h; c++) {
            const [x, z] = stred(c);
            // zdi (každé políčko má své vlastní stěny směrem dovnitř)
            for (const s of zavreneStrany(c)) {
                const g = new PlaneGeometry(B, VYSKA);
                g.translate(0, VYSKA / 2, -B / 2);
                zdi.push(uvSvetove(naMisto(g, s, x, z)));
            }
            // strop
            {
                const g = new PlaneGeometry(B, B);
                g.rotateX(Math.PI / 2).translate(x, VYSKA, z);
                stropy.push(g);
            }
            // podlaha (na konci patra s otvorem pro schody)
            if (c === mapa.konec && schodyStrana >= 0) {
                postavSchody(schodyStrana, x, z, podlahy, zdi, tma);
            } else {
                const g = new PlaneGeometry(B, B);
                g.rotateX(-Math.PI / 2).translate(x, 0, z);
                podlahy.push(g);
            }
            // pochodně a modré značky (na zavřené zdi)
            const zavrene = zavreneStrany(c);
            const jeZnacka = znacky.has(c);
            const maPochoden = (c * 7 + mapa.seme) % 3 === 0;
            if ((jeZnacka || maPochoden) && zavrene.length) {
                const s = zavrene[(c * 5 + (mapa.seme >>> 3)) % zavrene.length];
                const posunX = jeZnacka ? -0.42 : 0.35;
                pridejPochoden(s, x, z, posunX, jeZnacka, jeZnacka ? plochyModrych : plochyPochodni, skupina, jeZnacka ? modre : pochodne);
                if (jeZnacka) {
                    const znak = new Mesh(new PlaneGeometry(0.34, 0.34), matZnak);
                    znak.position.set(0.22, 1.08, -B / 2 + 0.02);
                    const obal = new Group();
                    obal.add(znak);
                    obal.rotation.y = -s * Math.PI / 2;
                    obal.position.set(x, 0, z);
                    skupina.add(obal);
                }
            }
            // tajné dveře: fialový zámek na zdi slepé uličky
            if (mapa.mista[c] === "tajne" && zavrene.length) {
                const vchod = [0, 1, 2, 3].find(s => otevrenaHrana(c, s));
                const s = vchod !== undefined && zavrene.includes((vchod + 2) % 4) ? (vchod + 2) % 4 : zavrene[0];
                const zamek = new Mesh(new PlaneGeometry(0.7, 0.7), matZamek);
                zamek.position.set(0, OKO - 0.05, -B / 2 + 0.02);
                const obal = new Group();
                obal.add(zamek);
                obal.rotation.y = -s * Math.PI / 2;
                obal.position.set(x, 0, z);
                skupina.add(obal);
                zamky.push({ c, obal, zamek });
            }
        }

        // sloupy v rozích (kde se potkávají zdi)
        const zavrenaSvisla = (i, j) => {   // hrana mezi (i-1, j) a (i, j)
            if (j < 0 || j >= mapa.h) return false;
            if (i <= 0 || i >= mapa.w) return true;
            return !otevreno(mapa, i - 1, j, 1);
        };
        const zavrenaVodorovna = (i, j) => { // hrana mezi (i, j-1) a (i, j)
            if (i < 0 || i >= mapa.w) return false;
            if (j <= 0 || j >= mapa.h) return true;
            return !otevreno(mapa, i, j - 1, 2);
        };
        for (let j = 0; j <= mapa.h; j++) for (let i = 0; i <= mapa.w; i++) {
            const n = [zavrenaSvisla(i, j - 1), zavrenaSvisla(i, j), zavrenaVodorovna(i - 1, j), zavrenaVodorovna(i, j)].filter(Boolean).length;
            if (!n) continue;
            const g = new BoxGeometry(SLOUP, VYSKA, SLOUP);
            g.translate(i * B - B / 2, VYSKA / 2, j * B - B / 2);
            zdi.push(uvSvetove(g));
        }

        // dveře na hlavní trase: kamenný rám, dvě křídla, cedulky s číslem
        const poradiTrasy = new Map(mapa.trasa.map((c, i) => [c, i]));
        for (const [klic, cislo] of Object.entries(mapa.dvere)) {
            const [a, b] = klic.split("-").map(Number);
            const vodorovne = Math.abs(a - b) === 1;     // sousedé v řádku → zeď kolmo na osu X
            const [ax, az] = stred(a), [bx, bz] = stred(b);
            const ex = (ax + bx) / 2, ez = (az + bz) / 2;
            const otoceni = vodorovne ? Math.PI / 2 : 0;
            const ram = geometrieRamu();
            ram.rotateY(otoceni).translate(ex, 0, ez);
            zdi.push(ram);
            const obal = new Group();
            obal.position.set(ex, 0, ez);
            obal.rotation.y = otoceni;
            const kridla = [-1, 1].map(strana => {
                const pant = new Group();
                pant.position.set(strana * OTVOR, 0, 0);
                // ručně malované dveře – kování je přímo v textuře
                pant.add(new Mesh(geometrieKridla(strana), matDvere));
                obal.add(pant);
                return pant;
            });
            const matCedulky = new MeshStandardMaterial({ map: texturaCedulky(cislo), roughness: 0.7, emissive: 0x3a2a10, emissiveIntensity: 0.4 });
            matCedulky.userData.vlastni = matCedulky.userData.vlastniMapa = true;
            for (const strana of [-1, 1]) {
                const cedulka = new Mesh(new PlaneGeometry(0.34, 0.17), matCedulky);
                cedulka.position.set(0, ROVNE + OTVOR + 0.085, strana * (TL_RAMU / 2 + 0.005));
                if (strana < 0) cedulka.rotation.y = Math.PI;
                obal.add(cedulka);
            }
            skupina.add(obal);
            // výchozí směr otevírání: od políčka blíž ke startu (jak se po trase chodí)
            const prvni = (poradiTrasy.get(a) ?? 0) <= (poradiTrasy.get(b) ?? 0) ? a : b;
            const [px, pz] = stred(prvni);
            const mistniZ = vodorovne ? px - ex : pz - ez;
            dvere.push({ cislo, a, b, ex, ez, vodorovne, kridla, strana: mistniZ >= 0 ? 1 : -1, otevreni: -1 });
        }

        for (const [geos, mat] of [[zdi, matPovrch.zed], [podlahy, matPovrch.podlaha], [stropy, matPovrch.strop], [zelezo, matZelezo], [drevo, matDrevo], [tma, matTma], [plochyPochodni, matPochoden], [plochyModrych, matPochodenModra]]) {
            const g = slouc(geos);
            if (g) skupina.add(new Mesh(g, mat));
        }
        scena.add(skupina);
        let schody = null;
        if (schodyStrana >= 0) {
            const [x, z] = stred(mapa.konec);
            schody = { x: x + DX[schodyStrana] * 0.35, z: z + DY[schodyStrana] * 0.35 };
        }
        svet = { klic: `${mapa.seme}|${mapa.w}|${mapa.start}|${mapa.konec}`, skupina, dvere, pochodne, modre, zamky, schody };
    }

    // Schodiště dolů: otvor v podlaze u zdi s, schody mizí do tmy (místně: zeď na z = -B/2)
    function postavSchody(s, x, z, podlahy, zdi, tma) {
        const pul = B / 2, sirka = 0.55, od = -pul + 0.12, po = 0.25;   // otvor sahá až za střed políčka, ať je vidět při příchodu
        const kus = (x0, x1, z0, z1) => {
            const g = new PlaneGeometry(x1 - x0, z1 - z0);
            upravUV(g, (x1 - x0) / B, (z1 - z0) / B, (x0 + pul) / B, (pul - z1) / B);
            g.rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
            podlahy.push(naMisto(g, s, x, z));
        };
        kus(-pul, pul, po, pul);              // před otvorem
        kus(-pul, -sirka, -pul, po);          // vlevo
        kus(sirka, pul, -pul, po);            // vpravo
        kus(-sirka, sirka, -pul, od);         // úzký pruh u zdi
        // stupně
        const STUPNU = 7;
        for (let i = 0; i < STUPNU; i++) {
            const z1 = po - i * ((po - od) / STUPNU), z0 = z1 - (po - od) / STUPNU;
            const y = -0.17 * (i + 1);
            const g = upravUV(new BoxGeometry(sirka * 2, 0.17, z1 - z0), 0.5, 0.08, 0, i * 0.13);
            g.translate(0, y + 0.085, (z0 + z1) / 2);
            podlahy.push(naMisto(g, s, x, z));
        }
        // stěny šachty a černé dno
        const hloubka = 0.17 * STUPNU + 0.3;
        for (const [sx, rot] of [[-sirka, Math.PI / 2], [sirka, -Math.PI / 2]]) {
            const g = upravUV(new PlaneGeometry(po - od, hloubka), (po - od) / B, hloubka / B);
            g.rotateY(rot).translate(sx, -hloubka / 2, (od + po) / 2);
            zdi.push(naMisto(g, s, x, z));
        }
        for (const [zz, rot] of [[po, Math.PI], [od, 0]]) {
            const g = upravUV(new PlaneGeometry(sirka * 2, hloubka), sirka * 2 / B, hloubka / B);
            g.rotateY(rot).translate(0, -hloubka / 2, zz);
            zdi.push(naMisto(g, s, x, z));
        }
        const dno = new PlaneGeometry(sirka * 2, po - od);
        dno.rotateX(-Math.PI / 2).translate(0, -hloubka, (od + po) / 2);
        tma.push(naMisto(dno, s, x, z));
    }

    // Pochodeň na zdi s: železný držák, dřevěná násada, plamen (sprite) a záře
    function pridejPochoden(s, x, z, posunX, modra, plochy, skupina, seznam) {
        const zedZ = -B / 2;
        // malovaná pochodeň s držákem na zdi (obrázek 141 × 360 px)
        const plocha = new PlaneGeometry(0.2, 0.51);
        plocha.translate(posunX, 1.035, zedZ + 0.025);
        plochy.push(naMisto(plocha, s, x, z));
        // poloha plamene ve světě
        const lx = posunX, lz = zedZ + 0.06;
        const uhel = -s * Math.PI / 2;
        const wx = x + lx * Math.cos(uhel) + lz * Math.sin(uhel);
        const wz = z - lx * Math.sin(uhel) + lz * Math.cos(uhel);
        const barva = modra ? 0x58b8ff : NALADA[aktSada || 1].pochoden;
        const plamen = new Sprite(new SpriteMaterial({ map: texPlamen, color: barva, blending: AdditiveBlending, depthWrite: false, transparent: true }));
        // živý plamínek přes malovaný oheň (mihotání)
        plamen.material.opacity = 0.55;
        plamen.position.set(wx, 1.22, wz);
        plamen.scale.set(0.12, 0.2, 1);
        const zare = new Sprite(new SpriteMaterial({ map: texZare, color: barva, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.45 }));
        zare.position.set(wx, 1.24, wz);
        zare.scale.set(0.9, 0.9, 1);
        plamen.material.userData.vlastni = zare.material.userData.vlastni = true;
        skupina.add(plamen, zare);
        // světlo trochu před zdí, ať zeď nemá přepálenou skvrnu
        const sz = zedZ + 0.22;
        const svx = x + lx * Math.cos(uhel) + sz * Math.sin(uhel), svz = z - lx * Math.sin(uhel) + sz * Math.cos(uhel);
        seznam.push({ x: svx, z: svz, plamen, zare, faze: (wx * 3.1 + wz * 1.7) % 6.28 });
    }

    // ---------- VYKRESLENÍ SNÍMKU ----------
    // Rozlišení: podle velikosti okna; když snímky trvají dlouho (slabá grafika), rozlišení se sníží
    let sirkaPlatna = 0, kvalita = 1, prumerSnimku = 0.016, pomalych = 0;
    function hlidejVykon(dt) {
        if (!dt) return;
        prumerSnimku += (dt - prumerSnimku) * 0.05;
        pomalych = prumerSnimku > 0.03 ? pomalych + 1 : 0;
        if (pomalych > 90 && kvalita > 0.45) { kvalita -= 0.15; pomalych = 0; sirkaPlatna = 0; }
    }
    function prizpusob() {
        const r = platno.getBoundingClientRect();
        if (!r.width) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(Math.max(480, Math.min(1920, r.width * dpr) * kvalita));
        if (w === sirkaPlatna) return;
        sirkaPlatna = w;
        renderer.setSize(w, Math.round(w * H / W), false);
    }

    // Kolik metrů je před hráčem volno ve směru s (do zdi nebo zavřených dveří), nejvýš 3 políčka
    function volnaHloubka(m, pos, s, prosle = []) {
        let d = B / 2, c = pos;
        for (let k = 0; k < 3; k++) {
            const x = c % m.w, y = Math.floor(c / m.w);
            if (!otevreno(m, x, y, s)) return d;
            const n = idx(m, x + DX[s], y + DY[s]);
            const dv = m.dvere[klicHrany(m, c, n)];
            if (dv && !prosle.includes(dv)) return d;
            c = n;
            d += B;
        }
        return d;
    }
    let posledniCas = 0;

    let zobrazeno = false;
    function zobraz(ano) {
        if (ano === zobrazeno) return;
        zobrazeno = ano;
        platno.style.visibility = ano ? "visible" : "hidden";
    }

    /**
     * pv.svet = { mapa, pos, smer, anim, prosleDvere, hotovo }, pv.patro
     * stav = stav scény (otres, relikvie), cas v ms
     */
    function kresli(pv, stav, cas) {
        const sv = pv?.svet;
        if (!sv?.mapa) { zobraz(false); return false; }
        prizpusob();
        const sada = sadaPatra(pv.patro);
        nasadSadu(sada);
        const klic = `${sv.mapa.seme}|${sv.mapa.w}|${sv.mapa.start}|${sv.mapa.konec}`;
        if (!svet || svet.klic !== klic) postavPatro(sv.mapa);

        // --- kamera ---
        const a = sv.anim;
        const m = sv.mapa;
        let cx = (sv.pos % m.w) * B, cz = Math.floor(sv.pos / m.w) * B;
        let smer = sv.smer, kyv = 0;
        if (a?.typ === "krok") {
            const t = hladce(Math.min(1, a.t));
            cx += DX[smer] * B * t;
            cz += DY[smer] * B * t;
            kyv = Math.sin(Math.min(1, a.t) * Math.PI * 2) * 0.025;
        } else if (a) {
            // otočení: smer už je nový, kamera dojíždí ze starého
            const d = a.d === 2 ? 2 : a.d;
            smer = sv.smer - d * (1 - hladce(Math.min(1, a.t)));
        }
        const dt = Math.min(0.1, Math.max(0, (cas - posledniCas) / 1000));
        posledniCas = cas;
        hlidejVykon(dt);
        // hráč se k nepřátelům otáčí doopravdy (hra.js), kamera se tedy nikam sama nestáčí ani nevrací
        const volno = volnaHloubka(m, sv.pos, sv.smer, sv.prosleDvere);
        const dech = Math.sin(cas / 900) * 0.006;
        kamera.position.set(cx, OKO + kyv + dech, cz);
        const otres = stav?.otres || 0;
        kamera.rotation.set((Math.random() - 0.5) * 0.03 * otres, -smer * Math.PI / 2 + (Math.random() - 0.5) * 0.03 * otres, 0, "YXZ");

        // --- mlha a tma podle hloubky ---
        const tma = Math.min(1, ((pv.patro || 1) - 1) / 110);
        scena.fog.density = 0.1 + tma * 0.14;
        okoli.intensity = 0.32 - tma * 0.22;

        // --- lucerna (nebo záře relikvie) ---
        const mihot = 0.9 + Math.sin(cas / 97) * 0.05 + Math.sin(cas / 41) * 0.03 + Math.sin(cas / 13.7) * 0.02;
        if (stav?.relikvie) {
            // světlo relikvie: teplé světlo s nádechem její barvy
            lucerna.color.copy(lucerna.userData.barva || new Color(0xffb46a)).lerp(new Color(`rgb(${BARVA_RELIKVIE[stav.relikvie.typ] || "255,200,140"})`), 0.3);
            lucerna.intensity = (3.2 - tma * 0.8) * mihot;
        } else {
            lucerna.color.copy(lucerna.userData.barva || new Color(0xffb46a));
            lucerna.intensity = (4.2 - tma * 1.2) * mihot;
        }

        // --- dveře ---
        for (const d of svet.dvere) {
            // jednou otevřené dveře zůstanou otevřené – při dalším průchodu se znovu neotvírají
            let otevreni = 0;
            const uzOtevrene = sv.prosleDvere?.includes(d.cislo);
            const prochazi = a?.typ === "krok" && a.dvere === d.cislo && !uzOtevrene;
            if (uzOtevrene) otevreni = 0.85;
            else if (prochazi) otevreni = hladce(Math.min(1, a.t * 1.6)) * 0.85;
            if (prochazi && d.otevreni <= 0) {
                // otvírá se od hráče
                const mistniZ = d.vodorovne ? kamera.position.x - d.ex : kamera.position.z - d.ez;
                d.strana = mistniZ >= 0 ? 1 : -1;
            }
            d.otevreni = otevreni;
            const uhel = otevreni * Math.PI * 0.55 * d.strana;
            d.kridla[0].rotation.y = uhel;
            d.kridla[1].rotation.y = -uhel;
        }
        // --- tajné zámky ---
        for (const z of svet.zamky) {
            z.obal.visible = !sv.hotovo?.includes(z.c);
            z.zamek.material.opacity = 0.75 + Math.sin(cas / 300) * 0.25;
        }

        // --- pochodně: plameny a nejbližší světla ---
        const px = kamera.position.x, pz = kamera.position.z;
        const vzd = p => (p.x - px) ** 2 + (p.z - pz) ** 2;
        for (const [seznam, svetla, sila] of [[svet.pochodne, svetlaPochodni, 2.4], [svet.modre, svetlaModra, 1.1]]) {
            for (const p of seznam) {
                const k = 1 + Math.sin(cas / 70 + p.faze * 5) * 0.12 + Math.sin(cas / 29 + p.faze) * 0.06;
                p.plamen.scale.set(0.12 * (2 - k) * 0.95, 0.2 * k, 1);
                p.zare.material.opacity = 0.32 * k;
                p.k = k;
            }
            const nejblizsi = seznam.filter(p => vzd(p) < 100).sort((p, q) => vzd(p) - vzd(q));
            svetla.forEach((l, i) => {
                const p = nejblizsi[i];
                if (!p) { l.intensity = 0; return; }
                l.position.set(p.x, 1.3, p.z);
                l.intensity = sila * p.k * (1 - tma * 0.3);
            });
        }
        if (svet.schody) {
            schodySvetlo.position.set(svet.schody.x, -0.6, svet.schody.z);
            schodySvetlo.intensity = 1.2 + Math.sin(cas / 400) * 0.3;
        }

        renderer.render(scena, kamera);
        zobraz(true);
        return { volno };
    }

    return { kresli, skryj: () => zobraz(false) };
}
