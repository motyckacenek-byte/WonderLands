# Návod k e-shopu VondrLands

## Co kde je

| Stránka | K čemu je |
|---|---|
| `obchod.html` | Seznam zboží s filtrem podle kategorií |
| `produkt.html` | Detail zboží s fotkami |
| `kosik.html` | Košík, výběr dopravy a platby, odeslání objednávky |
| `objednavka.html` | Poděkování po objednávce a QR kód pro platbu |
| `prihlaseni.html` | Přihlášení a registrace (e-mail nebo Google) |
| `ucet.html` | Účet zákazníka: objednávky, údaje, později LARPy |
| `admin.html` | Administrace: objednávky, zboží, nastavení, admini |
| `obchodni-podminky.html`, `ochrana-udaju.html` | Vzory právních textů – **před spuštěním doplnit a nechat zkontrolovat** |

Kód je ve složce `js/`, administrace ve složce `js/admin/`, vzhled obchodu v `css/shop.css`.

## Jednorázové nastavení

### 1. E-mail hlavního admina
E-mail musí být na **dvou místech**:
- `js/firebase-config.js` – řádek `HLAVNI_ADMIN_EMAIL`
- `firestore.rules` – ve funkci `jeHlavniAdmin()`

### 2. Bezpečnostní pravidla databáze
1. Otevřete soubor `firestore.rules` a zkopírujte celý obsah.
2. Ve Firebase konzoli: **Firestore → karta Pravidla**.
3. Smažte, co tam je, vložte zkopírovaný text a klikněte na **Publikovat**.

Bez tohoto kroku obchod nebude fungovat (databáze v produkčním režimu všechno zakazuje).

### 3. Povolená adresa webu
Firebase dovolí přihlášení jen z adres, které znáte. `localhost` je povolený automaticky.
Až bude web na internetu: **Autentizace → Nastavení → Autorizované domény → Přidat doménu**
(např. `motyckacenek-byte.github.io` nebo vaše vlastní doména).

### 4. První přihlášení admina
1. Zaregistrujte se na webu e-mailem hlavního admina (nebo přes Google se stejným e-mailem).
2. Při registraci e-mailem vám přijde ověřovací e-mail – klikněte na odkaz v něm.
3. Odhlaste se a přihlaste znovu. V menu se objeví **Administrace**.

### 5. Nastavení obchodu
V administraci na kartě **Nastavení** vyplňte číslo účtu (kvůli QR platbě), ceny dopravy
a údaje o prodávajícím. Pak na kartě **Zboží** přidejte první zboží.

## Jak web spustit a vyzkoušet

Stránky obchodu **nefungují po dvojkliku na soubor** (prohlížeč z bezpečnostních důvodů
nepustí moduly JavaScriptu ze souboru). Možnosti:

- **Ve VS Code:** nainstalujte rozšíření **Live Server**, klikněte pravým na `index.html`
  → **Open with Live Server**.
- **Na internetu zdarma přes GitHub Pages:** na GitHubu v repozitáři **Settings → Pages →
  Source: Deploy from a branch → Branch: main, složka / (root) → Save**. Za minutu je web na
  `https://motyckacenek-byte.github.io/WonderLands/`. Nezapomeňte adresu povolit (krok 3).

## Jak to funguje uvnitř

- **Účty** – Firebase Authentication. Jeden účet pro nákupy i (později) přihlášky na LARPy.
- **Databáze** – Cloud Firestore, kolekce:
  - `products` – zboží, `productImages` – fotky zboží
  - `orders` – objednávky, `counters` – počítadlo čísel objednávek (číslo = variabilní symbol)
  - `users` – údaje zákazníků, `admins` – kdo je admin
  - `settings/shop` – nastavení obchodu
  - `larpy` – obsah stránek jednotlivých světů (upravuje se v administraci → LARPy)
- **Fotky** se zmenšují v prohlížeči a ukládají do databáze, takže stačí bezplatný tarif Spark.
- **Sklad** se při objednávce sníží automaticky. Když objednávku zrušíte, administrace nabídne
  vrátit kusy zpět na sklad.
- **E-maily o objednávce** zatím neodcházejí – zákazník vidí vše na webu ve svém účtu
  a vy nové objednávky v administraci. Automatické e-maily vyžadují tarif Blaze.

## Tajná hra Věž VONDRLANDS

- Spustí se kliknutím na slovo **GAME** v nadpisu stránky Game Studio (`studio.html`).
- Kdo vyskáče všech 2000 pater, dostane slevový kód (jeden na účet, platí jednou).
  Výši slevy nastavíte v administraci → **Nastavení → Tajná hra** (0 = bez odměny).
- Obtížnost (počet pater, rychlost posunu, síla skoku…) se mění v souboru `js/vez/hra.js`
  v objektu `NASTAVENI` na začátku souboru.
- Hra běží v prohlížeči, takže zkušený programátor by ji teoreticky mohl obejít.
  Proto je sleva jednorázová, vázaná na účet a v objednávce je vidět, že byl kód použit.

## Hráčský profil LARPu (Loupežnický les)

Svět Loupežnický les funguje jako původní RATALARP portál. Ostatní světy půjdou předělat stejně.

- **Stránka světa** (`zlodej-akce.html`) má záložky Informace, Příběh, Frakce, Postavy, Legendy, Pravidla, Co s sebou, Obtížnost a Kontakty. Texty jsou přímo v HTML.
- **Frakce a postavy** jsou v `js/svety/zlodej.js`. Novou postavu přidáte jako nový řádek. Její `id` musí být jedinečné a pak už se nesmí měnit.
- **Hráčský profil** (`larp-profil.html?svet=zlodej`) obsahuje osobní údaje, výběr postavy, platbu s QR kódem, zprávy s organizátory a posílání legend. Hráč se přihlašuje stejným účtem jako do obchodu.
- **Administrace:**
  - **LARPy**: stav „Přihlašování otevřeno“, začátek akce (odpočet), herní poplatek, zvýhodněné vstupné a zamčené frakce.
  - **Přihlášení účastníci**: kliknutím na hráče otevřete detail. Odtud potvrdíte platbu nebo slevu, schválíte vlastní postavu, uvolníte postavu, zamknete profil a odpovíte na zprávy. Číslo u položky v menu ukazuje nepřečtené zprávy.
  - **Legendy hráčů**: legendy zveřejníte nebo skryjete.
- Variabilní symbol platby je číslo přihlášky (5001, 5002…). Číslo účtu se bere z Nastavení obchodu.
- Každou postavu může mít jen jeden hráč. Obsazení hlídá kolekce `obsazene` v databázi.
- Po nasazení je potřeba znovu vložit `firestore.rules` do Firebase (Firestore → Pravidla → Publikovat). Bez toho se hráči nepřihlásí.

## Hráčské profily

- Po založení účtu si zákazník v **Můj účet** aktivuje hráčský profil: přezdívku, avatar, popis a krátký dotazník. Statistiky může skrýt.
- Záložky Objednávky a LARPy se v Můj účet ukážou, až v nich něco bude. V **Nastavení účtu** se mění údaje a heslo.
- Profil hráče je na `hrac.html?id=…`. Je tam historie LARPů a postav, ranky **Tier 1–10** (za LARPy i za objednávky), hodnocení od spoluhráčů a koho hráč sleduje.
- **Rank za obchod:** započítá se objednávka, kterou v administraci označíte jako zaplacenou, odeslanou nebo vyřízenou. Když ji zrušíte, odečte se.
- **Rank za LARPy a historie:** po akci v **LARPy → Ukončit běh**. Hráči se zaplacenou přihláškou se zapíšou do historie a přihlášky se smažou, aby šlo otevřít další běh. Hodnotit se navzájem mohou jen hráči ze stejného běhu.
- V hráčském profilu LARPu (`larp-profil.html`) je záložka **Spoluhráči**. Jsou v ní jen hráči s aktivním hráčským profilem, s postavou a hodnocením.
- Tiery se nastavují v `js/hraci.js` (PRAHY).

## Analytika

- Web sbírá návštěvnost **jen se souhlasem** návštěvníka. Při první návštěvě se ukáže lišta dole a v patičce je odkaz „Nastavení soukromí“. Lidé, kteří analytiku nepovolí, se nezapočítají, takže čísla budou vždycky trochu nižší než skutečnost.
- **Administrace → Analytika** má záložky Přehled, Stránky, Kliky, Události (registrace, objednávky, tajná hra…), Zdroje a zařízení, Produkty a Uživatelé. Uživatele jde rozkliknout: uvidíte, kam chodí, na co klikají a co objednali, a můžete jim upravit hráčský profil.
- Data se ukládají po dnech do `analytika/RRRR-MM-DD` a u přihlášených do `aktivita/{uid}`. Novou událost přidáte v kódu voláním `udalost("nazev")` z `js/utils.js` a její český název doplníte do `UDALOSTI` v `js/admin/analytika.js`.

## Tajná hra: Kobka VONDRLANDS (111 úkolů)

- **Spuštění:** na stránce `111-ukolu.html` klikněte na slovo **„kde“** v nadpisu „Kdy a kde“.
- **Začátek:** hráč si vybere rytíře – lehký, standardní nebo silný postoj. Postoj určuje, které zbraně mu sedí (lehké / střední / těžké) a jakou má vlastní dovednost (Úskok / Kryt / Bojový pokřik). Rytíře jde v táboře kdykoli vyměnit.
- **Hra:** pohled z první osoby – v pravé ruce zbraň, v levé vybavená relikvie (bez ní lucerna, která svítí do chodby). Hráč volí směr na křižovatkách, potkává nepřátele, truhly, klíče, kameny, tajné dveře a od 3. patra i obchodníka (Kramář Vendelín – nákup i prodej za zlato).
- **V souboji** je nad každým nepřítelem jméno a ukazatel životů. Cíl útoku se vybírá kliknutím na nepřítele (nebo jeho ukazatel), vybraný cíl má kolem sebe červenou auru, nepřítel pod myší světlou.
- **Souboj je na tahy** (inspirace Darkest Dungeon): pořadí určuje rychlost, každá zbraň má své útoky, rytíř svou dovednost postoje a relikvie se dá použít 1× za souboj. Klávesy 1–6 = útoky, B = batoh.
- **Zkušenosti a strom dovedností:** za poražené nepřátele hráč dostává XP (každý rytíř zvlášť). Každá úroveň = 1 bod do stromu dovedností, který má pro každý postoj 3 větve po 3 dovednostech.
- **111 pater:** každé patro má 10 dveří po hlavní cestě. Na konci každého patra hlídá schody **strážce patra**. Každé **10. patro** hlídá **boss s odměnou do obchodu** (sleva jen poprvé za účet). Po poraženém bossovi vznikne **kontrolní bod** – další výpravu jde začít o patro níž (11., 21., …). Ve **111. patře** čeká hráčův vlastní **odraz** s jeho aktuálním vybavením; po vítězství je hra dohraná (odměna: unikátní předmět).
- **Bludiště a volný pohyb:** každé patro je bludiště z políček (od 6×6 do 13×13). Hráč chodí sám: krok vpřed (W / ↑), otočení vlevo (A / ←), vpravo (D / →) a čelem vzad (S / ↓). Hlavní trasa ke schodům je značená **modrými pochodněmi se znakem VONDRLANDS** (část značek je zašlá, takže se dá zabloudit), na trase je 10 dřevěných dveří, které se při průchodu otevřou. Ve slepých uličkách jsou zvláštní místa (pokladnice, oltář, studánka, zbrojnice, knihovna, doupě, vězeň – panoš, rytíř řádu, tajné dveře na klíč). Vpravo nahoře je mapa prošlých políček (klávesa K) – **jen když má hráč relikvii Astroláb zeměměřiče** (stačí v batohu). Astroláb prodává Kramář Vendelín vždy, za pevných 1000 zlatých (bez slev); z nepřátel ani truhel nepadá. Prošlé dveře zůstávají otevřené a při dalším průchodu se znovu neotvírají. Na posledním políčku hlídá schody strážce patra (každé 10. patro boss).
- **Na počítači** (okno širší než 800 px) vyplní scéna celou obrazovku a ovládací panel je dole přes hru: při průzkumu malý poloprůhledný (chodí se klávesami W vpřed, A/D otočit, S čelem vzad, K mapa, B batoh, M menu, F celá obrazovka), v souboji jsou karty nepřátel a útoky průhledné přímo přes scénu. Na mobilu zůstává panel pod scénou.
- **Uložení pozice:** výprava se ukládá průběžně – po zavření a znovuotevření hry pokračuješ na stejném patře a místě. Uloží se i do uložených her v Menu.
- **Obchodník** Kramář Vendelín stojí na začátku každého 3. patra. Nabídka na patře se pamatuje. **Obměna zboží (Roll)** stojí na začátku výpravy 100 zlatých a každá další 2× víc (100 → 200 → 400 …). **Vylepšení obchodníka** stojí 5000 a pak 2× víc (5000 → 10 000 …), max. 5 úrovní; každá úroveň přidá věc do nabídky, zvýší kvalitu a šanci na relikvii a nabídku zdarma obmění. Obě ceny i úroveň platí pro všechny obchodníky až do konce výpravy (ukládají se ve výpravě, nová výprava začíná znovu od 100 a 5000). Počáteční ceny a max. úroveň: `OBCHODNIK.roll`, `OBCHODNIK.vylepseni`, `OBCHODNIK.maxUroven` v `data.js`.
- **Prostředí:** každých **10 pater** je jiné prostředí s vlastními ručně malovanými texturami, barvou mlhy a světla: 1–10 Hradní sklepení, 11–20 Mechové jeskyně, 21–30 Krypta, 31–40 Stoky, 41–50 Výhně, 51–60 Opuštěné doly, 61–70 Ledové síně, 71–80 Houbová hlubina, 81–90 Písečná hrobka, 91–100 Obsidiánový chrám, 101–111 Propast. Při vstupu do nového prostředí se uprostřed obrazovky ukáže jeho název. Čím hlouběji, tím je kobka temnější a mlha hustší. Textury jsou v `img/kobka/3d/tema02_mech … tema11_propast/` (zeď, podlaha, strop + normálové mapy; vytvořené v Google Flow, rozřezané na navazující dlaždice), první prostředí zatím používá `sada1` (Poly Haven, CC0, zdroje v `img/kobka/3d/ZDROJE.txt`). Názvy, barvy a složky jsou v `TEMATA` ve `js/kobka/scena3d.js` a názvy i v `PROSTREDI` v `data.js`. Malované pochodně jsou `img/kobka/3d/pochoden.webp` (oranžová) a `pochoden-modra.webp` (značka hlavní trasy), dveře `img/kobka/3d/dvere_barva.jpg`. Starší 2D textury v `img/kobka/` a `img/kobka/sada2…6/` (skript `nastroje/kobka_sady_textur.py`) zůstávají jako záloha.
- **Obrázky příšer:** každý druh nepřítele a každý boss má vlastní kreslený obrázek v `img/kobka/prisery/` (bossové a obchodník `obchodnik.webp` jsou nově ručně kreslení z Google Flow) (název souboru = druh z `NEPRATELE` nebo ID z `BOSSOVE` v `data.js`, např. `netopyri.webp`, `upir.webp`, `cerny-rytir.webp` pro Tvůj odraz). Velikost a druh animace (chůze, let, duch, hmyz, stín) se nastavují v `js/kobka/prisery.js`. Obrázek jde vyměnit za jiný PNG/WebP s průhledným pozadím a stejným názvem. Kde obrázek chybí, kreslí se starý pixelový.
- **Ruce ve hře:** levá ruka s relikvií je vlevo dole (`img/kobka/ruce/leva/<relikvie>.webp`, bez relikvie `prazdna.webp`), pravá se zbraní vpravo dole ve variantě k relikvii (`img/kobka/ruce/prava/<zbraň>/<relikvie>.webp`). Hotové jsou všechny relikvie a ze zbraní dýka, k tomu šavle s Krvavým korálem (pro ni je i vlastní levá ruka v `leva/savle/`). Obrázek obou rukou přes celou obrazovku (16:9) jde rozdělit na levou a pravou půlku – kreslí se pak ve stejném poměru. Novou zbraň přidáte složkou `prava/<zbraň>/` s obrázky pro každou relikvii a zápisem do `PRAVE` v `js/kobka/ruce.js`. Kde obrázek chybí, kreslí se původní ruka. Animace: dýchání, chůze, útok podle druhu zbraně (bodné – výpad, drtivé – nápřah a úder, ostatní – sek) se stopou v barvě relikvie, zvednutí a záblesk při použití relikvie, otřes při zásahu. Světlo lucerny ve 3D zůstává i s prázdnou rukou.
- **Předměty:** kameny, klíč, truhla, zlato a kořist mají obrázky v `img/kobka/predmety/` – v chodbě i jako ikony v liště, batohu a obchodě.
- **Nepřátelé** chodí ve skupinách až po 4 a někteří (a všichni bossové) si umí **přivolat pomoc** – slabšího pomocníka. Skupiny jsou rozmístěné po patře předem a **jsou vidět zdálky** (v chodbě před tebou, dokud je nezakryjí zavřené dveře). Když do nich vejdeš (W nebo tlačítko „Zaútočit první“), útočíš první a **první úder má +50 %**. Asi třetina skupin ale číhá **v záloze** (není je vidět) – a kdo projde kolem skupiny bokem nebo zády k ní, toho **přepadnou**: hráč se k nim otočí a nepřátelé jednají v prvním kole jako první. Po boji zůstává hráč otočený tam, kam se díval – nic se samo nevrací.
- **Truhly, klíče a kameny** leží jen **mimo hlavní trasu** (v odbočkách a slepých uličkách) a jsou vidět zdálky. Na patře jsou 2–3 truhly, o klíč méně a 1–2 kameny. **Truhla jde otevřít jen klíčem**; bez klíče zůstane na místě a dá se pro ni vrátit (klíč jde koupit u obchodníka). I truhla v pokladnici je po poražení stráže zamčená.
- **Bossové** jsou silnější (×1,7 životů, ×1,3 síly) a mají **fáze**: pod 50 % životů **zuří** (silnější, rychlejší, svítí ohnivě a přivolají pomoc), bossové od 50. patra a Tvůj odraz pod 25 % přejdou do **posledního vzdoru** – každý 3. tah se napřáhnou (zlatá aura a nápis „NABÍRÁ SÍLU…“) a příští tah dají **drtivý úder** za dvojnásobek; proti němu pomáhá postoj Kryt nebo Úskok. Sílu bossů ladí `BOSS_SILA` v `js/kobka/generator.js`.
- **Ruce, zbraně a relikvie – 247 kombinací:** 13 zbraní × 19 relikvií, každá kombinace má ID 1–247 (ID = pořadí zbraně × 19 + pořadí relikvie + 1; Dýka 1–19, Krátký meč 20–38, Rapír 39–57, Šavle 58–76 … Halapartna 229–247; vzor stylu je **Šavle + Krvavý korál = ID 75**). Vše je v `js/kobka/kombinace.js`: pořadí, stav obrázků (`HOTOVO`), popisy pro prompty a rukavice řádů. Pravá ruka se kreslí takhle: vlastní malba kombinace `img/kobka/ruce/prava/<zbraň>/<relikvie>.webp` → jinak malovaná zbraň `prava/<zbraň>/prazdna.webp`, kolem které září barva relikvie → jinak (zbraň zatím bez malby) původní jednoduchá ruka. Bez zbraně je vpravo prázdná malovaná rukavice. Hotové malby: dýka se všemi relikviemi, Šavle + Krvavý korál a základní malba šavle, krátkého meče, rapíru, dlouhého meče, sekery, palcátu a kopí; chybí obouruční meč, válečná sekera, válečné kladivo, řemdih a halapartna.
- **Rukavice podle řádu:** každý rytířský řád má vlastní rukavice (`RUKAVICE` v `kombinace.js`: poutník – ošoupaná ocel, svatí – pozlacené, tiší – začerněné, krvavé vrány – rudá ocel s pery, vševidoucí – stříbromodré s očima, Stará věž – bronz s patinou). Dokud řád nemá vlastní malby v `img/kobka/ruce/rady/<řád>/`, dostanou malované rukavice ve hře nádech barev řádu.
- **Bojové animace:** útok podle dovednosti (bodnutí/výpad = výpad ke středu, sek = švih, drtivý/mocný = úder shora, dvojitý úder = dva rychlé švihy), první úder ze zálohy = mohutnější výpad se zlatou stopou, postoj **Kryt** zvedne zbraň napříč před tělo, **Úskok** vychýlí ruce stranou, **Pokřik** zvedne zbraň; použití relikvie i synergie (na začátku boje) ruce rozzáří, při přepadení ruce cuknou, **drtivý úder bosse** ruce odhodí dolů a obraz zčervená a otřese se. Postoje plynule dobíhají a drží, dokud platí jejich účinek.
- **Nápisy v souboji:** velké hlášky (první úder, přepadení, zuřivost, přivolání, drtivý úder, synergie, XP) se ukazují v liště vlevo nahoře a nepřekrývají postavy; čísla zásahů jsou na těle nepřítele, jmenovky nepřátel se při překryvu posunou nad sebe.
- **Podklady pro Google FX / Flow:** `nastroje/GOOGLE_FX_PROMPTY.md` (generuje `node nastroje/kobka_google_fx.mjs`) – jednotný styl, prompty pro všech 247 kombinací, základní zbraně, rukavice řádů, nepřátele, bosse a 11 prostředí, se stavem, co je hotové. Vyříznutí ruky: `python3 nastroje/kobka_vyrez_ruky.py obrazek.webp <zbraň> <relikvie|prazdna>`, rozřezání texturového listu: `python3 nastroje/kobka_textury_flow.py list.webp img/kobka/3d/<složka>`.
- **Plynulá chůze:** klávesu stisknutou během kroku nebo otáčení si hra zapamatuje a provede hned po něm, takže podržené W jde plynule dál.
- **Panoši:** v kobce se dá osvobodit vězeň, který se stane panošem (max. 3: lučištník, štítonoš, kopiník). Každý přidá vlastní útok v souboji a +10 míst v batohu.
- **Relikvie** mají vždy úroveň Epic, Legendary nebo God's – čím vyšší, tím silnější účinek (×1 / ×1,4 / ×2). Je jich 16 a s některými zbraněmi tvoří **synergie** (např. rapír + Stínový plášť = Zabiják ze stínů).
- **Strom dovedností:** každý postoj má 4 větve po 6 dovednostech (poslední větev „Velitel“ posiluje panoše, relikvie, zlato a XP). Maximální úroveň je 25.
- **Řády a lore:** rytíř patří k řádu (Bloudiví rytíři, Řád svatých rytířů, Řád tichých rytířů, Řád krvavých vran, Vševidoucí meče, Řád Staré věže). Každý řád má vlastní schopnosti, vzhled rukavic se znakem a lore (Menu → Lore a řády). Na začátku je odemčený jen řád Bloudivých rytířů, ostatní se odemknou setkáním s jejich rytířem v boční chodbě. Rytíř se k řádu může hned přidat (přísaha). Tiší rytíři mají řádovou relikvii **Černá růže**, krvavé vrány **Krvavý korál** – nejdou odložit, spálit ani prodat. Svatí, tiší, krvavé vrány a Vševidoucí meče mají ve stromu dovedností vlastní řádovou větev místo větve Velitel. Texty řádů jsou v `js/kobka/data.js` (RADY, LORE_UVOD).
- **Menu a uložené hry:** tlačítko ☰ Menu (klávesa M) – uložit hru, začít novou hru za nového rytíře (a řád) a načíst uloženou (max. 5). Poražení bossové, odměny a odemčené řády patří k účtu a sdílí se mezi hrami.
- **Batoh:** nepotřebné věci jde jen **spálit** (dvojklik). Prodávat jde jen u obchodníka v kobce.
- **Správa hráčů v adminu:** sekce **Kobka – hráči** (pod Odměnami ze her). U hráče jde upravit zlato, přidat nebo odebrat věci v batohu a celou hru resetovat. Hráč změny uvidí při dalším otevření hry. **Po této změně je potřeba znovu vložit `firestore.rules` do Firebase** (admin smí zapisovat do `kobka/{uid}` a batoh může mít až 80 věcí kvůli panošům).
- **Grafika (3D):** bludiště je skutečné 3D v knihovně **Three.js** (`js/kobka/scena3d.js`): zdi, sloupy, klenuté dveře s křídly a číslem, pochodně, modré značky, tajné zámky a schodiště dolů. Svítí lucerna v ruce hráče a nejbližší pochodně, vzdálená místa mizí v mlze. Postavy, ruce a texty se kreslí na průhledné 2D plátno nad 3D scénou (`js/kobka/scena.js`) se stejnou perspektivou, takže stojí na podlaze. Stěny mají souvislé souřadnice textury podle polohy ve světě (sousední úseky na sebe navazují bez zlomů a pruhů), malované textury mají jen jemné normálové mapy a záběr kamery je užší (ohnisko F = 172 ve scena.js i scena3d.js – musí být v obou stejné), takže se boční zdi u okrajů neroztahují. Když souboj začne čelem ke zdi (strážce, doupě), hráč se doopravdy otočí do volné chodby a zůstane tak i po boji. Na slabší grafice si hra sama sníží rozlišení. Když prohlížeč WebGL neumí, hra kreslí původní 2D chodbu.
- **Three.js** je přímo v repozitáři jako zmenšený soubor `js/vendor/three.min.js` (verze 0.187.0, jen třídy, které kobka používá; načítá se až po otevření hry). Když ve `scena3d.js` použijete další třídu z Three.js, doplňte ji do `nastroje/three-vstup.js` a soubor sestavte znovu – návod je v hlavičce toho souboru.
- Ruce, zbraně a lucerna se nasvěcují kódem (`js/kobka/material.js`) jako kov, dřevo, kůže a drahokamy. Tlačítko ⛶ nebo klávesa F přepne hru na celou obrazovku.
- **Po smrti** zůstává vybavení, zlato, XP a strom dovedností. Klíče, kameny a trofeje se ztratí. Postup se ukládá do `kobka/{uid}`.
- **Ladění obtížnosti a odměn:** soubor `js/kobka/data.js` (rytíři, zbraně a jejich útoky, nepřátelé, bossové, obchodník, XP, stromy dovedností). Souboj počítá `js/kobka/souboj.js`, vzhled předmětů `js/kobka/vzhled.js`, scénu `js/kobka/scena.js` (2D vrstva) a `js/kobka/scena3d.js` (3D bludiště). **Když změníte výši slevy u bosse, musíte ji změnit i ve `firestore.rules` (funkce `odmenyHry`) a pravidla znovu vložit do Firebase.**
- **Pozor:** hra běží v prohlížeči, takže zkušený člověk ji může obejít. Každou odměnu jde ale získat jen jednou na účet a slevu lze použít jen jednou.
