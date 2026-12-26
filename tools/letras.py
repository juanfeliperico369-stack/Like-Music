#!/usr/bin/env python3
"""Prepara las letras de Like Music: recorta cada fuente a lo que se usa y la deja dentro del CSS.
Solo hace falta correrlo si se cambia una letra:  pip install fonttools brotli && python3 tools/letras.py
Las originales y sus licencias (SIL OFL 1.1) están en tools/letras/. La licencia pide otro nombre al modificarlas: por eso aquí se llaman «LM …»."""
import base64, io, json, pathlib
from fontTools import subset
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
R = pathlib.Path(__file__).resolve().parent.parent; F = R / 'tools/letras'
SIGNOS = ''.join(map(chr, range(32, 127))) + ''.join(map(chr, range(160, 256))) + '–—‘’“”„•…‹›ŒœŠšŽžŸ€™←→−×'
# archivo, nombre dentro de la app, uso
TITULOS = [('londrina-solid', 'LM Tijera'), ('erica-one', 'LM Prensa'), ('unica-one', 'LM Tubo'), ('almendra', 'LM Plomo'), ('saira-stencil-one', 'LM Cabina'), ('sansita-swashed', 'LM Onda'), ('elsie', 'LM Gala')]
TEXTO = [('rosario', 'LM Rosario'), ('chivo', 'LM Chivo')]
css = '/* Hecho por tools/letras.py. Letras de Brasil, Argentina y Chile con licencia libre (SIL OFL 1.1): créditos en docs/LETRAS.md.\nCopyright 2011 The Londrina Solid Authors; 2011 LatinoType Limitada (Erica One); 2012 The Unica One Project Authors; 2011-2012 Ana Sanfelippo (Almendra); 2019 The Saira Stencil Project Authors; 2020 The Sansita Swashed Project Authors; 2010-2012 Alejandro Inler (Elsie); 2019 The Rosario Project Authors; 2019 The Chivo Project Authors; 2011 Fontstage (Chango).\nLicensed under the SIL Open Font License, Version 1.1: https://openfontlicense.org. Recortadas y con otro nombre. */\n'
for arch, nombre in TITULOS + TEXTO:
    f = TTFont(F / f'{arch}.woff2'); variable = 'fvar' in f
    if variable: f = instancer.instantiateVariableFont(f, {'wght': (400, 700)}); b = io.BytesIO(); f.save(b); b.seek(0); f = TTFont(b)  # se relee para que las variaciones queden completas
    o = subset.Options(); o.layout_features = ['kern', 'liga', 'lnum', 'tnum', 'mark', 'ccmp', 'locl']; o.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]; o.hinting = False; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=SIGNOS); s.subset(f)
    for n in f['name'].names:
        if n.nameID in (1, 3, 4, 16): n.string = nombre
        if n.nameID == 6: n.string = nombre.replace(' ', '')
    f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); d = b.getvalue(); print(nombre, len(d))
    css += f'@font-face{{font-family:"{nombre}";font-weight:{"400 700" if variable else "400 900"};font-display:block;src:url(data:font/woff2;base64,{base64.b64encode(d).decode()}) format("woff2")}}\n'
(R / 'web/letras.css').write_text(css)

def trazo(gs, g, e, dx, dy):
    p = SVGPathPen(gs, ntos=lambda v: f'{v:.1f}'.rstrip('0').rstrip('.')); gs[g].draw(TransformPen(p, (e, 0, 0, -e, dx, dy))); return p.getCommands()
def cifras(arch):
    """Los diez números y el punto, a 100 de alto, para la cifra de capas."""
    f = TTFont(F / f'{arch}.woff2'); gs = f.getGlyphSet(); c = f.getBestCmap(); r = {}
    for x in '0123456789.':
        b = BoundsPen(gs); gs[c[ord(x)]].draw(b); r[x] = b.bounds
    alto = max(r[x][3] for x in '0123456789'); bajo = min(r[x][1] for x in '0123456789'); e = 100 / (alto - bajo)
    return {x: [round((r[x][2] - r[x][0]) * e), trazo(gs, c[ord(x)], e, -r[x][0] * e, alto * e)] for x in r}
def letras(arch):
    """Mayúsculas y números centrados en un cuadro de 100, para las carátulas de Cartel."""
    f = TTFont(F / f'{arch}.woff2'); gs = f.getGlyphSet(); c = f.getBestCmap(); r = {}
    for x in 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789':
        b = BoundsPen(gs); gs[c[ord(x)]].draw(b); x0, y0, x1, y1 = b.bounds; y1 = min(y1, 99999); e = min(92 / (x1 - x0), 74 / (y1 - y0))
        r[x] = trazo(gs, c[ord(x)], e, 50 - (x0 + x1) / 2 * e, 46 + (y0 + y1) / 2 * e)
    return r
js = '// Hecho por tools/letras.py: contornos que se usan como dibujo, no como texto. Letras: Londrina Solid y Chango (SIL OFL 1.1).\n'
js += f'export const CIFRAS_TIJERA = {json.dumps(cifras("londrina-solid"), separators=(",", ":"))};\nexport const CIFRAS_PRENSA = {json.dumps(cifras("chango"), separators=(",", ":"))};\nexport const LETRAS_CARTEL = {json.dumps(letras("chango"), ensure_ascii=False, separators=(",", ":"))};\n'
(R / 'web/js/trazos.js').write_text(js); print('trazos.js', len(js))
