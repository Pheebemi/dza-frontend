"""Extract letter outlines from Unbounded for the 3D letterforms.

Usage (needs `pip install fonttools skia-pathops`):
    python scripts/build_glyphs.py "Unbounded[wght].ttf"

Writes components/three/glyphs.json: {char: {"w": advance, "d": path}} in font
units, y-up. Only M/L/Q/C/Z commands are used.
"""
import json
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont

CHARS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
    "0123456789!"
    "ƏəƐɛƗɨƆɔŋ"
)
OUT = Path(__file__).resolve().parent.parent / "components" / "three" / "glyphs.json"

font = instantiateVariableFont(TTFont(sys.argv[1]), {"wght": 780})
cmap = font.getBestCmap()
# Variable fonts draw strokes as overlapping contours; merge them so the
# extruded mesh has no internal walls.
removeOverlaps(font, [cmap[ord(c)] for c in CHARS])
glyphs = font.getGlyphSet()

out = {"unitsPerEm": font["head"].unitsPerEm, "glyphs": {}}
for c in CHARS:
    g = glyphs[cmap[ord(c)]]
    pen = SVGPathPen(glyphs, ntos=lambda v: str(round(v)))
    g.draw(pen)
    out["glyphs"][c] = {"w": round(g.width), "d": pen.getCommands()}

OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(out['glyphs'])} glyphs -> {OUT} ({OUT.stat().st_size // 1024} KB)")
