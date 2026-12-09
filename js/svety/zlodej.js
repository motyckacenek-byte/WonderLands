// ==========================================
// LOUPEŽNICKÝ LES – frakce, postavy a legendy
// Převzato z RATALARPu. Postavu může mít vždy jen jeden hráč.
// Nová postava = nový řádek v poli "postavy" (id musí být jedinečné a už se neměnit).
// ==========================================

export const FRAKCE = [
    {
        "id": "kralovska-straz",
        "nazev": "Královská stráž",
        "popis": "Udatní vojáci vyslaní králem. Budou držet pořádek mečem a štítem.",
        "obrazek": "img/les/kralovska-straz.webp",
        "citat": "„Ve jménu krále, tento les bude opět bezpečný!“",
        "pribeh": "Udatní rytíři vyslaní na příkaz krále Karla z Valdštejna pod vedením generála Eldrica a králova bratrance Vojtěcha Smiřického. Mají za úkol pochytat zbojníky a zabezpečit obchodní stezky důležité pro zásobování fronty proti Turkům.",
        "postavy": [
            {
                "id": "kralovska-straz-bratranec-krale-vojtech-smiricky",
                "nazev": "Bratranec krále Vojtěch Smiřický",
                "kratce": "Královský bratranec pověřený dohledem nad rytíři pro potlačení loupežníků.",
                "popis": "Byť narozen jako nelegitimní potomek Jana Smiřického, byl legitimován králem Albrechtem. Když se stal jeho bratranec králem Karlem, byl Vojtěch jmenován místodržícím trůnu. Během války o Slezsko utržil zranění ve svém stanu, byl převezen do Čech a nyní ho král požádal o dohled nad rytíři, kteří mají potlačit loupežníky v lese.",
                "schopnosti": "Vyjednávání, Boj",
                "vybaveni": "Královská zbroj, panská výzbroj"
            },
            {
                "id": "kralovska-straz-general-konrad-eldric",
                "nazev": "Generál Konrád Eldric",
                "kratce": "Ostřílený vojevůdce přezdívaný Železná ruka s tvrdým dohledem na své vojáky.",
                "popis": "Za dob starého krále býval důležitým a uznávaným vojevůdcem. Odsun z bojových linií do lesa plného lapků chápe jako královu vůli a jako věrný služebník ji nehodlá zpochybňovat. Nad svými vojáky drží železnou ruku a neváhá s nimi pro krále zemřít.",
                "schopnosti": "Velitelství, Boj",
                "vybaveni": "Zbroj generála, velitelský meč"
            },
            {
                "id": "kralovska-straz-speh-radek-ze-samopse",
                "nazev": "Špeh Radek ze Samopše",
                "kratce": "Ostřílený špeh králova bratrance, který se jako doma cítí všude, i mezi lapky.",
                "popis": "Dlouhá léta sloužil ve službách Králova bratrance, a jako chlapík, co se tak říkajíc dostane všude, pro něj byl v lese takřka nepostradatelný. Nabídku k nasazení mezi loupežníky s tučným žoldem přijal a už v předstihu vyrazil na výzvědy do hvozdu.",
                "schopnosti": "Nenápadnost, Sledování",
                "vybaveni": "Skryté zbraně, nenápadný oděv"
            },
            {
                "id": "kralovska-straz-kuchar-jarek-z-branika",
                "nazev": "Kuchař Jarek z Bráníka",
                "kratce": "Polní kuchař, který rozhodně nečekal, že ho král pošle vařit rytířům do hlubokého lesa.",
                "popis": "Když byl povolán do vojenské služby samotným králem, tak rozhodně nečekal, že ho přidělí k rytířům v lese. Jarek zvyklý na černou kuchyni si tak musel rychle osvojit práci s kotlíkem a otevřeným ohněm. Z počátku ho to vlastně i bavilo, ale když zásob začalo ubývat a hladoví rytíři to začali dávat za vinu jemu, o svém nadšení značně zapochyboval.",
                "schopnosti": "Vaření",
                "vybaveni": "Běžné dobové oblečení, vařečka/nůž"
            },
            {
                "id": "kralovska-straz-felcar-hynek-z-kumstatu",
                "nazev": "Felčar Hynek z Kumštátu",
                "kratce": "Zkušený felčar, který přijal královu nabídku, aby zabránil zbytečným smrtím.",
                "popis": "Léta pracoval jako vrchní felčar ve špitálu svatého Jana, ale co čert nechtěl na stará kolena dostal nabídku, která se neodmítá. Nabídku podepsanou samotným králem. Hynek měl kdysi syna, ale ten zemřel na tehdá neznámou nemoc a dal tak Hynkovi důvod léčit lidi, aby si už nikdo další nemusel projít tím, čím on.",
                "schopnosti": "Léčení 2, Čtení, Křesťanství",
                "vybaveni": "Felčarská brašna, základní oděv"
            },
            {
                "id": "kralovska-straz-zbrojnos-marek",
                "nazev": "Zbrojnoš Marek",
                "kratce": "Zbrojnoš, který chtěl bezpečí hradní stráže, ale ocitl se v děsivém lese.",
                "popis": "Když se začalo válčit s Uhrem, možnost zůstat jako hradní stráž u svého pána se zdála jako poměrně bezpečná pozice. Nevěděl však, že ho čeká osud mnohem temnější. Marek tak nedopatřením osudu skončil jako člen Královské Stráže a už po příjezdu do lesa věděl, že koruny stromů budou mnohem děsivější, než tábor u bitevního pole.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Alespoň základní zbroj, helma a varkoč"
            },
            {
                "id": "kralovska-straz-rytir-oldrich-z-mince",
                "nazev": "Rytíř Oldřich z Mince",
                "kratce": "Ostřílený bojovník a panský synek, který touží dokázat svou odvahu samotnému králi.",
                "popis": "Už jako malý panský synek věděl, že je předurčen k dosáhnutí velkých věcí. Jako páže sloužil u jednoho z pobočníků starého krále, a když mu dal Král nabídku dokázat svou odvahu a čest při potlačení loupežníků, tak neváhal. Oldřich je ostřílený bojovník a nějaká lesní verbež ho nezastaví.",
                "schopnosti": "Křesťanství, Čtení",
                "vybaveni": "Zbroj hodná šlechtice"
            },
            {
                "id": "kralovska-straz-rytir-fridrich-vimhof",
                "nazev": "Rytíř Fridrich Vimhof",
                "kratce": "Zběhlý student teologie, který utekl na bitevní pole a nyní musí plnit svou povinnost.",
                "popis": "Jakožto druhý syn pána z Vimhofu se měl původně učit na kněze. U studií ale dlouho nevydržel a rozhodl se radši utéct a hledat své štěstí na bitevním poli. Když jeho otec zemřel, vrátil se a bratr ho uvítal zpět. Avšak zanedlouho byli oba bratři povoláni plnit svou panskou povinnost.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Zbroj hodná šlechtice"
            },
            {
                "id": "kralovska-straz-zbrojnos-radomir",
                "nazev": "Zbrojnoš Radomír",
                "kratce": "Mladý zbrojnoš, který si pobyt v lese rozhodně neužívá a touží po návratu domů.",
                "popis": "Sotva dovršil svých osmnáctých narozenin, měl nastoupit do služby jako zbrojnoš pánů z Rožmberka. Dlouho se ale na tomto místě neohřál. Les nemá rád a určitě se nedá říct, že by tam chtěl trávit své mládí. Ale povinnost je holt povinnost a nezbývá než doufat, že válka brzy skončí.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Alespoň základní zbroj, helma a varkoč"
            },
            {
                "id": "kralovska-straz-zbrojnos-ojir-ze-vselis",
                "nazev": "Zbrojnoš Ojíř ze Všelis",
                "kratce": "Sirotek zachráněný z vypálené vesnice, který zasvětil život potírání loupežnické špíny.",
                "popis": "Když byl malý, jeho vesnici vypálili lapkové. Jako jediného přeživšího ho v troskách našel Všeliský rychtář a ujal se ho za svého. Ode dne, kdy udržel zbraň chtěl potírat špínu, která sužuje prostý lid. Byl jedním z prvních, kdož se hlásili ke službě v královské stráži.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Alespoň základní zbroj, helma a varkoč"
            },
            {
                "id": "kralovska-straz-kralovsky-speh-frantisek-kutnohorsky",
                "nazev": "Královský Špeh František Kutnohorský",
                "kratce": "Královský špeh, pro kterého je výměna paláců za lesní slámu krutým procitnutím.",
                "popis": "Studia na pražské univerzitě, která následovala práce jako špeh v zahraničí ho mohly připravit na prácičku od krále. Pobyt v lese se stal něčím mnohem náročnějším než původně čekal. Přeci jen vyměnit hostince a palácové komnaty za slámu a listí nebývá změnou k lepšímu.",
                "schopnosti": "Křesťanství, Čtení, Léčení 1",
                "vybaveni": "Nenápadné oblečení, skrytá dýka"
            },
            {
                "id": "kralovska-straz-rytir-rathor",
                "nazev": "Rytíř Rathoř",
                "kratce": "Ambiciózní strážce králova bratrance, prahnoucí po rychlém kariérním postupu.",
                "popis": "Mladý šlechtic z vedlejší větve Lobkovického rodu, který pracuje ve službách Vojtěcha ze Smiřic. Je jedním z rytířů pod přímým velením králova bratrance. Se službou královské rodině si slibuje lepší kariérní postup. Les a pobyt v něm vnímá jako nutnou oběť a s loupežníky si nehodlá brát servítky.",
                "schopnosti": "Čtení",
                "vybaveni": "Zbroj hodná šlechtice"
            },
            {
                "id": "kralovska-straz-rytir-jan-ditrichstejn",
                "nazev": "Rytíř Jan Ditrichštejn",
                "kratce": "Dědic, který si myslel, že služba u místodržícího bude bezpečná, dokud ho neposlali do Hvozdu.",
                "popis": "Je dědicem rodových majetků, ovšem jeho otec se do hrobu zdaleka nechystá. Mladý šlechtic se dal do služby králova místodržícího, neb očekával, že to bude bezpečné. Nyní ho ale čeká mnohem náročnější úkol - udržet svého pána v bezpečí v lese prolezlém lapky.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Zbroj hodná šlechtice"
            },
            {
                "id": "kralovska-straz-pacholek-istvan",
                "nazev": "Pacholek Ištván",
                "kratce": "Osobní pacholek bratrance krále, který doufal v poklidný život na zámku.",
                "popis": "Několik let pracoval jako pacholek a podkoní na zámku Hrubá skála a věřil že jeho život bude klidný a vzdálený od panských sporů, stejně jako život jeho otce. Nemohl se však mýlit více a když si ho pro jeho pečlivost po svém zotavení vybral bratranec krále jako svého osobního pacholka. Ištván nevěda, že jeho příští štací nebude hrad nýbrž les se z nové pozice příliš dlouho neradoval.",
                "schopnosti": "Léčení 1",
                "vybaveni": "Běžné dobové vybavení"
            },
            {
                "id": "kralovska-straz-komornik-marquard-plamen",
                "nazev": "Komorník Marquard Plamen",
                "kratce": "Ambiciózní učenec a komorník králova bratrance, který odmítl církevní kariéru.",
                "popis": "Jakožto šestý syn nižšího šlechtického rodu byl v mládí poslán do učení a jeho otec očekával, že jednoho dne z něho bude kněz či důležitý biskup. Marquard však měl jiné plány a především ambice. Jakožto učenec se tak postupně propracovával ke dvoru. Nakonec se mu podařilo získat přízeň králova bratrance a stal se jeho komorníkem.",
                "schopnosti": "Čtení, Křesťanství",
                "vybaveni": "Oblečení hodné dvora"
            },
            {
                "id": "kralovska-straz-panos-petr-z-lobkowitz",
                "nazev": "Panoš Petr z Lobkowitz",
                "kratce": "Mladý potomek vznešeného rodu, odhodlaný plnit příkazy svého pána.",
                "popis": "Jako potomek Lobkowitzkého rodu se má mnoho co učit. Ve službě rodu Smiřických je sice krátce, ale již začal chápat tíhu takto vysokého postavení u dvora. Je připraven splnit sebetěžší úkoly, které pro něj jeho Pán bude mít a lapků se nebojí, neboť jako potenciální nástupce rodu musí být připraven na všechna příkoří, které panský život nabízí.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Oblečení hodné dvora"
            },
            {
                "id": "kralovska-straz-apatykar-jaromir-klemr",
                "nazev": "Apatykář Jaromír Klemr",
                "kratce": "Osobní apatykář Vojtěcha Smiřického s bohatou praxí i zdrženlivým postojem k lesu.",
                "popis": "Osobním apatykářem Vojtěcha Smiřického je již patnáct let, ale poslední rok by vydal za všechny před tím. Nejenže se staral o svého pána po zranění v Polsku, ale ještě k tomu se s ním trmácel do lesa, který sužují lapkové. Z pobytu v lese velkou radost nemá, ale jak praví staré přísloví: Kam vítr, tam plášť. A tak doufá, že v lese svá univerzitní studia a lékárnickou praxi dobře využije.",
                "schopnosti": "Čtení, Lékařství 2, Alchymie",
                "vybaveni": "Oblečení hodné dvora"
            }
        ]
    },
    {
        "id": "nocni-stiny",
        "nazev": "Noční Stíny",
        "popis": "Nejstarší a nejobávanější loupežnická banda. Vládnou lesu z temnoty.",
        "obrazek": "img/les/nocni-stiny.webp",
        "citat": "„Noc je naším pláštěm a les naším královstvím.“",
        "pribeh": "Nejstarší a nejmocnější loupežnická banda, operující převážně pod rouškou noci. Její současný vůdce, Zikmund z Hohensteinu, získal svůj titul chladnokrevnou pomstou a vraždou předchůdce Nikolaje. Svůj trůn teď drží nesmlouvavou a krutou rukou.",
        "postavy": [
            {
                "id": "nocni-stiny-hrabe-zikmund-ii-z-hochensteinu",
                "nazev": "Hrabě Zikmund II. z Hochensteinu",
                "kratce": "Zhrzený šlechtic a současný nemilosrdný vůdce Nočních Stínů, dychtící po pomstě.",
                "popis": "Jakožto syn poměrně úspěšného vojevůdce ve službách starého krále si v mládí se svou budoucností nikdy nedělal hlavu. Jeho rod sice byl velmi vzdálenou větví rodu Thun-Hohensteinů, ale dokud do jejich panství tekly stříbrné groše z královské pokladny, Hochensteinové se nemuseli obávat nedostatku ani starých rodů. Jeho otec Zikmund se vypracoval z pouhého rytíře na Hraběte a tento titul předal se svou smrtí svému jedinému synovi titul panství a slušnou sumu královských grošů. Jako mladý a ambiciózní šlechtic část majetků investoval a část užil jako věno a vzal si dceru knížete Ferdinand Josef z Ditrichštejna. Ten mu sice svou dceru nechtěl dát, ale když Zikmund předložil věno ve značné výši, v kraji se povídalo že až dvakrát tolik co nabídl jiný šlechtic, kníže povolil. Mladý hrabě se oženil se s ní v kostele svatého Jakuba Většího v Jičíně a tak pojal šlechtičnu Anežku z Ditrichštejna za svou choť. Manželství to bylo krásné a pro jejich lásku ve vyšší šlechtě značně neobvyklé. Nechal tak pro ni postavit letohrádek Rosenburg. Bohužel brzy na to přišla válka o Slezsko a Zikmund cítící potřebu dostát odkazu svého otce, povolal vojáky a vydal se do slezska. Jeho žena Anežka mezitím spravovala majetek a úročila investice, které hrabě udělal. Když Zikmundovi na frontu přišla zpráva, že čeká potomka, mladý hrabě bezodkladně předal své vojáky pod velení příbuzného Oldřicha Hohensteina a vydal se domů. Následně se se svou chotí vydal na letohrádek, kde hodlali strávit dobu do Anežčina početí. Bohužel však pro svou cestu zvolili trasu, která lehce protínala les kde Noční stín Nikolaj potřeboval upevnit svou moc. Cestou Zikmund spatřil bílého Jelena, kterého se rozhodl ulovit. Nechal tak svou ženu s osobní gardou a vydal se na osamělý lov. Jelen se mu ztratil v lese, a když dohnal kočár ve kterém byla jeho choť, jeho život byl rázem v troskách. Za jeho nepřítomnosti byla celá jeho družina zmasakrována a svou ženu našel v kaluži krve s mečem stále v jejím břiše. Její chladnoucí ruka svírala stříbrný křížek a Zikmund se rozhodl pro tu nejkrutější pomstu. Zůstal v lese a po několika dnech plánování najal dva žoldáky a v nestřežený moment zabil Nikolajovu čarodějku a nedlouho na to i Nikolaje samotného.",
                "schopnosti": "Administrátor / NPC",
                "vybaveni": "Šlechtický oděv, Vůdcovský meč"
            },
            {
                "id": "nocni-stiny-alchymista-volvivaldi",
                "nazev": "Alchymista Volvivaldi",
                "kratce": "Mistr alchymie, který unikl mučidlům inkvizice a přidal se ke zbojníkům v touze po pomstě.",
                "popis": "Býval nadějným učencem a mistrem okultních věd. Vyvinul smrtící jedy a když pražskou univerzitu napadli dominikáni, Volvivaldi uprchl a zanechal za sebou mrtvé žalářníky. Zde ve Hvozdu nalezl u Nočních Stínů jak bezpečí, tak prostor pro pokračování svých šílených pokusů.",
                "schopnosti": "Alchymie 3, Léčení",
                "vybaveni": "Zkumavky, jedy a staré róby"
            },
            {
                "id": "nocni-stiny-1-dustojnik-ulrich-z-hradce",
                "nazev": "1. důstojník Ulrich z Hradce",
                "kratce": "Kulhající žoldnéř a voják, který přežil masakr své karavany.",
                "popis": "Bývalý voják. Po utržení vážného zranění nohy v Uhrách se rozhodl pro pohodlnější zaměstnání jako žoldnéř. S jedním obchodníkem přijel do loupežnického lesa. Obchodník se z lesa už nikdy nedostal a raněný Ulrich se s krví na rukou dostal do hospody. Nyní pracuje pro hraběte hledajícího pomstu.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Alespoň základní zbroj"
            },
            {
                "id": "nocni-stiny-2-dustojnik-lukas-cernin",
                "nazev": "2. důstojník Lukáš Černín",
                "kratce": "Potomek prohusitského rodu, který přišel o koně a našel útočiště u Stínů.",
                "popis": "Ztracený potomek prohusitského rodu. Nechával se najmout na všelijaké raubiterské práce. Na cestě z Němec jeho koně zabila šipka a zjistil, že les je plný loupežníků. Proto příliš neváhal, když mu hrabě nabídl práci.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Alespoň základní zbroj"
            },
            {
                "id": "nocni-stiny-kuchar-ondra",
                "nazev": "Kuchař Ondra",
                "kratce": "Kuchař, kterého před smrtí z rukou lapků zachránilo jen jeho kulinářské umění.",
                "popis": "Už jako chlapec miloval vůni od pece. Jeden pán ho vzal s sebou do cizích krajin, ale když projížděli lesem, Noční stíny zabili všechny až na něj. Nebýt tak dobrý kuchař, dávno by po tomto světě nekráčel.",
                "schopnosti": "Vaření, Křesťanství",
                "vybaveni": "Zástěra"
            },
            {
                "id": "nocni-stiny-kuchar-neklan",
                "nazev": "Kuchař Neklan",
                "kratce": "Vyučený řezník, který přesedlal z porcování dobytka na loupežnické řemeslo.",
                "popis": "Když se vyučil na řezníka po svém otci, nečekal, že se stane kuchařem loupežnické tlupy. Utíkal za lepším a skončil v lese, kde se rval o své místo. A vzhledem k tomu, že od porážení dobytka nemá loupežnická činnost daleko, šlo to ruku v ruce.",
                "schopnosti": "Vaření",
                "vybaveni": "Alespoň základní zbroj"
            },
            {
                "id": "nocni-stiny-felcar-kresomysl",
                "nazev": "Felčar Křesomysl",
                "kratce": "Doktor z Prahy, který unikl mučidlům inkvizice a schoval se mezi lapky.",
                "popis": "Po létech strávených jako doktor v Praze během moru si chtěl odpočinout, ale byl zatčen. Než ho natáhli na mučidla, utekl díky zmatku. Mezi uprchlíky byl člen nočních stínů, který ho dovedl do lesa.",
                "schopnosti": "Léčitelství 2",
                "vybaveni": "Doktorská brašna"
            },
            {
                "id": "nocni-stiny-zbojnik-filip-rybak",
                "nazev": "Zbojník Filip rybák",
                "kratce": "Bývalý rybář a zlodějíček, který se před spravedlností ukryl do lesů.",
                "popis": "Rybaření je fajn, ale osud ho zavedl jinam, když jako mladý ukradl zlatý kříž a byl hledaný. Schoval se do lesa, kde poznal formující se Stíny. Přidal se k nim a protože nikdy nemířil moc vysoko, žije dodnes.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Rybářská síť"
            },
            {
                "id": "nocni-stiny-zbojnik-kamil-ponocny",
                "nazev": "Zbojník Kamil ponocný",
                "kratce": "Hradní strážný, který se vydal hledat lesní poklad, ale našel Stíny.",
                "popis": "Byl členem hradní stráže na Troskách, ovšem když starý pán zemřel, vydal se do světa. Doslechl se o legendě o pokladu v lese a vydal se tam. Přidat se k nočním stínům byla s jeho schopnostmi maličkost.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Meč, velký klobouk"
            },
            {
                "id": "nocni-stiny-zbojnik-hanzl-sipka",
                "nazev": "Zbojník Hanzl šipka",
                "kratce": "Nejobávanější ostrostřelec Stínů s kuší, která prorazí i rytířskou zbroj.",
                "popis": "V lese v podstatě vyrostl a učil se střelbě. Když se mu pod ruce dostala kuše schopná prorazit zbroj, neváhal na ni přesedlat. Členem stínů je celý život a dobře se zná i se samotným Nikolajem.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Kuše a šipky"
            },
            {
                "id": "nocni-stiny-zbojnik-bohdan",
                "nazev": "Zbojník Bohdan",
                "kratce": "Chudý šlechtic, který dal přednost drancování a zná se s vůdcem Stínů.",
                "popis": "Bohdan, byť rytířského původu, mnoho ctností neměl. Drancoval a škodil. Znal se s Nikolajem a když na něj koruna vypsala odměnu, neváhal a vydal se do lesa za svým známým.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Meč, alespoň základní zbroj"
            },
            {
                "id": "nocni-stiny-zbojnice-svatava",
                "nazev": "Zbojnice Svatava",
                "kratce": "Bývalá jeptiška, která utekla z kláštera a raději zvolila svobodu s mečem v ruce.",
                "popis": "Měla se stát řádovou sestrou, ale klášter nenáviděla a utekla. Toulala se lesy. Když odcházela z hořícího stavení, nevěděla kam půjde, ale věděla, že už se nenechá připravit o svou svobodu.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Sekyra"
            },
            {
                "id": "nocni-stiny-zbojnice-cernice",
                "nazev": "Zbojnice Černice",
                "kratce": "Přeživší z vyvražděné karavany, z otrokyně vyrostla v plnohodnotnou loupežnici.",
                "popis": "Ještě před největším rozmachem loupežníků zde projížděla s karavanou. Loupežníci karavanu pobili a ona strávila mládí v podstatě jako otrokyně Stínů. Nyní je plnohodnotnou loupežnicí.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Rudý plášť"
            },
            {
                "id": "nocni-stiny-spehyrka-vratislava",
                "nazev": "Špehýrka Vratislava",
                "kratce": "Zlodějka a tuláčka, která po dlouhém okrádání usedlíků našla v lese sobě rovné.",
                "popis": "Jako malá utekla ze své rodné vsi před armádou. Putovala po statcích, pracovala a kradla. Když začalo být horko, držela se nízko, dokud se nedostala do lesa, kde našla sobě rovné.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Nenápadný oděv, dýka"
            },
            {
                "id": "nocni-stiny-spehyrka-drahomira",
                "nazev": "Špehýrka Drahomíra",
                "kratce": "Dítě lesa a rozená vražedkyně s výbušnou, leč smrtelně nenápadnou náturou.",
                "popis": "V lese se narodila. Její rodiče byli lapkové. První krádež provedla v osmi, první mord v jedenácti. Nechvalně známá pro výbušnou náturu, se kterou umí být ale i smrtelně nenápadná.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Dlouhý tesák, velký klobouk"
            },
            {
                "id": "nocni-stiny-speh-mirvald",
                "nazev": "Špeh Mirvald",
                "kratce": "Spolehlivý chlap z jičínských slumů, fanaticky loajální svému vůdci.",
                "popis": "Spolehlivý chlap z jičínských slumů, který vždycky stál a bude stát za svým vůdcem. Nezalekne se před sebevětším ostřím a svou loajalitu dokázal už nesčetněkrát.",
                "schopnosti": "Žádné speciální",
                "vybaveni": "Běžné zbraně lapky"
            },
            {
                "id": "nocni-stiny-speh-svatopluk-uhor",
                "nazev": "Špeh Svatopluk Úhor",
                "kratce": "Kutnohorský špeh, který uprchl před zkorumpovanou radou a nenávidí úřady.",
                "popis": "Pracoval jako špeh pro radní v Kutné Hoře. Když odhalil korupci, radní se ho snažili zabít. Svatopluk utekl do lesa, na který je i král krátký. Zde se pro nenávist k úřadům stal důležitým členem.",
                "schopnosti": "Čtení",
                "vybaveni": "Skryté zbraně"
            },
            {
                "id": "nocni-stiny-zved-cestmir",
                "nazev": "Zvěd Čestmír",
                "kratce": "Vůdce jičínské zlodějské bandy, který s vidinou pohádkového pokladu uprchl před královským zatykačem do hvozdu.",
                "popis": "Jako skoro každý mládenec, který vyrostl ve měste bez rodiny se brzy naučil krást. Natož pak ve městě velkém a bohatém jako je Jičín. Složil tak menší skupinu jemu podobných, se kterými se nebáli okrádat měšťany, cechy i samotné šlechtice ve městě. Stali se tak notoricky nebezpečnou skupinou, že král sám podepsal zatykač na něj i všechny členy jeho skupiny. Když se smyčka začala stahovat, museli utéct dřív, než někdo začne mluvit. Ještě předtím se doslechli o lese, ve kterém je ukryt pohádkový poklad, se kterým by neměli problém se ukrýt za hranicemi.",
                "schopnosti": "Nenápadnost",
                "vybaveni": "Skryté zbraně, zlodějské náčiní"
            },
            {
                "id": "nocni-stiny-speh-vojcek",
                "nazev": "Špeh Vojcek",
                "kratce": "Zběhlý synek bohatého obchodníka a mozek Čestmírovy zlodějské bandy s výbornou znalostí vyšší společnosti.",
                "popis": "Je dalším původním členem Čestmírovi bandy a narozdíl od ostatních nepocházel z mrzkých poměrů. Údajně synek jednoho z městských obchodníků se místo učení a cestování s otcem rozhodl pro kariéru zločince. Společně s Čestmírem tak zosnovali několik plánů k okrádání vyšší společnosti, do které Vojcek perfektně viděl.",
                "schopnosti": "Čtení",
                "vybaveni": "Nenápadný oděv"
            }
        ]
    },
    {
        "id": "babin-lands",
        "nazev": "Babin Lands",
        "popis": "Bohatým berou a... darebáci pod vedením slavného Babina Úda.",
        "obrazek": "img/les/babin-lands.webp",
        "citat": "„Bohatým beru a na chudý seru...“",
        "pribeh": "Darebáci, kteří pevně drží při sobě pod vedením proslulého Babina Úda. S měšcem plným zlata po úspěšném únosu se vrátili do lesa, aby jej přijali za svůj domov a osvobodili ho od temnoty svých rivalů – Nočních Stínů.",
        "postavy": [
            {
                "id": "babin-lands-babin-ud",
                "nazev": "Babin Úd",
                "kratce": "Pravděpodobně jeden z nejznámějších loupežníků v lese. Otec a vůdce darebáků z Babin Lands.",
                "popis": "Se slovy „Bohatým beru a na chudý seru“ je znám ve více koutech království. Zosnoval únos tehdejšího Nočního Stína a s měšcem plným zlata se vrátil do lesa, aby jej přijali za svůj domov a osvobodili ho od temnoty svých rivalů – Nočních Stínů.",
                "schopnosti": "Administrátor / NPC",
                "vybaveni": "Vybavení vůdce"
            },
            {
                "id": "babin-lands-zbojnik-albert-z-vrchoviny",
                "nazev": "Zbojník Albert z Vrchoviny",
                "kratce": "Kovářský syn z vypálené vsi, jehož řemeslo se zbojníkům náramně hodí.",
                "popis": "Syn kováře. Po návratu z učení zjistil, že jeho rodná víska byla vypálena. Toulal se, až došel do lesa k ohni zbojníků. Člověk co umí pracovat s ocelí se jim náramně hodil.",
                "schopnosti": "Kovářství",
                "vybaveni": "Kovářská zástěra"
            },
            {
                "id": "babin-lands-zbojnik-bivoj",
                "nazev": "Zbojník Bivoj",
                "kratce": "Obrovitý silák, kterého zachránil z šibenice samotný Babin Úd.",
                "popis": "Kluk jako hora, ve čtrnácti trhal stromy i s kořeny. Lidé se ho báli a vyhnali ho. Pokusil se o krádež, ale chytili ho. Ve vězení strhl dvě šibenice, než ho zachránil Babin Úd. Od té doby mu slouží.",
                "schopnosti": "Boj",
                "vybaveni": "Těžká dvouruční zbraň nebo klacek"
            },
            {
                "id": "babin-lands-bratr-majkl",
                "nazev": "Bratr Majkl",
                "kratce": "Bývalý mnich a znalec vaření medoviny, ze kterého Babin Úd udělal svého věrného společníka.",
                "popis": "Už se přesně neví z jakého řádu pocházel. Pravděpodobně to byl sirotek nalezený nějakým menším mnišským řádem. Tam se učil vaření medoviny a vína, se kterým šla ruku v ruce degustace. Občas tak vozil oba lahodné moky blízkým řádům. A při jedné z takových cest ho přepadl loupežník Babin Úd, který opilého mnicha přesvědčil, aby zavezl alkohol na jím obsazenou pevnost. Tam se spřátelili a od té doby to táhnou spolu.",
                "schopnosti": "Vaření alkoholu",
                "vybaveni": "Kutna, palice"
            },
            {
                "id": "babin-lands-zbojnik-velkej-janek",
                "nazev": "Zbojník Velkej Janek",
                "kratce": "Znuděný rolnický chlapec, který si získal důvěru zbojníků tím, že pro ně naplánoval vykradení rychtářova domu.",
                "popis": "Janek vyrostl jako rolnický chlapec na vsi, pro kterého byl život dlouho stejný a byť práce na poli byla těžká, spokojený s ní nebyl. Když tak v kraji začal řádit Babin Úd a jeho zbojníci, mladej Honza neváhal a rozhodl se z domova utéct a k nechvalně proslulé bandě se přidat. Sice je pár dnů hledal, ale nakonec pár loupežníků našel. Ti ho z prvu měli za zvěda, ale když jim řekl o bohatství, které má tamní rychtář ukryté pod podlahou, a oni skutečně provedli vloupání, začali mu konečně věřit.",
                "schopnosti": "Boj",
                "vybaveni": "Zemědělské náčiní nebo sekyra"
            }
        ]
    },
    {
        "id": "inkvizice",
        "nazev": "Inkvizice",
        "popis": "Pověřeni církví očistit hvozd ohněm od kacířů a temných živlů.",
        "obrazek": "img/les/inkvizice.webp",
        "citat": "„Oheň očistí tento les od hříchu.“",
        "pribeh": "Zástupci Dominikánského řádu vyslaní samotným králem a arcibiskupem. Nejobávanější inkvizitor Otec Sangvinius se svým osobním strážcem Guldou hodlají v lese nekompromisně vymýtit veškeré kacířství a zrádce pravé víry.",
        "postavy": [
            {
                "id": "inkvizice-otec-sanguinius",
                "nazev": "Otec Sanguinius",
                "kratce": "Nekompromisní hlavní inkvizitor řádu pověřený potlačením kacířů a nepořádku ve hvozdu.",
                "popis": "Svatý otec a poslední syn pána z Rožmberka, který byl vyškolen přímo ve Vatikánu. Proslavil se tvrdými a nezlomnými metodami při potírání protestantské šlechty, z níž nejednoho pána poslal na popraviště. Nyní sestavil kárnou skupinu, s níž chce nastolit boží řád uprostřed loupežnického lesa.",
                "schopnosti": "Křesťanství, Čtení",
                "vybaveni": "Dominikánská róba, krucifix"
            },
            {
                "id": "inkvizice-strazce-gulda",
                "nazev": "Strážce Gulda",
                "kratce": "Zkušený šermíř řádu, který plní roli osobní stráže a výkonné moci Inkvizice.",
                "popis": "Jako sirotek zchudlého rytířského rodu se místo modliteb začal spíše ohánět mečem. Rychle vynikl ve španělské odnoži řádové stráže a stal se jedním z nejlepších. Co mu chybí v náboženské oddanosti, to dohání věrnou a nekompromisní ochranou otce Sanguinia v boji.",
                "schopnosti": "Boj, Křesťanství",
                "vybaveni": "Zbroj, Inkviziční meč"
            },
            {
                "id": "inkvizice-vrchni-kat-vincent",
                "nazev": "Vrchní kat Vincent",
                "kratce": "Syn pražského kata, který neváhá ke zpovědi kacířů použít tvrdé donucovací metody.",
                "popis": "Syn pražského kata. Dobře zná praktiky pro získání přiznání od zločinců. Inkvizitoři z dominikánského řádu si ho všimli a vybrali ho pro jeho efektivitu. Bere to jako šanci udělat si jméno.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Katovský meč nebo sekyra, katovská kápě"
            },
            {
                "id": "inkvizice-ucednik-inkvizitor-ferdinand",
                "nazev": "Učedník Inkvizitor Ferdinand",
                "kratce": "Mladý dominikánský učedník, nečekaně povolán na kárnou výpravu do Hvozdu.",
                "popis": "Od mala připravován na život v klášteře. Vybrán do inkvizičního učení a předvolán samotným otcem Sanguiniem na kárnou výpravu přímo do proklatého Hvozdu.",
                "schopnosti": "Křesťanství, Čtení",
                "vybaveni": "Černobílá kutna"
            }
        ]
    },
    {
        "id": "vranovsti-rytiri",
        "nazev": "Vranovští Rytíři",
        "popis": "Zrádní a brutální šlechtici spřádající temné plány proti koruně.",
        "obrazek": "img/les/vranovsti-rytiri.webp",
        "citat": "„Naše pomsta bude strašlivá a krvavá.“",
        "pribeh": "Nová a nebývale krutá skupina loupeživých rytířů. Svržený pán z Vranova se po útěku ze svého panství uchýlil do lesa. Za pomoci exkomunikovaného kněze tam spřádá temné plány na převrat a krvavou pomstu samotnému králi.",
        "postavy": [
            {
                "id": "vranovsti-rytiri-pan-z-vranova",
                "nazev": "Pán z Vranova",
                "kratce": "Svržený, brutální vládce vlastního léna, dychtící po krvavé pomstě proti celému království.",
                "popis": "Když ztratil rodiče v mladém věku, jeho šílený poručník v něm vypěstoval násilné sklony a alkoholismus. Následná hrůzovláda mu vynesla žalář od okolní šlechty, odkud byl však uprchlíky z vlastních řad vysvobozen. Nyní se ukrývá v lese a hodlá korunu srazit na kolena pomocí těch nejbrutálnějších metod.",
                "schopnosti": "Boj, Velitelství",
                "vybaveni": "Těžká panská výzbroj"
            },
            {
                "id": "vranovsti-rytiri-temny-knez-pravoslav",
                "nazev": "Temný Kněz Pravoslav",
                "kratce": "Exkomunikovaný kněz praktikující temné mše, pravá ruka vranovského pána.",
                "popis": "Poté, co v kobkách kostela nalezl prastarou knihu plnou černé magie a ztratil víru v boha, pokusil se odsloužit černou mši. Byl uvržen do žaláře k Vranovskému pánovi, se kterým od útěku do lesů začal plánovat pád celé dosavadní moci a vzestup temnoty.",
                "schopnosti": "Křesťanství (Temné rituály)",
                "vybaveni": "Černá kápě, okultní kniha"
            },
            {
                "id": "vranovsti-rytiri-rytir-havel",
                "nazev": "Rytíř Havel",
                "kratce": "Brutální rytíř a věrný osvoboditel vranovského pána ze žaláře.",
                "popis": "Jeden z věrných vranovského pána, který ho dostal ze žaláře. Již předtím s ním terorizoval obyvatelstvo. Neváhá provést skutky sebehorší na povel svého pána.",
                "schopnosti": "Boj",
                "vybaveni": "Alespoň základní zbroj, helma a varkoč"
            },
            {
                "id": "vranovsti-rytiri-rytir-lubor",
                "nazev": "Rytíř Lubor",
                "kratce": "Rytíř, který pro záchranu svého pána chladnokrevně zabil vlastního bratra.",
                "popis": "Zaplatil při osvobozování pána cenu nejvyšší - musel zabít vlastního bratra, který stál na straně zákona. Svůj kacířský osud přijal a doufá, že si koupí lepší místo v pekle.",
                "schopnosti": "Boj",
                "vybaveni": "Alespoň základní zbroj, helma, halapartna"
            },
            {
                "id": "vranovsti-rytiri-rytir-pavel",
                "nazev": "Rytíř Pavel",
                "kratce": "Zvrácený šlechtic a žhář, který svým šílenství přivolal pád panství.",
                "popis": "Nejmladší ze skupiny, ale nejvíc zvrácený. Jeho otec ho poslal na Vranov, aby mu vštípili chování. Bohužel tam narazil na poručníka, který jeho šílenství jen podpořil. Zapálil domy a přivolal pád panství.",
                "schopnosti": "Boj",
                "vybaveni": "Alespoň základní zbroj, helma, palcát/řemdih"
            }
        ]
    },
    {
        "id": "hospoda",
        "nazev": "Hospoda na Mýtince",
        "popis": "Jediný bezpečný přístav, kde cinkají groše hlasitěji než zbraně.",
        "obrazek": "img/les/hospoda.webp",
        "citat": "„Kšeft je svatej, ať už platíš čímkoliv.“",
        "pribeh": "Jediné místo, kde i stíny zbraní trochu pohasnou. Podnikavý Václav Trnka udržuje tento bezpečný přístav v chodu, ať už se u stolu sejdou lapkové nebo Královská stráž. Zlaťáky tu cinkají ze všeho nejhlasitěji.",
        "postavy": [
            {
                "id": "hospoda-vaclav-trnka",
                "nazev": "Václav Trnka",
                "kratce": "Podnikavý majitel hospody, který razí heslo: „Kšeft je svatej“.",
                "popis": "Poté, co získal životní zkušenosti, ale i přišel o oko ve svaté zemi, zdědil po svém otci zapadlou hospodu v lese. Započal nutné opravy a hospodu začal rozšiřovat. Byť si s loupežníky dlouho dobře rozuměl, příchod královské stráže ho donutil hrát obě strany mince, jelikož žádné zlato nesmrdí a královo cinká opravdu nahlas.",
                "schopnosti": "Administrátor / NPC",
                "vybaveni": "Hospodská zástěra, skrytá zbraň"
            },
            {
                "id": "hospoda-kartarka",
                "nazev": "Kartářka",
                "kratce": "Věštkyně ukrývající se před hněvem Inkvizice v bezpečném přístavu hospody.",
                "popis": "Utekla z města před inkvizicí, která potírá lidi s pochybnými schopnostmi. Skrývá se v hospodě, kde ji hospodský nechal přebývat. Nabízí hostům své věštby a služby.",
                "schopnosti": "Věštění",
                "vybaveni": "Tarotové karty, amulety"
            },
            {
                "id": "hospoda-vyhazovac-nezamysl-smolar",
                "nazev": "Vyhazovač Nezamysl (smolař)",
                "kratce": "Přeživší loupežník a věčný smolař, co zakotvil jako hospodský vyhazovač.",
                "popis": "Syn mlynáře, bez groše se přidal k loupežníkům na severu. Byli dopadeni, on unikl s kořistí a tři dny bloudil lesem. Polomrtvý došel k hospodě, kde se ujal role vyhazovače.",
                "schopnosti": "Křesťanství",
                "vybaveni": "Hulák a těžké pěsti"
            },
            {
                "id": "hospoda-baba-k-ruce",
                "nazev": "Baba k ruce",
                "kratce": "Kuchařka a pravá ruka Václava Trnky, která našla v hospodě azyl po útěku ze zajetí.",
                "popis": "Dlouhá léta se toulala českými kraji, až ji větry války zaváli do loupežnického lesa. Shodou náhod jela s karavanou, která byla tehdy přepadena. Spolu s dalšími byla lapena Nočními stíny, od kterých ale utekla a nalezla azyl v hospodě. Trnka ji zde zaměstnal, než se bude moct postavit na vlastní nohy, ona nakonec zůstala. Ukázala se schopnou kuchařkou a schopnou i v dalších ohledech. Stala se tak rovným spolupracovníkem hospodského.",
                "schopnosti": "Léčení 1, Alchymie 1, Vaření",
                "vybaveni": "Běžné dobové oblečení"
            },
            {
                "id": "hospoda-zbrojnos-mecislav",
                "nazev": "Zbrojnoš Mečislav",
                "kratce": "Bývalý městský gardista z Jičína, který se místo hledání Boha ve svaté zemi spřátelil s hospodským.",
                "popis": "Vyrostl v Jičíně na jeho vzestupu a jako jeden z mnoha synů bohatého obchodníka byl naverbován do městské gardy. Tam strávil několik let, ale nebylo to pro něj. Vydal se tak do svaté země, aby našel boha, ale místo něj se seznámil s Václavem Trnkou. Později se tam rozdělili, ale po návratu do Čech se vydal do hospody, o které mu Trnka vyprávěl. Tam ze začátku chvíli pobyl, ale pak se místo návratu do města rozhodl zůstat.",
                "schopnosti": "Čtení",
                "vybaveni": "Zbrojnošské vybavení"
            }
        ]
    },
    {
        "id": "les",
        "nazev": "Les a nezávislí",
        "popis": "Samotáři, blázni i zkušení lovci. Nezávislí obyvatelé Hvozdu.",
        "obrazek": "img/les/les.webp",
        "citat": "",
        "pribeh": "",
        "postavy": [
            {
                "id": "les-baba-korenarka",
                "nazev": "Bába kořenářka",
                "kratce": "Nejstarší a nejzáhadnější obyvatelka lesa ušetřená veškerých šarvátek.",
                "popis": "V lese není nikdo, kdo by si pamatoval dobu, kdy by tady nebyla. Většina frakcí se jí bojí, mnozí jsou jí ale dlužni za to, že jim na podlaze její chýše zachránila krvácením vyhasínající život. Loupežníci ji s ohledem i na obavy nechávají napokoji a ona s klidem léčí ty, kdo u jejích dveří zažádají o záchranu.",
                "schopnosti": "Léčitelství, Bylinkářství",
                "vybaveni": "Košík s bylinami, dlouhá hůl"
            },
            {
                "id": "les-truhlar-kulda",
                "nazev": "Truhlář Kulda",
                "kratce": "Králem najatý a spokojený řemeslník, těžící z potřeby obou stran po pevném dřevu.",
                "popis": "Původně ho na místo povolal králův bratranec, aby se postaral o vybavení střežených táborů. Zakázek začalo přibývat raketovým tempem a brzy dodával dřevo a stoly i k rekonstrukci samotné hospody na Mýtince. Venkovský vzduch mu dělá dobře a jeho kapsy se slušně plní královským žoldem.",
                "schopnosti": "Kovářství (Dřevařství)",
                "vybaveni": "Sekyra, truhlářské náčiní"
            },
            {
                "id": "les-lovec-medvedu-neklan",
                "nazev": "Lovec medvědů Neklan",
                "kratce": "Zkušený lovec medvědů, který se tak trochu zapomněl v hospodě u lesa.",
                "popis": "Léta se učil lovu od otce. Po úspěšných lovech v Uhrách se vracel s plným měšcem. Zastavil se v hospodě u lesa a zůstal tu déle, než původně čekal.",
                "schopnosti": "Lov, Nenápadnost",
                "vybaveni": "Pasti na medvědy, tesák"
            },
            {
                "id": "les-kejklir-honza",
                "nazev": "Kejklíř Honza",
                "kratce": "Kočovný bavič a kejklíř, co nešťastnou náhodou zabloudil rovnou mezi lapky.",
                "popis": "Kočovný bavič, hraje na loutnu, plive oheň. Cestoval za německým kupcem, ale ztratil se a skončil v loupežnickém lese. Až v hospodě zjistil, do jakého průšvihu vlastně vlezl.",
                "schopnosti": "Smlouvání",
                "vybaveni": "Loutna, rolničky"
            },
            {
                "id": "les-standa-hlupak",
                "nazev": "Standa Hlupák",
                "kratce": "Věčně vysmátý hlupák, který vyrazil do světa s rancem buchet a flaškou.",
                "popis": "Vyrazil zpoza pece do světa. Máma mu dala buchty, táta kořalku. Viděl spoustu divných věcí, armády, obří řeky i věštce. Nyní s dobrou náladou zabloudil přímo do Hvozdu.",
                "schopnosti": "Štěstí blázna",
                "vybaveni": "Ranec buchet, lahev pálenky"
            },
            {
                "id": "les-vojensky-doktor-ambroz",
                "nazev": "Vojenský Doktor Ambrož",
                "kratce": "Vyhořelý vojenský felčar hledající klid, ale uvízlý na území loupežníků.",
                "popis": "Léčil raněné vojáky v Uhrách. Množství krve a uťatých končetin ho vyhnalo zpět do Čech na odpočinek. Netušil, že jeho cesta vede přímo přes území lapků. Čeká v hospodě, až se situace uklidní.",
                "schopnosti": "Léčení 2, Čtení",
                "vybaveni": "Chirurgické nástroje, obvazy"
            }
        ]
    }
];

// Legendy, které se zobrazí vždy (k nim se přidají schválené legendy od hráčů)
export const LEGENDY = [
    {
        "nazev": "Zvon z utopené vsi",
        "text": "Mnoho let předtím, než lesem začali táhnout vojáci a lapkové, stála kdesi v jeho srdci malá osada dřevorubců. Během jediné podzimní noci se půda rozestoupila a celou vesnici i s jejím dřevěným kostelíkem pohltila slizká rašelina. Pytláci přísahají, že za mlžných nocí je z hloubi bažin stále slyšet duté zvonění..."
    },
    {
        "nazev": "Bledý jelen",
        "text": "Obrovský jelen s dokonale bílou srstí, jehož paroží připomíná spletenou korunu z mrtvého dřeva. Kdo na něj namíří zbraň, toho stihne kletba. Pokud ale lovec skloní zbraň a projeví zvířeti úctu, jelen ho dovede do bezpečí či ke zdroji čisté vody."
    },
    {
        "nazev": "Strom oběšenců",
        "text": "Kdesi na severním okraji lesa stojí osamocený, obrovský a zčernalý dub. V dobách morů na jeho větvích lidé věšeli ty, o kterých si mysleli, že nákazu přinesli. Kdo by do jeho kmene zaťal sekeru, nevyteče smůla, ale hustá, rudá tekutina připomínající krev."
    },
    {
        "nazev": "Šeptající strž",
        "text": "Kamenitá průrva nedaleko staré obchodní stezky. Z temnoty prý stoupá chladný průvan, který nese tiché šepoty. Strž napodobuje hlasy vašich ztracených blízkých a volá vaše jméno, aby vás zlákala k nebezpečnému okraji propasti."
    },
    {
        "nazev": "Mlha zapomnění",
        "text": "Občas se údolím převalí mlha neprůhledně hustá a stříbřitá, vonící po tlejícím sušeném kvítí. Kdo do ní vstoupí, nepocítí strach, nýbrž podivně sladký klid. Mlha si ale vybírá svou daň – z paměti vám navždy vymaže nějakou důležitou vzpomínku."
    }
];
