// ==========================================
// PŘEPÍNAČ SVĚTŮ NA ÚVODNÍ STRÁNCE
// Texty, obrázky a barvy světů upravíte v seznamu SVETY níže.
// Světy se samy přepínají každých 8 sekund – jakmile návštěvník
// na něco klikne nebo najede myší, automatické přepínání se zastaví.
// ==========================================

(function () {
    const SVETY = [
        {
            nazev: 'Fantasy', stranka: 'fantasy-akce.html', obrazek: 'img/medival.webp',
            barva: '#a855f7', pismo: "'Metamorphous', serif", stav: 'V přípravě',
            podtitul: 'Temné hvozdy, prastará magie a epické bitvy',
            popis: 'Svět, kde se stará magie probouzí k životu a o trůn se přou mocné rody. Klasická fantasy s důrazem na příběh, souboje a atmosféru.'
        },
        {
            nazev: 'Postapo', stranka: 'postapo-akce.html', obrazek: 'img/postapo.webp',
            barva: '#ffae34', pismo: "'Stardos Stencil', sans-serif", stav: 'V přípravě',
            podtitul: 'Pustina, bunkry a boj o přežití',
            popis: 'Svět se zhroutil a zbyla jen zamořená zóna. Opevnění z vraků aut, zbraně z dob před válkou a tvrdá pravidla přežití.'
        },
        {
            nazev: 'Cyberpunk', stranka: 'cyberpunk-akce.html', obrazek: 'img/cyber.webp',
            barva: '#00ffaa', pismo: "'Chakra Petch', sans-serif", stav: 'V přípravě',
            podtitul: 'Neon, implantáty a pravidla ulice',
            popis: 'Korporace, hackeři a překupníci kybernetických implantátů. Noční město, kde má všechno svou cenu.'
        },
        {
            nazev: 'Frostpunk', stranka: 'frost-akce.html', obrazek: 'img/frost.webp',
            barva: '#7dd3fc', pismo: "'Rajdhani', sans-serif", stav: 'V přípravě',
            podtitul: 'Mráz, pára a poslední generátor',
            popis: 'Teplota klesla pod bod mrazu a jediná naděje je generátor. Survival o rozhodnutích, která v chladu nikdo dělat nechce.'
        },
        {
            nazev: 'Krčma', stranka: 'hospoda-akce.html', obrazek: 'img/hospoda.webp',
            barva: '#ffcc00', pismo: "'MedievalSharp', serif", stav: 'Otevřeno',
            podtitul: 'U Zlomeného Štítu',
            popis: 'Místo, kde se potkávají všechny cesty. Komunitní večery, debaty, roleplay, deskovky a medovina.'
        },
        {
            nazev: 'Loupežnický les', stranka: 'zlodej-akce.html', obrazek: 'img/zlodej.webp',
            barva: '#c8a16a', pismo: "'MedievalSharp', serif", stav: 'Brzy',
            podtitul: 'Kde neplatí zákony krále',
            popis: 'Hvozd plný zbojníků a lapků. Lehčí LARP se stealth akcemi, zbojnickými stezkami a turnaji ve vrhání nožů.'
        }
    ];

    const zalozky = document.querySelector('[data-svety-zalozky]');
    const panel = document.querySelector('[data-svet-panel]');
    const el = nazev => panel.querySelector(`[data-svet-${nazev}]`);
    let aktualni = 0;
    let automaticky = !matchMedia('(prefers-reduced-motion: reduce)').matches;

    zalozky.innerHTML = SVETY.map((s, i) =>
        `<button role="tab" data-index="${i}" style="--barva-sveta:${s.barva}">${s.nazev}</button>`).join('');

    // Obrázky načteme dopředu, aby přepínání nebliklo
    SVETY.forEach(s => { new Image().src = s.obrazek; });

    function ukaz(index, animovat = true) {
        aktualni = (index + SVETY.length) % SVETY.length;
        const s = SVETY[aktualni];

        zalozky.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', i === aktualni));

        const prepni = () => {
            panel.style.setProperty('--barva-sveta', s.barva);
            el('obrazek').style.backgroundImage = `url('${s.obrazek}')`;
            el('stav').textContent = s.stav;
            el('nazev').textContent = s.nazev;
            el('nazev').style.fontFamily = s.pismo;
            el('podtitul').textContent = s.podtitul;
            el('popis').textContent = s.popis;
            el('odkaz').href = s.stranka;
            panel.classList.remove('meni-se');
        };

        if (animovat) {
            panel.classList.add('meni-se');
            setTimeout(prepni, 300);
        } else {
            prepni();
        }
    }

    function zastavAutomat() { automaticky = false; }

    zalozky.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        zastavAutomat();
        ukaz(Number(b.dataset.index));
    });
    el('predchozi').addEventListener('click', () => { zastavAutomat(); ukaz(aktualni - 1); });
    el('dalsi').addEventListener('click', () => { zastavAutomat(); ukaz(aktualni + 1); });
    panel.addEventListener('mouseenter', zastavAutomat);

    setInterval(() => { if (automaticky && !document.hidden) ukaz(aktualni + 1); }, 8000);

    ukaz(0, false);
})();
