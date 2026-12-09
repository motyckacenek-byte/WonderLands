// ==========================================
// SPOLEČNÉ MENU A PATIČKA
// Tenhle soubor vloží menu nahoru a patičku dolů na každou stránku.
// Když chceš přidat nebo změnit odkaz, stačí to udělat TADY - jednou pro celý web.
// ==========================================

const MENU = [
    { text: 'Světy', odkaz: 'index.html#svety' },
    { text: 'O projektu', odkaz: 'info.html' },
    { text: 'Obchod', brzy: true } // až bude e-shop hotový, nahradíme "brzy: true" odkazem
];

function vytvorMenu() {
    const aktualniStranka = location.pathname.split('/').pop() || 'index.html';

    const polozky = MENU.map(polozka => {
        if (polozka.brzy) {
            return `<li><span class="site-nav__brzy" title="Připravujeme">${polozka.text}<small>brzy</small></span></li>`;
        }
        const jeAktivni = polozka.odkaz.split('#')[0] === aktualniStranka && !polozka.odkaz.includes('#');
        return `<li><a href="${polozka.odkaz}"${jeAktivni ? ' aria-current="page"' : ''}>${polozka.text}</a></li>`;
    }).join('');

    const nav = document.createElement('nav');
    nav.className = 'site-nav';
    nav.setAttribute('aria-label', 'Hlavní menu');
    nav.innerHTML = `
        <a href="index.html" class="site-nav__logo">VONDRLANDS</a>
        <ul class="site-nav__menu">${polozky}</ul>
        <div class="site-nav__akce">
            <!-- Přihlášení a košík zatím nefungují, zapneme je s e-shopem -->
            <button class="site-nav__tlacitko" disabled title="Přihlášení připravujeme">👤 <span>Přihlásit</span></button>
            <button class="site-nav__tlacitko" disabled title="Košík připravujeme">🛒 <span>Košík</span></button>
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
        .filter(polozka => !polozka.brzy)
        .map(polozka => `<li><a href="${polozka.odkaz}">${polozka.text}</a></li>`)
        .join('');

    const paticka = document.createElement('footer');
    paticka.className = 'site-footer';
    paticka.innerHTML = `
        <div class="site-footer__logo">VONDRLANDS</div>
        <ul class="site-footer__odkazy">${odkazy}</ul>
        <!-- Sem můžeš doplnit kontakt (e-mail, Instagram, Facebook...) -->
        <p>© ${new Date().getFullYear()} VondrLands · LARP světy a ručně dělané rekvizity</p>
    `;

    document.body.append(paticka);
}

vytvorMenu();
vytvorPaticku();
