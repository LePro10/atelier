# Bildfolge «Herdkanne» fuer scroll-bildfolge.html: 48 PNG mit Alpha + anker.json (Bildschirmpunkte der Teile je Bild).
# Start:  node werkzeug/studio.mjs medien/scroll-bildfolge-blender.py   (EEVEE, etwa 1-2 min; CYC=True rechnet mit Cycles)
# Danach: cwebp je Bild (-q 78 -alpha_q 82), anker.json in ANKER der Seite einsetzen. Bewegung steht in stelle(i).
# Lehre: Metall spiegelt die Welt. Hier war sie zu rosa getoent, die Bilder wurden nachtraeglich entsaettigt;
# besser gleich mx.inputs[0] (Rosa-Anteil) auf .15 senken und helle Streifen in die Welt setzen.
import bpy, sys, math, os
from mathutils import Vector
N=48; CYC=False; fr=list(range(N)); S=940; SPP=48; AUS=os.path.join(os.environ.get('ATELIER_AUS','/tmp'),'kanne'); os.makedirs(AUS,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def mat(n,c,metal=0,r=.3,coat=0,aniso=0,bump=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree
    b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',(*c,1)); s('Metallic',metal); s('Roughness',r); s('Coat Weight',coat); s('Coat Roughness',.03); s('Anisotropic',aniso)
    return m
LACK=mat('lack',(.004,.075,.045),0,.35,1); INNEN=mat('innen',(.95,.55,.16),1,.26)
CHROM=mat('chrom',(.86,.87,.9),1,.09); STAHL=mat('stahl',(.55,.57,.6),1,.28)
MESS=mat('messing',(1,.62,.2),1,.2); ROT=mat('rot',(.85,.03,.012),0,.3,1); GUMMI=mat('gummi',(.012,.012,.014),0,.55)
def leer(n,p=None,z=0):
    o=bpy.data.objects.new(n,None); sc.collection.objects.link(o); o.parent=p; o.location.z=z; return o
def drehen(n,prof,m,p,seg=128,glatt=True,innenab=None,m2=None):
    v=[];f=[]
    for r,z in prof:
        for i in range(seg):
            t=2*math.pi*i/seg; v.append((r*math.cos(t),r*math.sin(t),z))
    k=len(prof)
    for j in range(k-1):
        for i in range(seg):
            q=(i+1)%seg; f.append((j*seg+i,j*seg+q,(j+1)*seg+q,(j+1)*seg+i))
    me=bpy.data.meshes.new(n); me.from_pydata(v,[],f); me.materials.append(m)
    if m2: me.materials.append(m2)
    for j in range(k-1):
        for i in range(seg):
            pl=me.polygons[j*seg+i]; pl.use_smooth=glatt
            if m2 and j>=innenab: pl.material_index=1
    me.update(); o=bpy.data.objects.new(n,me); sc.collection.objects.link(o); o.parent=p
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    try: me.set_sharp_from_angle(angle=math.radians(38))
    except Exception: pass
    return o
def zyl(n,r,h,m,p,loc=(0,0,0),fase=.012,seg=96):
    o=drehen(n,[(1e-6,-h/2),(r-fase,-h/2),(r,-h/2+fase),(r,h/2-fase),(r-fase,h/2),(1e-6,h/2)],m,p,seg); o.location=loc; return o
def zahnrad(n,z,modul,h,m,p,loc,loecher=5):
    # Umriss mit Trapezzaehnen, Speichenloecher per Kurve
    r=z*modul/2; ra=r+modul*.95; ri=r-modul*1.1
    cu=bpy.data.curves.new(n,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=h/2; cu.bevel_depth=.006; cu.bevel_resolution=2
    def ring(pts):
        s=cu.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=True
        for i,(x,y) in enumerate(pts): s.points[i].co=(x,y,0,1)
    pts=[]; d=2*math.pi/z
    for i in range(z):
        for w,rr in ((-.27,ri),(-.13,ra),(.13,ra),(.27,ri)): pts.append((rr*math.cos((i+w)*d),rr*math.sin((i+w)*d)))
    ring(pts)
    if loecher:
        rm,rl=ri*.6,ri*.24
        for k in range(loecher):
            t=2*math.pi*k/loecher; cx,cy=rm*math.cos(t),rm*math.sin(t)
            ring([(cx+rl*math.cos(-u*2*math.pi/28),cy+rl*math.sin(-u*2*math.pi/28)) for u in range(28)])
    cu.materials.append(m); o=bpy.data.objects.new(n,cu); sc.collection.objects.link(o); o.parent=p; o.location=loc
    zyl(n+'nabe',modul*2.0,h*2.1,STAHL,o,fase=.01); return o
def rohr(n,pts,d,m,p,art='POLY',zyk=False):
    cu=bpy.data.curves.new(n,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=d; cu.bevel_resolution=6; cu.use_fill_caps=True
    s=cu.splines.new(art); s.points.add(len(pts)-1); s.use_cyclic_u=zyk
    for i,q in enumerate(pts): s.points[i].co=(*q,1)
    if art=='NURBS': s.use_endpoint_u=True; s.order_u=4
    cu.materials.append(m); o=bpy.data.objects.new(n,cu); sc.collection.objects.link(o); o.parent=p; return o
WELT=leer('welt')
SCHAUM=mat('kaffee',(.035,.012,.005),0,.22,.6); PULVER=mat('pulver',(.05,.018,.008),0,.95); DICHT=mat('dicht',(.8,.05,.02),0,.45); SCHWARZ=mat('innen2',(.4,.41,.43),1,.35)
nt=PULVER.node_tree; ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=55; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.9
nt.links.new(ns.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED').inputs['Normal'])
def fase(o,w=.02,seg=3):
    m=o.modifiers.new('f','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=math.radians(25); m.harden_normals=True; return o
def acht(n,prof,m,p,ziehe=None,f=.022):
    o=drehen(n,prof,m,p,8,True)
    for v in o.data.vertices:
        r=math.hypot(v.co.x,v.co.y); w=math.atan2(v.co.y,v.co.x)
        if ziehe and r>.2 and abs(w)<.05: v.co.x+=ziehe(v.co.z)
    for pl in o.data.polygons: pl.use_smooth=True
    try: o.data.set_sharp_from_angle(angle=math.radians(20))
    except Exception: pass
    return fase(o,f)
# Kessel
K1=leer('kessel',WELT)
acht('tank',[(1e-6,0),(.80,0),(.86,.05),(.86,.12),(.60,.86),(.57,.88),(1e-6,.88)],LACK,K1)
drehen('gewinde',[(.545,.86)]+[(.53+.018*(i%2),.89+i*.018) for i in range(9)]+[(.50,1.06),(.47,1.06),(.47,.7)],STAHL,K1)
drehen('kragen',[(.55,.86),(.64,.86),(.655,.875),(.655,.90),(.64,.915),(.55,.915)],CHROM,K1)
vw=math.pi/8*13; vt=leer('ventil',K1); vt.location=(.70*math.cos(vw),.70*math.sin(vw),.47); vt.rotation_euler=(0,math.radians(71),vw)
zyl('v1',.085,.07,MESS,vt,(0,0,0),.01,6); zyl('v2',.05,.13,MESS,vt,(0,0,.03),.012,48)
# Trichter mit Kaffee
T=leer('trichter',WELT); z=.90
drehen('korb',[(.50,z+.17),(.525,z+.17),(.525,z+.155),(.485,z+.145),(.475,z-.12),(.40,z-.17),(.09,z-.24),(.072,z-.27),(.072,z-.80),(.055,z-.80),(.055,z-.2),(.455,z-.1),(.465,z+.17),(.50,z+.17)],SCHWARZ,T)
drehen('pulver',[(1e-6,z+.205),(.2,z+.195),(.38,z+.17),(.462,z+.14),(.462,z)],PULVER,T,96)
# Sieb und Dichtung
SI=leer('sieb',WELT); z=1.085
cu=bpy.data.curves.new('sieb','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.008
def ring2(cx,cy,r,n):
    s=cu.splines.new('POLY'); s.points.add(n-1); s.use_cyclic_u=True
    for i in range(n): s.points[i].co=(cx+r*math.cos(2*math.pi*i/n),cy+r*math.sin(2*math.pi*i/n),0,1)
ring2(0,0,.47,128)
for k in range(1,7):
    for j in range(6*k): t=2*math.pi*j/(6*k); ring2(.066*k*math.cos(t),.066*k*math.sin(t),.017,12)
cu.materials.append(CHROM); so=bpy.data.objects.new('sieb',cu); sc.collection.objects.link(so); so.parent=SI; so.location.z=z
DI=leer('dicht',WELT); drehen('gummi',[(.40,z+.03),(.51,z+.03),(.525,z+.045),(.525,z+.075),(.51,z+.09),(.40,z+.09),(.39,z+.075),(.39,z+.045),(.40,z+.03)],DICHT,DI,128)
# Oberteil, Schnabel in +x, Griff in -x
O=leer('ober',WELT); y0=.935
drehen('ring',[(.50,y0),(.62,y0),(.645,y0+.02),(.645,y0+.13),(.62,y0+.155),(.50,y0+.155)],CHROM,O)
schn=lambda h: .27*max(0,(h-1.45)/.55)**1.5
acht('kanne',[(.30,y0+.15),(.60,y0+.15),(.60,y0+.21),(.80,2.0),(.765,2.0),(.55,y0+.26),(1e-6,y0+.26)],CHROM,O,schn,.018)
drehen('steig',[(.11,y0+.2),(.085,1.55),(.075,1.75),(.05,1.80),(1e-6,1.80)],STAHL,O,64)
KA=drehen('kaffee',[(1e-6,1.62),(.60,1.62)],SCHAUM,O,8)
# Griff: flache Kontur, gerundet
cu=bpy.data.curves.new('griff','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.055; cu.bevel_depth=.035; cu.bevel_resolution=5
pts=[(-.70,1.86),(-1.18,1.93),(-1.36,1.84),(-1.36,1.66),(-1.20,.86),(-1.12,.80),(-1.05,.86),(-1.13,1.52),(-1.10,1.66),(-.98,1.70),(-.68,1.66)]
s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_cyclic_u=True; s.order_u=3; s.resolution_u=12
for i,(x,zz) in enumerate(pts): s.points[i].co=(x,zz,0,1)
cu.materials.append(ROT); go=bpy.data.objects.new('griff',cu); sc.collection.objects.link(go); go.parent=O; go.rotation_euler=(math.pi/2,0,0)
# Deckel mit Scharnier am Griff
D=leer('deckel',O); D.location=(-.80,0,2.0)
de=acht('haube',[(1e-6,.205),(.13,.20),(.79,.045),(.835,.03),(.835,.005),(.80,0),(1e-6,0)],LACK,D,lambda h: .24 if h<.1 else 0,.014); de.location.x=.80
kn=drehen('knauf',[(1e-6,.46)]+[(.145*math.sin(q/14*2.6),.32+.14*math.cos(q/14*2.6)) for q in range(1,15)]+[(.06,.19)],ROT,D,64); kn.location.x=.80
sch=drehen('scharnier',[(1e-6,-.16),(.04,-.16),(.04,.16),(1e-6,.16)],STAHL,D,32); sch.rotation_euler=(math.pi/2,0,0); sch.location=(-.01,0,.01)
# --- Licht: Studiowelt nur fuer Spiegelungen + grosse Softboxen
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree
bg=next(n for n in nt.nodes if n.type=='BACKGROUND'); env=nt.nodes.new('ShaderNodeTexEnvironment')
p=os.path.join(bpy.utils.resource_path('LOCAL'),'datafiles/studiolights/world/studio.exr'); env.image=bpy.data.images.load(p)
mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MIX'
ci=[i for i in mx.inputs if i.type=='RGBA']; mx.inputs[0].default_value=.34; nt.links.new(env.outputs[0],ci[0]); ci[1].default_value=(1,.42,.58,1)
nt.links.new([o for o in mx.outputs if o.type=='RGBA'][0],bg.inputs[0]); bg.inputs[1].default_value=.55
def licht(n,loc,sz,e,c=(1,1,1),sy=None):
    d=bpy.data.lights.new(n,'AREA'); d.energy=e; d.color=c; d.size=sz
    if sy: d.shape='RECTANGLE'; d.size_y=sy
    o=bpy.data.objects.new(n,d); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector((0,0,.4))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def fahne(loc,b,h):
    me=bpy.data.meshes.new('f'); me.from_pydata([(-b,-h,0),(b,-h,0),(b,h,0),(-b,h,0)],[],[(0,1,2,3)]); me.materials.append(GUMMI); o=bpy.data.objects.new('f',me); sc.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector((0,0,.2))-Vector(loc)).to_track_quat('Z','Y').to_euler(); o.visible_camera=False
fahne((-4.2,-2.4,-.4),.55,3.4); fahne((2.0,-4.4,1.2),.42,3.2)
licht('haupt',(-3.4,-2.6,4.6),2.2,330); licht('streif',(3.8,-1.2,2.2),.5,190,(1,.93,.95),3.6); licht('hinten',(.5,4.2,3.0),3.0,210,(1,.8,.88)); licht('unten',(0,-3.4,-2.2),2.5,60,(1,.6,.72))
# --- Kamera
c=bpy.data.cameras.new('k'); K=bpy.data.objects.new('k',c); sc.collection.objects.link(K); sc.camera=K; c.lens=70
def glatt(x): x=max(0,min(1,x)); return x*x*x*(x*(6*x-15)+10)
def ph(t,a,b): return glatt((t-a)/(b-a))
def misch(a,b,t): return a+(b-a)*t
def stelle(i):
    t=i/(N-1)
    auf=lambda a,b,c,d: ph(t,a,b)*(1-ph(t,c,d))
    # erst aufschrauben (Drehung), dann abheben: zwei Phasen, die sich ueberlappen
    O.rotation_euler.z=-1.35*auf(.08,.36,.62,.82); O.location.z=1.50*auf(.16,.46,.58,.78)
    DI.location.z=1.02*auf(.20,.50,.57,.76); SI.location.z=.80*auf(.22,.52,.56,.745); T.location.z=.62*auf(.24,.55,.55,.73)
    D.rotation_euler.y=-math.radians(104)*ph(t,.80,.97)
    KA.location.z=-.36+.36*ph(t,.76,.98)
    WELT.rotation_euler.z=math.radians(-28)+misch(0,2*math.pi,.5*ph(t,-.2,1.1)+.5*t)-.05
    offen=auf(.16,.48,.60,.80); ende=ph(t,.78,1)
    WELT.location.z=-1.13-.72*offen-.42*ende
    hoch=math.radians(misch(misch(12,20,offen),35,ende)); dist=misch(8.5,12.6,offen)+2.2*ende
    zi=Vector((0,0,0)); K.location=zi+Vector((0,-math.cos(hoch),math.sin(hoch)))*dist
    K.rotation_euler=(zi-K.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=True; cy.max_bounces=7; cy.use_adaptive_sampling=True
try:
    pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.kernel_optimization_level='OFF'; pr.get_devices(); 
    for d in pr.devices: d.use=(d.type=='METAL')
    cy.device='GPU'
except Exception as e: print('KEINE GPU',e)
sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=S; sc.render.use_persistent_data=True
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
try: sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
if not CYC:
    sc.render.engine='BLENDER_EEVEE'; e=sc.eevee
    for k,v in (('taa_render_samples',SPP),('use_raytracing',True),('use_shadows',True)):
        try: setattr(e,k,v)
        except Exception as x: print(k,x)
# Ankerpunkte je Bild (linker/rechter Rand und Hoehe jedes Teils in Promille des Bildes) fuer mitlaufende Beschriftung
from bpy_extras.object_utils import world_to_camera_view as wcv
import json
ANK=[]
for i in range(N):
    stelle(i); bpy.context.view_layer.update(); rt=K.matrix_world.to_3x3()@Vector((1,0,0)); z=[]
    for ob,h,r in ((O,1.62,.70),(DI,1.145,.52),(SI,1.085,.47),(T,.98,.52),(K1,.42,.74)):
        c0=ob.matrix_world@Vector((0,0,h)); a=wcv(sc,K,c0-rt*r); b=wcv(sc,K,c0+rt*r); z.append([round(a.x*1000),round(b.x*1000),round(1000-500*(a.y+b.y))])
    ANK.append(z)
json.dump(ANK,open(AUS+'/anker.json','w'),separators=(',',':'))
for i in fr:
    stelle(i); bpy.context.view_layer.update(); sc.render.filepath=f'{AUS}/f{i:03d}.png'; bpy.ops.render.render(write_still=True)
