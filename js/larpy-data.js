// ==========================================
// LARPY – seznam světů a výchozí texty
// frakce: true = svět má soubor js/svety/<id>.js s frakcemi a postavami (hráčský profil s výběrem postavy)
// Obsah se upravuje v administraci (sekce LARPy) a ukládá do kolekce "larpy".
// Dokud admin nic nevyplní, ukazují se tyto výchozí texty.
// ==========================================

export const SVETY = [
    { id: "fantasy", nazevSveta: "Fantasy", stranka: "fantasy-akce.html" },
    { id: "postapo", nazevSveta: "Postapo", stranka: "postapo-akce.html" },
    { id: "cyberpunk", nazevSveta: "Cyberpunk", stranka: "cyberpunk-akce.html" },
    { id: "frost", nazevSveta: "Frostpunk", stranka: "frost-akce.html" },
    { id: "hospoda", nazevSveta: "Krčma", stranka: "hospoda-akce.html" },
    { id: "zlodej", nazevSveta: "Loupežnický les", stranka: "zlodej-akce.html", frakce: true }
];

export const STAVY_LARPU = {
    pripravujeme: "Připravujeme",
    brzy: "Přihlašování brzy",
    otevreno: "Přihlašování otevřeno",
    plno: "Kapacita naplněna",
    probehlo: "Proběhlo"
};

export const OBTIZNOSTI = ["", "Pohodová", "Lehká", "Střední", "Náročná", "Extrémní"];

// Stav přihlášky hráče (mění admin)
export const STAVY_PRIHLASKY = {
    nova: { text: "Nová", barva: "#a855f7" },
    potvrzena: { text: "Potvrzená", barva: "#3b82f6" },
    zaplacena: { text: "Zaplacená", barva: "#22c55e" },
    zrusena: { text: "Zrušená", barva: "#ef4444" }
};

