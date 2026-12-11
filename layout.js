// ==========================================
// SPOLEČNÉ MENU A PATIČKA
// Tenhle soubor vloží menu nahoru a patičku dolů na každou stránku.
// Když chceš přidat nebo změnit odkaz, stačí to udělat TADY - jednou pro celý web.
// ==========================================

const MENU = [
    { text: 'Světy', odkaz: 'svety.html' },
    { text: 'O projektu', odkaz: 'info.html' },
    { text: 'Game Studio', odkaz: 'studio.html' },
    { text: 'Obchod', odkaz: 'obchod.html' },
    { text: 'Administrace', odkaz: 'admin.html', jenAdmin: true } // vidí jen admini
];

function vytvorMenu() {
    const aktualniStranka = location.pathname.split('/').pop() || 'index.html';

    const polozky = MENU.map(polozka => {
        if (polozka.brzy) {
            return `<li><span class="site-nav__brzy" title="Připravujeme">${polozka.text}<small>brzy</small></span></li>`;
        }
        const jeAktivni = polozka.odkaz.split('#')[0] === aktualniStranka && !polozka.odkaz.includes('#');
        const jenAdmin = polozka.jenAdmin ? ' data-nav-admin hidden' : '';
        return `<li${jenAdmin}><a href="${polozka.odkaz}"${jeAktivni ? ' aria-current="page"' : ''}>${polozka.text}</a></li>`;
    }).join('');

    const nav = document.createElement('nav');
    nav.className = 'site-nav';
    nav.setAttribute('aria-label', 'Hlavní menu');
    nav.innerHTML = `
        <a href="index.html" class="site-nav__logo">VONDRLANDS</a>
        <ul class="site-nav__menu">${polozky}</ul>
        <div class="site-nav__akce">
            <a href="prihlaseni.html" class="site-nav__tlacitko" data-nav-ucet title="Přihlásit se nebo zaregistrovat">👤 <span>Přihlásit</span></a>
            <a href="kosik.html" class="site-nav__tlacitko" title="Košík">🛒 <span>Košík</span><b class="site-nav__pocet" data-nav-kosik-pocet hidden>0</b></a>
            <button class="site-nav__hamburger" aria-label="Otevřít menu" aria-expanded="false">☰</button>
        </div>
    `;

    // Otevírání a zavírání menu na mobilu
    const hamburger = nav.querySelector('.site-nav__hamburger');
    hamburger.addEventListener('click', () => {
        const otevreno = nav.classList.toggle('je-otevrene');
        hamburger.setAttribute('aria-expanded', otevreno);
        hamburger.textContent = otevreno ? '✕' : '☰';
    });

    document.body.prepend(nav);
}

function vytvorPaticku() {
    const odkazy = MENU
        .filter(polozka => !polozka.brzy && !polozka.jenAdmin)
        .map(polozka => `<li><a href="${polozka.odkaz}">${polozka.text}</a></li>`)
        .join('');

    const paticka = document.createElement('footer');
    paticka.className = 'site-footer';
    paticka.innerHTML = `
        <div class="site-footer__logo">VONDRLANDS</div>
        <ul class="site-footer__odkazy">${odkazy}</ul>
        <!-- Sem můžeš doplnit kontakt (e-mail, Instagram, Facebook...) -->
        <p>© ${new Date().getFullYear()} VondrLands · LARP světy, hry a ručně dělané rekvizity</p>
        <p>Autor projektu: Václav „Stevie“ Vondra · <a href="studio.html">VONDRLANDS Game Studio</a></p>
        <p><a href="obchodni-podminky.html">Obchodní podmínky</a> · <a href="ochrana-udaju.html">Ochrana osobních údajů</a> · <a href="#" data-soukromi>Nastavení soukromí</a></p>
    `;

    document.body.append(paticka);
}

vytvorMenu();
vytvorPaticku();

// Přihlášení a košík v menu (načte se zvlášť, aby menu fungovalo i bez internetu)
import('./js/nav-stav.js').catch(chyba => console.warn('Stav přihlášení se nenačetl:', chyba));

// Analytika návštěvnosti (jen se souhlasem návštěvníka)
import('./js/analytika.js').catch(chyba => console.warn('Analytika se nenačetla:', chyba));
