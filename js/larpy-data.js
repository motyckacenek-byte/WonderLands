// ==========================================
// LARPY – seznam světů a výchozí texty
// Obsah se upravuje v administraci (sekce LARPy) a ukládá do kolekce "larpy".
// Dokud admin nic nevyplní, ukazují se tyto výchozí texty.
// ==========================================

export const SVETY = [
    { id: "fantasy", nazevSveta: "Fantasy", stranka: "fantasy-akce.html" },
    { id: "postapo", nazevSveta: "Postapo", stranka: "postapo-akce.html" },
    { id: "cyberpunk", nazevSveta: "Cyberpunk", stranka: "cyberpunk-akce.html" },
    { id: "frost", nazevSveta: "Frostpunk", stranka: "frost-akce.html" },
    { id: "hospoda", nazevSveta: "Krčma", stranka: "hospoda-akce.html" },
    { id: "zlodej", nazevSveta: "Loupežnický les", stranka: "zlodej-akce.html" }
];

export const STAVY_LARPU = {
    pripravujeme: "Připravujeme",
    brzy: "Přihlašování brzy",
    otevreno: "Přihlašování otevřeno",
    plno: "Kapacita naplněna",
    probehlo: "Proběhlo"
};

export const OBTIZNOSTI = ["", "Pohodová", "Lehká", "Střední", "Náročná", "Extrémní"];
