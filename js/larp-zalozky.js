// ==========================================
// ZÁLOŽKY NA STRÁNCE LARPU (Informace, Příběh, Pravidla, Co s sebou…)
// Funguje i bez připojení k databázi.
// ==========================================

(function () {
    const tlacitka = document.querySelectorAll('[data-larp-zalozka]');
    const panely = document.querySelectorAll('[data-larp-panel]');

    function otevri(nazev, zapsatDoAdresy = true) {
        if (![...panely].some(p => p.dataset.larpPanel === nazev)) nazev = 'informace';
        tlacitka.forEach(t => t.setAttribute('aria-selected', t.dataset.larpZalozka === nazev));
        panely.forEach(p => p.hidden = p.dataset.larpPanel !== nazev);
        // Záložka se zapamatuje v adrese, takže jde poslat odkaz rovnou na pravidla
        if (zapsatDoAdresy) history.replaceState(null, '', `#${nazev}`);
    }

    tlacitka.forEach(t => t.addEventListener('click', () => otevri(t.dataset.larpZalozka)));

    // Rozcestník kapitol (pravidla, příběh…) – skočí na nadpis kapitoly
    document.addEventListener('click', e => {
        const skok = e.target.closest('[data-skoc]');
        if (skok) document.getElementById(skok.dataset.skoc)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    otevri(location.hash.slice(1) || 'informace', false);
    window.addEventListener('hashchange', () => otevri(location.hash.slice(1) || 'informace', false));
})();
