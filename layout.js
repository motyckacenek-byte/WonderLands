// ==========================================
// SPOLEČNÉ MENU A PATIČKA
// Tenhle soubor vloží menu nahoru a patičku dolů na každou stránku.
// Když chceš přidat nebo změnit odkaz, stačí to udělat TADY - jednou pro celý web.
// ==========================================

const MENU = [
    { text: 'Světy', odkaz: 'index.html#svety' },
    { text: 'O projektu', odkaz: 'info.html' },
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
        <p>© ${new Date().getFullYear()} VondrLands · LARP světy a ručně dělané rekvizity</p>
        <p><a href="obchodni-podminky.html">Obchodní podmínky</a> · <a href="ochrana-udaju.html">Ochrana osobních údajů</a></p>
    `;

    document.body.append(paticka);
}

vytvorMenu();
vytvorPaticku();

// Přihlášení a košík v menu (načte se zvlášť, aby menu fungovalo i bez internetu)
import('./js/nav-stav.js').catch(chyba => console.warn('Stav přihlášení se nenačetl:', chyba));

// ==========================================
// EFEKTY PRO CELÝ WEB
// ==========================================

document.documentElement.classList.add('js');
const omezenyPohyb = matchMedia('(prefers-reduced-motion: reduce)').matches;
const jemnyKurzor = matchMedia('(hover: hover) and (pointer: fine)').matches;

// --- 1) Odhalování při scrollování: prvky s data-odhalit plynule vyjedou ---
const pozorovatel = new IntersectionObserver(zaznamy => {
    zaznamy.forEach(z => {
        if (z.isIntersecting) {
            z.target.classList.add('je-videt');
            pozorovatel.unobserve(z.target);
        }
    });
}, { rootMargin: '0px 0px -8% 0px' });

function sledujOdhalovani(koren) {
    if (koren.matches?.('[data-odhalit]')) pozorovatel.observe(koren);
    koren.querySelectorAll?.('[data-odhalit]').forEach(el => pozorovatel.observe(el));
}
sledujOdhalovani(document.body);
// I pro obsah, který se doplní později (např. zboží z databáze)
new MutationObserver(zmeny => zmeny.forEach(z => z.addedNodes.forEach(n => n.nodeType === 1 && sledujOdhalovani(n))))
    .observe(document.body, { childList: true, subtree: true });

// --- 2) 3D náklon karet podle polohy myši (jen na počítači) ---
if (jemnyKurzor && !omezenyPohyb) {
    let aktivni = null;
    document.addEventListener('pointermove', e => {
        const karta = e.target.closest?.('[data-naklon]');
        if (aktivni && aktivni !== karta) vyrovnej(aktivni);
        aktivni = karta;
        if (!karta) return;
        const r = karta.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;   // 0 až 1
        const y = (e.clientY - r.top) / r.height;
        const sila = Number(karta.dataset.naklon) || 8;
        karta.classList.add('je-nakloneno');
        karta.style.transform = `perspective(900px) rotateX(${(0.5 - y) * sila}deg) rotateY(${(x - 0.5) * sila}deg) translateY(-6px)`;
        karta.style.setProperty('--mx', `${x * 100}%`);
        karta.style.setProperty('--my', `${y * 100}%`);
    });
    document.addEventListener('pointerleave', () => aktivni && vyrovnej(aktivni));
    function vyrovnej(karta) {
        karta.classList.remove('je-nakloneno');
        karta.style.transform = '';
    }
}

// --- 3) Přechod mezi stránkami (barevná clona) ---
// vstoupit('fantasy-akce.html', x, y, '#a855f7') – použije úvodní stránka při kliknutí na portál
window.vstoupit = function (adresa, x, y, barva) {
    if (omezenyPohyb) { location.href = adresa; return; }
    const clona = document.createElement('div');
    clona.className = 'prechod';
    clona.style.setProperty('--prechod-x', `${x}px`);
    clona.style.setProperty('--prechod-y', `${y}px`);
    clona.style.setProperty('--prechod-barva', barva);
    document.body.append(clona);
    requestAnimationFrame(() => requestAnimationFrame(() => clona.classList.add('je-zavrene')));
    try { sessionStorage.setItem('prechod', barva); } catch {}
    setTimeout(() => { location.href = adresa; }, 550);
};

// Na nové stránce se clona naopak stáhne a odhalí obsah
(function otevriClonu() {
    let barva = null;
    try { barva = sessionStorage.getItem('prechod'); sessionStorage.removeItem('prechod'); } catch {}
    if (!barva || omezenyPohyb) return;
    const clona = document.createElement('div');
    clona.className = 'prechod je-zavrene';
    clona.style.transition = 'none';
    clona.style.setProperty('--prechod-barva', barva);
    document.body.append(clona);
    requestAnimationFrame(() => requestAnimationFrame(() => {
        clona.style.transition = '';
        clona.classList.remove('je-zavrene');
        setTimeout(() => clona.remove(), 700);
    }));
})();

// Když se uživatel vrátí tlačítkem Zpět, nesmí na stránce zůstat clona
window.addEventListener('pageshow', e => {
    if (e.persisted) document.querySelectorAll('.prechod').forEach(c => c.remove());
});
