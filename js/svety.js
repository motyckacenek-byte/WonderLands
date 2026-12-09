// ==========================================
// SVĚTY NA ÚVODNÍ STRÁNCE
// Když najedete na portál, celý web se "přepne" do daného světa:
// změní se pozadí, barva akcentu, popisek pod nadpisem a poletující částice.
// Kliknutím na portál do světa "vstoupíte" (barevná clona přes celou obrazovku).
// ==========================================

(function () {
    // Nastavení jednotlivých světů – barvu, popisek nebo částice upravíte tady
    const SVETY = {
        vychozi: {
            barva: '#a855f7',
            popis: 'Vyber si portál a vstup do jiného světa',
            castice: { znaky: ['•'], barvy: ['#a855f7', '#00ffaa'], smer: -1, rychlost: 0.25, velikost: [2, 5], vitr: 0.1 }
        },
        fantasy: {
            barva: '#a855f7',
            popis: 'Temné hvozdy, prastará magie a epické bitvy',
            castice: { znaky: ['ᚠ', 'ᚨ', 'ᚱ', 'ᛟ', 'ᚷ', 'ᛉ', 'ᚺ'], barvy: ['#e9d5ff', '#c084fc'], smer: -1, rychlost: 0.35, velikost: [14, 30], otaceni: true }
        },
        postapo: {
            barva: '#ff7a18',
            popis: 'Pustina, bunkry a boj o každý doušek vody',
            castice: { znaky: ['•', '•', '☢'], barvy: ['#ffae34', '#ec760c', '#777'], smer: -1, rychlost: 0.6, velikost: [3, 14], vitr: 0.6 }
        },
        cyberpunk: {
            barva: '#00ffaa',
            popis: 'Neon, implantáty a pravidla ulice',
            castice: { znaky: ['0', '1', '01', '10'], barvy: ['#00ffaa', '#ff00aa'], smer: 1, rychlost: 1.4, velikost: [12, 20], pismo: 'monospace' }
        },
        frost: {
            barva: '#7dd3fc',
            popis: 'Mráz, pára a poslední generátor',
            castice: { znaky: ['❄', '•', '•'], barvy: ['#ffffff', '#e0f7fa'], smer: 1, rychlost: 0.7, velikost: [4, 18], vitr: 0.5 }
        },
        hospoda: {
            barva: '#ffb020',
            popis: 'U Zlomeného Štítu – debaty, deskovky a medovina',
            castice: { znaky: ['•'], barvy: ['#ffcc00', '#ff8c00', '#ff2200'], smer: -1, rychlost: 0.9, velikost: [2, 6], vitr: 0.4, blikani: true }
        },
        zlodej: {
            barva: '#a3c95a',
            popis: 'Zbojnické stezky, kde neplatí zákony krále',
            castice: { znaky: ['🍂', '🍃'], barvy: ['#fff'], smer: 1, rychlost: 0.5, velikost: [14, 22], vitr: -0.8, otaceni: true }
        }
    };

    const omezenyPohyb = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dotyk = matchMedia('(hover: none)').matches;
    const popisek = document.querySelector('[data-popis-svet]');
    const obrazy = document.querySelectorAll('.svet-pozadi__obraz');
    const track = document.querySelector('.carousel-track');
    let aktualni = null;

    // ---------- PŘEPNUTÍ SVĚTA ----------
    function prepniSvet(nazev) {
        if (!SVETY[nazev] || nazev === aktualni) return;
        aktualni = nazev;
        const svet = SVETY[nazev];
        document.body.style.setProperty('--akcent', svet.barva);
        document.body.dataset.svet = nazev;
        obrazy.forEach(o => o.classList.toggle('je-aktivni', o.dataset.svet === nazev));

        // Popisek se vymění s malou animací
        popisek.classList.add('meni-se');
        setTimeout(() => {
            popisek.textContent = svet.popis;
            popisek.classList.remove('meni-se');
        }, 200);

        castice.nastav(svet.castice);
    }

    // Na počítači: najetí myší na portál
    track.addEventListener('mouseover', e => {
        const portal = e.target.closest('.portal');
        if (portal) prepniSvet(portal.dataset.svet);
    });
    track.addEventListener('focusin', e => {
        const portal = e.target.closest('.portal');
        if (portal) prepniSvet(portal.dataset.svet);
    });

    // Na mobilu: svět se mění podle portálu, který je zrovna uprostřed obrazovky
    if (dotyk) {
        setInterval(() => {
            const stred = innerWidth / 2;
            let nejblizsi = null, vzdalenost = Infinity;
            track.querySelectorAll('.portal').forEach(p => {
                const r = p.getBoundingClientRect();
                const d = Math.abs(r.left + r.width / 2 - stred);
                if (d < vzdalenost) { vzdalenost = d; nejblizsi = p; }
            });
            if (nejblizsi) prepniSvet(nejblizsi.dataset.svet);
        }, 700);
    }

    // Kliknutí na portál = vstup do světa s barevnou clonou
    track.addEventListener('click', e => {
        const portal = e.target.closest('.portal');
        if (!portal || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const barva = SVETY[portal.dataset.svet]?.barva || '#a855f7';
        window.vstoupit(portal.href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2, barva);
    });

    // ---------- SVĚTLO ZA KURZOREM ----------
    const svetlo = document.querySelector('.svetlo-kurzoru');
    if (!dotyk && !omezenyPohyb && svetlo) {
        addEventListener('pointermove', e => {
            svetlo.style.setProperty('--x', `${e.clientX}px`);
            svetlo.style.setProperty('--y', `${e.clientY}px`);
        }, { passive: true });
    }

    // ---------- ČÁSTICE (runy, popel, sníh, jiskry, listí...) ----------
    const castice = (function () {
        const platno = document.querySelector('.castice');
        const ctx = platno.getContext('2d');
        const pocet = dotyk ? 18 : 40;
        let nastaveni = SVETY.vychozi.castice;
        let seznam = [];
        let sirka, vyska;

        function velikostPlatna() {
            const dpr = Math.min(devicePixelRatio || 1, 2);
            sirka = innerWidth;
            vyska = innerHeight;
            platno.width = sirka * dpr;
            platno.height = vyska * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        const nahodne = (a, b) => a + Math.random() * (b - a);
        const vyber = pole => pole[Math.floor(Math.random() * pole.length)];

        function novaCastice(kdekoli) {
            const n = nastaveni;
            return {
                x: nahodne(0, sirka),
                y: kdekoli ? nahodne(0, vyska) : (n.smer < 0 ? vyska + 30 : -30),
                velikost: nahodne(n.velikost[0], n.velikost[1]),
                rychlost: n.rychlost * nahodne(0.5, 1.5),
                vitr: (n.vitr || 0) * nahodne(0.3, 1),
                faze: Math.random() * Math.PI * 2,
                uhel: Math.random() * Math.PI * 2,
                otaceni: n.otaceni ? nahodne(-0.01, 0.01) : 0,
                znak: vyber(n.znaky),
                barva: vyber(n.barvy),
                pruhlednost: 0,
                cilovaPruhlednost: nahodne(0.25, 0.8)
            };
        }

        function nastav(nove) {
            nastaveni = nove;
            // Staré částice nechají doznít, nové přiletí
            seznam.forEach(c => { c.mizi = true; });
            for (let i = 0; i < pocet; i++) seznam.push(novaCastice(true));
        }

        function krok() {
            ctx.clearRect(0, 0, sirka, vyska);
            const ted = performance.now() / 1000;
            seznam = seznam.filter(c => !(c.mizi && c.pruhlednost <= 0.01));

            for (const c of seznam) {
                c.y += c.rychlost * nastaveni.smer * (c.mizi ? 2 : 1);
                c.x += c.vitr + Math.sin(ted + c.faze) * 0.3;
                c.uhel += c.otaceni;
                const cil = c.mizi ? 0 : c.cilovaPruhlednost * (nastaveni.blikani ? 0.6 + 0.4 * Math.sin(ted * 8 + c.faze) : 1);
                c.pruhlednost += (cil - c.pruhlednost) * 0.05;

                // Částice, která vyletěla ven, se vrátí na druhou stranu
                if (!c.mizi && (c.y < -40 || c.y > vyska + 40 || c.x < -40 || c.x > sirka + 40)) {
                    Object.assign(c, novaCastice(false), { pruhlednost: 0 });
                    if (c.x < -40) c.x = sirka;
                }

                ctx.save();
                ctx.globalAlpha = c.pruhlednost;
                ctx.translate(c.x, c.y);
                ctx.rotate(c.uhel);
                ctx.fillStyle = c.barva;
                ctx.shadowColor = c.barva;
                ctx.shadowBlur = c.velikost;
                ctx.font = `${c.velikost}px ${nastaveni.pismo || 'serif'}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(c.znak, 0, 0);
                ctx.restore();
            }
            requestAnimationFrame(krok);
        }

        if (omezenyPohyb) return { nastav() {} };
        velikostPlatna();
        addEventListener('resize', velikostPlatna);
        for (let i = 0; i < pocet; i++) seznam.push(novaCastice(true));
        requestAnimationFrame(krok);
        return { nastav };
    })();
})();
