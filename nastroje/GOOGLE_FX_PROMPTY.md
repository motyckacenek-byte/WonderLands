# KOBKA – podklady a prompty pro Google FX / Flow

Vygenerováno skriptem `node nastroje/kobka_google_fx.mjs` z dat hry (`js/kobka/kombinace.js`). Ručně neupravovat – upravte data a spusťte skript znovu.

## Jednotný styl

Vzor: **Šavle + Krvavý korál (ID 75)** – pohled z první osoby, ručně malované tahy, škrábance a opotřebení kovu i kůže, hluboké stínování, čistě na černém pozadí.

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark
```

## Jak generovat

1. Google Flow → obrázek, model **Nano Banana**, poměr **16:9**, 1 obrázek na prompt. Před každým promptem textové pole vymazat (Ctrl+A), jinak se prompty slijí.
2. Stáhnout jako `<zbraň>__<relikvie>.webp` (např. `savle__krvavy-koral.webp`).
3. Vyříznout pravou ruku: `python3 nastroje/kobka_vyrez_ruky.py savle__krvavy-koral.webp savle krvavy-koral` → `img/kobka/ruce/prava/savle/krvavy-koral.webp`.
4. Zapsat relikvii do `HOTOVO` v `js/kobka/kombinace.js` a znovu spustit tento skript (aktualizuje přehled).
5. Rukavice řádu: stejný postup, výsledek do `img/kobka/ruce/rady/<řád>/…` (dokud tam nic není, hra malované rukavice jen jemně obarví barvami řádu).

## Stav 247 kombinací

- **hotovo** (vlastní malba kombinace): 20
- **zaklad** (malovaná zbraň + záře relikvie ve hře): 132
- **chybi** (zbraň zatím bez malby, kreslí se stará ruka): 95

| Zbraň | ID | Základní malba | Hotové varianty |
|---|---|---|---|
| Dýka | 1–19 | ✅ | 19/19 |
| Krátký meč | 20–38 | ✅ | 0/19 |
| Rapír | 39–57 | ✅ | 0/19 |
| Šavle | 58–76 | ✅ | 1/19 |
| Dlouhý meč | 77–95 | ✅ | 0/19 |
| Sekera | 96–114 | ✅ | 0/19 |
| Palcát | 115–133 | ✅ | 0/19 |
| Kopí | 134–152 | ✅ | 0/19 |
| Obouruční meč | 153–171 | ❌ | 0/19 |
| Válečná sekera | 172–190 | ❌ | 0/19 |
| Válečné kladivo | 191–209 | ❌ | 0/19 |
| Řemdih | 210–228 | ❌ | 0/19 |
| Halapartna | 229–247 | ❌ | 0/19 |

## 1. Základní zbraně (levá ruka prázdná)

Tyhle mají přednost – bez nich se u zbraně kreslí stará jednoduchá ruka.

### Dýka – `prava/dyka/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Krátký meč – `prava/kratky-mec/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Rapír – `prava/rapir/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Šavle – `prava/savle/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Dlouhý meč – `prava/dlouhy-mec/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Sekera – `prava/sekera/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Palcát – `prava/palcat/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Kopí – `prava/kopi/prazdna.webp` ✅

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Obouruční meč – `prava/obourucni-mec/prazdna.webp` ❌

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Válečná sekera – `prava/valecna-sekera/prazdna.webp` ❌

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Válečné kladivo – `prava/kladivo/prazdna.webp` ❌

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řemdih – `prava/remdih/prazdna.webp` ❌

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Halapartna – `prava/halapartna/prazdna.webp` ❌

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

## 2. Všech 247 kombinací (ID 1–247)

### Dýka (1–19)

**ID 1 · Dýka + Fénixovo pírko** · `img/kobka/ruce/prava/dyka/zivot.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 2 · Dýka + Přesýpací hodiny** · `img/kobka/ruce/prava/dyka/rychlost.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 3 · Dýka + Salamandří šupina** · `img/kobka/ruce/prava/dyka/ohen.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 4 · Dýka + Obvazy svatého Rocha** · `img/kobka/ruce/prava/dyka/krvaceni.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 5 · Dýka + Bezoár** · `img/kobka/ruce/prava/dyka/otrava.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 6 · Dýka + Olověný amulet** · `img/kobka/ruce/prava/dyka/kyselina.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 7 · Dýka + Prsten štítonoše** · `img/kobka/ruce/prava/dyka/autokryt.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 8 · Dýka + Upíří zub** · `img/kobka/ruce/prava/dyka/lifesteal.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 9 · Dýka + Hromový kámen** · `img/kobka/ruce/prava/dyka/hrom.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 10 · Dýka + Ledové srdce** · `img/kobka/ruce/prava/dyka/led.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 11 · Dýka + Trnitá koruna** · `img/kobka/ruce/prava/dyka/trn.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 12 · Dýka + Kalich krve** · `img/kobka/ruce/prava/dyka/krev.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 13 · Dýka + Stínový plášť** · `img/kobka/ruce/prava/dyka/stin.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 14 · Dýka + Hrabivá mince** · `img/kobka/ruce/prava/dyka/zlato.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 15 · Dýka + Lebka nekromanta** · `img/kobka/ruce/prava/dyka/lebka.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 16 · Dýka + Válečný roh** · `img/kobka/ruce/prava/dyka/roh.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 17 · Dýka + Černá růže** · `img/kobka/ruce/prava/dyka/cerna-ruze.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 18 · Dýka + Krvavý korál** · `img/kobka/ruce/prava/dyka/krvavy-koral.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 19 · Dýka + Astroláb zeměměřiče** · `img/kobka/ruce/prava/dyka/mapa.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long steel dagger with a short cross-guard, blade pointing up toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Krátký meč (20–38)

**ID 20 · Krátký meč + Fénixovo pírko** · `img/kobka/ruce/prava/kratky-mec/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 21 · Krátký meč + Přesýpací hodiny** · `img/kobka/ruce/prava/kratky-mec/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 22 · Krátký meč + Salamandří šupina** · `img/kobka/ruce/prava/kratky-mec/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 23 · Krátký meč + Obvazy svatého Rocha** · `img/kobka/ruce/prava/kratky-mec/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 24 · Krátký meč + Bezoár** · `img/kobka/ruce/prava/kratky-mec/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 25 · Krátký meč + Olověný amulet** · `img/kobka/ruce/prava/kratky-mec/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 26 · Krátký meč + Prsten štítonoše** · `img/kobka/ruce/prava/kratky-mec/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 27 · Krátký meč + Upíří zub** · `img/kobka/ruce/prava/kratky-mec/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 28 · Krátký meč + Hromový kámen** · `img/kobka/ruce/prava/kratky-mec/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 29 · Krátký meč + Ledové srdce** · `img/kobka/ruce/prava/kratky-mec/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 30 · Krátký meč + Trnitá koruna** · `img/kobka/ruce/prava/kratky-mec/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 31 · Krátký meč + Kalich krve** · `img/kobka/ruce/prava/kratky-mec/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 32 · Krátký meč + Stínový plášť** · `img/kobka/ruce/prava/kratky-mec/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 33 · Krátký meč + Hrabivá mince** · `img/kobka/ruce/prava/kratky-mec/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 34 · Krátký meč + Lebka nekromanta** · `img/kobka/ruce/prava/kratky-mec/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 35 · Krátký meč + Válečný roh** · `img/kobka/ruce/prava/kratky-mec/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 36 · Krátký meč + Černá růže** · `img/kobka/ruce/prava/kratky-mec/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 37 · Krátký meč + Krvavý korál** · `img/kobka/ruce/prava/kratky-mec/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 38 · Krátký meč + Astroláb zeměměřiče** · `img/kobka/ruce/prava/kratky-mec/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a short straight arming sword with a simple cross-guard and leather-wrapped grip, blade pointing up and slightly toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Rapír (39–57)

**ID 39 · Rapír + Fénixovo pírko** · `img/kobka/ruce/prava/rapir/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 40 · Rapír + Přesýpací hodiny** · `img/kobka/ruce/prava/rapir/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 41 · Rapír + Salamandří šupina** · `img/kobka/ruce/prava/rapir/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 42 · Rapír + Obvazy svatého Rocha** · `img/kobka/ruce/prava/rapir/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 43 · Rapír + Bezoár** · `img/kobka/ruce/prava/rapir/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 44 · Rapír + Olověný amulet** · `img/kobka/ruce/prava/rapir/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 45 · Rapír + Prsten štítonoše** · `img/kobka/ruce/prava/rapir/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 46 · Rapír + Upíří zub** · `img/kobka/ruce/prava/rapir/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 47 · Rapír + Hromový kámen** · `img/kobka/ruce/prava/rapir/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 48 · Rapír + Ledové srdce** · `img/kobka/ruce/prava/rapir/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 49 · Rapír + Trnitá koruna** · `img/kobka/ruce/prava/rapir/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 50 · Rapír + Kalich krve** · `img/kobka/ruce/prava/rapir/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 51 · Rapír + Stínový plášť** · `img/kobka/ruce/prava/rapir/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 52 · Rapír + Hrabivá mince** · `img/kobka/ruce/prava/rapir/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 53 · Rapír + Lebka nekromanta** · `img/kobka/ruce/prava/rapir/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 54 · Rapír + Válečný roh** · `img/kobka/ruce/prava/rapir/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 55 · Rapír + Černá růže** · `img/kobka/ruce/prava/rapir/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 56 · Rapír + Krvavý korál** · `img/kobka/ruce/prava/rapir/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 57 · Rapír + Astroláb zeměměřiče** · `img/kobka/ruce/prava/rapir/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a slender rapier with an ornate swept-hilt basket guard of twisted steel rings, the thin blade pointing up toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Šavle (58–76)

**ID 58 · Šavle + Fénixovo pírko** · `img/kobka/ruce/prava/savle/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 59 · Šavle + Přesýpací hodiny** · `img/kobka/ruce/prava/savle/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 60 · Šavle + Salamandří šupina** · `img/kobka/ruce/prava/savle/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 61 · Šavle + Obvazy svatého Rocha** · `img/kobka/ruce/prava/savle/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 62 · Šavle + Bezoár** · `img/kobka/ruce/prava/savle/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 63 · Šavle + Olověný amulet** · `img/kobka/ruce/prava/savle/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 64 · Šavle + Prsten štítonoše** · `img/kobka/ruce/prava/savle/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 65 · Šavle + Upíří zub** · `img/kobka/ruce/prava/savle/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 66 · Šavle + Hromový kámen** · `img/kobka/ruce/prava/savle/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 67 · Šavle + Ledové srdce** · `img/kobka/ruce/prava/savle/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 68 · Šavle + Trnitá koruna** · `img/kobka/ruce/prava/savle/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 69 · Šavle + Kalich krve** · `img/kobka/ruce/prava/savle/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 70 · Šavle + Stínový plášť** · `img/kobka/ruce/prava/savle/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 71 · Šavle + Hrabivá mince** · `img/kobka/ruce/prava/savle/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 72 · Šavle + Lebka nekromanta** · `img/kobka/ruce/prava/savle/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 73 · Šavle + Válečný roh** · `img/kobka/ruce/prava/savle/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 74 · Šavle + Černá růže** · `img/kobka/ruce/prava/savle/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 75 · Šavle + Krvavý korál** · `img/kobka/ruce/prava/savle/krvavy-koral.webp` · ✅ hotovo

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 76 · Šavle + Astroláb zeměměřiče** · `img/kobka/ruce/prava/savle/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Dlouhý meč (77–95)

**ID 77 · Dlouhý meč + Fénixovo pírko** · `img/kobka/ruce/prava/dlouhy-mec/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 78 · Dlouhý meč + Přesýpací hodiny** · `img/kobka/ruce/prava/dlouhy-mec/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 79 · Dlouhý meč + Salamandří šupina** · `img/kobka/ruce/prava/dlouhy-mec/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 80 · Dlouhý meč + Obvazy svatého Rocha** · `img/kobka/ruce/prava/dlouhy-mec/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 81 · Dlouhý meč + Bezoár** · `img/kobka/ruce/prava/dlouhy-mec/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 82 · Dlouhý meč + Olověný amulet** · `img/kobka/ruce/prava/dlouhy-mec/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 83 · Dlouhý meč + Prsten štítonoše** · `img/kobka/ruce/prava/dlouhy-mec/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 84 · Dlouhý meč + Upíří zub** · `img/kobka/ruce/prava/dlouhy-mec/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 85 · Dlouhý meč + Hromový kámen** · `img/kobka/ruce/prava/dlouhy-mec/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 86 · Dlouhý meč + Ledové srdce** · `img/kobka/ruce/prava/dlouhy-mec/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 87 · Dlouhý meč + Trnitá koruna** · `img/kobka/ruce/prava/dlouhy-mec/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 88 · Dlouhý meč + Kalich krve** · `img/kobka/ruce/prava/dlouhy-mec/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 89 · Dlouhý meč + Stínový plášť** · `img/kobka/ruce/prava/dlouhy-mec/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 90 · Dlouhý meč + Hrabivá mince** · `img/kobka/ruce/prava/dlouhy-mec/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 91 · Dlouhý meč + Lebka nekromanta** · `img/kobka/ruce/prava/dlouhy-mec/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 92 · Dlouhý meč + Válečný roh** · `img/kobka/ruce/prava/dlouhy-mec/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 93 · Dlouhý meč + Černá růže** · `img/kobka/ruce/prava/dlouhy-mec/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 94 · Dlouhý meč + Krvavý korál** · `img/kobka/ruce/prava/dlouhy-mec/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 95 · Dlouhý meč + Astroláb zeměměřiče** · `img/kobka/ruce/prava/dlouhy-mec/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a knightly longsword with a long cross-guard, wheel pommel and fuller groove, the blade pointing up toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Sekera (96–114)

**ID 96 · Sekera + Fénixovo pírko** · `img/kobka/ruce/prava/sekera/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 97 · Sekera + Přesýpací hodiny** · `img/kobka/ruce/prava/sekera/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 98 · Sekera + Salamandří šupina** · `img/kobka/ruce/prava/sekera/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 99 · Sekera + Obvazy svatého Rocha** · `img/kobka/ruce/prava/sekera/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 100 · Sekera + Bezoár** · `img/kobka/ruce/prava/sekera/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 101 · Sekera + Olověný amulet** · `img/kobka/ruce/prava/sekera/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 102 · Sekera + Prsten štítonoše** · `img/kobka/ruce/prava/sekera/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 103 · Sekera + Upíří zub** · `img/kobka/ruce/prava/sekera/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 104 · Sekera + Hromový kámen** · `img/kobka/ruce/prava/sekera/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 105 · Sekera + Ledové srdce** · `img/kobka/ruce/prava/sekera/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 106 · Sekera + Trnitá koruna** · `img/kobka/ruce/prava/sekera/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 107 · Sekera + Kalich krve** · `img/kobka/ruce/prava/sekera/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 108 · Sekera + Stínový plášť** · `img/kobka/ruce/prava/sekera/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 109 · Sekera + Hrabivá mince** · `img/kobka/ruce/prava/sekera/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 110 · Sekera + Lebka nekromanta** · `img/kobka/ruce/prava/sekera/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 111 · Sekera + Válečný roh** · `img/kobka/ruce/prava/sekera/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 112 · Sekera + Černá růže** · `img/kobka/ruce/prava/sekera/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 113 · Sekera + Krvavý korál** · `img/kobka/ruce/prava/sekera/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 114 · Sekera + Astroláb zeměměřiče** · `img/kobka/ruce/prava/sekera/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a one-handed bearded battle axe with a dark oak haft and iron-banded head, the axe head raised near the top right, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Palcát (115–133)

**ID 115 · Palcát + Fénixovo pírko** · `img/kobka/ruce/prava/palcat/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 116 · Palcát + Přesýpací hodiny** · `img/kobka/ruce/prava/palcat/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 117 · Palcát + Salamandří šupina** · `img/kobka/ruce/prava/palcat/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 118 · Palcát + Obvazy svatého Rocha** · `img/kobka/ruce/prava/palcat/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 119 · Palcát + Bezoár** · `img/kobka/ruce/prava/palcat/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 120 · Palcát + Olověný amulet** · `img/kobka/ruce/prava/palcat/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 121 · Palcát + Prsten štítonoše** · `img/kobka/ruce/prava/palcat/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 122 · Palcát + Upíří zub** · `img/kobka/ruce/prava/palcat/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 123 · Palcát + Hromový kámen** · `img/kobka/ruce/prava/palcat/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 124 · Palcát + Ledové srdce** · `img/kobka/ruce/prava/palcat/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 125 · Palcát + Trnitá koruna** · `img/kobka/ruce/prava/palcat/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 126 · Palcát + Kalich krve** · `img/kobka/ruce/prava/palcat/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 127 · Palcát + Stínový plášť** · `img/kobka/ruce/prava/palcat/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 128 · Palcát + Hrabivá mince** · `img/kobka/ruce/prava/palcat/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 129 · Palcát + Lebka nekromanta** · `img/kobka/ruce/prava/palcat/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 130 · Palcát + Válečný roh** · `img/kobka/ruce/prava/palcat/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 131 · Palcát + Černá růže** · `img/kobka/ruce/prava/palcat/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 132 · Palcát + Krvavý korál** · `img/kobka/ruce/prava/palcat/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 133 · Palcát + Astroláb zeměměřiče** · `img/kobka/ruce/prava/palcat/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flanged iron mace with seven sharp steel flanges and a leather-wrapped haft, the head raised up, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Kopí (134–152)

**ID 134 · Kopí + Fénixovo pírko** · `img/kobka/ruce/prava/kopi/zivot.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 135 · Kopí + Přesýpací hodiny** · `img/kobka/ruce/prava/kopi/rychlost.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 136 · Kopí + Salamandří šupina** · `img/kobka/ruce/prava/kopi/ohen.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 137 · Kopí + Obvazy svatého Rocha** · `img/kobka/ruce/prava/kopi/krvaceni.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 138 · Kopí + Bezoár** · `img/kobka/ruce/prava/kopi/otrava.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 139 · Kopí + Olověný amulet** · `img/kobka/ruce/prava/kopi/kyselina.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 140 · Kopí + Prsten štítonoše** · `img/kobka/ruce/prava/kopi/autokryt.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 141 · Kopí + Upíří zub** · `img/kobka/ruce/prava/kopi/lifesteal.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 142 · Kopí + Hromový kámen** · `img/kobka/ruce/prava/kopi/hrom.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 143 · Kopí + Ledové srdce** · `img/kobka/ruce/prava/kopi/led.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 144 · Kopí + Trnitá koruna** · `img/kobka/ruce/prava/kopi/trn.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 145 · Kopí + Kalich krve** · `img/kobka/ruce/prava/kopi/krev.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 146 · Kopí + Stínový plášť** · `img/kobka/ruce/prava/kopi/stin.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 147 · Kopí + Hrabivá mince** · `img/kobka/ruce/prava/kopi/zlato.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 148 · Kopí + Lebka nekromanta** · `img/kobka/ruce/prava/kopi/lebka.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 149 · Kopí + Válečný roh** · `img/kobka/ruce/prava/kopi/roh.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 150 · Kopí + Černá růže** · `img/kobka/ruce/prava/kopi/cerna-ruze.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 151 · Kopí + Krvavý korál** · `img/kobka/ruce/prava/kopi/krvavy-koral.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 152 · Kopí + Astroláb zeměměřiče** · `img/kobka/ruce/prava/kopi/mapa.webp` · 🟡 základ

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a long spear with an ash-wood shaft and a leaf-shaped steel spearhead, held diagonally so the point aims up toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Obouruční meč (153–171)

**ID 153 · Obouruční meč + Fénixovo pírko** · `img/kobka/ruce/prava/obourucni-mec/zivot.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 154 · Obouruční meč + Přesýpací hodiny** · `img/kobka/ruce/prava/obourucni-mec/rychlost.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 155 · Obouruční meč + Salamandří šupina** · `img/kobka/ruce/prava/obourucni-mec/ohen.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 156 · Obouruční meč + Obvazy svatého Rocha** · `img/kobka/ruce/prava/obourucni-mec/krvaceni.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 157 · Obouruční meč + Bezoár** · `img/kobka/ruce/prava/obourucni-mec/otrava.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 158 · Obouruční meč + Olověný amulet** · `img/kobka/ruce/prava/obourucni-mec/kyselina.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 159 · Obouruční meč + Prsten štítonoše** · `img/kobka/ruce/prava/obourucni-mec/autokryt.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 160 · Obouruční meč + Upíří zub** · `img/kobka/ruce/prava/obourucni-mec/lifesteal.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 161 · Obouruční meč + Hromový kámen** · `img/kobka/ruce/prava/obourucni-mec/hrom.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 162 · Obouruční meč + Ledové srdce** · `img/kobka/ruce/prava/obourucni-mec/led.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 163 · Obouruční meč + Trnitá koruna** · `img/kobka/ruce/prava/obourucni-mec/trn.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 164 · Obouruční meč + Kalich krve** · `img/kobka/ruce/prava/obourucni-mec/krev.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 165 · Obouruční meč + Stínový plášť** · `img/kobka/ruce/prava/obourucni-mec/stin.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 166 · Obouruční meč + Hrabivá mince** · `img/kobka/ruce/prava/obourucni-mec/zlato.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 167 · Obouruční meč + Lebka nekromanta** · `img/kobka/ruce/prava/obourucni-mec/lebka.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 168 · Obouruční meč + Válečný roh** · `img/kobka/ruce/prava/obourucni-mec/roh.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 169 · Obouruční meč + Černá růže** · `img/kobka/ruce/prava/obourucni-mec/cerna-ruze.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 170 · Obouruční meč + Krvavý korál** · `img/kobka/ruce/prava/obourucni-mec/krvavy-koral.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 171 · Obouruční meč + Astroláb zeměměřiče** · `img/kobka/ruce/prava/obourucni-mec/mapa.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a huge two-handed greatsword with a long ricasso and wide cross-guard, the massive blade rising up toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Válečná sekera (172–190)

**ID 172 · Válečná sekera + Fénixovo pírko** · `img/kobka/ruce/prava/valecna-sekera/zivot.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 173 · Válečná sekera + Přesýpací hodiny** · `img/kobka/ruce/prava/valecna-sekera/rychlost.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 174 · Válečná sekera + Salamandří šupina** · `img/kobka/ruce/prava/valecna-sekera/ohen.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 175 · Válečná sekera + Obvazy svatého Rocha** · `img/kobka/ruce/prava/valecna-sekera/krvaceni.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 176 · Válečná sekera + Bezoár** · `img/kobka/ruce/prava/valecna-sekera/otrava.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 177 · Válečná sekera + Olověný amulet** · `img/kobka/ruce/prava/valecna-sekera/kyselina.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 178 · Válečná sekera + Prsten štítonoše** · `img/kobka/ruce/prava/valecna-sekera/autokryt.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 179 · Válečná sekera + Upíří zub** · `img/kobka/ruce/prava/valecna-sekera/lifesteal.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 180 · Válečná sekera + Hromový kámen** · `img/kobka/ruce/prava/valecna-sekera/hrom.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 181 · Válečná sekera + Ledové srdce** · `img/kobka/ruce/prava/valecna-sekera/led.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 182 · Válečná sekera + Trnitá koruna** · `img/kobka/ruce/prava/valecna-sekera/trn.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 183 · Válečná sekera + Kalich krve** · `img/kobka/ruce/prava/valecna-sekera/krev.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 184 · Válečná sekera + Stínový plášť** · `img/kobka/ruce/prava/valecna-sekera/stin.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 185 · Válečná sekera + Hrabivá mince** · `img/kobka/ruce/prava/valecna-sekera/zlato.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 186 · Válečná sekera + Lebka nekromanta** · `img/kobka/ruce/prava/valecna-sekera/lebka.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 187 · Válečná sekera + Válečný roh** · `img/kobka/ruce/prava/valecna-sekera/roh.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 188 · Válečná sekera + Černá růže** · `img/kobka/ruce/prava/valecna-sekera/cerna-ruze.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 189 · Válečná sekera + Krvavý korál** · `img/kobka/ruce/prava/valecna-sekera/krvavy-koral.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 190 · Válečná sekera + Astroláb zeměměřiče** · `img/kobka/ruce/prava/valecna-sekera/mapa.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a massive double-bitted war axe with two crescent blades on a long iron-reinforced haft, the head raised up, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Válečné kladivo (191–209)

**ID 191 · Válečné kladivo + Fénixovo pírko** · `img/kobka/ruce/prava/kladivo/zivot.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 192 · Válečné kladivo + Přesýpací hodiny** · `img/kobka/ruce/prava/kladivo/rychlost.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 193 · Válečné kladivo + Salamandří šupina** · `img/kobka/ruce/prava/kladivo/ohen.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 194 · Válečné kladivo + Obvazy svatého Rocha** · `img/kobka/ruce/prava/kladivo/krvaceni.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 195 · Válečné kladivo + Bezoár** · `img/kobka/ruce/prava/kladivo/otrava.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 196 · Válečné kladivo + Olověný amulet** · `img/kobka/ruce/prava/kladivo/kyselina.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 197 · Válečné kladivo + Prsten štítonoše** · `img/kobka/ruce/prava/kladivo/autokryt.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 198 · Válečné kladivo + Upíří zub** · `img/kobka/ruce/prava/kladivo/lifesteal.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 199 · Válečné kladivo + Hromový kámen** · `img/kobka/ruce/prava/kladivo/hrom.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 200 · Válečné kladivo + Ledové srdce** · `img/kobka/ruce/prava/kladivo/led.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 201 · Válečné kladivo + Trnitá koruna** · `img/kobka/ruce/prava/kladivo/trn.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 202 · Válečné kladivo + Kalich krve** · `img/kobka/ruce/prava/kladivo/krev.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 203 · Válečné kladivo + Stínový plášť** · `img/kobka/ruce/prava/kladivo/stin.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 204 · Válečné kladivo + Hrabivá mince** · `img/kobka/ruce/prava/kladivo/zlato.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 205 · Válečné kladivo + Lebka nekromanta** · `img/kobka/ruce/prava/kladivo/lebka.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 206 · Válečné kladivo + Válečný roh** · `img/kobka/ruce/prava/kladivo/roh.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 207 · Válečné kladivo + Černá růže** · `img/kobka/ruce/prava/kladivo/cerna-ruze.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 208 · Válečné kladivo + Krvavý korál** · `img/kobka/ruce/prava/kladivo/krvavy-koral.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 209 · Válečné kladivo + Astroláb zeměměřiče** · `img/kobka/ruce/prava/kladivo/mapa.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a heavy war hammer with a square steel hammer face and a curved back spike on a long haft, the head raised up, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řemdih (210–228)

**ID 210 · Řemdih + Fénixovo pírko** · `img/kobka/ruce/prava/remdih/zivot.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 211 · Řemdih + Přesýpací hodiny** · `img/kobka/ruce/prava/remdih/rychlost.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 212 · Řemdih + Salamandří šupina** · `img/kobka/ruce/prava/remdih/ohen.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 213 · Řemdih + Obvazy svatého Rocha** · `img/kobka/ruce/prava/remdih/krvaceni.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 214 · Řemdih + Bezoár** · `img/kobka/ruce/prava/remdih/otrava.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 215 · Řemdih + Olověný amulet** · `img/kobka/ruce/prava/remdih/kyselina.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 216 · Řemdih + Prsten štítonoše** · `img/kobka/ruce/prava/remdih/autokryt.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 217 · Řemdih + Upíří zub** · `img/kobka/ruce/prava/remdih/lifesteal.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 218 · Řemdih + Hromový kámen** · `img/kobka/ruce/prava/remdih/hrom.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 219 · Řemdih + Ledové srdce** · `img/kobka/ruce/prava/remdih/led.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 220 · Řemdih + Trnitá koruna** · `img/kobka/ruce/prava/remdih/trn.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 221 · Řemdih + Kalich krve** · `img/kobka/ruce/prava/remdih/krev.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 222 · Řemdih + Stínový plášť** · `img/kobka/ruce/prava/remdih/stin.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 223 · Řemdih + Hrabivá mince** · `img/kobka/ruce/prava/remdih/zlato.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 224 · Řemdih + Lebka nekromanta** · `img/kobka/ruce/prava/remdih/lebka.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 225 · Řemdih + Válečný roh** · `img/kobka/ruce/prava/remdih/roh.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 226 · Řemdih + Černá růže** · `img/kobka/ruce/prava/remdih/cerna-ruze.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 227 · Řemdih + Krvavý korál** · `img/kobka/ruce/prava/remdih/krvavy-koral.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 228 · Řemdih + Astroláb zeměměřiče** · `img/kobka/ruce/prava/remdih/mapa.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a flail with a short wooden handle and an iron chain ending in a spiked steel ball, the ball hanging toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Halapartna (229–247)

**ID 229 · Halapartna + Fénixovo pírko** · `img/kobka/ruce/prava/halapartna/zivot.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a glowing orange-red phoenix feather up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with faint embers and a warm phoenix glow along the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 230 · Halapartna + Přesýpací hodiny** · `img/kobka/ruce/prava/halapartna/rychlost.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a small brass hourglass with golden sand up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a pale golden shimmer and drifting sand motes around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 231 · Halapartna + Salamandří šupina** · `img/kobka/ruce/prava/halapartna/ohen.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large fiery salamander scale up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with small flames licking the edge of the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 232 · Halapartna + Obvazy svatého Rocha** · `img/kobka/ruce/prava/halapartna/krvaceni.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds rolled linen bandages of saint Roch with a holy seal up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a soft warm holy light on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 233 · Halapartna + Bezoár** · `img/kobka/ruce/prava/halapartna/otrava.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a green bezoar stone up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with dripping green poison along the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 234 · Halapartna + Olověný amulet** · `img/kobka/ruce/prava/halapartna/kyselina.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a heavy lead amulet on a chain up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with hissing yellow-green acid droplets on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 235 · Halapartna + Prsten štítonoše** · `img/kobka/ruce/prava/halapartna/autokryt.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a shieldbearer's silver signet ring with a blue gem up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a thin blue protective shimmer around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 236 · Halapartna + Upíří zub** · `img/kobka/ruce/prava/halapartna/lifesteal.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a long vampire fang on a leather cord up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with dark crimson mist curling around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 237 · Halapartna + Hromový kámen** · `img/kobka/ruce/prava/halapartna/hrom.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a storm-blue thunderstone crackling with lightning up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with small blue lightning arcs running along the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 238 · Halapartna + Ledové srdce** · `img/kobka/ruce/prava/halapartna/led.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a frozen ice-blue crystal heart up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with frost and ice crystals covering the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 239 · Halapartna + Trnitá koruna** · `img/kobka/ruce/prava/halapartna/trn.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a crown of thorns of black iron up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with black thorny vines wrapped around the grip. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 240 · Halapartna + Kalich krve** · `img/kobka/ruce/prava/halapartna/krev.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds an ornate golden chalice filled with blood up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a deep red sheen and blood drops on the edge. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 241 · Halapartna + Stínový plášť** · `img/kobka/ruce/prava/halapartna/stin.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a fold of a shadow cloak made of black smoke up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with violet-black smoke trailing from the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 242 · Halapartna + Hrabivá mince** · `img/kobka/ruce/prava/halapartna/zlato.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a large greedy gold coin up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with gold inlays glinting on the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 243 · Halapartna + Lebka nekromanta** · `img/kobka/ruce/prava/halapartna/lebka.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a necromancer's skull with green glowing eyes up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with ghostly green wisps around the weapon. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 244 · Halapartna + Válečný roh** · `img/kobka/ruce/prava/halapartna/roh.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a carved war horn with brass fittings up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a warm amber glow on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 245 · Halapartna + Černá růže** · `img/kobka/ruce/prava/halapartna/cerna-ruze.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a black rose with dark violet petals up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with dark violet petals drifting around the blade. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 246 · Halapartna + Krvavý korál** · `img/kobka/ruce/prava/halapartna/krvavy-koral.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

**ID 247 · Halapartna + Astroláb zeměměřiče** · `img/kobka/ruce/prava/halapartna/mapa.webp` · ❌ chybí

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two heavy articulated plate-steel gauntlets with riveted lames, dark brown leather straps and buckles, worn leather palms. The left gauntlet enters from the bottom-left corner and holds a brass surveyor's astrolabe up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a halberd with a long wooden pole, an axe blade, a back hook and a top spear point, held diagonally so the blade rises toward the center, with faint golden map lines etched on the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

## 3. Rukavice rytířských řádů

Každý řád má vlastní rukavice. Prompt níže je pro základní zbraň (Šavle); pro jinou zbraň nebo kombinaci použijte `promptZbrane(zbraň, řád)` / `promptKombinace(id, řád)` – stačí zaměnit popis zbraně.

### Bloudiví rytíři – Rukavice poutníka

Ošoupaná ocel, záplatovaná kůže, provázky místo přezek.

Dočasný nádech ve hře (CSS filtr): `none`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two worn mismatched plate gauntlets of a wandering knight, patched leather, rope ties instead of buckles, travel dust. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two worn mismatched plate gauntlets of a wandering knight, patched leather, rope ties instead of buckles, travel dust. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řád svatých rytířů – Pozlacené rukavice svatých

Světlá ocel s pozlacenými okraji, vyražené kříže a modlitební stužky.

Dočasný nádech ve hře (CSS filtr): `sepia(0.35) saturate(1.35) brightness(1.08)`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two bright polished plate gauntlets with gilded trim, engraved crosses and small parchment prayer ribbons, warm holy sheen. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two bright polished plate gauntlets with gilded trim, engraved crosses and small parchment prayer ribbons, warm holy sheen. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řád tichých rytířů – Začerněné rukavice tichých

Černěná ocel, tlumené kožené podšívky, žádný lesk ani zvuk.

Dočasný nádech ve hře (CSS filtr): `grayscale(0.5) brightness(0.72) contrast(1.15)`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two blackened matte steel gauntlets with silent felt-lined joints, dark leather, no shine, subtle silver rose engraving. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two blackened matte steel gauntlets with silent felt-lined joints, dark leather, no shine, subtle silver rose engraving. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řád krvavých vran – Rukavice krvavých vran

Tmavě rudá ocel, havraní pera u zápěstí, drápovité prsty.

Dočasný nádech ve hře (CSS filtr): `sepia(0.4) hue-rotate(-28deg) saturate(1.6) brightness(0.88)`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two dark blood-red tinted steel gauntlets with clawed fingertips and black raven feathers at the cuffs. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two dark blood-red tinted steel gauntlets with clawed fingertips and black raven feathers at the cuffs. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Vševidoucí meče – Rukavice vševidoucích

Stříbřitá ocel s vyrytými očima a nitěmi osudu.

Dočasný nádech ve hře (CSS filtr): `saturate(0.8) hue-rotate(185deg) sepia(0.15) brightness(1.04)`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two silvery blue-steel gauntlets engraved with watchful eyes and thin golden threads of fate wrapped around the fingers. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two silvery blue-steel gauntlets engraved with watchful eyes and thin golden threads of fate wrapped around the fingers. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

### Řád Staré věže – Bronzové rukavice Staré věže

Starý bronz se zelenou patinou a malými věžičkami na kloubech.

Dočasný nádech ve hře (CSS filtr): `sepia(0.7) saturate(1.2) hue-rotate(-8deg) brightness(0.95)`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two old bronze gauntlets with green verdigris patina and tiny tower-shaped knuckle guards. The left gauntlet enters from the bottom-left corner and is open and empty, fingers relaxed, palm facing inward. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

Levá ruka s relikvií v rukavicích řádu (příklad – Krvavý korál):

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. First-person view through a knight's eyes, 16:9. Two old bronze gauntlets with green verdigris patina and tiny tower-shaped knuckle guards. The left gauntlet enters from the bottom-left corner and holds a branch of red blood coral up, softly glowing. The right gauntlet enters from the bottom-right corner and firmly grips a curved steel sabre with a brass knuckle-guard, the blade raised upward and angled toward the center, with a blood-red coral pattern grown into the steel. Forearms are cut off by the bottom edge of the frame, hands occupy the lower corners, the center of the image stays empty.
```

## 4. Nepřátelé (obměna ve stejném stylu)

### Netopýr – `img/kobka/prisery/netopyri.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a giant cave bat with leathery torn wings, red eyes and sharp fangs, hovering. Single character, centered, 16:9.
```

### Goblin – `img/kobka/prisery/goblini.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a scrawny green goblin with a rusty jagged knife, ragged leather armor and a wicked grin. Single character, centered, 16:9.
```

### Bandita – `img/kobka/prisery/banditi.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a hooded human bandit with a scarf over the face, studded leather and a short curved blade. Single character, centered, 16:9.
```

### Pavouk – `img/kobka/prisery/pavouci.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a huge hairy dungeon spider with many glowing eyes and dripping venom fangs. Single character, centered, 16:9.
```

### Kostlivec – `img/kobka/prisery/kostlivci.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, an undead skeleton warrior with a rusty sword and a cracked round shield. Single character, centered, 16:9.
```

### Škorpion – `img/kobka/prisery/skorpioni.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a giant armored desert scorpion with a raised glowing venom stinger. Single character, centered, 16:9.
```

### Zombie – `img/kobka/prisery/zombie.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a rotting shambling zombie in torn peasant clothes with grey-green skin. Single character, centered, 16:9.
```

### Prasečí muž – `img/kobka/prisery/praseci-lide.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a hulking pig-man brute with tusks, crude iron armor and a heavy cleaver. Single character, centered, 16:9.
```

### Kultista – `img/kobka/prisery/kultiste.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a hooded dark cultist in a tattered robe holding a crooked staff with a glowing rune. Single character, centered, 16:9.
```

### Rybí muž – `img/kobka/prisery/rybi-lide.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a fish-man with blue-green scales, fins and a rusty trident. Single character, centered, 16:9.
```

### Duch – `img/kobka/prisery/duchove.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a translucent pale ghost in flowing tattered shroud, hollow glowing eyes. Single character, centered, 16:9.
```

### Přivolané jednotky

Přivolaní pomocníci používají obrázek svého druhu se zelenavým nádechem; vlastní malbu lze doplnit jako `img/kobka/prisery/<druh>-privolany.webp`:

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a summoned spectral version of the creature, half-transparent with a green-violet ethereal glow and wisps, otherwise the same creature. Single character, centered, 16:9.
```

## 5. Bossové

Bossové mají 1,7× životů a 1,3× sílu, pod 50 % zuří (ohnivý obrys), od 50. patra a Tvůj odraz pod 25 % ohlašují drtivý úder (zlatá aura). Malba by měla působit mohutněji než běžní nepřátelé.

### Vůdce banditů (patro 10) – `img/kobka/prisery/vudce-banditu.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the bandit lord, a scarred huge man in a fur cloak and chainmail with two curved swords, gold trinkets, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Gobliní šaman (patro 20) – `img/kobka/prisery/goblini-saman.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: a goblin shaman with a skull mask, bone staff with green fire, feathers and fetishes, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Upír (patro 30) – `img/kobka/prisery/upir.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: an elegant pale vampire lord in a crimson-lined black cloak, clawed hands, glowing red eyes, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Král škorpion (patro 40) – `img/kobka/prisery/kral-skorpion.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the scorpion king, a giant golden-armored scorpion with a crown-like carapace and two huge pincers, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Pavoučí královna (patro 50) – `img/kobka/prisery/pavouci-kralovna.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the spider queen, a monstrous spider with a pale humanoid upper body, crown of chitin, webs, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Praotec prase (patro 60) – `img/kobka/prisery/praotec-prase.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the ancestral pig lord, an enormous boar-man in rusted plate with a huge spiked club, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Kostěj (patro 70) – `img/kobka/prisery/kostej.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: Koschei the deathless, a gaunt skeletal sorcerer king in black and gold robes with a soul needle, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Nekromant (patro 80) – `img/kobka/prisery/nekromant.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: a necromancer in black robes with a skull staff, green necrotic energy swirling around, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Duch moře (patro 90) – `img/kobka/prisery/duch-more.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the sea ghost, a drowned captain specter dripping water, seaweed, a spectral cutlass, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Vůdce kultistů (patro 100) – `img/kobka/prisery/vudce-kultistu.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the cult leader, a tall masked high priest in red and black robes, a ritual dagger and burning sigils, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Lich (patro 110) – `img/kobka/prisery/lich.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: a crowned lich, an undead skeletal king in ornate dark armor with a glowing phylactery and staff, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Bezejmenný rytíř – `img/kobka/prisery/bezejmenny-rytir.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: the nameless knight, a tall knight in battered black plate without heraldry, a broken greatsword, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

### Tvůj odraz – `img/kobka/prisery/cerny-rytir.webp`

```
Hand-painted dark fantasy game art in a painterly illustrated style with visible brush strokes, scratches and wear on metal and leather, deep chiaroscuro shading, warm orange rim light from the left, isolated on a pure solid black background, no scenery, no text, no watermark. Full-body dark fantasy creature for a first-person dungeon crawler, facing the viewer, standing in a slightly menacing pose, whole figure visible with feet, a boss: a dark mirror reflection of a knight made of black smoke and shadow, glowing eyes, the same armor as the player, larger and more imposing, ornate details, menacing aura. Single character, centered, 16:9.
```

## 6. Prostředí – 11 témat (každých 10 pater)

Každý list = 3 čtverce (zeď, podlaha, strop) vedle sebe na černém pozadí. Rozřezání a navazující dlaždice: `nastroje/kobka_textury_flow.py`.

### 1–10. patro: Hradní sklepení

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: large rough grey castle stone blocks with dark mortar, worn chipped edges, faint moss; middle square: irregular grey castle flagstones with cracks and dirt; right square: dark grey stone bricks with old wooden beams. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 11–20. patro: Mechové jeskyně

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: mossy green cave rock with roots and lichen; middle square: damp cave floor with moss patches and pebbles; right square: dripping mossy cave ceiling with roots. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 21–30. patro: Krypta

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: pale crypt stone with carved burial niches; middle square: worn crypt floor tiles with engraved names; right square: vaulted crypt ceiling stone. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 31–40. patro: Stoky

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: slimy sewer brick wall with green stains; middle square: wet sewer stone walkway with puddles; right square: arched sewer brick ceiling with drips. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 41–50. patro: Výhně

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: dark forge stone wall with glowing lava cracks; middle square: scorched iron-plated forge floor; right square: soot-black forge ceiling with embers. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 51–60. patro: Opuštěné doly

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: abandoned mine wall with timber supports and ore veins; middle square: dusty mine floor with old rails; right square: mine ceiling with wooden beams and rock. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 61–70. patro: Ledové síně

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: blue glacial ice wall with frozen cracks; middle square: frosted ice floor with snow dust; right square: icicle-covered ice ceiling. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 71–80. patro: Houbová hlubina

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: purple fungal cave wall with glowing mushrooms; middle square: mushroom-covered cave floor with spores; right square: glowing fungus ceiling with hanging caps. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 81–90. patro: Písečná hrobka

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: sandstone tomb wall with hieroglyph-like carvings; middle square: sandy tomb floor tiles; right square: sandstone tomb ceiling slabs. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 91–100. patro: Obsidiánový chrám

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: black obsidian temple wall with violet runes; middle square: polished obsidian floor with gold inlay; right square: obsidian temple ceiling with violet glow. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```

### 101–111. patro: Propast

```
Game texture sheet, hand-painted stylized dark fantasy, three square seamless tileable textures side by side on a pure black background separated by black gaps: left square: cracked void rock with violet energy veins; middle square: broken abyss floor fragments floating over darkness; right square: dark void ceiling with violet crystals. Painterly brush strokes, soft even lighting from the front, no strong shadows, same palette and hand-painted style for all three, flat orthographic view, no text.
```
