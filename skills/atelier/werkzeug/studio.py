# Atelier-Fotostudio für Blender/Cycles.  Start: node studio.mjs skript.py [--entwurf]
# Masse: 1 Einheit = 1 Zentimeter. Produkt steht auf z=0 im Ursprung, Kamera blickt aus -Y, +X ist rechts.
import bpy, bmesh, sys, os, math, time, json, hashlib, shutil, subprocess, tempfile, re, random
import numpy as np
from mathutils import Vector, Matrix
from math import pi, sin, cos, tan, radians, degrees, sqrt

HIER = os.path.dirname(os.path.abspath(__file__))
LAGER = os.path.expanduser("~/.cache/atelier"); GRENZE = 600 * 2**20
ENTWURF = False; START = time.time()
Z = dict(breite=2000, hoehe=1250, sekunden=75, korn=.008, glanz=.10, vignette=.07, farbe=1.12)
def _werkzeug(n): return shutil.which(n) or next((p for p in (f"/opt/homebrew/bin/{n}", f"/usr/local/bin/{n}") if os.path.exists(p)), None)
def sag(*a): print("STUDIO", *a, flush=True)

# ───────────────────────── Aufbau ─────────────────────────
def _gpu_zeichen(): return os.path.join(LAGER, "gpu-bereit-" + re.sub(r"\W+", "-", f"{bpy.app.version_string}-{os.uname().release}"))
def _gpu_bereit():
    """GPU erst, wenn Metal die Kernel fertig übersetzt hat (node studio.mjs vorbereiten); sonst CPU."""
    w = os.environ.get("ATELIER_GERAET", ""); return w == "gpu" or (w != "cpu" and os.path.exists(_gpu_zeichen()))
def neu(breite=2000, hoehe=1250, belichtung=0.0, kontrast="mittel", sekunden=75):
    """Leeres Studio. kontrast: weich | mittel | hart. sekunden = Obergrenze fürs Rendern."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene; Z.update(breite=breite, hoehe=hoehe, sekunden=sekunden); s.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences; gpu = _gpu_bereit()
    if gpu:
        try:
            p.compute_device_type = "METAL"; p.kernel_optimization_level = "OFF"; p.get_devices()
            for d in p.devices: d.use = d.type != "CPU"
            s.cycles.device = "GPU"
        except Exception as e: gpu = False; sag("Hinweis: keine Metal-GPU,", e)
    if not gpu and not os.environ.get("ATELIER_GERAET"): sag("Rechnet auf der CPU. Einmal im Hintergrund ausführen: node studio.mjs vorbereiten (Metal-Kernel, einige Minuten), danach rechnet die GPU.")
    if not gpu: s.cycles.device = "CPU"; s.render.threads_mode = "FIXED"; s.render.threads = int(os.environ.get("ATELIER_KERNE", 6))
    c = s.cycles
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    for k, v in dict(denoising_use_gpu=gpu, denoising_prefilter="FAST" if ENTWURF else "ACCURATE", use_adaptive_sampling=True,
        adaptive_threshold=.08 if ENTWURF else .02, samples=(48 if gpu else 24) if ENTWURF else (224 if gpu else 64), adaptive_min_samples=12 if ENTWURF else 32,
        time_limit=9 if ENTWURF else min(sekunden, 45), max_bounces=12, diffuse_bounces=4, glossy_bounces=6, transmission_bounces=12, transparent_max_bounces=16,
        sample_clamp_indirect=6, blur_glossy=.4, caustics_reflective=False, caustics_refractive=True, use_light_tree=True).items():
        try: setattr(c, k, v)
        except Exception: pass
    f = min(1, (900 if gpu else 640) / max(breite, hoehe)) if ENTWURF else 1
    r = s.render; r.resolution_x = round(breite * f); r.resolution_y = round(hoehe * f); r.resolution_percentage = 100
    r.use_persistent_data = False; r.filter_size = 1.35 if hasattr(r, "filter_size") else 1.5
    v = s.view_settings; v.view_transform = "AgX"; v.exposure = belichtung
    v.look = {"weich": "AgX - Base Contrast", "mittel": "AgX - Medium High Contrast", "hart": "AgX - High Contrast"}[kontrast]
    umgebung((.5, .55, .6), .05)

# ───────────────────────── Farbe ─────────────────────────
def rgb(f):
    """'#e4572e' oder (r,g,b) linear → linear."""
    if isinstance(f, str):
        h = f.lstrip("#"); h = "".join(c * 2 for c in h) if len(h) == 3 else h
        return tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055)**2.4)(int(h[i:i+2], 16) / 255) for i in (0, 2, 4))
    return tuple(f[:3])
def satt(f, k=1.35):
    """Farbe kräftiger bei gleicher Helligkeit: AgX nimmt hellen Farben Sättigung, das gleicht es aus."""
    c = rgb(f); l = .2126*c[0] + .7152*c[1] + .0722*c[2]; return tuple(max(.002, min(.95, l + (x - l) * k)) for x in c)
def _bb(K):
    t = K / 100
    r = 255 if t <= 66 else 329.7 * (t - 60)**-.1332; g = 99.47 * math.log(t) - 161.12 if t <= 66 else 288.12 * (t - 60)**-.0755
    b = 255 if t >= 66 else 0 if t <= 19 else 138.52 * math.log(t - 10) - 305.04
    return [(max(0, min(255, x)) / 255)**2.2 for x in (r, g, b)]
def kelvin(K, weiss=5600):
    """Lichtfarbe relativ zum Weissabgleich der Kamera: 5600 neutral, 3200 warm, 9000 kühl."""
    a, w = _bb(K), _bb(weiss); c = [x / max(y, 1e-4) for x, y in zip(a, w)]; l = .2126*c[0] + .7152*c[1] + .0722*c[2]
    return tuple(x / l for x in c)

# ───────────────────────── Knoten ─────────────────────────
def _n(nt, typ, eing=None, **eig):
    n = nt.nodes.new(typ)
    for k, v in eig.items(): setattr(n, k, v)
    for k, v in (eing or {}).items():
        s = n.inputs[k] if isinstance(k, int) else next(i for i in n.inputs if i.name == k and i.enabled)
        if isinstance(v, bpy.types.NodeSocket): nt.links.new(v, s)
        elif hasattr(s.default_value, "__len__") and len(s.default_value) == 4 and hasattr(v, "__len__") and len(v) == 3: s.default_value = (*v, 1)
        else: s.default_value = v
    return n
def _rechne(nt, op, a, b=0.0, c=0.0): return _n(nt, "ShaderNodeMath", {0: a, 1: b, 2: c}, operation=op).outputs[0]
def _spanne(nt, x, a, b, c, d): return _n(nt, "ShaderNodeMapRange", {"Value": x, "From Min": a, "From Max": b, "To Min": c, "To Max": d}).outputs[0]
def _misch(nt, f, a, b, art="MIX"):
    n = _n(nt, "ShaderNodeMix", data_type="RGBA", blend_type=art); n.inputs[0].default_value = 0
    for s, v in ((n.inputs[0], f), (n.inputs[6], a), (n.inputs[7], b)):
        if isinstance(v, bpy.types.NodeSocket): nt.links.new(v, s)
        else: s.default_value = v if not hasattr(v, "__len__") else (*v[:3], 1)
    return n.outputs[2]
def _rampe(nt, x, *stufen):
    n = _n(nt, "ShaderNodeValToRGB", {0: x}); e = n.color_ramp.elements
    while len(e) < len(stufen): e.new(.5)
    for el, (p, f) in zip(e, stufen): el.position = p; el.color = (*f, 1) if hasattr(f, "__len__") else (f, f, f, 1)
    return n.outputs[0]
def _stoff(name, **p):
    """Principled-Material; Schlüssel wie im Knoten, Werte dürfen Anschlüsse sein."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = _n(nt, "ShaderNodeOutputMaterial"); b = _n(nt, "ShaderNodeBsdfPrincipled"); nt.links.new(b.outputs[0], o.inputs[0]); setze(m, **p); return m
def _teil(m, typ="BSDF_PRINCIPLED"): return next(n for n in m.node_tree.nodes if n.type == typ)
def setze(m, **p):
    """Werte nachträglich ändern: setze(mat, Roughness=.3, Coat_Weight=1)."""
    b = _teil(m)
    for k, v in p.items():
        s = b.inputs[k.replace("_", " ")]
        if isinstance(v, bpy.types.NodeSocket): m.node_tree.links.new(v, s)
        else: s.default_value = (*v, 1) if hasattr(v, "__len__") and len(v) == 3 and hasattr(s.default_value, "__len__") and len(s.default_value) == 4 else v
    return m
def _ort(nt, art="Object", skala=(1, 1, 1), dreh=(0, 0, 0)):
    t = _n(nt, "ShaderNodeTexCoord").outputs[art]
    return _n(nt, "ShaderNodeMapping", {"Vector": t, "Scale": skala, "Rotation": dreh}).outputs[0]
def _rausch(nt, v, skala, detail=4, rauh=.55): return _n(nt, "ShaderNodeTexNoise", {"Vector": v, "Scale": skala, "Detail": detail, "Roughness": rauh}).outputs[0]
def _relief(nt, h, staerke=.1, tiefe=.01, normal=None):
    e = {"Height": h, "Strength": staerke, "Distance": tiefe}
    if normal: e["Normal"] = normal
    return _n(nt, "ShaderNodeBump", e).outputs[0]
def _leben(nt, grund, hub=.06, skala=.5):
    """Leicht ungleichmässige Rauheit: nichts Echtes ist überall gleich glatt."""
    return _spanne(nt, _rausch(nt, _ort(nt), skala, 6, .65), .3, .7, max(0, grund - hub), min(1, grund + hub))

# ───────────────────────── Materialien ─────────────────────────
METALL = dict(alu=(.83, .84, .85), stahl=(.60, .59, .57), chrom=(.62, .63, .65), messing=(.86, .60, .26), kupfer=(.93, .52, .36), gold=(1.0, .70, .30), schwarz=(.035, .036, .04), titan=(.46, .43, .40))
def metall(farbe="alu", art="gestrahlt", rauheit=None, richtung="X"):
    """art: gestrahlt | gebuerstet (Striche entlang richtung) | gedreht (Rillen um Z) | poliert"""
    m = _stoff("Metall"); nt = m.node_tree; f = METALL.get(farbe) or rgb(farbe)
    r = rauheit if rauheit is not None else dict(gestrahlt=.34, gebuerstet=.27, gedreht=.24, poliert=.06)[art]
    if art == "gestrahlt": return setze(m, Base_Color=f, Metallic=1, Roughness=_leben(nt, r, .03), Normal=_relief(nt, _rausch(nt, _ort(nt), 45, 2), .12, .004))
    if art == "poliert": return setze(m, Base_Color=f, Metallic=1, Roughness=_leben(nt, r, .025, .9))
    if art == "gebuerstet":
        i = "XYZ".index(richtung); sk = [38, 38, 38]; sk[i] = .35; ax = [0, 0, 0]; ax[i] = 1; quer = [[0, 1, 0], [0, 0, 1], [1, 0, 0]][i]
        strich = _rausch(nt, _ort(nt, skala=sk), 1, 5, .7)
        T = _n(nt, "ShaderNodeVectorTransform", {0: ax}, vector_type="VECTOR", convert_from="OBJECT", convert_to="WORLD").outputs[0]
    else:
        x = _n(nt, "ShaderNodeSeparateXYZ", {0: _ort(nt)}); R = _rechne(nt, "SQRT", _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", x.outputs[0], x.outputs[0]), _rechne(nt, "MULTIPLY", x.outputs[1], x.outputs[1])))
        strich = _rausch(nt, _n(nt, "ShaderNodeCombineXYZ", {0: R, 1: x.outputs[2]}).outputs[0], 30, 4, .7)
        T = _n(nt, "ShaderNodeTangent", direction_type="RADIAL", axis="Z").outputs[0]
    return setze(m, Base_Color=_misch(nt, _spanne(nt, strich, .3, .7, 0, 1), [x * .86 for x in f], f), Metallic=1, Roughness=_spanne(nt, strich, .3, .7, r - .05, r + .08),
        Anisotropic=.72, Anisotropic_Rotation=.25, Tangent=T, Normal=_relief(nt, strich, .10, .004))
def lack(farbe="#c8102e", rauheit=.30, effekt=0.0, klar=1.0):
    """Lackiertes Metall/Holz: Grundfarbe + Klarlack. effekt 0..1 = Metallic-Anteil."""
    m = _stoff("Lack"); nt = m.node_tree
    wellig = _relief(nt, _rausch(nt, _ort(nt), 1.6, 2), .035, .02)
    return setze(m, Base_Color=rgb(farbe), Metallic=effekt, Roughness=_leben(nt, rauheit, .05), Specular_IOR_Level=.15, Coat_Weight=klar, Coat_Roughness=.035, Coat_IOR=1.5, Coat_Normal=wellig)
def kunststoff(farbe="#1b1b1d", glanz=.35, korn=.5):
    """Gehäuse. glanz .1 matt … .9 Klavierlack; korn = feine Erodierstruktur."""
    m = _stoff("Kunststoff"); nt = m.node_tree; r = .62 - .56 * glanz
    return setze(m, Base_Color=rgb(farbe), Roughness=_leben(nt, r, .05), IOR=1.48, Subsurface_Weight=.06, Subsurface_Radius=(.1, .08, .06), Subsurface_Scale=.3, Normal=_relief(nt, _rausch(nt, _ort(nt), 38, 3), .22 * korn, .006))
def gummi(farbe="#141415", rillen=0):
    m = _stoff("Gummi"); nt = m.node_tree; h = _rausch(nt, _ort(nt), 30, 3)
    return setze(m, Base_Color=rgb(farbe), Roughness=_leben(nt, .62, .08), IOR=1.5, Sheen_Weight=.12, Sheen_Roughness=.4, Normal=_relief(nt, h, .2, .008))
def keramik(farbe="#efe9df", glanz=.8, sprenkel=0.0, sprenkelfarbe="#3a2d22"):
    """glanz 1 = Porzellanglasur, .2 = matte Steinzeugglasur. sprenkel 0..1"""
    m = _stoff("Keramik"); nt = m.node_tree; v = _ort(nt); f = rgb(farbe)
    ton = _misch(nt, _spanne(nt, _rausch(nt, v, .35, 5), .35, .65, 0, 1), [x * .90 for x in f], f)
    if sprenkel:
        p = _n(nt, "ShaderNodeTexVoronoi", {"Vector": v, "Scale": 5.5, "Randomness": 1}); w = _rausch(nt, v, 2.2, 2)
        ton = _misch(nt, _rechne(nt, "LESS_THAN", p.outputs[0], _spanne(nt, w, .4, .75, 0, .20 * sprenkel)), ton, rgb(sprenkelfarbe))
    glasur = _relief(nt, _rausch(nt, v, 1.1, 3), .06, .03)
    return setze(m, Base_Color=ton, Roughness=.5, Subsurface_Weight=.12, Subsurface_Radius=(.5, .35, .25), Subsurface_Scale=.25, Coat_Weight=.35 + .65 * glanz, Coat_Roughness=_leben(nt, .42 - .39 * glanz, .02), Coat_Normal=glasur, Normal=_relief(nt, _rausch(nt, v, 14, 4), .07, .01))
def _schattenlicht(m, farbe=(1, 1, 1), kern=.92, rand=.25):
    """Glas wirft hellen, getönten Schatten mit dunklem Rand statt schwarz (spart Kaustik-Rauschen)."""
    nt = m.node_tree; b = _teil(m); o = _teil(m, "OUTPUT_MATERIAL")
    g = _n(nt, "ShaderNodeLayerWeight", {0: .35}).outputs["Facing"]
    t = _n(nt, "ShaderNodeBsdfTransparent", {0: _misch(nt, g, [x * kern for x in farbe], [x * rand for x in farbe])})
    lp = _n(nt, "ShaderNodeLightPath"); f = _rechne(nt, "MAXIMUM", lp.outputs["Is Shadow Ray"], lp.outputs["Is Diffuse Ray"])
    nt.links.new(_n(nt, "ShaderNodeMixShader", {0: f, 1: b.outputs[0], 2: t.outputs[0]}).outputs[0], o.inputs[0]); return m
def klarglas(farbe=None, matt=0.0, toenung=.15):
    """farbe = Glasfarbe (Volumenfärbung, toenung = Stärke je cm). matt .3 = satiniert."""
    m = _stoff("Glas", Base_Color=(1, 1, 1), Transmission_Weight=1, Roughness=matt, IOR=1.5)
    if farbe:
        nt = m.node_tree; nt.links.new(_n(nt, "ShaderNodeVolumeAbsorption", {"Color": rgb(farbe), "Density": toenung * 1.6}).outputs[0], _teil(m, "OUTPUT_MATERIAL").inputs[1])
    return _schattenlicht(m, rgb(farbe) if farbe else (1, 1, 1))
def fluessigkeit(farbe="#e8a24a", dichte=.35, ior=1.36):
    m = _stoff("Flüssigkeit", Base_Color=(1, 1, 1), Transmission_Weight=1, Roughness=0, IOR=ior); nt = m.node_tree
    nt.links.new(_n(nt, "ShaderNodeVolumeAbsorption", {"Color": rgb(farbe), "Density": dichte}).outputs[0], _teil(m, "OUTPUT_MATERIAL").inputs[1])
    return _schattenlicht(m, (1, 1, 1), .96, .6)
def opalglas(farbe="#f4f1ea", leuchten=0.0, K=2900, satin=.25):
    """Mundgeblasenes Milchglas. leuchten 0 = aus, 1.5–4 = von innen beleuchtet (Rand dunkler, Mitte heller)."""
    m = _stoff("Opalglas"); nt = m.node_tree; g = _n(nt, "ShaderNodeLayerWeight", {0: .5}).outputs["Facing"]; w = kelvin(K, 4600)
    return setze(m, Base_Color=rgb(farbe), Subsurface_Weight=1, Subsurface_Radius=(1, .85, .7), Subsurface_Scale=.8, Roughness=.35, Coat_Weight=1, Coat_Roughness=satin, IOR=1.5,
        Emission_Color=_misch(nt, _spanne(nt, g, 0, 1, 0, 1), w, [w[0] * .62, w[1] * .46, w[2] * .30]), Emission_Strength=leuchten)
def papier(farbe="#f3efe6", faser=1.0):
    m = _stoff("Papier"); nt = m.node_tree; v = _ort(nt); f = rgb(farbe); h = _rausch(nt, _ort(nt, skala=(1, 2.2, 1.3)), 13, 5, .7)
    return setze(m, Base_Color=_misch(nt, _spanne(nt, h, .3, .7, 0, 1), [x * .94 for x in f], f), Roughness=.82, IOR=1.4, Specular_IOR_Level=.35, Normal=_relief(nt, h, .16 * faser, .012))
STOFF = dict(leinen="rough_linen", jersey="cotton_jersey", jeans="denim_fabric_03", wolle="poly_wool_herringbone", boucle="polar_fleece", samt="velour_velvet", frottee="terry_cloth", strick="knitted_fleece")
def stoff(farbe="#8c8478", art="leinen", flausch=.35, skala=1.0, zweite=None, uv=False):
    """Fotografiertes Gewebe: leinen jersey jeans wolle boucle samt frottee strick. farbe = mittlere Farbe."""
    fein = art if not isinstance(art, str) else 9; f = rgb(farbe)
    m = None if zweite else textur_material(STOFF.get(art, art) if isinstance(art, str) else "rough_linen", skala, "Z", farbe=farbe, relief=1.3, streuung=.05, uv=uv, Sheen_Weight=flausch, Sheen_Roughness=.45, Sheen_Tint=[min(1, x * 1.5 + .1) for x in f])
    return m or _gewebe(farbe, fein, flausch, zweite)
def _gewebe(farbe="#8c8478", feinheit=9.0, flausch=.4, zweite=None):
    """Leinwandbindung. feinheit = Fäden je cm (Bezugsstoff 6–12). zweite = Farbe der Querfäden. Nutzt UV oder Objektmass."""
    m = _stoff("Stoff"); nt = m.node_tree; v = _ort(nt); f = rgb(farbe); q = rgb(zweite) if zweite else [x * .8 for x in f]
    v = _n(nt, "ShaderNodeVectorMath", {0: v, 1: _n(nt, "ShaderNodeVectorMath", {0: _n(nt, "ShaderNodeTexNoise", {"Vector": v, "Scale": 2.5, "Detail": 3}).outputs[1], 1: (.05, .05, .05)}, operation="MULTIPLY").outputs[0]}, operation="ADD").outputs[0]
    x = _n(nt, "ShaderNodeSeparateXYZ", {0: v}); k = feinheit * pi; zz = _rechne(nt, "ADD", x.outputs[1], x.outputs[2]); xx = x.outputs[0]
    a, b = _rechne(nt, "SINE", _rechne(nt, "MULTIPLY", xx, k)), _rechne(nt, "SINE", _rechne(nt, "MULTIPLY", zz, k)); ab = _rechne(nt, "MULTIPLY", a, b)
    kette = _rechne(nt, "GREATER_THAN", ab, 0); h = _rechne(nt, "POWER", _rechne(nt, "ABSOLUTE", ab), .5); faser = _rausch(nt, v, feinheit * 5, 3)
    farb = _misch(nt, _spanne(nt, _rausch(nt, v, 1.2, 5), .3, .7, 0, .35), _misch(nt, kette, q, f), [x * .7 for x in f]); farb = _misch(nt, _spanne(nt, h, 0, .7, .65, 0), farb, [x * .25 for x in f])
    return setze(m, Base_Color=farb, Roughness=.9, Specular_IOR_Level=.2, Sheen_Weight=flausch, Sheen_Roughness=.45, Sheen_Tint=[min(1, x * 1.5 + .1) for x in f], Normal=_relief(nt, _rechne(nt, "ADD", h, _rechne(nt, "MULTIPLY", faser, .5)), .55, .35 / feinheit))
def leder(farbe="#2a1c14", skala=.7): return textur_material("leather_white", skala, "Z", farbe=farbe, relief=1.6, streuung=.05) or _narben(farbe)
def beton(farbe="#a7a39b", skala=.5): return textur_material("painted_plaster_wall", skala, "Z", farbe=farbe, streuung=.08, relief=1.4) or gips(farbe, 2)
def _narben(farbe="#2a1c14"):
    m = _stoff("Leder"); nt = m.node_tree; v = _ort(nt); f = rgb(farbe)
    z = _n(nt, "ShaderNodeTexVoronoi", {"Vector": _n(nt, "ShaderNodeVectorMath", {0: v, 1: _n(nt, "ShaderNodeTexNoise", {"Vector": v, "Scale": 6}).outputs[1]}, operation="ADD").outputs[0], "Scale": 9}, feature="DISTANCE_TO_EDGE").outputs[0]
    n = _spanne(nt, z, 0, .12, 0, 1)
    return setze(m, Base_Color=_misch(nt, n, [x * .6 for x in f], f), Roughness=_leben(nt, .46, .1), Coat_Weight=.15, Coat_Roughness=.3, Sheen_Weight=.05, Normal=_relief(nt, n, .3, .012))
def leuchtet(farbe=None, staerke=5, K=3000):
    m = _stoff("Licht"); return setze(m, Base_Color=(0, 0, 0), Emission_Color=rgb(farbe) if farbe else kelvin(K), Emission_Strength=staerke)
HOLZ = dict(eiche=("oak_veneer_05", "#bb966c"), eiche_hell=("oak_veneer_05", "#cdab82"), raeuchereiche=("oak_veneer_05", "#5a4130"), esche=("oak_veneer_03", "#d6bc97"), fichte=("oak_veneer_03", "#d9b27c"), kiefer=("oak_veneer_03", "#d2a066"),
    nussbaum=("american_walnut_veneer", "#6e4a31"), kirsche=("american_walnut_veneer", "#a3643c"), teak=("american_walnut_veneer", "#96683f"), schwarz=("american_walnut_veneer", "#1d1a18"), ahorn=("white_maple_veneer", None),
    sperrholz=("plywood", None), dielen=("oak_wood_planks", None), fichtendielen=("hinoki_planks", None), altholz=("wood_table_worn", None))
def holz(art="eiche", richtung="X", skala=1.0, lack=.12, farbe=None):
    """Fotografiertes Holz, Maserung entlang richtung. Jedes Brett = eigenes Objekt, dann hat jedes seine eigene Zeichnung und Helligkeit.
    skala 1 = echtes Mass (Möbel); kleine Teile unter 15 cm .4–.6. art auch als Poly-Haven-Kennung."""
    k, f = HOLZ.get(art, (art, None)); return textur_material(k, skala, richtung, klar=lack, farbe=farbe or f, relief=1.2) or _holz_ersatz()
def _holz_ersatz():
    m = _stoff("Holz"); nt = m.node_tree; h = _rausch(nt, _ort(nt, skala=(.06, 1, 1)), 3, 8, .65)
    return setze(m, Base_Color=_rampe(nt, h, (.3, (.16, .08, .035)), (.7, (.42, .25, .12))), Roughness=_spanne(nt, h, .3, .7, .55, .4), Normal=_relief(nt, h, .15, .02))
def bild_material(pfad, rauheit=.45, klar=0.0, leuchten=0.0, metall=0.0, uv=True):
    """Bild (PNG mit Alpha möglich) als Aufdruck. leuchten>0 = Bildschirm."""
    m = _stoff("Bild"); nt = m.node_tree; t = _n(nt, "ShaderNodeTexImage", image=bpy.data.images.load(os.path.abspath(pfad), check_existing=True), extension="EXTEND", interpolation="Cubic")
    if leuchten: return setze(m, Base_Color=(.004, .004, .005), Roughness=.05, Emission_Color=t.outputs[0], Emission_Strength=leuchten, Coat_Weight=1, Coat_Roughness=.02)
    return setze(m, Base_Color=t.outputs[0], Alpha=t.outputs[1], Metallic=metall, Roughness=rauheit, Coat_Weight=klar, Coat_Roughness=.04, Normal=_relief(nt, _rausch(nt, _ort(nt), 22, 4), .05, .006))
def druck(html, breite=1600, hoehe=1000, ablage=None):
    """Etikett/Bildschirm aus HTML+CSS als PNG (durchsichtiger Grund). Gibt den Pfad zurück, zwischengespeichert."""
    k = hashlib.sha1(f"{html}{breite}{hoehe}".encode()).hexdigest()[:16]; aus = os.path.join(LAGER, "druck", k + ".png")
    if not os.path.exists(aus):
        os.makedirs(os.path.dirname(aus), exist_ok=True); q = aus[:-4] + ".html"
        open(q, "w").write(f"<!doctype html><meta charset=utf-8><style>*{{box-sizing:border-box;margin:0}}html,body{{width:{breite}px;height:{hoehe}px;overflow:hidden;background:transparent}}</style>{html}")
        r = subprocess.run([_werkzeug("node"), os.path.join(HIER, "studio.mjs"), "druck", q, aus, f"{breite}x{hoehe}"], capture_output=True, text=True)
        if not os.path.exists(aus): raise RuntimeError("druck: " + (r.stderr or r.stdout)[-400:])
    return aus

# ───────────────────────── Formen ─────────────────────────
def _netz(name, v, f, mat=None, uv=None, glatt=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.update()
    if uv is not None: me.uv_layers.new(name="UV").data.foreach_set("uv", np.asarray(uv, np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if glatt: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if mat: me.materials.append(mat)
    return o
def netz(punkte, flaechen, material=None, kante=.08, name="Netz"):
    """Eigene Form aus Eckpunkten und Flächen, Kanten gleich gebrochen (kante in cm, 0 = scharf)."""
    o = _netz(name, punkte, flaechen, material, glatt=False); _richten(o, False)
    return fase(o, kante) if kante else o
def _richten(o, gewichtet=True):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if gewichtet: m = o.modifiers.new("Normalen", "WEIGHTED_NORMAL"); m.mode = "FACE_AREA"; m.weight = 60; m.keep_sharp = True
    return o
def runden(p, r=.1, n=8, zu=False):
    """Eckpunkte (x, z[, eigener Radius]) → Linie mit echten Bögen."""
    P = [Vector(q[:2]) for q in p]; R = [q[2] if len(q) > 2 else r for q in p]; N = len(P); aus = []
    for i in range(N):
        if not zu and i in (0, N - 1): aus.append(P[i]); continue
        a, b, c = P[i - 1], P[i], P[(i + 1) % N]; u, w = a - b, c - b; lu, lw = u.length, w.length
        if lu < 1e-6 or lw < 1e-6: continue
        u /= lu; w /= lw; t = math.acos(max(-1, min(1, u.dot(w))))
        if R[i] <= 0 or t > pi - .02 or t < .02: aus.append(b); continue
        d = min(R[i] / tan(t / 2), .49 * lu if (zu or i > 1) else .98 * lu, .49 * lw if (zu or i < N - 2) else .98 * lw); rr = d * tan(t / 2); m = b + (u + w).normalized() * (rr / sin(t / 2))
        a0 = b + u * d - m; a1 = b + w * d - m; ges = a0.angle(a1) if a0.length > 1e-9 else 0; vz = 1 if a0.x * a1.y - a0.y * a1.x > 0 else -1
        for k in range(n + 1): g = vz * ges * k / n; aus.append(m + Vector((a0.x * cos(g) - a0.y * sin(g), a0.x * sin(g) + a0.y * cos(g))))
    return [tuple(q) for q in aus]
def _versatz(p, d):
    P = [Vector(q[:2]) for q in p]; N = len(P); aus = []
    nn = [Vector((-(P[i+1] - P[i]).y, (P[i+1] - P[i]).x)).normalized() for i in range(N - 1)]
    for i in range(N):
        if i == 0: q = P[0] + nn[0] * d; q = Vector((0, q.y)) if P[0].x < 1e-6 else q
        elif i == N - 1: q = P[-1] + nn[-1] * d
        else: h = (nn[i-1] + nn[i]).normalized(); q = P[i] + h * (d / max(.3, h.dot(nn[i])))
        aus.append((max(0, q.x), q.y))
    return aus
def drehkoerper(punkte, material=None, rundung=.08, wand=None, ring=False, segmente=256, name="Drehkörper", bogen=8):
    """Profil (radius, z[, eckradius]) von unten innen nach oben aussen, um Z gedreht. rundung = Radius aller Ecken.
    wand=.3 macht aus der Aussenlinie ein Gefäss mit runder Lippe. ring=True: geschlossenes Profil ohne Achse (Reifen, Polster)."""
    if wand:
        innen = [(*q, *([p[2]] if len(p) > 2 else [])) for q, p in zip(_versatz(punkte, wand), punkte)]
        punkte = [*punkte[:-1], (*punkte[-1][:2], wand * .48), (*innen[-1][:2], wand * .48), *innen[:-1][::-1]]
    p = runden(punkte, rundung, bogen, ring); N = len(p); S = segmente; v = []; idx = []; s = [0]
    for a, b in zip(p, p[1:]): s.append(s[-1] + math.dist(a, b))
    for r, z in p:
        if r < 1e-5: idx.append([len(v)] * S); v.append((0, 0, z))
        else: idx.append(list(range(len(v), len(v) + S))); v += [(r * sin(2*pi*k/S), -r * cos(2*pi*k/S), z) for k in range(S)]
    f, uv = [], []; um = 2 * pi * max(q[0] for q in p)
    for i in range(N if ring else N - 1):
        a, b = idx[i], idx[(i + 1) % N]; t0, t1 = s[i] / um, s[(i + 1) % N] / um if i < N - 1 else (s[-1] + .1) / um
        for k in range(S):
            l = (k + 1) % S; u0, u1 = k / S, (k + 1) / S; q = [(a[k], (u0, t0)), (a[l], (u1, t0)), (b[l], (u1, t1)), (b[k], (u0, t1))]; g = [];
            for x in q:
                if x[0] not in [y[0] for y in g]: g.append(x)
            if len(g) > 2: f.append([x[0] for x in g]); uv += [x[1] for x in g]
    return _richten(_netz(name, v, f, material, uv))
def _umriss(b, t, r, n=2.35, k=14):
    r = max(1e-4, min(r, b / 2 - 1e-4, t / 2 - 1e-4)); aus = []
    for q in range(4):
        cx, cy = (b/2 - r) * (1 if q in (0, 3) else -1), (t/2 - r) * (1 if q < 2 else -1)
        for i in range(k + 1): a = pi/2 * (q + i / k); c, s = cos(a), sin(a); aus.append((cx + r * math.copysign(abs(c)**(2/n), c), cy + r * math.copysign(abs(s)**(2/n), s)))
    return aus
def quader(b, t, h, radius=.6, fase=.12, material=None, unten=None, z=0.0, name="Quader", hohl=None):
    """Körper mit weichen Ecken: b breit (X), t tief (Y), h hoch, steht auf z. radius = senkrechte Ecken, fase = Kante oben/unten.
    hohl = Wandstärke → oben offene Schale."""
    unten = fase if unten is None else unten; k = 8; L = []
    for i in range(k + 1): a = pi/2 * i / k; L.append((unten * (1 - sin(a)), unten * (1 - cos(a))))
    if hohl:
        w = hohl; e = w * .45; bo = max(unten, w)
        for i in range(k + 1): a = pi/2 * i / k; L.append((e * (1 - cos(a)), h - e * (1 - sin(a))))
        for i in range(k + 1): a = pi/2 * i / k; L.append((w - e * (1 - sin(a)), h - e * (1 - cos(a))))
        for i in range(k + 1): a = pi/2 * i / k; L.append((w + bo * .8 * (1 - cos(a)), w + bo * .8 * (1 - sin(a))))
    else:
        for i in range(k + 1): a = pi/2 * i / k; L.append((fase * (1 - cos(a)), h - fase * (1 - sin(a))))
    v, f = [], []; M = 0
    for d, zz in L: u = _umriss(b - 2*d, t - 2*d, max(radius - d, .02)); M = len(u); v += [(x, y, z + zz) for x, y in u]
    for i in range(len(L) - 1):
        for j in range(M): a, c = i * M, (j + 1) % M; f.append((a + j, a + c, a + M + c, a + M + j))
    f += [list(range(M))[::-1], list(range((len(L) - 1) * M, len(L) * M))]
    return _richten(_netz(name, v, f, material))
def rahmen(b, t, radius=1, breite=.5, dicke=.35, material=None, z=0.0):
    """Runder Zierrahmen entlang eines abgerundeten Rechtecks (Einfassung, Dichtung, Griffring), liegt auf z."""
    return ort(zug([(x, y, 0) for x, y in _umriss(b - breite, t - breite, radius, 2, 20)], dicke, breite, material, zu=True, quer=(0, 0, 1), fein=1, name="Rahmen"), 0, 0, z + dicke / 2)
def kugel(radius=5, material=None, z=None, stauch=1.0):
    n = 64; return ort(drehkoerper([(radius * sin(pi*i/n), -radius * stauch * cos(pi*i/n)) if 0 < i < n else (0, -radius * stauch * cos(pi*i/n)) for i in range(n + 1)], material, 0, name="Kugel"), 0, 0, radius * stauch if z is None else z)
def _bahn(pts, n, zu=False):
    P = [Vector(p) for p in pts]; N = len(P); aus = []; g = N if zu else N - 1
    for i in range(g):
        q = [P[(i + k) % N] if zu else P[max(0, min(N - 1, i + k))] for k in (-1, 0, 1, 2)]
        for j in range(n): t = j / n; aus.append(.5 * ((2*q[1]) + (q[2]-q[0])*t + (2*q[0]-5*q[1]+4*q[2]-q[3])*t*t + (3*q[1]-q[0]-3*q[2]+q[3])*t**3))
    return aus if zu else aus + [P[-1]]
def zug(pfad, breite=.6, dicke=None, material=None, eckig=False, zu=False, quer=(1, 0, 0), fein=16, verlauf=None, name="Zug"):
    """Querschnitt entlang einer weichen Kurve durch die Punkte: Kabel, Henkel, Bügel, Riemen.
    breite zeigt entlang quer, dicke senkrecht dazu. eckig=True: Band mit gerundeten Kanten. verlauf(t) = Faktor der Grösse."""
    dicke = dicke or breite; B = _bahn(pfad, fein, zu); N = len(B); v, f = [], []; q0 = Vector(quer)
    U = _umriss(breite, dicke, min(breite, dicke) * .42, 2.2, 6) if eckig else [(breite/2 * cos(2*pi*i/32), dicke/2 * sin(2*pi*i/32)) for i in range(32)]; M = len(U)
    for i, p in enumerate(B):
        T = ((B[(i+1) % N] if zu or i < N-1 else B[i]) - (B[i-1] if zu or i > 0 else B[i])).normalized(); q = q0 - T * q0.dot(T)
        q = q.normalized() if q.length > 1e-3 else T.orthogonal().normalized(); w = T.cross(q); q0 = q if not zu and tuple(quer) == (0, 0, 0) else Vector(quer); k = verlauf(i / (N - 1)) if verlauf else 1
        v += [p + q * (x * k) + w * (y * k) for x, y in U]
    for i in range(N if zu else N - 1):
        for j in range(M): a, b, c = i * M, ((i + 1) % N) * M, (j + 1) % M; f.append((a + j, a + c, b + c, b + j))
    if not zu: f += [list(range(M))[::-1], list(range((N - 1) * M, N * M))]
    o = _richten(_netz(name, v, f, material), False)
    if not zu: fase(o, min(breite, dicke) * .12, 3, 60)
    return o
def fase(o, breite=.05, segmente=4, winkel=30):
    """Kanten brechen – für jedes eigene Netz Pflicht."""
    m = o.modifiers.new("Fase", "BEVEL"); m.width = breite; m.segments = segmente; m.limit_method = "ANGLE"; m.angle_limit = radians(winkel); m.harden_normals = True
    o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons)); return o
def ausschneiden(o, *werkzeuge, kante=.04):
    """Schneidet Körper aus o heraus (Öffnung, Mulde, Fuge) und bricht die neue Kante."""
    for w in werkzeuge:
        for x in o.modifiers: x.show_viewport = x.type != "WEIGHTED_NORMAL"
        m = o.modifiers.new("Schnitt", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = w; m.solver = "EXACT"
        dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); o.modifiers.clear(); o.data = me; bpy.data.objects.remove(w)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    if kante: fase(o, kante, 3, 40)
    n = o.modifiers.new("Normalen", "WEIGHTED_NORMAL"); n.weight = 60; n.keep_sharp = True; return o
def schrift(text, groesse=1.0, material=None, x=0, y=0, z=0, dreh=(90, 0, 0), tiefe=.01, font=None, sperren=1.0):
    """Echter Schriftkörper, mittig. dreh (90,0,0) = steht zur Kamera, (0,0,0) = liegt. font = Pfad zu .ttf/.otf"""
    c = bpy.data.curves.new("Schrift", "FONT"); c.body = text; c.size = groesse; c.extrude = tiefe; c.align_x = "CENTER"; c.align_y = "CENTER"; c.space_character = sperren; c.resolution_u = 6
    if font: c.font = bpy.data.fonts.load(font)
    o = bpy.data.objects.new("Schrift", c); bpy.context.collection.objects.link(o)
    if material: c.materials.append(material)
    return ort(o, x, y, z, dreh)
def wort(text, font=None, hoehe=10, tiefe=3, material=None, fase=.12, sperren=1.0):
    """Stehende 3D-Buchstaben, Versalhöhe in cm, Vorderseite zur Kamera, Wort mittig, Füsse auf z=0. Glatte Rundungen, weiche Kante.
    g.buchstaben = Liste der einzelnen Körper (Ursprung = Mitte unten): einen entfernen und das Produkt an dieselbe Stelle setzen."""
    vf = bpy.data.fonts.load(os.path.abspath(font)) if font else None
    def kurve(t, gr=1.0, fertig=False):
        c = bpy.data.curves.new("Buchstabe", "FONT"); c.body = t; c.size = gr; c.space_character = sperren; c.resolution_u = 40 if fertig else 4
        if vf: c.font = vf
        if fertig: c.extrude = max(.001, tiefe / 2 - fase); c.bevel_depth = fase; c.bevel_resolution = 5; c.offset = -fase
        o = bpy.data.objects.new("Buchstabe", c); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); return o
    def rand(t, gr=1.0):
        o = kurve(t, gr); b = [Vector(q) for q in o.bound_box]; bpy.data.objects.remove(o); return min(q.x for q in b), max(q.x for q in b), min(q.y for q in b), max(q.y for q in b)
    gr = hoehe / max(1e-3, rand("H")[3]); strich = rand("|", gr)[1]; teile = []; lage = []
    for i, z in enumerate(text):
        if z.isspace(): continue
        x0 = rand(text[:i] + "|", gr)[1] - strich if i else 0; o = kurve(z, gr, True); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=hoehe * 2e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        me.transform(Matrix.Rotation(pi / 2, 4, "X")); X = [v.co.x for v in me.vertices]; u = min(v.co.z for v in me.vertices); m = (min(X) + max(X)) / 2; me.transform(Matrix.Translation((-m, 0, 0))); me.materials.clear()
        if material: me.materials.append(material)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=radians(38)); q = bpy.data.objects.new(f"Buchstabe {z}", me); bpy.context.collection.objects.link(q)
        n = q.modifiers.new("Normalen", "WEIGHTED_NORMAL"); n.weight = 60; n.keep_sharp = True; teile.append(q); lage.append((x0 + m, u, min(X) + x0, max(X) + x0))
    tief = min(l[1] for l in lage); unter = tief < -.06 * hoehe; mitte = (min(l[2] for l in lage) + max(l[3] for l in lage)) / 2
    if unter: sag("Hinweis: Buchstaben mit Unterlänge (g j p q y) heben das ganze Wort an; Grossbuchstaben stehen besser.")
    for q, (x, u, *_) in zip(teile, lage): q.location = (x - mitte, 0, -tief if unter else -u)
    g = Gruppe(buchstaben=teile); g.buchstaben = teile; return g
def ort(o, x=0, y=0, z=0, dreh=None):
    k = o.objekt if isinstance(o, Gruppe) else o; k.location = (x, y, z)
    if dreh is not None: k.rotation_euler = [radians(a) for a in (dreh if hasattr(dreh, "__len__") else (0, 0, dreh))]
    return o
class Gruppe:
    """Mehrere Teile als ein Gegenstand; Teile bleiben als g.name erreichbar (g.deckel …)."""
    def __init__(self, **teile):
        self.objekt = bpy.data.objects.new("Gruppe", None); bpy.context.collection.objects.link(self.objekt); self.teile = {}; self.dazu(**teile)
    def dazu(self, **teile):
        for k, t in teile.items():
            if t is None: continue
            self.teile[k] = t; setattr(self, k, t)
            for o in (t if isinstance(t, (list, tuple)) else [t]): (o.objekt if isinstance(o, Gruppe) else o).parent = self.objekt
        return self
def leben(*dinge, lage=.012, dreh=1.6, saat=5):
    """Nichts steht je genau im Raster: verschiebt jedes Teil um einen Hauch (Anteil seiner Grösse) und dreht es ein wenig."""
    z = random.Random(saat)
    for o in [x for d in dinge for x in (d if isinstance(d, (list, tuple)) else [d])]:
        g = _mass(o)[2]; k = o.objekt if isinstance(o, Gruppe) else o; k.location.x += z.gauss(0, lage) * g; k.location.y += z.gauss(0, lage) * g; k.rotation_euler.z += radians(z.gauss(0, dreh))
def alle(ziel):
    """Alle sichtbaren Objekte hinter Objekt, Gruppe oder Liste."""
    if isinstance(ziel, (list, tuple)): return [o for z in ziel for o in alle(z)]
    o = ziel.objekt if isinstance(ziel, Gruppe) else ziel; return [x for x in [o, *o.children_recursive] if x.type in ("MESH", "CURVE", "FONT")]
def _punkte(ziel):
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); aus = []
    for o in alle(ziel): e = o.evaluated_get(dg); aus += [e.matrix_world @ Vector(c) for c in e.bound_box]
    return aus
def _mass(ziel):
    P = _punkte(ziel); a = Vector([min(p[i] for p in P) for i in range(3)]); b = Vector([max(p[i] for p in P) for i in range(3)]); return (a + b) / 2, b - a, max((b - a).length * .62, .1)
def etikett_rund(bild, radius, unten, oben, winkel=360, rauheit=.4, klar=0.0, metall=0.0, dicke=.008):
    """Bild um einen Zylinder; Bildmitte zeigt zur Kamera (-Y)."""
    S = 256; w = radians(winkel); r = radius + dicke; v, f, uv = [], [], []
    for i in range(S + 1): a = -w/2 + w * i / S; v += [(r * sin(a), -r * cos(a), unten), (r * sin(a), -r * cos(a), oben)]
    for i in range(S): k = 2*i; f.append((k, k+2, k+3, k+1)); uv += [(i/S, 0), ((i+1)/S, 0), ((i+1)/S, 1), (i/S, 1)]
    return _netz("Etikett", v, f, bild_material(bild, rauheit, klar, metall=metall), uv)
def etikett_flach(bild, b, h, x=0, y=0, z=0, dreh=(90, 0, 0), rauheit=.5, klar=0.0, leuchten=0.0, metall=0.0):
    """Bild als dünne Fläche, Mitte bei x,y,z. dreh (90,0,0) = Vorderseite."""
    return ort(_netz("Etikett", [(-b/2, -h/2, 0), (b/2, -h/2, 0), (b/2, h/2, 0), (-b/2, h/2, 0)], [(0, 1, 2, 3)], bild_material(bild, rauheit, klar, leuchten, metall), [(0, 0), (1, 0), (1, 1), (0, 1)]), x, y, z, dreh)

# ───────────────────────── Grundkörper ─────────────────────────
def dose(radius=3.3, hoehe=12, bild=None, material=None, art="falz"):
    """art falz: Konserven-/Blechdose mit Falzrand; schraub: Tiegel mit Deckel (g.deckel); einzug: verjüngter Hals oben und unten."""
    m = material or metall("alu", "gedreht"); r, h = radius, hoehe
    if art == "schraub":
        k = drehkoerper([(0, 0), (r, 0), (r, h * .62), (r - .15, h * .62), (r - .15, h * .7), (0, h * .7)], m, .1); d = drehkoerper([(0, h * .995), (r, h * .995, .12), (r, h * .635, .03), (r - .1, h * .635, .02), (r - .1, h * .72), (0, h * .72)], m, .05)
        return Gruppe(koerper=k, deckel=d, bild=etikett_rund(bild, r, h * .06, h * .58) if bild else None)
    if art == "einzug": p = [(0, .5), (r * .70, .35, .3), (r * .76, 0, .12), (r * .82, .1, .1), (r, 1.1, .5), (r, h - 1.5, .7), (r * .84, h - .25, .2), (r * .86, h, .07), (r * .80, h, .07), (r * .76, h - .55, .12), (0, h - .5)]
    else: p = [(0, .3), (r - .2, .3, .1), (r - .2, 0, .05), (r + .1, 0, .08), (r + .1, .28, .08), (r, .36, .05), (r, h - .36, .05), (r + .1, h - .28, .08), (r + .1, h, .08), (r - .2, h, .05), (r - .2, h - .32, .1), (r * .8, h - .32, .05), (r * .78, h - .26, .05), (0, h - .26)]
    u, o = (1.35, h - 1.9) if art == "einzug" else (.5, h - .5)
    return Gruppe(koerper=drehkoerper(p, m, .05), bild=etikett_rund(bild, r, u, o, klar=.3) if bild else None)
def flasche(breite=6, tiefe=3.4, hoehe=8, glas=None, inhalt="#e9b26a", fuell=.72, boden=.9, wand=.45, ecke=.9, deckel=None, bild=None, bild_b=None, bild_h=None, rund=False, kragen="gold"):
    """Schweres Glas mit Innenraum, Flüssigkeit, Kragen, Deckel. rund=True: Zylinder mit Schulter (breite = Durchmesser)."""
    glas = glas or klarglas(); fl = fluessigkeit(inhalt) if inhalt else None; dm = deckel or metall("schwarz", "poliert", .2); b, t, h = breite, tiefe, hoehe; ib, it = b - 2*wand, t - 2*wand; ih = h - boden - wand
    if rund:
        R = b / 2; H = max(.9, R * .42); s = h * .80; aussen = [(0, .15), (R * .7, .15, .3), (R * .8, 0, .15), (R, 0, .5), (R, s, R * .5), (H, h - .5, .5), (H, h, .08)]
        k = drehkoerper(aussen, glas, .1, wand=min(wand, .35)); q = _versatz(aussen, min(wand, .35) - .01); z = s * fuell
        i = drehkoerper([(0, q[0][1]), *[(x, y, .3) for x, y in q[1:4]], (q[4][0], z, .04), (0, z)], fl, .05) if fl else None; dr = H + .18; hd = max(1.6, h * .16)
        d = drehkoerper([(0, h + .1 + hd), (dr, h + .1 + hd, .15), (dr, h - .55, .05), (0, h - .55)], dm, .1); kr = None; vorn = R
    else:
        k = quader(b, t, h, ecke, .16, glas); innen = quader(ib, it, ih, max(.25, ecke - wand), .35, glas, z=boden); innen.data.flip_normals(); vorn = t / 2
        i = quader(ib + .02, it + .02, ih * fuell, max(.25, ecke - wand), .06, fl, unten=.35, z=boden - .01) if fl else None; r = min(b, t) * .30
        kr = drehkoerper([(0, h - .02), (r + .12, h - .02), (r + .12, h + .22), (r, h + .22), (r, h + .42), (0, h + .42)], metall(kragen, "poliert", .14), .04); dh = h * .42
        d = quader(b * .62, t * .80, dh, ecke * .8, .10, dm, z=h + .42); k = [k, innen]
    e = None
    if bild: e = etikett_rund(bild, vorn, h * .18, h * .62, 200) if rund else etikett_flach(bild, bild_b or b * .6, bild_h or h * .5, 0, -t/2 - .012, h * .47)
    return Gruppe(glas=k, inhalt=i, kragen=kr, deckel=d, bild=e)
def karton(b=9, t=9, h=12, farbe="#efe6d8", bild=None, material=None, offen=0, staerke=.06):
    """Faltschachtel; bild auf der Vorderseite. offen = Klappenwinkel in Grad, animierbar: ort(g.klappe, …, dreh=(winkel,0,0))"""
    m = material or papier(farbe); s = staerke; k = quader(b, t, h, .07, .03, m, hohl=s); d = quader(b - .02, t - .02, s, .07, .02, m); d.location = (0, -t/2, 0)
    l = quader(b - .5, .05, 1.4, .02, .01, m, z=-1.4); l.location = (0, -t + .06, 0); g = Gruppe(koerper=k); a = bpy.data.objects.new("Klappe", None); bpy.context.collection.objects.link(a); a.location = (0, t/2, h)
    d.parent = a; l.parent = a; a.rotation_euler.x = -radians(offen); g.dazu(klappe=a); return g.dazu(bild=etikett_flach(bild, b - .12, h - .12, 0, -t/2 - .006, h / 2, rauheit=.55) if bild else None)
def tasse(radius=4, hoehe=8.5, material=None, henkel=True, inhalt=None, fuss=.72, wand=.38):
    m = material or keramik(); r, h = radius, hoehe
    k = drehkoerper([(0, .25), (r * fuss - .35, .25, .1), (r * fuss - .3, 0, .08), (r * fuss, 0, .12), (r * .97, h * .36, 11), (r, h)], m, .2, wand=wand)
    hk = zug([(r - .12, 0, h * .80), (r + h * .16, 0, h * .83), (r + h * .29, 0, h * .66), (r + h * .27, 0, h * .42), (r + h * .12, 0, h * .27), (r * .97 - .12, 0, h * .25)], 1.15, .72, m, quer=(0, 1, 0), verlauf=lambda u: 1.25 - .35 * sin(pi * u)) if henkel else None
    if hk: hk.rotation_euler.z = radians(-25)
    return Gruppe(koerper=k, henkel=hk, inhalt=drehkoerper([(0, h * .4), (r - wand + .02, h * .4), (r - wand + .02, h * .84, .02), (0, h * .84)], fluessigkeit(inhalt, 3), .02) if inhalt else None)
def geraet(b=7.2, t=.8, h=15, radius=1.1, material=None, bild=None, rahmen=.28, fuge=True, helligkeit=1.4, rueckseite=None):
    """Flaches oder tiefes Gerät mit Frontscheibe (Telefon, Tablet, Thermostat, Lautsprecher). bild = Bildschirminhalt."""
    m = material or metall("alu", "gestrahlt"); k = quader(b, h, t, radius, min(t * .3, .22), m)
    sch = quader(b - 2*rahmen*.45, h - 2*rahmen*.45, .06, radius - rahmen*.4, .03, setze(kunststoff("#050506", .98, 0), Coat_Weight=1), z=t - .02)
    e = etikett_flach(bild, b - 2*rahmen, h - 2*rahmen, 0, 0, t + .043, (0, 0, 0), leuchten=helligkeit) if bild else None; g = ort(Gruppe(koerper=k, scheibe=sch, bild=e), 0, t / 2, h / 2, (90, 0, 0)); a = Gruppe(innen=g); a.koerper, a.scheibe, a.bild = k, sch, e; return a
def rad(radius=2, tiefe=1.6, material=None, rippen=0, marke="#f2efe8"):
    """Drehknopf, liegt auf z=0, Achse Z; mit rippen am Rand und Zeigerstrich."""
    m = material or metall("alu", "gedreht"); r, h = radius, tiefe; k = drehkoerper([(0, 0), (r * .97, 0), (r, h, .12), (r * .86, h, .05), (r * .84, h - .06, .05), (0, h - .06)], m, .06, segmente=rippen * 8 if rippen else 256)
    if rippen:
        for p in k.data.vertices:
            q = math.hypot(p.co.x, p.co.y)
            if q > r * .93: a = math.atan2(p.co.y, p.co.x); f = 1 - .035 * (.5 + .5 * cos(a * rippen))**3; p.co.x *= f; p.co.y *= f
    return Gruppe(koerper=k, marke=ort(quader(.12 * r**.5, r * .42, .02, .04, .008, kunststoff(marke, .3)), 0, r * .52, h - .062) if marke else None)
def podest(b=14, t=14, h=5, material=None, rund=False, x=0, y=0, z=0):
    m = material or gips(); return ort(drehkoerper([(0, 0), (b/2, 0), (b/2, h, .12), (0, h)], m, .1) if rund else quader(b, t, h, .12, .1, m), x, y, z)
def gips(farbe="#e9e2d8", rau=1.0, skala=.35):
    """Verputzte Fläche nach Foto, in jeder Farbe (Podest, Wand)."""
    return textur_material("painted_plaster_wall", skala, "Z", farbe=farbe, relief=.6 * rau, streuung=.04, rauheit=.86, ruhe=.55) or _putz(farbe, rau)
def _putz(farbe="#e9e2d8", rau=1.0):
    m = _stoff("Gips"); nt = m.node_tree; v = _ort(nt); f = rgb(farbe); h = _rausch(nt, v, 1.3, 9, .68)
    return setze(m, Base_Color=_misch(nt, _spanne(nt, h, .3, .7, 0, 1), [x * .9 for x in f], f), Roughness=.88, Specular_IOR_Level=.3, Normal=_relief(nt, h, .22 * rau, .06))

def marmor(farbe="#ece9e3", ader="#8d8a86", dichte=1.0, glanz=.6):
    """Heller Marmor mit feinen, unregelmässigen Adern, poliert."""
    m = _stoff("Marmor"); nt = m.node_tree; f, a = rgb(farbe), rgb(ader); v = _ort(nt, skala=(.055 * dichte, .09 * dichte, .07 * dichte), dreh=(.4, .3, .7)); wolke = _rausch(nt, v, 1.3, 8, .6)
    def adern(skala, breite, det): return _spanne(nt, _rechne(nt, "ABSOLUTE", _rechne(nt, "SUBTRACT", _n(nt, "ShaderNodeTexNoise", {"Vector": v, "Scale": skala, "Detail": det, "Roughness": .62, "Distortion": 1.1}).outputs[0], .5)), 0, breite, 1, 0)
    k = _rechne(nt, "MULTIPLY", adern(1.1, .035, 9), _spanne(nt, wolke, .42, .62, 0, .85)); k2 = _rechne(nt, "MULTIPLY", adern(2.6, .018, 7), _spanne(nt, wolke, .35, .6, .35, 0))
    c = _misch(nt, _spanne(nt, wolke, .3, .7, 0, .35), f, [x * .72 + y * .22 for x, y in zip(f, a)]); c = _misch(nt, _rechne(nt, "MAXIMUM", k, k2), c, a)
    return setze(m, Base_Color=c, Roughness=.42 - .3 * glanz, Subsurface_Weight=.15, Subsurface_Radius=(.4, .38, .35), Subsurface_Scale=.4, Coat_Weight=glanz * .5, Coat_Roughness=.05)
def travertin(farbe="#dcc8ab"):
    """Gebänderter Kalkstein mit Poren, Schichten liegen waagrecht. Gut für Platten und Podeste."""
    m = _stoff("Travertin"); nt = m.node_tree; f = rgb(farbe); v = _ort(nt, skala=(.10, .10, 1)); band = _rausch(nt, v, 1.1, 9, .62); fein = _rausch(nt, _ort(nt, skala=(.35, .35, 1.6)), 4.5, 5, .6)
    pore = _rechne(nt, "MULTIPLY", _spanne(nt, fein, .60, .66, 0, 1), _spanne(nt, band, .48, .56, 0, 1)); c = _rampe(nt, band, (.30, [x * .58 for x in f]), (.46, f), (.56, [min(1, x * 1.18) for x in f]), (.70, [x * .80 for x in f]))
    return setze(m, Base_Color=_misch(nt, pore, c, [x * .28 for x in f]), Roughness=_leben(nt, .52, .08), Specular_IOR_Level=.4, Subsurface_Weight=.05, Subsurface_Scale=.2, Normal=_relief(nt, _rechne(nt, "SUBTRACT", _rechne(nt, "MULTIPLY", fein, .12), pore), .7, .05))

# ───────────────────────── Untergründe ─────────────────────────
STEIN = dict(schiefer="granite_tile", terrazzo="terrazzo_tiles", kalkstein="marble_01", sand="damp_sand")
def nahtlos(farbe="#d9cfc2", ziel=None, wand=6.0, matt=.8):
    """Hohlkehle: Boden geht ohne Kante in die Wand über. farbe = Farbe des Sets."""
    g = _mass(ziel)[2] if ziel else 12; R = 5 * g; y = wand * g; p = [(-22 * g, 0)] + [(y - R + R * sin(a), R - R * cos(a)) for a in [pi/2 * i / 40 for i in range(41)]] + [(y, 30 * g)]
    v = [(x * 40 * g, *q) for q in p for x in (-1, 1)]; f = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(p) - 1)]; m = _stoff("Hohlkehle"); nt = m.node_tree; c = satt(farbe)
    o = _netz("Untergrund", v, f, setze(m, Base_Color=_misch(nt, _spanne(nt, _rausch(nt, _ort(nt), .8 / g, 3), .3, .7, 0, 1), [x * .97 for x in c], c), Roughness=matt, Specular_IOR_Level=.25, Normal=_relief(nt, _rausch(nt, _ort(nt), 11, 4), .06, .01))); o["boden"] = 1; o["ton"] = .2126*c[0] + .7152*c[1] + .0722*c[2]; o.visible_shadow = False; return o
def wand(material=None, ziel=None, abstand=5.0):
    """Senkrechte Rückwand hinter dem Motiv (abstand in Motivgrössen). material auch als Farbe."""
    g = _mass(ziel)[2] if ziel else 12; m = gips(material or "#cfc6ba", 2) if material is None or isinstance(material, (str, tuple)) else material
    o = _netz("Wand", [(-40*g, abstand*g, -2), (40*g, abstand*g, -2), (40*g, abstand*g, 40*g), (-40*g, abstand*g, 40*g)], [(0, 1, 2, 3)], m); o.visible_shadow = False; return o
def untergrund(art="beton", farbe=None, ziel=None, skala=.7, platte=None, richtung="X"):
    """art: nahtlos | marmor beton putz travertin schiefer kalkstein terrazzo sand | eiche nussbaum … (Holz) | tuch | wasser | Poly-Haven-Kennung.
    platte=(b,t,dicke): Tischplatte/Steinplatte mit Kante statt endloser Fläche (Oberseite z=0)."""
    g = _mass(ziel)[2] if ziel else 12
    if art == "nahtlos": return nahtlos(farbe or "#d9cfc2", ziel)
    if art == "tuch": return tuch(farbe or "#cfc4b4", g)
    if art == "wasser": return wasser(farbe or "#0f3a44", g)
    eigen = dict(travertin=lambda: travertin(farbe or "#dcc8ab"), marmor=lambda: marmor(farbe or "#ece9e3"), beton=lambda: beton(farbe or "#a7a39b", skala * .7), putz=lambda: gips(farbe or "#d9d2c6", 1.2, skala * .6))
    m = eigen[art]() if art in eigen else holz(art, richtung, skala, .1) if art in HOLZ else textur_material(STEIN.get(art, art), skala, richtung, klar=.15 if art in ("kalkstein", "terrazzo") else 0, farbe=farbe)
    m = m or gips(farbe or "#b9b2a8", 2)
    o = quader(*platte, .3, .12, m, z=-platte[2]) if platte else _netz("Untergrund", [(-60*g, -25*g, 0), (60*g, -25*g, 0), (60*g, 60*g, 0), (-60*g, 60*g, 0)], [(0, 1, 2, 3)], m); o["boden"] = 1; return o
def tuch(farbe="#cfc4b4", g=12, falten=1.0, saat=3):
    """Gelegtes Tuch; unter dem Motiv glatt, nach aussen werfen sich Falten."""
    N = 260; W = 9 * g; rnd = np.random.default_rng(saat); X, Y = np.meshgrid(np.linspace(-W, W, N), np.linspace(-W * .7, W * 1.3, N)); H = np.zeros_like(X)
    for i in range(11):
        a = rnd.uniform(-.5, .9); L = g * rnd.uniform(.5, 1.8); ph = rnd.uniform(0, 6.3); s = X * cos(a) + Y * sin(a) + g * .35 * np.sin((Y * cos(a) - X * sin(a)) / (g * rnd.uniform(1, 2.2)) + ph)
        k = np.abs(np.sin(s / L * pi + ph)); H += g * .055 * falten * (1 - k)**2.2 * (.6 + .4 * np.sin((X * -sin(a) + Y * cos(a)) / (2.4 * g) + ph))
    H *= np.clip((np.hypot(X, Y) / g - .55) / 1.3, 0, 1)**1.3; H -= .02; i = np.arange(N * N).reshape(N, N)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4).tolist(); o = _netz("Tuch", np.stack([X, Y, H], -1).reshape(-1, 3).tolist(), f, stoff(farbe, 11)); s = o.modifiers.new("Glatt", "SUBSURF"); s.levels = s.render_levels = 1; o["boden"] = 1; return o
def _simuliere(o, hinder=(), bilder=40, druck=0.0, schrumpf=0.0, steif=.4, schwere=1.0):
    """Stoffsimulation in 1:10 (Löser rechnet in Metern), danach festes Netz."""
    k = .1; hilf = []; dg = bpy.context.evaluated_depsgraph_get(); s = bpy.context.scene
    for h in alle(list(hinder)):
        me = bpy.data.meshes.new_from_object(h.evaluated_get(dg), depsgraph=dg); me.transform(Matrix.Scale(k, 4) @ h.matrix_world); x = bpy.data.objects.new("Hindernis", me); bpy.context.collection.objects.link(x); c = x.modifiers.new("K", "COLLISION"); x.collision.thickness_outer = .006; x.collision.cloth_friction = 12; hilf.append(x)
    o.data.transform(Matrix.Scale(k, 4)); m = o.modifiers.new("Stoff", "CLOTH"); c = m.settings; c.quality = 7; c.mass = .25; c.tension_stiffness = c.compression_stiffness = 18; c.shear_stiffness = 8; c.bending_stiffness = steif; c.air_damping = 1.2; c.shrink_min = schrumpf; c.effector_weights.gravity = schwere
    if druck: c.use_pressure = True; c.uniform_pressure_force = druck
    q = m.collision_settings; q.distance_min = .008; q.collision_quality = 3; q.use_self_collision = True; q.self_distance_min = .008; m.point_cache.frame_end = bilder + 1; s.frame_end = bilder + 1
    for b in range(1, bilder + 1): s.frame_set(b)
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(Matrix.Scale(1 / k, 4)); o.modifiers.clear(); o.data = me; s.frame_set(1)
    for x in hilf: bpy.data.objects.remove(x)
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); return o
def ueberwurf(b, t, ueber, farbe="#cfc4b4", art="leinen", material=None, x=0, y=0, dreh=12, fein=90, bilder=45):
    """Echtes Tuch (b×t cm), fällt über Gegenstände und den Boden: Decke auf Sessel, Serviette auf Podest. Rechnet 5–20 s."""
    nx = fein; ny = max(8, round(fein * t / b)); oben = max(p.z for p in _punkte(ueber)) + .04 * b; w = radians(dreh); v = []; uv = []; f = []
    for j in range(ny + 1):
        for i in range(nx + 1): a, c = (i / nx - .5) * b, (j / ny - .5) * t; v.append((x + a * cos(w) - c * sin(w), y + a * sin(w) + c * cos(w), oben + .004 * b * sin(i * .9) * cos(j * .7)))
    for j in range(ny):
        for i in range(nx): q = j * (nx + 1) + i; f.append((q, q + 1, q + nx + 2, q + nx + 1)); uv += [((i + d) / nx * b, (j + e) / ny * t) for d, e in ((0, 0), (1, 0), (1, 1), (0, 1))]
    boden = _netz("B", [(-9*b, -9*b, 0), (9*b, -9*b, 0), (9*b, 9*b, 0), (-9*b, 9*b, 0)], [(0, 1, 2, 3)]); o = _simuliere(_netz("Tuch", v, f, material or stoff(farbe, art, uv=True), uv), [ueber, boden], bilder); bpy.data.objects.remove(boden)
    d = o.modifiers.new("Dicke", "SOLIDIFY"); d.thickness = max(.08, b * .0012); d.offset = 1; u = o.modifiers.new("Glatt", "SUBSURF"); u.levels = 1; u.render_levels = 1; return o
def kissen(b=45, h=45, dicke=14, farbe="#b7a896", art="leinen", material=None):
    """Aufgeblasenes Kissen mit echten Zugfalten an den Ecken; liegt flach, mit ort(…, dreh=(75,0,0)) anlehnen."""
    n = 44; v, f, uv = [], [], []; I = lambda i, j, s: s * (n + 1)**2 + j * (n + 1) + i; zu = {}
    for s_ in (0, 1):
        for j in range(n + 1):
            for i in range(n + 1): v.append(((i / n - .5) * b, (j / n - .5) * h, (.5 if s_ else -.5) * (.02 if i in (0, n) or j in (0, n) else 1)))
    for s_ in (0, 1):
        for j in range(n):
            for i in range(n):
                q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; q = q if s_ else q[::-1]; f.append([I(a, c, 0 if a in (0, n) or c in (0, n) else s_) for a, c in q]); uv += [(a / n * b, c / n * h) for a, c in q]
    o = _netz("Kissen", v, f, material or stoff(farbe, art, uv=True), uv); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[x for x in bm.verts if not x.link_faces], context="VERTS"); bm.to_mesh(o.data); bm.free()
    o = _simuliere(o, (), 28, druck=dicke * .32, schrumpf=-.12, steif=.15, schwere=0); z = [q.co.z for q in o.data.vertices]; k = dicke / max(.1, max(z) - min(z)); o.data.transform(Matrix.Diagonal((1, 1, k, 1))); o.data.transform(Matrix.Translation((0, 0, dicke / 2))); u = o.modifiers.new("Glatt", "SUBSURF"); u.levels = 1; u.render_levels = 1; return o
def wasser(farbe="#0f3a44", g=12, wellen=1.0):
    """Flaches Wasser über farbigem Grund, Ringe laufen vom Motiv weg, Lichtnetz auf dem Boden."""
    m = _stoff("Wasser", Base_Color=(1, 1, 1), Transmission_Weight=1, Roughness=0, IOR=1.33); nt = m.node_tree; v = _ort(nt); d = _n(nt, "ShaderNodeVectorMath", {0: v}, operation="LENGTH").outputs["Value"]
    ring = _rechne(nt, "MULTIPLY", _rechne(nt, "SINE", _rechne(nt, "MULTIPLY", d, 9 / g * 1.6)), _spanne(nt, d, .4 * g, 5 * g, 1, 0)); h = _rechne(nt, "ADD", _rechne(nt, "MULTIPLY", ring, .35), _rausch(nt, v, 1.6 / g * 2, 3, .45))
    setze(m, Normal=_relief(nt, h, .35 * wellen, g * .10)); _schattenlicht(m, (1, 1, 1), .97, .7)
    o = _netz("Wasser", [(-60*g, -25*g, 0), (60*g, -25*g, 0), (60*g, 60*g, 0), (-60*g, 60*g, 0)], [(0, 1, 2, 3)], m); b = _stoff("Grund"); nt = b.node_tree; c = rgb(farbe)
    vv = _ort(nt); vz = _n(nt, "ShaderNodeVectorMath", {0: vv, 1: _n(nt, "ShaderNodeVectorMath", {0: _n(nt, "ShaderNodeTexNoise", {"Vector": vv, "Scale": 1.5 / g, "Detail": 2}).outputs[1], 1: (g * 1.1,) * 3}, operation="MULTIPLY").outputs[0]}, operation="ADD").outputs[0]
    netz = _rechne(nt, "POWER", _spanne(nt, _n(nt, "ShaderNodeTexVoronoi", {"Vector": vz, "Scale": 1.5 / g}, feature="SMOOTH_F1").outputs[0], .15, .8, 0, 1), 4)
    setze(b, Base_Color=_misch(nt, netz, c, [min(1, x * 3 + .12) for x in c]), Roughness=.8); u = _netz("Grund", [(-60*g, -25*g, -g*.22), (60*g, -25*g, -g*.22), (60*g, 60*g, -g*.22), (-60*g, 60*g, -g*.22)], [(0, 1, 2, 3)], b); o["boden"] = 1; u["boden"] = 1; return o

# ───────────────────────── Licht ─────────────────────────
def _richtung(azimut, hoehe):
    """azimut: 0 = von der Kamera her, 90 = von rechts, -90 = links, 180 = Gegenlicht."""
    a, h = radians(azimut), radians(hoehe); return Vector((sin(a) * cos(h), -cos(a) * cos(h), sin(h)))
def umgebung(farbe=(1, 1, 1), staerke=.2, oben=None):
    """Grundhelligkeit ringsum; oben = andere Farbe von oben."""
    w = bpy.context.scene.world or bpy.data.worlds.new("Welt"); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    f = rgb(farbe);
    if oben: z = _n(nt, "ShaderNodeSeparateXYZ", {0: _n(nt, "ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]; f = _misch(nt, _spanne(nt, z, -.2, .9, 0, 1), f, rgb(oben))
    nt.links.new(_n(nt, "ShaderNodeBackground", {0: f, 1: staerke}).outputs[0], _n(nt, "ShaderNodeOutputWorld").inputs[0])
def softbox(ziel, azimut=-60, hoehe=30, abstand=3.0, b=2.0, h=2.0, licht=1.0, K=5600, farbe=None, verlauf=.75, streuung=180, sichtbar=True):
    """Leuchtfläche. abstand/b/h in Motivgrössen. licht 1 = weisses Papier wird weiss. verlauf 0..1 = Abfall zum Rand (macht Metall und Glas echt)."""
    c, _, g = _mass(ziel); ri = _richtung(azimut, hoehe); d, A = abstand * g, b * h * g * g; L = bpy.data.lights.new("Softbox", "AREA"); L.shape = "RECTANGLE"; L.size = b * g; L.size_y = h * g; L.spread = radians(streuung)
    L.energy = licht * pi * (d*d + A / pi) * (1 + .8 * verlauf); L.color = rgb(farbe) if farbe else [min(4, x) for x in kelvin(K)]; o = bpy.data.objects.new("Softbox", L); bpy.context.collection.objects.link(o); o.location = c + ri * d; o.location.z = max(o.location.z, h * g * .5 * cos(radians(hoehe)) + .05 * g)
    o.rotation_euler = ri.to_track_quat("Z", "Y").to_euler(); o.visible_glossy = sichtbar; o.visible_transmission = sichtbar; o.visible_camera = False
    if verlauf:
        try: L.use_nodes = True
        except Exception: pass
        nt = L.node_tree; nt.nodes.clear(); p = _n(nt, "ShaderNodeSeparateXYZ", {0: _n(nt, "ShaderNodeNewGeometry").outputs["Parametric"]}); q = []
        for i in (0, 1): t = _rechne(nt, "ABSOLUTE", _rechne(nt, "SUBTRACT", p.outputs[i], .5)); q.append(_n(nt, "ShaderNodeMapRange", {0: t, 1: .5, 2: .5 - .48 * verlauf, 3: 0, 4: 1}, interpolation_type="SMOOTHSTEP").outputs[0])
        nt.links.new(_n(nt, "ShaderNodeEmission", {0: (1, 1, 1), 1: _rechne(nt, "MULTIPLY", q[0], q[1])}).outputs[0], _n(nt, "ShaderNodeOutputLight").inputs[0])
    return o
def sonne(azimut=-60, hoehe=25, licht=2.0, K=5000, winkel=.6):
    """Gerichtetes Licht. winkel = Schattenweichheit in Grad (.5 Sonne, 3 dunstig)."""
    L = bpy.data.lights.new("Sonne", "SUN"); L.energy = licht * pi; L.angle = radians(winkel); L.color = [min(4, x) for x in kelvin(K)]; o = bpy.data.objects.new("Sonne", L); bpy.context.collection.objects.link(o); o.rotation_euler = _richtung(azimut, hoehe).to_track_quat("Z", "Y").to_euler(); return o
def aufheller(ziel, azimut=90, hoehe=10, abstand=1.6, b=2.5, h=2.5, farbe="#ffffff", schwarz=False):
    """Weisse Styroporplatte (hellt auf) oder schwarze Fahne (schwarz=True: dunkle Kante in Glas/Metall)."""
    c, _, g = _mass(ziel); r = _richtung(azimut, hoehe); m = _stoff("Platte", Base_Color=(.004,)*3 if schwarz else rgb(farbe), Roughness=1); o = _netz("Platte", [(-b*g/2, -h*g/2, 0), (b*g/2, -h*g/2, 0), (b*g/2, h*g/2, 0), (-b*g/2, h*g/2, 0)], [(0, 1, 2, 3)], m)
    o.location = c + r * abstand * g; o.rotation_euler = r.to_track_quat("Z", "Y").to_euler(); o.visible_camera = False; return o
def licht_fenster(ziel, seite="links", licht=3.0, K=5900, aufhellen=.35, azimut=64):
    """Weiches Seitenlicht wie von einem Nordfenster: grosser Verlauf, weiche Schatten."""
    s = -1 if seite == "links" else 1; umgebung((.75, .83, 1), .10 * licht, (1, .97, .92)); softbox(ziel, s * azimut, 28, 2.6, 2.6, 2.8, licht * 1.25, K, verlauf=.6); softbox(ziel, s * 135, 35, 4, 1.6, 2.4, licht * .35, K + 600)
    if aufhellen: softbox(ziel, -s * 70, 12, 4, 3, 3, licht * aufhellen * .35, 5000, verlauf=.9)
def licht_tief(ziel, azimut=-82, hoehe=22, licht=2.0, K=4700, himmel=.20):
    """Hartes, tiefes Licht mit langem Schatten und kühl aufgehellter Schattenseite."""
    umgebung((.55, .72, 1), himmel, (.40, .60, 1)); sonne(azimut, hoehe, licht * 1.15 / max(.35, sin(radians(hoehe)) + .3), K, .55); s = 1 if azimut < 0 else -1; softbox(ziel, s * 60, 25, 3.5, 2, 2.6, .16, 6200)
def licht_dunkel(ziel, kante=1.0, front=.22, farbe=None, K=6000, zweite=None, grund=1.0):
    """Dunkles Studio: zwei schmale Streifen hinter dem Motiv zeichnen die Kanten, oben ein Hauch Verlauf.
    front = Aufhellung von vorn, grund = Lichthof auf der Wand hinter dem Motiv, farbe/zweite = farbige Kanten links/rechts."""
    umgebung((.3, .4, .6), .015); softbox(ziel, -128, 24, 2.5, .8, 2.8, kante * 4.0, K, farbe, .6, 70); softbox(ziel, 134, 28, 2.6, .7, 2.8, kante * 3.2, K, zweite or farbe, .6, 70); softbox(ziel, 178, 74, 2.4, 2.6, 1.0, kante * 1.6, K, verlauf=.9, streuung=120)
    if front: softbox(ziel, -48, 30, 3.0, 1.0, 2.2, front * 1.6, 5400, verlauf=.95); softbox(ziel, 62, 12, 3.0, .5, 2.6, front * .8, 5800, verlauf=.9)
    if grund:
        grund *= min(1, .014 / max(.014, max([o.get("ton", .2) for o in bpy.data.objects if o.get("boden")] or [.2])))  # helle Kulissen brauchen kaum Lichthof
        c, _, g = _mass(ziel); L = bpy.data.lights.new("Lichthof", "SPOT"); L.energy = grund * pi * 4 * (4.5 * g)**2 * 14; L.spot_size = radians(140); L.spot_blend = 1; L.shadow_soft_size = g * .5; L.color = rgb(farbe) if farbe else (1, 1, 1)
        o = bpy.data.objects.new("Lichthof", L); bpy.context.collection.objects.link(o); o.location = c + Vector((0, 1.6 * g, 1.6 * g)); o.rotation_euler = Vector((0, -4.4, 2.0)).to_track_quat("Z", "Y").to_euler(); o.visible_glossy = False
def licht_farbset(ziel, licht=1.15, schatten="weich", azimut=-42, K=5600):
    """Helles Set mit farbigem Hintergrund. schatten: weich | hart (klarer Schlagschatten wie Blitz ohne Schirm)."""
    umgebung((1, 1, 1), .30 * licht); c, _, g = _mass(ziel)
    if schatten == "hart": sonne(azimut, 44, licht * 1.25, K, 1.4); softbox(ziel, 60, 40, 3.4, 2.2, 2.2, licht * .22)
    else: softbox(ziel, azimut, 52, 2.7, 1.5, 1.5, licht * .8, K, verlauf=.5); softbox(ziel, 75, 25, 3.2, 1.3, 2.8, licht * .28)
    softbox(ziel, 180, 62, 3.6, 3.2, 1.4, licht * .30, verlauf=.8)
def licht_draussen(ziel=None, hdri=None, azimut=-50, hoehe=32, licht=1.0, dreh=0):
    """Unter freiem Himmel. Ohne hdri: gerechneter Himmel mit Sonne. hdri = Poly-Haven-Kennung (z. B. 'autumn_field_puresky')."""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); o = _n(nt, "ShaderNodeOutputWorld")
    if hdri:
        im = bpy.data.images.load(_hdri(hdri)); a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[..., :3]; th = (np.arange(im.size[1]) + .5) / im.size[1] * pi - pi/2; gew = np.cos(th) * np.maximum(0, np.sin(th))
        E = float((np.minimum(a.mean(-1), 5e4).mean(1) * gew).sum() / gew.sum()); t = _n(nt, "ShaderNodeTexCoord").outputs["Generated"]; v = _n(nt, "ShaderNodeMapping", {"Vector": t, "Rotation": (0, 0, radians(dreh))}).outputs[0]
        nt.links.new(_n(nt, "ShaderNodeBackground", {0: _n(nt, "ShaderNodeTexEnvironment", {0: v}, image=im).outputs[0], 1: 1.3 * licht / max(E, 1e-3)}).outputs[0], o.inputs[0])
    else:
        z = _n(nt, "ShaderNodeSeparateXYZ", {0: _n(nt, "ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
        nt.links.new(_n(nt, "ShaderNodeBackground", {0: _rampe(nt, z, (0, (.62, .72, .82)), (.12, (.42, .60, .84)), (.6, (.10, .26, .62))), 1: .62 * licht}).outputs[0], o.inputs[0]); sonne(azimut, hoehe, 2.7 * licht, 4900, .55)
def _ausblenden(o, von, bis):
    """Boden löst sich nach hinten weich auf, damit keine harte Horizontkante bleibt."""
    m = o.data.materials[0].copy(); o.data.materials[0] = m; nt = m.node_tree; a = _teil(m, "OUTPUT_MATERIAL"); alt = a.inputs[0].links[0].from_socket
    y = _n(nt, "ShaderNodeSeparateXYZ", {0: _n(nt, "ShaderNodeNewGeometry").outputs["Position"]}).outputs[1]; f = _n(nt, "ShaderNodeMapRange", {0: y, 1: von, 2: bis, 3: 0, 4: 1}, interpolation_type="SMOOTHSTEP").outputs[0]
    nt.links.new(_n(nt, "ShaderNodeMixShader", {0: f, 1: alt, 2: _n(nt, "ShaderNodeBsdfTransparent").outputs[0]}).outputs[0], a.inputs[0])
def nacht(ziel, foto=None, hell=1.0, weich=.010, himmel=("#e08a52", "#5b5f8c", "#1a2745"), rest=.55, abstand=9):
    """Draussen in der Dämmerung. foto = echtes Bild (foto.mjs: 'city lights dusk', 'garden evening'), wird unscharf weit hinten eingeblendet.
    himmel = Horizont, Mitte, oben. rest = Restlicht, damit die Silhouette lesbar bleibt. Erst nach dem Untergrund aufrufen."""
    c, _, g = _mass(ziel); w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear(); a, b, o_ = [rgb(x) for x in himmel]
    z = _n(nt, "ShaderNodeSeparateXYZ", {0: _n(nt, "ShaderNodeTexCoord").outputs["Generated"]}).outputs[2]
    nt.links.new(_n(nt, "ShaderNodeBackground", {0: _rampe(nt, z, (0, [x * .5 for x in b]), (.10, [x * .42 + y * .5 for x, y in zip(a, b)]), (.30, b), (.75, o_)), 1: .75 * hell}).outputs[0], _n(nt, "ShaderNodeOutputWorld").inputs[0])
    for o in [o for o in bpy.data.objects if o.get("boden")]: _ausblenden(o, c.y + 1.2 * g, c.y + (abstand - 1) * g)
    if foto:
        im = bpy.data.images.load(os.path.abspath(foto)); W, H = im.size; n = max(1, W // 1200); p = np.empty(W * H * im.channels, np.float32); im.pixels.foreach_get(p); p = p.reshape(H, W, -1)[::n, ::n, :3]; p = _weich(p, max(1, weich * p.shape[1] / 2)); p = np.clip(p * (.72 / max(.05, float(np.percentile(p.mean(-1), 92)))), 0, 1).astype(np.float32); h_, w_ = p.shape[:2]
        k = bpy.data.images.new("Ferne", w_, h_); k.pixels.foreach_set(np.concatenate([p, np.ones((h_, w_, 1), np.float32)], -1).ravel()); k.pack(); B = 12 * g; Hh = B * H / W; m = _stoff("Ferne"); nt = m.node_tree; uv = _n(nt, "ShaderNodeTexCoord").outputs["UV"]; q = _n(nt, "ShaderNodeSeparateXYZ", {0: uv}).outputs
        kante = lambda s_, a_, b_: _n(nt, "ShaderNodeMapRange", {0: s_, 1: a_, 2: b_, 3: 0, 4: 1}, interpolation_type="SMOOTHSTEP").outputs[0]
        al = _rechne(nt, "MULTIPLY", _rechne(nt, "MULTIPLY", kante(q[1], 0, .22), kante(q[1], 1, .70)), _rechne(nt, "MULTIPLY", kante(q[0], 0, .12), kante(q[0], 1, .88)))
        setze(m, Base_Color=(0, 0, 0), Specular_IOR_Level=0, Emission_Color=_n(nt, "ShaderNodeTexImage", {0: uv}, image=k).outputs[0], Emission_Strength=1.35 * hell, Alpha=al)
        f = _netz("Ferne", [(x * B/2, abstand * g, z_ * Hh) for x, z_ in ((-1, -.42), (1, -.42), (1, .58), (-1, .58))], [(0, 1, 2, 3)], m, [(0, 0), (1, 0), (1, 1), (0, 1)]); f.location = (c.x, c.y, 0); f.visible_shadow = False  # kamera() dreht es in die Blickachse
    softbox(ziel, -140, 26, 2.6, .9, 2.6, rest * 1.6, 8500, verlauf=.6); softbox(ziel, 128, 20, 2.8, .6, 2.4, rest * 1.1, 3600, verlauf=.6); softbox(ziel, -40, 35, 3.4, 2, 2, rest * 1.3, 6500, verlauf=.9)
def licht_schatten(ziel, muster="blaetter", azimut=-115, hoehe=34, licht=2.6, K=4700, fuell=.30, dichte=1.0, saat=1):
    """Sonne durch Blätter, Palme, Jalousie oder Fensterkreuz: Schattenzeichnung auf Motiv und Wand. muster: blaetter | palme | jalousie | fenster"""
    umgebung((.72, .82, 1), fuell, (.95, .97, 1)); sonne(azimut, hoehe, licht * 1.25, K, 1.0 if muster in ("blaetter", "palme") else .7); c, _, g = _mass(ziel); r = _richtung(azimut, hoehe); q = r.to_track_quat("Z", "Y"); rnd = random.Random(saat); v, f = [], []
    def blatt(p, a, L, B, k=.25):
        i = len(v); d, s = Vector((cos(a), sin(a), 0)), Vector((-sin(a), cos(a), 0)); n = 10; hub = rnd.uniform(-.3, .3) * L
        for j in range(n + 1): t = j / n; w = B * sin(pi * t**.8) * .5; m = p + d * L * t + s * (k * L * .3 * sin(pi * t)) + Vector((0, 0, hub * t)); v.extend((m + s * w, m - s * w))
        for j in range(n): f.append((i + 2*j, i + 2*j + 1, i + 2*j + 3, i + 2*j + 2))
    if muster == "palme":
        for _ in range(round(4 * dichte)):
            a = rnd.uniform(0, 2*pi); p = Vector((cos(a), sin(a), 0)) * g * 2.6 + Vector((0, 0, rnd.uniform(-1, 1) * g)); a += pi + rnd.uniform(-.5, .5); L = g * rnd.uniform(2.6, 3.4)
            for j in range(30): t = j / 30; m = p + Vector((cos(a + t * .5), sin(a + t * .5), 0)) * L * t; [blatt(m, a + t * .5 + s * (1.05 - .55 * t), g * (1.15 - .75 * t) * .9, g * .075) for s in (-1, 1)]
    elif muster == "blaetter":
        for _ in range(round(9 * dichte)):
            a = rnd.uniform(0, 2*pi); p = Vector((cos(a), sin(a), 0)) * g * rnd.uniform(1.2, 2.8) + Vector((0, 0, rnd.uniform(-1.4, 1.4) * g)); a = rnd.uniform(0, 2*pi)
            for j in range(11): t = j / 11; m = p + Vector((cos(a + t * .7), sin(a + t * .7), 0)) * g * 2.1 * t; blatt(m, a + t * .7 + (.9 if j % 2 else -.9) + rnd.uniform(-.3, .3), g * rnd.uniform(.42, .66), g * rnd.uniform(.20, .30))
    else:
        def latte(x, y, b, h): i = len(v); v.extend(Vector(p) for p in ((x-b/2, y-h/2, 0), (x+b/2, y-h/2, 0), (x+b/2, y+h/2, 0), (x-b/2, y+h/2, 0))); f.append((i, i+1, i+2, i+3))
        if muster == "jalousie": [latte(0, (j - 14) * g * .30, g * 14, g * .17) for j in range(29)]; [latte(x * g, 0, g * .03, g * 9) for x in (-1.7, 1.7)]
        else: latte(0, 0, g * .16, g * 9); latte(0, g * .5, g * 9, g * .13); [latte(s * g * 6.3, 0, g * 9, g * 20) for s in (-1, 1)]; [latte(0, s * g * 6.6, g * 30, g * 9) for s in (-1, 1)]
    o = _netz("Schablone", v, f, _stoff("Schablone", Base_Color=(.05, .09, .03), Roughness=.8)); o.location = c + r * g * 5; o.rotation_euler = q.to_euler()
    for k in ("camera", "diffuse", "glossy", "transmission"): setattr(o, "visible_" + k, False)
    return o

# ───────────────────────── Kamera ─────────────────────────
def kamera(ziel, brennweite=85, azimut=0, hoehe=8, fuell=.62, platz=None, blende=None, schaerfe=None, lotrecht=None, versatz=(0, 0), rollen=0, fest=None):
    """fuell = Anteil des (freien) Bildes, den das Motiv einnimmt. platz: links|rechts|oben|unten = dort bleibt Raum für Text.
    lotrecht: Senkrechte bleiben senkrecht (Standard bis 20° Höhe). blende: leer = passend zur Motivgrösse, vorn und hinten leicht weich; 2.8 = sehr weich, 16 = alles scharf."""
    s = bpy.context.scene; K = s.camera
    if not K: K = bpy.data.objects.new("Kamera", bpy.data.cameras.new("Kamera")); bpy.context.collection.objects.link(K); s.camera = K
    k = K.data; k.lens = brennweite; k.sensor_width = 36; k.sensor_fit = "AUTO"; c, m, g, P = fest or (*_mass(ziel), _punkte(ziel)); ri = _richtung(azimut, hoehe); lotrecht = hoehe <= 20 if lotrecht is None else lotrecht
    W, H = s.render.resolution_x, s.render.resolution_y; gr = max(W, H); blick = _richtung(azimut, 0) if lotrecht else ri; R = blick.to_track_quat("Z", "Y").to_matrix(); fx = brennweite / 36 * gr
    frei = dict(links=(.24, 0, .60, 1), rechts=(-.24, 0, .60, 1), oben=(0, -.17, 1, .68), unten=(0, .17, 1, .68)).get(platz, (0, 0, 1, 1)); d = 6 * g; I = R.transposed()
    for _ in range(12):
        o = c + ri * d; q = [I @ (p - o) for p in P]; x = [fx * p.x / -p.z for p in q]; y = [fx * p.y / -p.z for p in q]; fak = max((max(x) - min(x)) / (W * frei[2]), (max(y) - min(y)) / (H * frei[3])) / fuell; d *= max(.3, min(3, fak))
    K.location = c + ri * d; K.rotation_euler = (R @ Matrix.Rotation(radians(rollen), 3, "Z")).to_euler(); k.shift_x = ((max(x) + min(x)) / 2 - (frei[0] + versatz[0]) * W) / gr; k.shift_y = ((max(y) + min(y)) / 2 - (frei[1] + versatz[1]) * H) / gr
    if (fe := bpy.data.objects.get("Ferne")): fe.rotation_euler.z = radians(azimut)
    F = brennweite / 10; blende = blende or max(1.4, min(20, F * F * 2.5 * g / ((d + 2.5 * g) * max(1, d - F) * .024)))
    k.clip_start = d * .02; k.clip_end = d * 60; k.dof.use_dof = True; k.dof.aperture_fstop = blende / 100; k.dof.aperture_blades = 9
    k.dof.focus_distance = schaerfe or min(-p.z for p in q) * .55 + d * abs(ri.dot(blick)) * .45; return K

# ───────────────────────── Poly Haven ─────────────────────────
def _holen(url, ziel, md5=None):
    if os.path.exists(ziel): os.utime(ziel); return ziel
    os.makedirs(os.path.dirname(ziel), exist_ok=True); t = ziel + ".teil"
    if not re.match(r"https://(api|dl)\.polyhaven\.(com|org)/", url): raise ValueError("Fremde Adresse: " + url)
    r = subprocess.run(["/usr/bin/curl", "-sSfL", "--max-time", "90", "--retry", "2", "-A", "atelier-studio/1.0", "-o", t, url], capture_output=True, text=True)
    if r.returncode: raise RuntimeError(r.stderr.strip()[-200:])
    if md5 and hashlib.md5(open(t, "rb").read()).hexdigest() != md5: os.remove(t); raise RuntimeError("Prüfsumme falsch: " + url)
    os.replace(t, ziel); _aufraeumen(); return ziel
def _aufraeumen():
    d = sorted((os.stat(p).st_mtime, os.stat(p).st_size, p) for q in ("ph", "druck") for w, _, n in os.walk(os.path.join(LAGER, q)) for x in n for p in [os.path.join(w, x)]); s = sum(x[1] for x in d)
    for t, g, p in d:
        if s < GRENZE or time.time() - t < 1800: break
        os.remove(p); s -= g
def _verzeichnis(kennung):
    if not re.fullmatch(r"[A-Za-z0-9_\-]+", kennung): raise ValueError("Ungültige Kennung " + kennung)
    return json.load(open(_holen(f"https://api.polyhaven.com/files/{kennung}", f"{LAGER}/ph/{kennung}/dateien.json"))), json.load(open(_holen(f"https://api.polyhaven.com/info/{kennung}", f"{LAGER}/ph/{kennung}/info.json")))
def _hdri(k, res="2k"): d = _verzeichnis(k)[0]["hdri"]; e = d.get(res, d[min(d)])["hdr"]; return _holen(e["url"], f"{LAGER}/ph/{k}/{res}.hdr", e.get("md5"))
_MESS = {}
def _messen(pfad):
    """Maserungsrichtung im Bild (X/Y) und mittlere Farbe (linear)."""
    if pfad not in _MESS:
        im = bpy.data.images.load(pfad, check_existing=True); a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], -1)[::2, ::2, :3]; g = a[..., 1]
        _MESS[pfad] = ("Y" if np.abs(g[:, 6:] - g[:, :-6]).mean() > np.abs(g[6:] - g[:-6]).mean() else "X", (a.reshape(-1, 3)**2.2).mean(0))
    return _MESS[pfad]
def textur_material(kennung, skala=1.0, richtung="X", klar=0.0, farbe=None, relief=1.0, res="2k", streuung=.16, uv=False, rauheit=None, ruhe=0.0, **mehr):
    """Foto-Textur von Poly Haven (Farbe, Rauheit, Normalen) im echten Massstab, ohne UV. farbe = gewünschte mittlere Farbe.
    Jedes Objekt bekommt einen eigenen Ausschnitt und eine leicht andere Helligkeit (streuung). None, wenn nicht ladbar."""
    try:
        d, info = _verzeichnis(kennung); L = max(1, info["dimensions"][0] / 10) * skala; p = {}
        for n, q in dict(farbe="Diffuse", rau="Rough", normal="nor_gl").items():
            if q in d: e = d[q].get(res, d[q][min(d[q])])["jpg"]; p[n] = _holen(e["url"], f"{LAGER}/ph/{kennung}/{n}_{res}.jpg", e.get("md5"))
    except Exception as e: sag(f"Poly Haven '{kennung}' nicht verfügbar ({e}); nehme gerechneten Ersatz."); return None
    m = _stoff(kennung); nt = m.node_tree; liegt, mittel = _messen(p["farbe"]); V = lambda op, a, b=(0, 0, 0): _n(nt, "ShaderNodeVectorMath", {0: a, 1: b}, operation=op)
    tc = _n(nt, "ShaderNodeTexCoord"); zufall = _n(nt, "ShaderNodeObjectInfo").outputs["Random"]; E = dict(X=(1, 0, 0), Y=(0, 1, 0), Z=(0, 0, 1))
    if uv: x = _n(nt, "ShaderNodeSeparateXYZ", {0: tc.outputs["UV"]}); laengs, quer = (x.outputs[1], x.outputs[0])
    else:
        def achsen(f): e = [a for a in "XYZ" if a != f]; l = richtung if richtung in e else e[1]; e.remove(l); return E[l], E[e[0]]
        n = _n(nt, "ShaderNodeSeparateXYZ", {0: V("ABSOLUTE", tc.outputs["Normal"]).outputs[0]}).outputs; gr = lambda a, b: _rechne(nt, "GREATER_THAN", a, b)
        ix = _rechne(nt, "MULTIPLY", gr(n[0], n[1]), gr(n[0], n[2])); iz = _rechne(nt, "MULTIPLY", gr(n[2], n[1]), gr(n[2], n[0])); wahl = lambda k: _misch(nt, iz, _misch(nt, ix, achsen("Y")[k], achsen("X")[k]), achsen("Z")[k])
        A, Q = wahl(0), wahl(1); laengs = V("DOT_PRODUCT", tc.outputs["Object"], A).outputs["Value"]; quer = V("DOT_PRODUCT", tc.outputs["Object"], Q).outputs["Value"]
    laengs = _rechne(nt, "MULTIPLY_ADD", laengs, 1 / L, _rechne(nt, "MULTIPLY", zufall, 7.31)); quer = _rechne(nt, "MULTIPLY_ADD", quer, 1 / L, _rechne(nt, "MULTIPLY", zufall, 13.7))
    v = _n(nt, "ShaderNodeCombineXYZ", {0: laengs, 1: quer} if liegt == "X" else {0: quer, 1: laengs}).outputs[0]
    def bild(n, daten=True):
        im = bpy.data.images.load(p[n], check_existing=True) if not daten else (bpy.data.images.get(f"{kennung}-{n}") or bpy.data.images.load(p[n])); im.name = f"{kennung}-{n}"; im.colorspace_settings.name = "Non-Color" if daten else "sRGB"; return _n(nt, "ShaderNodeTexImage", {0: v}, image=im, interpolation="Cubic").outputs[0]
    f = bild("farbe", False)
    if farbe: f = V("MULTIPLY", f, [float(min(12, a / max(b, 1e-3))) for a, b in zip(rgb(farbe), mittel)]).outputs[0]
    if ruhe: f = _misch(nt, ruhe, f, rgb(farbe) if farbe else [float(x) for x in mittel])
    if streuung: f = _n(nt, "ShaderNodeVectorMath", {0: f, "Scale": _spanne(nt, zufall, 0, 1, 1 - streuung / 2, 1 + streuung / 2)}, operation="SCALE").outputs[0]
    e = dict(Base_Color=f, Roughness=bild("rau") if "rau" in p and rauheit is None else (rauheit or .6), Coat_Weight=klar, Coat_Roughness=.14, Specular_IOR_Level=.45, **mehr)
    if "normal" in p and relief:
        t = bild("normal")
        if uv: e["Normal"] = _n(nt, "ShaderNodeNormalMap", {"Strength": relief, "Color": t}).outputs[0]
        else:
            t = _n(nt, "ShaderNodeSeparateXYZ", {0: V("MULTIPLY_ADD", t, (2, 2, 2)).outputs[0]}).outputs; al, aq = (t[0], t[1]) if liegt == "X" else (t[1], t[0]); s_ = lambda a, w: _n(nt, "ShaderNodeVectorMath", {0: a, "Scale": _rechne(nt, "MULTIPLY", _rechne(nt, "SUBTRACT", w, 1), relief)}, operation="SCALE").outputs[0]
            e["Normal"] = _n(nt, "ShaderNodeVectorTransform", {0: V("NORMALIZE", V("ADD", tc.outputs["Normal"], V("ADD", s_(A, al), s_(Q, aq)).outputs[0]).outputs[0]).outputs[0]}, vector_type="NORMAL", convert_from="OBJECT", convert_to="WORLD").outputs[0]
    return setze(m, **e)
def modell(kennung, hoehe=None, x=0, y=0, z=0, dreh=0, res="1k"):
    """Poly-Haven-Modell als Beiwerk (Zweig, Stein, Zitrone …). hoehe in cm, sonst Originalmass."""
    d = _verzeichnis(kennung)[0]["blend"]; e = d.get(res, d[min(d)])["blend"]; w = f"{LAGER}/ph/{kennung}/{res}"; b = _holen(e["url"], f"{w}/m.blend", e.get("md5"))
    for n, q in e.get("include", {}).items():
        t = os.path.normpath(os.path.join(w, n))
        if t.startswith(w + os.sep): _holen(q["url"], t, q.get("md5"))
    with bpy.data.libraries.load(b, link=False) as (von, nach): nach.objects = list(von.objects)
    obj = [o for o in nach.objects if o and o.type == "MESH"]
    for o in obj: bpy.context.collection.objects.link(o)
    g = Gruppe(teile=[o for o in obj if not o.parent]); g.objekt.scale = (100,) * 3; c, m, _ = _mass(g); k = 100 * (hoehe / m.z if hoehe else 1); g.objekt.scale = (k,) * 3; c, m, _ = _mass(g)
    return ort(g, x - c.x, y - c.y, z - (c.z - m.z / 2), dreh)

# ───────────────────────── Ausgabe ─────────────────────────
def _pfad(name): p = os.path.join(os.environ.get("ATELIER_AUS", os.getcwd()), name); os.makedirs(os.path.dirname(p) or ".", exist_ok=True); return p
def _render(alpha=False):
    s = bpy.context.scene; s.render.film_transparent = alpha; i = s.render.image_settings; i.file_format = "PNG"; i.color_mode = "RGBA" if alpha else "RGB"; i.color_depth = "16"; i.compression = 0
    p = os.path.join(tempfile.gettempdir(), f"atelier-{os.getpid()}.png"); s.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); t = time.time() - t
    im = bpy.data.images.load(p); im.colorspace_settings.name = "Non-Color"; im.alpha_mode = "STRAIGHT"; a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], -1)[::-1].copy(); bpy.data.images.remove(im); os.remove(p); return a, t
def _weich(a, r):
    k = max(1, round(r));
    for _ in range(3):
        for x in (0, 1):
            p = [(0, 0)] * 3; p[x] = (k + 1, k); c = np.cumsum(np.pad(a, p, mode="edge"), axis=x, dtype=np.float64); n = a.shape[x]; a = ((np.take(c, range(2*k+1, 2*k+1+n), x) - np.take(c, range(0, n), x)) / (2*k+1)).astype(np.float32)
    return a
def _entwickeln(a, korn=True):
    """Was eine Kamera dazugibt: Überstrahlung an Lichtern, leichter Randabfall, feines Korn."""
    H, W = a.shape[:2]; c = a[..., :3]
    if Z["glanz"]: v = 4; hell = np.clip(c[:H//v*v, :W//v*v].reshape(H//v, v, W//v, v, 3).mean((1, 3)) - .82, 0, 1) * 3; b = _weich(hell, W / v * .012) * .7 + _weich(hell, W / v * .04) * .5; b = _weich(np.repeat(np.repeat(b, v, 0), v, 1), 2); b = np.pad(b, ((0, H - b.shape[0]), (0, W - b.shape[1]), (0, 0)), mode="edge"); c = 1 - (1 - c) * (1 - np.clip(b * Z["glanz"], 0, 1))
    l = (c @ np.array([.2126, .7152, .0722], np.float32))[..., None]; c = l + (c - l) * Z["farbe"]
    if Z["vignette"]: y, x = np.mgrid[-1:1:H*1j, -1:1:W*1j]; c = c * (1 - Z["vignette"] * np.clip((x*x*.8 + y*y*.6), 0, 2)**1.5 * .6)[..., None].astype(np.float32)
    if korn and Z["korn"] and not ENTWURF: n = np.random.default_rng(1).normal(0, 1, (H, W, 1)).astype(np.float32); n = n * .6 + _weich(n, 1) * 1.6; l = c.mean(-1, keepdims=True); c = c + n * Z["korn"] * (.35 + 1.3 * np.sqrt(np.clip(l * (1 - l), 0, 1)))
    a = a.copy(); a[..., :3] = np.clip(c, 0, 1); return a
def _schreibe(a, ziel, guete=None):
    H, W, n = a.shape; b = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8).tobytes(); ff = _werkzeug("ffmpeg"); e = os.path.splitext(ziel)[1].lower(); pix = "rgba" if n == 4 else "rgb24"
    art = {".jpg": ["-q:v", str(guete or 3), "-pix_fmt", "yuvj444p"], ".webp": ["-c:v", "libwebp", "-q:v", str(guete or 84), "-preset", "photo"], ".png": []}[e]
    r = subprocess.run([ff, "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", pix, "-s", f"{W}x{H}", "-i", "-", "-frames:v", "1", *art, ziel], input=b, capture_output=True)
    if r.returncode and e == ".webp": t = ziel + ".png"; _schreibe(a, t); subprocess.run([_werkzeug("cwebp"), "-quiet", "-q", str(guete or 84), t, "-o", ziel], check=True); os.remove(t)
    elif r.returncode: raise RuntimeError(r.stderr.decode()[-300:])
    return ziel
def _hex(c): return "#" + "".join(f"{int(round(float(x) * 255)):02x}" for x in c)
def _bericht(a, t, ziel):
    l = a[..., :3] @ np.array([.2126, .7152, .0722], np.float32); H, W = l.shape; r = max(4, W // 50); h = []
    if (l > .985).mean() > .03: h.append(f"{(l > .985).mean():.0%} ausgefressen: licht oder belichtung senken")
    if np.percentile(l, 98) < .55: h.append("keine hellen Stellen: Licht anheben oder Kantenlicht setzen")
    if (l < .02).mean() > .55: h.append(f"{(l < .02).mean():.0%} reines Schwarz")
    if np.percentile(l, 95) - np.percentile(l, 5) < .22: h.append("flau: Licht seitlicher setzen, aufhellen senken")
    sag(f"Bild {os.path.relpath(ziel)} {W}x{H}, {os.path.getsize(ziel) // 1024} KB, Render {t:.1f} s, gesamt {time.time() - START:.1f} s"); sag(f"Helligkeit 5/50/95 %: {np.percentile(l, 5):.2f} / {np.median(l):.2f} / {np.percentile(l, 95):.2f}" + ("  ACHTUNG: " + "; ".join(h) if h else ""))
    sag("Randfarben für die Seite: links", _hex(np.median(a[:, :r, :3].reshape(-1, 3), 0)), "rechts", _hex(np.median(a[:, -r:, :3].reshape(-1, 3), 0)), "oben", _hex(np.median(a[:r, :, :3].reshape(-1, 3), 0)), "unten", _hex(np.median(a[-r:, :, :3].reshape(-1, 3), 0)))
def bild(name="bild.jpg", guete=None):
    """Standbild (.jpg/.webp/.png). Im Entwurf entsteht name-entwurf.jpg."""
    st, e = os.path.splitext(name); ziel = _pfad(st + "-entwurf.jpg" if ENTWURF else name); a, t = _render(); a = _entwickeln(a[..., :3]); _schreibe(a, ziel, guete); _bericht(a, t, ziel); return ziel
def freigestellt(name="produkt.webp", ziel=None, guete=None):
    """Produkt mit Alpha → name, dazu nur der Schatten → name-schatten. Beide deckungsgleich übereinanderlegen. ziel = Produkt."""
    st, e = os.path.splitext(name); boden = [o for o in bpy.data.objects if o.get("boden") or o.name.startswith("Wand")]; P = alle(ziel) if ziel else [o for o in bpy.data.objects if o.type in ("MESH", "CURVE", "FONT") and o not in boden and o.visible_camera]
    if ENTWURF: e = ".webp"; st += "-entwurf"
    for o in boden: o.visible_camera = False
    a, t = _render(True); a = np.concatenate([_entwickeln(a, False)[..., :3], a[..., 3:]], -1); p = _pfad(st + e); _schreibe(a, p, guete)
    for o in boden: o.hide_render = True
    g = _mass(P)[2]; f = _netz("Schattenfang", [(-30*g, -30*g, 0), (30*g, -30*g, 0), (30*g, 30*g, 0), (-30*g, 30*g, 0)], [(0, 1, 2, 3)], _stoff("Fang", Base_Color=(.8, .8, .8), Roughness=1)); f.is_shadow_catcher = True
    for o in P: o.visible_camera = False
    b, t2 = _render(True); b[..., :3] = 0; q = _pfad(st + "-schatten" + e); _schreibe(b, q, guete); bpy.data.objects.remove(f)
    for o in P: o.visible_camera = True
    for o in boden: o.visible_camera = True; o.hide_render = False
    sag(f"Freigestellt {os.path.relpath(p)} {os.path.getsize(p)//1024} KB + Schatten {os.path.getsize(q)//1024} KB, Render {t + t2:.1f} s"); return p, q
def weich(t, a=0.0, b=1.0): t = max(0, min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t)
def drehung(ding, grad=360, achse="z"):
    """Bewegung: Gegenstand dreht sich gleichmässig (360 = endlos)."""
    o = ding.objekt if isinstance(ding, Gruppe) else ding; a0 = getattr(o.rotation_euler, achse); return lambda t: setattr(o.rotation_euler, achse, a0 + radians(grad) * t)
def oeffnen(teil, winkel=0, achse="x", weg=(0, 0, 0), von=0.0, bis=1.0):
    """Bewegung: Teil klappt um winkel und/oder fährt um weg (cm), zwischen von und bis der Strecke."""
    o = teil.objekt if isinstance(teil, Gruppe) else teil; a0 = getattr(o.rotation_euler, achse); p0 = o.location.copy()
    def f(t): u = weich(t, von, bis); setattr(o.rotation_euler, achse, a0 + radians(winkel) * u); o.location = p0 + Vector(weg) * u
    return f
def fahrt(ziel, von, bis):
    """Bewegung: Kamera von einer Einstellung zur anderen, z. B. fahrt(p, dict(azimut=-30, fuell=.5), dict(azimut=20, fuell=.9)). Beide mit gleichen Schlüsseln."""
    fest = (*_mass(ziel), _punkte(ziel))  # Lage zu Beginn, sonst zoomt die Kamera mit jeder Drehung
    def f(t): u = weich(t); kamera(ziel, fest=fest, **{k: (v + (bis[k] - v) * u if isinstance(v, (int, float)) and not isinstance(v, bool) else v) for k, v in von.items()})
    return f
def zusammen(*b): return lambda t: [f(t) for f in b]
def bildfolge(name, bewegung, bilder=60, breite=1200, hoehe=800, guete=68, endlos=False, form="webp", proben=64, sekunden=4):
    """Bilder für Scroll-Animation: name/001.webp … Kamera vorher setzen (Seitenverhältnis!). endlos: letztes Bild ≠ erstes. Entwurf: 6 Bilder."""
    s = bpy.context.scene; c = s.cycles; f = .5 if ENTWURF else 1; s.render.resolution_x, s.render.resolution_y = round(breite * f), round(hoehe * f); c.samples = 24 if ENTWURF else proben; c.time_limit = 3 if ENTWURF else sekunden; c.adaptive_threshold = .05; c.adaptive_min_samples = 16
    n = 6 if ENTWURF else bilder; w = _pfad(name + ("-entwurf" if ENTWURF else "")); shutil.rmtree(w, ignore_errors=True); os.makedirs(w); g = t0 = 0; t0 = time.time(); st = []
    s.render.use_persistent_data = True
    for i in range(n):
        if i % 12 == 11: s.render.use_persistent_data = False  # sonst wächst der Speicher mit jedem Bild
        elif i % 12 == 0: s.render.use_persistent_data = True
        bewegung(i / (n if endlos else max(1, n - 1))); a, _ = _render(); a = _entwickeln(a[..., :3], False); g += os.path.getsize(_schreibe(a, f"{w}/{i + 1:03d}.{form}", guete)); st += [a[::2, ::2]] if i % max(1, n // 6) == 0 and len(st) < 6 else []
        if i == 2: sag(f"Folge: {(time.time() - t0) / 3:.1f} s je Bild, noch etwa {(time.time() - t0) / 3 * (n - 3):.0f} s")
    _schreibe(np.concatenate([np.concatenate(st[:3], 1), np.concatenate(st[3:6], 1)], 0) if len(st) == 6 else st[0], w + "-uebersicht.jpg", 4); sag(f"Folge {os.path.relpath(w)}: {n} Bilder, {g / 1024:.0f} KB, {time.time() - t0:.0f} s. Ansehen: {os.path.relpath(w)}-uebersicht.jpg"); return w

if __name__ == "__main__":
    arg = sys.argv[sys.argv.index("--") + 1:]; sys.dont_write_bytecode = True; sys.path.insert(0, HIER); import studio, runpy, traceback
    studio.ENTWURF = "--entwurf" in arg; studio.START = START; datei = os.path.abspath(arg[0]); sys.argv = [datei, "--", *[a for a in arg[1:] if a != "--entwurf"]]; sys.path.insert(0, os.path.dirname(datei))
    try: runpy.run_path(datei, run_name="__main__")
    except Exception:
        z = traceback.format_exc().splitlines(); print("STUDIO FEHLER " + z[-1]); print("\n".join("STUDIO   " + x for x in z[-9:-1] if "runpy" not in x)); sys.stdout.flush(); os._exit(1)
