// ==========================================
// BĚŽÍCÍ PÁS PORTÁLŮ (DRAG & DROP + AUTO-SCROLL)
// ==========================================
const track = document.querySelector('.carousel-track');
const slideGroup = document.querySelector('.slide-group');

let isDragging = false;
let isHovered = false;
let startPos = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let isDragged = false; // Rozlišuje, zda uživatel jen kliknul, nebo tahal

// RYCHLOST PÁSU v pixelech za sekundu (čím menší číslo, tím pomalejší)
const RYCHLOST_PASU = 30;

let posledniCas = null;

// Hlavní smyčka pro plynulý pohyb (nahrazuje CSS animaci)
function renderCarousel(cas) {
    // Zjistíme šířku jedné skupiny portálů, abychom věděli, kdy to přeskočit zpět (dokonalá smyčka)
    const groupWidth = slideGroup.offsetWidth;

    // Kolik času uběhlo od minulého snímku. Díky tomu jede pás stejně rychle
    // na každém monitoru (60 Hz, 120 Hz, 144 Hz...)
    const uplynulo = posledniCas === null ? 0 : Math.min((cas - posledniCas) / 1000, 0.1);
    posledniCas = cas;

    // Pokud uživatel netahá myší a nemá na tom položený kurzor, pás se točí sám
    if (!isDragging && !isHovered) {
        currentTranslate -= RYCHLOST_PASU * uplynulo;
    }

    // Podmínky pro nekonečnou smyčku (při tažení doleva i doprava)
    if (currentTranslate <= -groupWidth) {
        currentTranslate += groupWidth;
        if (isDragging) prevTranslate += groupWidth; // Korekce pro tahání
    } else if (currentTranslate > 0) {
        currentTranslate -= groupWidth;
        if (isDragging) prevTranslate -= groupWidth; // Korekce pro tahání
    }

    // Aplikování pozice
    track.style.transform = `translateX(${currentTranslate}px)`;

    // Neustálé opakování smyčky
    requestAnimationFrame(renderCarousel);
}

// Spuštění smyčky
requestAnimationFrame(renderCarousel);

// Univerzální funkce pro start tažení (myš i dotyk)
function dragStart(x) {
    isDragging = true;
    isHovered = true; // Zastaví pás
    startPos = x;
    prevTranslate = currentTranslate;
    isDragged = false;
    track.style.cursor = 'grabbing'; // Pěst
}

// Univerzální funkce pro pohyb (myš i dotyk)
function dragMove(x) {
    if (!isDragging) return;
    const distance = x - startPos;
    
    // Pokud posuneme o více než 5px, bereme to jako tažení (ne klik)
    if (Math.abs(distance) > 5) {
        isDragged = true;
    }
    
    currentTranslate = prevTranslate + distance;
}

// Univerzální funkce pro konec tažení
function dragEnd() {
    isDragging = false;
    track.style.cursor = 'grab'; // Zpět na rozevřenou dlaň
}

// --- EVENT LISTENERY PRO MYŠ ---
track.addEventListener('mousedown', (e) => dragStart(e.pageX));
track.addEventListener('mousemove', (e) => dragMove(e.pageX));
track.addEventListener('mouseup', dragEnd);
track.addEventListener('mouseleave', () => {
    dragEnd();
    isHovered = false; // Rozjede pás, když myš vyjede ven
});
track.addEventListener('mouseenter', () => isHovered = true); // Zastaví pás při najetí

// --- EVENT LISTENERY PRO MOBIL / DOTYK ---
track.addEventListener('touchstart', (e) => dragStart(e.touches[0].clientX), {passive: true});
track.addEventListener('touchmove', (e) => dragMove(e.touches[0].clientX), {passive: true});
track.addEventListener('touchend', () => {
    dragEnd();
    isHovered = false; // Na mobilu není "odjetí myší", tak pás po puštění prstu znovu rozjedeme
});

// --- ZABRÁNĚNÍ NECHTĚNÝM PROKLIKŮM A "GHOST" TAHÁNÍ OBRÁZKŮ ---
const portals = track.querySelectorAll('.portal');
portals.forEach(portal => {
    portal.addEventListener('click', (e) => {
        // Pokud uživatel portál táhnul, zastavíme otevření odkazu
        if (isDragged) {
            e.preventDefault(); 
        }
    });
    // Zabijeme výchozí prohlížečové tahání elementů (které by rušilo náš skript)
    portal.addEventListener('dragstart', (e) => e.preventDefault());
});