# Seife «Erbstück» für technik/werbung-serie.html: Stück mit Mulde, Rest der alten als flache Linse.
# Aufruf: node werkzeug/studio.mjs werbung-seife.py [--entwurf] motiv2|motiv3|bogen   (motiv2 = werbung-mutter.jpg, motiv3 = werbung-generationen.jpg, bogen = Einzelteile teil-0…8.png)
from studio import *
import sys, os, math, numpy as np
ROT, GRUEN, FLIEDER, GELB = "#d92b1c", "#0f7a45", "#b79be6", "#f6b90c"

def seifenmasse(farbe, licht=(1, .35, .2), rau=.40, stempel=None):
    """stempel = (breite cm, "oben"|"vorn", (mitte x, mitte y oder z)): eingeprägter Schriftzug aus stempel.png (2000x700)."""
    m = _S("Seife"); nt = m.node_tree; pos = St._ort(nt)
    n = St._rausch(nt, pos, .7, 2); fein = St._rausch(nt, pos, 7, 5); poren = St._rausch(nt, pos, 34, 2)
    c = St.satt(farbe, 1.12); hell = [min(1, x * 1.05 + .004) for x in c]; dunkel = [x * .93 for x in c]
    grund = St._misch(nt, St._spanne(nt, n, .3, .7, 0, 1), dunkel, hell)
    rel = St._relief(nt, poren, .05, .006, St._relief(nt, fein, .10, .014, St._relief(nt, n, .12, .10)))
    if stempel:
        w, seite, mitte = stempel; x = St._n(nt, "ShaderNodeSeparateXYZ", {0: pos}); v = x.outputs[1 if seite == "oben" else 2]
        u = St._rechne(nt, "ADD", St._rechne(nt, "DIVIDE", St._rechne(nt, "SUBTRACT", x.outputs[0], mitte[0]), w), .5); t = St._rechne(nt, "ADD", St._rechne(nt, "DIVIDE", St._rechne(nt, "SUBTRACT", v, mitte[1]), w * .35), .5)
        im = bpy.data.images.load(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), "werbung-stempel.png")); im.colorspace_settings.name = "Non-Color"
        b = St._n(nt, "ShaderNodeTexImage", {0: St._n(nt, "ShaderNodeCombineXYZ", {0: u, 1: t}).outputs[0]}, image=im, extension="CLIP").outputs[0]
        if seite == "vorn": b = St._rechne(nt, "MULTIPLY", b, St._rechne(nt, "LESS_THAN", x.outputs[1], 0))
        grund = St._misch(nt, St._rechne(nt, "MULTIPLY", b, .45), grund, [q * .55 for q in c]); rel = St._relief(nt, St._rechne(nt, "SUBTRACT", 1, b), 1.0, .11, rel)
    return setze(m, Base_Color=grund, Roughness=St._leben(nt, rau, .12, 1.4), IOR=1.46,
                 Subsurface_Weight=.38, Subsurface_Radius=licht, Subsurface_Scale=.32, Coat_Weight=.22, Coat_Roughness=.28, Normal=rel)

def blasen(haufen, saat=2):
    """Seifenblasen auf allem, was schon steht. haufen = [(x, y, streuung, anzahl, r_max)]"""
    m = _S("Blase"); nt = m.node_tree; nt.nodes.clear(); fk = St._n(nt, "ShaderNodeLayerWeight", {0: .5}).outputs["Facing"]
    gl = St._n(nt, "ShaderNodeBsdfGlossy", {0: (1, 1, 1, 1), 1: .02}).outputs[0]; tr = St._n(nt, "ShaderNodeBsdfTransparent").outputs[0]
    f = St._rechne(nt, "MULTIPLY_ADD", St._rechne(nt, "POWER", fk, 2.6), .82, .05); mx = St._n(nt, "ShaderNodeMixShader", {0: f, 1: tr, 2: gl}); nt.links.new(mx.outputs[0], St._n(nt, "ShaderNodeOutputMaterial").inputs[0])
    rng = np.random.default_rng(saat); dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene; gesetzt = []; aus = []
    boden = [o for o in bpy.data.objects if o.get("boden")]
    for hx, hy, st, n, rm in haufen:
        for r in sorted(rm * rng.uniform(.10, 1, n) ** 2.4 + .035, reverse=True):
            for _ in range(30):
                x, y = hx + rng.normal(0, st), hy + rng.normal(0, st); ok, p, nor, *_r = sc.ray_cast(dg, Vector((x, y, 9)), Vector((0, 0, -1)))
                if not ok: continue
                q = p + nor * r * .55
                if all((q - a).length > (r + b) * .74 for a, b in gesetzt): break
            else: continue
            gesetzt.append((q, r)); k = kugel(r, m); k.location = q; aus.append(k)
    return aus

import studio as St
_S = St._stoff

def riegel(b, t, h, mat, mulde=None, n=2.7, p=3.0, z=0, unruhe=0, saat=1, ringe=64, segm=360, wulst=.05, naht=.035):
    """Kissenförmiges Stück; mulde=(breite, tiefe, eingelassen)."""
    rng = np.random.default_rng(saat); ph = rng.uniform(0, 6.28, 5); am = rng.normal(0, 1, 5) * unruhe
    th = np.linspace(0, 2 * np.pi, segm, endpoint=False)
    def R(a):
        r = (np.abs(np.cos(a) / (b / 2)) ** n + np.abs(np.sin(a) / (t / 2)) ** n) ** (-1 / n)
        return r * (1 + sum(am[k] * np.cos((k + 2) * a + ph[k]) for k in range(5)))
    mb, mt, md = mulde or (b * .5, t * .5, 0)
    M = lambda a: (np.abs(np.cos(a) / (mb / 2)) ** 2.15 + np.abs(np.sin(a) / (mt / 2)) ** 2.15) ** (-1 / 2.15)
    V, F = [], []; ro = R(th); rm = M(th)
    u1 = 1 - (1 - np.linspace(0, 1, ringe)[1:]) ** 1.9           # innen, am Muldenrand dicht
    u2 = np.linspace(0, 1, ringe)[1:] ** 1.4
    stufen = [("i", u) for u in u1] + [("a", u) for u in u2]
    def oben(s): return h / 2 + h / 2 * (1 - np.clip(s, 0, 1) ** p) ** (1 / p)
    def tief(q): return np.where(q < 1, -md * (1 - np.clip(q, 0, 1) ** 2.6) ** .62, wulst * np.exp(-((q - 1.03) / .045) ** 2) if md else 0)
    z0 = oben(0) + (tief(np.array(0.)) if md else 0)
    V.append((0, 0, float(z0)))
    for art, u in stufen:
        r = rm * u if art == "i" else rm + (ro - rm) * (1 - (1 - u) ** 1.7)
        s = r / ro; q = r / rm; zz = oben(s) + (tief(q) if md else 0)
        V += list(zip(r * np.cos(th), r * np.sin(th), zz))
    V += list(zip((ro + naht) * np.cos(th), (ro + naht) * np.sin(th), np.full(segm, h / 2)))  # Pressnaht
    for k in range(1, 26):                                        # Unterseite
        s = np.cos(np.pi / 2 * k / 26); r = ro * s ** .35 if k < 25 else ro * .02
        zz = h / 2 - h / 2 * (1 - np.clip(r / ro, 0, 1) ** p) ** (1 / p); V += list(zip(r * np.cos(th), r * np.sin(th), zz))
    m = 1 + (len(stufen) + 26 - 1) * segm
    F += [(0, 1 + i, 1 + (i + 1) % segm) for i in range(segm)]
    for k in range(len(stufen) + 25):
        a = 1 + k * segm; F += [(a + i, a + segm + i, a + segm + (i + 1) % segm, a + (i + 1) % segm) for i in range(segm)]
    V.append((0, 0, 0.0)); e = len(V) - 1; F += [(m + i, e, m + (i + 1) % segm) for i in range(segm)]
    o = St._netz("Seife", V, F, mat); St._richten(o, False); o.location.z = z; return o

B, T, H = 9.4, 6.4, 3.0            # neues Stück
MB, MT, MD = 6.5, 4.0, .62         # Mulde
NEU = dict(mulde=(MB, MT, MD))
def rest(mat, b=MB - .12, t=MT - .12, h=.95, saat=3, **k): return riegel(b, t, h, mat, n=2.15, p=2.3, unruhe=.004, saat=saat, **k)

was = [a for a in sys.argv if a.startswith("motiv") or a == "bogen"] or ["motiv2", "motiv3"]
roS, grS, flS, geS = (1, .22, .10), (.25, 1, .4), (.8, .6, 1), (1, .7, .12)
ro = lambda **k: seifenmasse(ROT, roS, **k)
gr = lambda **k: seifenmasse(GRUEN, grS, **k)
fl = lambda **k: seifenmasse(FLIEDER, flS, **k)
ge = lambda **k: seifenmasse(GELB, geS, **k)

if "motiv2" in was:     # Nah: grüner Rest sitzt im roten Stück
    neu(1440, 1800, kontrast="hart")
    s = riegel(B, T, H, ro(stempel=(4.6, "vorn", (-.4, 1.42))), **NEU); r = rest(gr(), z=H - MD + .02)
    g = Gruppe(s=s, r=r); ort(g, 0, 0, 0, (0, 0, 20)); nahtlos("#f6a3b6", g); bl = blasen([(-3.3, 1.2, .5, 26, .42), (3.2, -.6, .45, 20, .34), (-4.6, -1.7, .4, 9, .3)]); licht_farbset(g, schatten="hart", azimut=-104)
    kamera(g, azimut=0, hoehe=27, brennweite=100, platz="oben", fuell=1.40, versatz=(.10, -.085)); bild("motiv2.jpg")
if "motiv3" in was:     # Von oben: vier Generationen
    neu(1440, 1800, kontrast="hart")
    s = riegel(B, T, H, ge(), **NEU); a = H - MD
    r1 = rest(fl(), z=a + .02, mulde=(MB * .68, MT * .66, .16), wulst=.012)
    r2 = rest(ro(), b=MB * .67, t=MT * .65, h=.5, z=a + .50, mulde=(MB * .40, MT * .38, .10), wulst=.01, saat=5)
    r3 = rest(gr(), b=MB * .39, t=MT * .37, h=.34, z=a + .72, saat=8)
    g = Gruppe(s=s, a=r1, b=r2, c=r3); ort(g, 0, 0, 0, (0, 0, 64)); nahtlos("#0c5a38", g); bl = blasen([(-1.9, 2.9, .45, 24, .40), (1.5, -3.6, .4, 16, .32)]); licht_farbset(g, schatten="hart", azimut=-62)
    kamera(g, azimut=0, hoehe=84, brennweite=100, platz="oben", fuell=1.34, versatz=(.02, -.15), lotrecht=False); bild("motiv3.jpg")
if "bogen" in was:      # Einzelteile für Motiv 1 und Film, senkrecht von oben, freigestellt, je 10.4 x 6.82 cm; dazu EIN Licht wie in den Motiven
    st = dict(stempel=(5.0, "oben", (0, -.05)))
    def alt(i, f):        # abgenutzt: flacher, runder, Mulde fast weg
        u = (i + 1) / 4; return riegel(B * f, T * (f - .03 * i), H * (1 - .55 * u), ro(), mulde=((MB * (1 - .10 * u)), MT * (1 - .10 * u), MD * (1 - .5 * u)), n=2.7 - .5 * u, p=2.8, unruhe=.004, saat=20 + i)
    TEILE = [lambda: riegel(B, T, H, ro(**st), **NEU), lambda: riegel(B, T, H, fl(**st), **NEU), lambda: riegel(B, T, H, ge(**st), **NEU), lambda: alt(0, .92), lambda: alt(1, .83), lambda: alt(2, .75),
             lambda: rest(gr()), lambda: rest(ro(), saat=5), lambda: rest(fl(), saat=8)]
    mass = lambda: riegel(B, T, H, None, **NEU)
    for i in range(9):
        if os.path.exists(St._pfad(f"teil-{i}.png")): continue
        bau = TEILE[i]
        neu(1040, 682, kontrast="hart"); o = bau(); m = mass(); g = nahtlos("#b9b9b9", m); licht_farbset(m, schatten="hart", azimut=-62); bpy.data.objects.remove(m)
        kamera(o, azimut=0, hoehe=89.9, brennweite=300, lotrecht=False, blende=20); g.visible_camera = False
        K = bpy.context.scene.camera; K.data.type = "ORTHO"; K.data.ortho_scale = 10.4; K.data.shift_x = K.data.shift_y = 0; K.location = (0, 0, 60); K.rotation_euler = (0, 0, 0); K.data.dof.use_dof = False; K.data.clip_end = 200
        a, t = St._render(True); a = np.concatenate([St._entwickeln(a, False)[..., :3], a[..., 3:]], -1); St._schreibe(a, St._pfad(f"teil-{i}.png")); St.sag(f"Teil {i} {a.shape} {t:.1f} s")
