"""
Stáhne textury pro 3D kobku z Poly Haven (https://polyhaven.com, licence CC0 – volné k jakémukoli užití).

Pro každý povrch uloží dva obrázky do img/kobka/3d/:
  <povrch>_barva.jpg    – barva (diffuse) vynásobená zastíněním (AO), 1024 × 1024
  <povrch>_normala.jpg  – normálová mapa (OpenGL), 512 × 512 – dodává reliéf ve světle lucerny

Spuštění (z kořene repozitáře):  python3 nastroje/kobka_polyhaven.py
Potřebuje: pip install pillow
Jinou texturu vyberete tak, že v SADY přepíšete název assetu z polyhaven.com (část adresy za /a/).
"""
import io
import json
import pathlib
import urllib.request

from PIL import Image, ImageChops

KOREN = pathlib.Path(__file__).resolve().parent.parent / "img" / "kobka" / "3d"

# sada: (zeď, podlaha, strop) – každých 20 pater jiné prostředí
SADY = {
    1: ("castle_wall_slates", "cobblestone_floor_05", "medieval_blocks_06"),        # Hradní kobka
    2: ("mossy_rock", "brown_mud_rocks_01", "rock_wall_02"),                     # Mechová jeskyně
    3: ("stone_brick_wall_001", "stone_tiles_02", "stone_block_wall"),          # Krypta
    4: ("red_bricks_02", "volcanic_rock_tiles", "dark_rock"),                   # Pekelné kovárny
    5: ("marble_rock_02", "snow_02", "rock_01"),                        # Ledové hlubiny
    6: ("granite_tile_03", "slate_floor", "dark_rock_02"),                    # Obsidiánový chrám
}
DVERE = "rough_pine_door"


def stahni(url):
    req = urllib.request.Request(url, headers={"User-Agent": "VONDRLANDS-kobka/1.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def soubory(asset):
    return json.loads(stahni(f"https://api.polyhaven.com/files/{asset}"))


def uloz_povrch(asset, cil, jmeno):
    f = soubory(asset)
    url = lambda mapa: f[mapa]["1k"]["jpg"]["url"]
    barva = Image.open(io.BytesIO(stahni(url("Diffuse")))).convert("RGB")
    if "AO" in f:
        ao = Image.open(io.BytesIO(stahni(url("AO")))).convert("L").resize(barva.size)
        # AO jen zlehka (70 %), ať nejsou spáry úplně černé
        ao = ao.point(lambda v: int(255 * 0.3 + v * 0.7))
        barva = ImageChops.multiply(barva, Image.merge("RGB", (ao, ao, ao)))
    barva.resize((1024, 1024), Image.LANCZOS).save(cil / f"{jmeno}_barva.jpg", quality=82)
    normala = Image.open(io.BytesIO(stahni(url("nor_gl")))).convert("RGB")
    normala.resize((512, 512), Image.LANCZOS).save(cil / f"{jmeno}_normala.jpg", quality=88)
    print(f"  {jmeno:8s} ← {asset}")


def main():
    zdroje = []
    for sada, assety in SADY.items():
        cil = KOREN / f"sada{sada}"
        cil.mkdir(parents=True, exist_ok=True)
        print(f"sada {sada}")
        for asset, jmeno in zip(assety, ("zed", "podlaha", "strop")):
            uloz_povrch(asset, cil, jmeno)
            zdroje.append(f"sada{sada}/{jmeno}: https://polyhaven.com/a/{asset}")
    print("dveře")
    uloz_povrch(DVERE, KOREN, "dvere")
    zdroje.append(f"dvere: https://polyhaven.com/a/{DVERE}")
    (KOREN / "ZDROJE.txt").write_text(
        "Textury 3D kobky – Poly Haven (polyhaven.com), licence CC0.\n"
        "Staženo skriptem nastroje/kobka_polyhaven.py\n\n" + "\n".join(zdroje) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
