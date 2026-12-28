import sys,time,json,bpy
A=dict(a.split('=') for a in sys.argv[1:])
t=A.get('t','dia'); W=int(A.get('w',900)); sp=int(A.get('s',32)); modo=A.get('m','foto'); out=A.get('o','/home/claude/b3d/out.png')
bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; import fachada3d as F; from fachada3d import *; from mats import *; from coche import coche
NAV=int(A.get('nav',1)); TEMA=A.get('tema',''); T0=time.time(); sc=bpy.context.scene; 
import mats as _m, temas as TM; _m.HUM[0]=TM.HUMEDO.get(TEMA,1.); mats=make(t,NAV); TM.materiales(); TM.TARDE[0]=t!='dia'; g=Geo()
if NAV==0:
    import lib as _l
    def nada(*a,**k): pass
    garland=firtree=gift=bow=bank=mound=nada; F.garland=nada; F.bow=nada
LIT=('pu','e1','e2','p1a','p2c','p3b','b3')   # solo las ventanas que abren algo; los demás edificios, apagados
# ================= edificio principal =================
W0=14; DEP=13
facade(g,W0,lit=LIT,ids=True)
g.box('cuarto',-6.5,6.5,4.6,12.5,.2,21)   # núcleo opaco
g.push(T(-7,DEP/2,0)@RZ(-90)); facade(g,DEP,bays=(-3.6,0,3.6),front=False,mat='piedra',snowq=.8,det=False); g.pop()
roof(g,W0,21.2,DEP,huecos=(-3.8,0,3.8))
chimney(g,5.6,6.7,2.2,5.2,21,27.2); chimney(g,-6.0,-4.9,3.0,6.0,21,27.2)
# decoración
z=16.75; xs=[-6.6+13.2*i/6 for i in range(7)]
for a,b in zip(xs,xs[1:]): garland(g,swag(a,b,-.70,z+.12,.45),.23,760,13,2.2)
for x in xs[::3]: bow(g,(x,-.93,z+.14),.42)
z=6.75; xs=[-5.5+11*i/6 for i in range(7)]
for a,b in zip(xs,xs[1:]): garland(g,swag(a,b,-.94,z+.1,.45),.24,800,14,2.4)
for x in xs[::3]: bow(g,(x,-1.2,z+.12),.44)
for x in(-3.8,0,3.8):
    garland(g,[(x-1.3,-.5,12.05),(x-.65,-.55,11.93),(x,-.57,11.88),(x+.65,-.55,11.93),(x+1.3,-.5,12.05)],.21,760,13,2.2)
    for s_ in(-1,1): garland(g,[(x+s_*1.3,-.52,12.02),(x+s_*1.34,-.54,11.5),(x+s_*1.3,-.53,11.15)],.13,520,10,2); None
    bow(g,(x,-.8,11.9),.36)
# puerta: guirnalda del portal, corona
garland(g,[(-1.22,-.33,.2),(-1.24,-.33,1.5),(-1.22,-.33,3),(-1.2,-.33,4.15)],.16,620,15,3); garland(g,[(1.22,-.33,.2),(1.24,-.33,1.5),(1.22,-.33,3),(1.2,-.33,4.15)],.16,620,15,3)
garland(g,[(-1.3,-.5,4.36),(-.6,-.52,4.44),(0,-.53,4.46),(.6,-.52,4.44),(1.3,-.5,4.36)],.18,650,15,3.4); bow(g,(0,-.72,4.45),.44); bow(g,(-1.25,-.6,4.3),.3); bow(g,(1.25,-.6,4.3),.3)
def corona(c,r):
    n=26; garland(g,[(c[0]+r*math.cos(i*6.2832/n),c[1],c[2]+r*math.sin(i*6.2832/n)) for i in range(n+1)],r*.36,900,16,7,.4); bow(g,(c[0],c[1]-.12,c[2]-r),r*.75)
corona((-.47,.12,2.45),.29); corona((.47,.12,2.45),.29)
for x in(-3.8,3.8):    # guirnalda sobre los ventanales
    A_=arch(x,.98,3.9,.72,12); garland(g,[(p,-.16,q) for p,q in A_],.13,560,14,2.4); bow(g,(x,-.32,4.62),.3)
# abetos y regalos
firtree(g,(-2.35,-1.25,0),2.5,.82); firtree(g,(2.35,-1.25,0),2.5,.82)
G_=[(-3.35,-1.0,.62,.5,.5,8,1,'lazo_o'),(-3.95,-1.3,.5,.5,.38,-14,3,'lazo'),(-3.55,-1.62,.42,.34,.3,30,2,'lazo'),(-3.3,-.95,.36,.36,.3,20,5,'lazo'),(-4.5,-1.05,.46,.42,.6,5,4,'lazo_o'),(-1.62,-1.55,.4,.34,.32,-20,5,'lazo'),
    (3.3,-1.05,.6,.5,.46,-10,2,'lazo'),(3.95,-1.2,.46,.46,.58,12,1,'lazo_b'),(3.5,-1.62,.4,.36,.28,-28,4,'lazo_o'),(4.55,-1.1,.5,.4,.34,18,3,'lazo'),(3.32,-1.05,.34,.34,.26,25,3,'lazo'),(1.6,-1.6,.42,.36,.36,24,1,'lazo_o'),(-2.95,-1.85,.34,.3,.24,40,4,'lazo_b'),(2.95,-1.95,.32,.32,.36,-35,5,'lazo')]
for i,(x,y,a,b,h,r,m,rb) in enumerate(G_): gift(g,(x,y,.5 if i==3 else .46 if i==10 else .0),a,b,h,r,'regalo%d'%m,rb)
# interiores: museo con cuadros, obras con caballete, tienda con estantes, contacto con escritorio
def cuadro3d(i,cx,cz,h,y,ar):
    w=h*ar; g.box('laton',cx-w/2-.05,cx+w/2+.05,y-.03,y+.02,cz-h/2-.05,cz+h/2+.05); mats['obra%d'%i]
    P_.append((i,cx,cz,w,h,y-.035))
P_=[]
cuadro3d(1,-3.15,2.7,1.45,3.2,.71); cuadro3d(2,-2.15,2.7,1.1,3.2,.74); cuadro3d(3,4.3,2.7,1.2,3.2,.83); cuadro3d(1,5.35,2.7,1.1,3.2,.71)
cuadro3d(2,4.0,13.15,1.45,1.5,.74); cuadro3d(4,4.9,13.9,.7,3.2,1.25)
for x0,x1 in((3.35,3.9),(4.65,4.1),(4.0,4.0)): g.tube('madera',[(x0,1.46+(.6 if x0==x1 else 0),11.0),(x1,1.6,14.3)],.028,6)
g.box('madera',3.4,4.6,1.4,1.56,12.36,12.43)
for k,zz in enumerate((17.4,18.1,18.8)):   # tienda: estantes con piezas
    g.box('madera',-.6,1.55,2.0,2.4,zz,zz+.05)
    for j in range(7):
        r_=R.uniform(.07,.12); hh=R.uniform(.2,.42); g.lathe(R.choice(['regalo3','barro','regalo2','lazo_b','regalo4']),[(r_*.6,0),(r_,hh*.35),(r_*.9,hh*.6),(r_*.4,hh*.85),(r_*.5,hh)],(-.45+j*.31,2.15,zz+.05),14)
g.push(T(.55,0,.75)); g.box('madera',-4.6,-3.0,1.3,1.95,6.5,6.56)   # contacto: escritorio con cartas, teléfono y tablón de postales
g.box('lazo_b',-3.75,-3.4,1.35,1.6,6.56,6.6); g.box('lazo_b',-3.6,-3.25,1.42,1.66,6.6,6.64); g.box('regalo2',-4.45,-4.10,1.4,1.7,6.56,6.72); g.tube('regalo2',[(-4.5,1.5,6.80),(-4.38,1.5,6.88),(-4.17,1.5,6.88),(-4.05,1.5,6.80)],.045,8); g.pop()
for i in range(12): x=-3.35+(i%4)*.38+R.uniform(-.05,.05); zz=8.2+(i//4)*.42; g.box(['lazo_b','regalo3','regalo4','bola_o'][(i*7)%4],x-.14,x+.14,3.2,3.23,zz-.1,zz+.1)
# nieve al pie de la fachada
bank(g,-6.9,-1.9,-.25,.32,.16,0); bank(g,1.9,40,-.25,.32,.16,0); bank(g,.3,40,-7.35,.35,.16,0,'y')
# ================= vecinos =================
def vecino(x0,w,sz,m,bays,shop=None,dorm=True,lit=(),z2=None,dep=12,flank=False):
    lit=(); g.push(T(x0+w/2,0,0)@S(1,1,sz)); facade(g,w,bays=bays,mat=m,mat2=m+'2',shop=shop,dorm=dorm,lit=lit,ids=True,snowq=1); g.box('cuarto',-w/2+.4,w/2-.4,4.6,dep-.4,.2,21)
    for s_ in(-1,1): g.box(m,min(s_*(w/2+.02),s_*(w/2-.35)),max(s_*(w/2+.02),s_*(w/2-.35)),-.004,dep-.3,0,21.45 if dorm else 21.12)   # medianeras: sin ellas se veía un hueco entre tejados
    if dorm: roof(g,w,21.2,dep,False,False)
    else: g.box(m,-w/2,w/2,.0,.4,21.1,21.9); g.box('zinc_n',-w/2,w/2,0,dep,21.1,21.4); snow(g,-w/2,w/2,-.05,.45,21.9,.18)
    g.pop()
if modo=='masc': vecino=tree=lambda *a,**k:None
vecino(7,13.6,.90,'pA',(-3.7,0,3.7),shop='verde',dorm=False,lit=('p1b','p2a','p3c'))
chimney(g,19.0,20.2,3,6,18,22.6,'pA')
vecino(20.6,16,1.03,'pB',(-5.4,-1.8,1.8,5.4),shop='granate',lit=('p1a','p2d','p3b','b2','p1c'))
chimney(g,35,36.2,3,6,21,28,'pB')
vecino(36.6,13.6,.88,'pC',(-3.7,0,3.7),dorm=True,lit=('p1c','p2a','p2b'))
vecino(50.2,15,1.0,'pB',(-4.8,-1.6,1.6,4.8),lit=('p2b','p1a')); vecino(65.2,15,.94,'pA',(-3.7,0,3.7),dorm=False)
XL=-19.5
vecino(XL-13.6,13.6,.97,'pC',(-3.7,0,3.7),shop='azul',lit=('p1c','p2b','p3c'))
chimney(g,XL-1.3,XL-.2,3,6,20,27,'pC'); vecino(XL-28,14.4,.9,'pA',(-3.7,0,3.7),dorm=False)
# calle lateral: fila derecha (mira a -x) y remate al fondo
yy=DEP+.3
for i,(w,sz,m) in enumerate([(13,.93,'pB'),(14,1.02,'pC'),(13,.9,'pA'),(15,1.0,'pB'),(14,.92,'pC'),(14,1.0,'pA')]):
    g.push(T(-7+(.0 if i%2 else .12),yy+w/2,0)@RZ(-90)@S(1,1,sz)); facade(g,w,bays=(-3.7,0,3.7),front=True,det=i<2,mat=m,mat2=m+'2',shop=['granate',None,'verde',None,'azul',None][i],dorm=i%2==0,lit=(),ids=True,rail=i<3,ends=False); g.box('cuarto',-w/2+.3,w/2-.3,5,10,.1,21); 
    if i%2==0: roof(g,w,21.2,10,False,False)
    else: g.box('zinc_n',-w/2,w/2,0,10,21.1,21.5)
    g.pop(); yy+=w
g.push(T(-13,yy+14,0)@S(1.0,1,.95)); facade(g,20,bays=(-6,0,6),det=False,mat='pB',mat2='pB2',rail=False); roof(g,20,21.2,12); g.box('pB2',-3,3,2,8,21,30); g.lathe('zinc_n',[(3.2,30),(3.3,31),(3,33),(2.2,35),(1,36.4),(.6,36.6),(.6,38.2),(.1,39.5),(0,42)],(0,5,0),24); g.pop()
# luz en ventanas lejanas
# ================= calle =================
g.box('acera',-6.95-2.2,90,-4.2,.3,-.3,0); g.box('acera',XL-45,XL+2.2,-4.2,.3,-.3,0); g.box('acera',-9.15,-6.9,.2,yy+14,-.3,0); g.box('acera',XL-.2,XL+2.2,.2,yy+14,-.3,0)
g.box('bordillo',-9.35,90,-4.42,-4.2,-.3,.02); g.box('bordillo',XL-45,XL+2.4,-4.42,-4.2,-.3,.02); g.box('bordillo',-9.35,-9.15,-4.2,yy+14,-.3,.02); g.box('bordillo',XL+2.2,XL+2.4,-4.2,yy+14,-.3,.02)
g.box('asfalto',-80,100,-14.2,-4.3,-.4,-.15); g.box('asfalto',XL+2.3,-9.2,-4.4,yy+16,-.4,-.15)
g.box('bordillo',-80,100,-14.42,-14.2,-.3,.02); g.box('acera',-80,100,-44,-14.4,-.3,0)
# nieve apartada junto a los bordillos
bank(g,-60,XL+1.2,-4.55,.55,.44,-.17); bank(g,-8.4,-1.8,-4.5,.5,.42,-.17); bank(g,1.8,80,-4.5,.55,.48,-.17); bank(g,-70,80,-14.5,.75,.55,-.17); bank(g,.6,60,-9.5,.55,.42,-.1,'y')
def aparca(x,y,rot,c):
    if TEMA=='nochevieja' and -24<x<24 and y<0: return   # fiesta: calle cortada
    g.push(T(x,y,-.15)@RZ(rot)); coche(g,c); g.pop(); None
aparca(6.6,-5.55,0,'rojo'); aparca(11.2,-5.5,180,'crema'); aparca(16.4,-5.55,2,'azul'); aparca(27,-5.5,0,'verde'); aparca(33,-5.5,180,'crema'); aparca(-22.6,-5.5,0,'verde'); aparca(-10.25,8,90,'azul'); aparca(-10.25,14.5,-90,'crema'); aparca(-10.3,27,90,'rojo'); aparca(-1.2,-12.95,180,'rojo'); aparca(-15.4,-13.0,178,'crema'); aparca(9.5,-12.95,181,'verde')
# árboles y farolas
if TEMA and TEMA!='nochevieja': tree=nada   # los pone temas.py, con hojas
tree(g,(9.9,-3.2,0),13.5,3,True); tree(g,(19.8,-3.2,0),14.5,11,True); tree(g,(30,-3.2,0),14,8,True); tree(g,(41,-3.2,0),14,5); tree(g,(XL-2.8,-3.2,0),14,21,True)
for i,y in enumerate((17,29,42,56)): tree(g,(-8.35,y,0),12,30+i,i<2)
def farola(x,y):
    g.lathe('hierro',[(.2,0),(.22,.1),(.16,.18),(.15,.7),(.1,.8),(.075,1.0),(.06,2.4),(.075,2.45),(.055,2.5),(.05,3.7),(.09,3.78),(.03,3.85)],(x,y,0),14)
    g.push(T(x,y,4.05)@S(1.35,1.35,1.35))
    for i in range(6): a=i*math.pi/3; g.tube('hierro',[(.1*math.cos(a),.1*math.sin(a),-.12),(.17*math.cos(a),.17*math.sin(a),.32)],.01,4)
    g.lathe('cristal_farol',[(.09,-.1),(.16,.31)],(0,0,0),6); g.lathe('hierro',[(.22,.31),(.2,.35),(.08,.48),(.05,.54),(.02,.56),(.02,.64),(0,.66)],(0,0,0),6); g.ball('luz_farol',(0,0,.08),.07,10); g.lathe('nieve',[(.21,.35),(.14,.44),(.085,.49),(0,.52)],(0,0,0),12); g.pop()
    FAROL.append((x,y,4.2)); garland(g,[(x+.14*math.cos(k*.9),y+.14*math.sin(k*.9),2.55+k*.06) for k in range(20)],.09,240,16,2); bow(g,(x,y-.2,3.25),.32)
farola(7.35,-3.35); farola(-8.3,-3.35); farola(24.8,-3.35); farola(XL+1.2,-3.35); farola(-8.4,22.5); farola(37,-3.35)
if int(A.get('buz',0)): import buzon as BZ; BZ.materiales(mats); BZ.buzon(g,NAV)   # el buzón va en su propia capa (post_buzon.py)
mats_s=('buzon','nieve','goma','llanta','cromo','luna','pint_crema','pint_verde','pint_rojo','pint_azul','bola_r','bola_o','bola_b','maceta','corteza','bombilla','laton','lazo','lazo_o','lazo_b','cortina','cortina_l','luz','luz_farol')
if modo=='masc':
    for n,m in mats.items():
        nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(1,1,1,1) if n in('vidrio','vidrio2') else (0,0,0,1); nt.links.new(e.outputs[0],o.inputs[0])
if NAV==0:
    for k in list(g.d):
        if k in('nieve','hielo','luz','lazo','lazo_o','lazo_b','bola_r','bola_o','bola_b','estrella'): del g.d[k]
if TEMA and modo!='masc': TM.decora(g,TEMA)
obs=g.build(mats,mats_s+TM.SUAVE)
for i,cx,cz,w,h,y in P_:
    me=bpy.data.meshes.new('ob'); me.from_pydata([(cx-w/2,y,cz-h/2),(cx+w/2,y,cz-h/2),(cx+w/2,y,cz+h/2),(cx-w/2,y,cz+h/2)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); 
    for k,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[k].uv=c
    me.materials.append(mats['obra%d'%i]); o_=bpy.data.objects.new('ob',me); sc.collection.objects.link(o_)
tx=bpy.data.curves.new('rotulo','FONT'); tx.body='BecaBequitas'; tx.font=bpy.data.fonts.load('/home/claude/b3d/fell-i.ttf'); tx.size=.44; tx.extrude=.012; tx.align_x='CENTER'; tx.align_y='CENTER'
to=bpy.data.objects.new('rotulo',tx); to.location=(0,-.115,4.93); to.rotation_euler=(math.pi/2,0,0); tx.materials.append(mats['laton']); sc.collection.objects.link(to)
for o in obs:
    if o.name.startswith(('pint_','luna')):
        w_=o.modifiers.new('w','WELD'); w_.merge_threshold=.0005
for tt,p_,sz_,m_,f_ in TM.TEXTOS:
    q_=bpy.data.curves.new('t','FONT'); q_.body=tt; q_.size=sz_; q_.extrude=.008; q_.align_x=q_.align_y='CENTER'; q_.materials.append(mats[m_])
    if f_=='i': q_.font=tx.font
    u_=bpy.data.objects.new('t',q_); u_.location=p_; u_.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(u_)
if TM.GENTE and modo!='masc': import figurantes; figurantes.pon(TM.GENTE,mats)
print('polys',sum(len(o.data.polygons) for o in obs),'t',time.time()-T0)
# ================= luz =================
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); rp=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); nt.links.new(sx.outputs[2],rp.inputs[0]); nt.links.new(rp.outputs[0],bg.inputs[0])
C={'dia':[(0,(.80,.86,.93)),(.25,(.56,.70,.90)),(1,(.22,.40,.72))],'tarde':[(0,(1.0,.46,.26)),(.18,(.62,.34,.42)),(1,(.10,.12,.34))],'noche':[(0,(.10,.12,.26)),(.3,(.045,.06,.17)),(1,(.015,.022,.08))]}[t]
e=rp.color_ramp.elements; e.new(.5)
for q,(p,c) in zip(e,C): q.position=p; q.color=(*c,1)
bg.inputs[1].default_value={'dia':.62,'tarde':.5,'noche':.55}[t]
if modo!='masc':
    def light(kind,loc,en,col,**k):
        l=bpy.data.lights.new('l',kind); l.energy=en; l.color=col
        for a,b in k.items(): setattr(l,a,b)
        o=bpy.data.objects.new('l',l); o.location=loc; sc.collection.objects.link(o); return o
    sun=light('SUN',(0,0,50),{'dia':5.2,'tarde':1.6,'noche':.16}[t],{'dia':(1,.86,.68),'tarde':(1,.5,.28),'noche':(.55,.68,1)}[t],angle=math.radians({'dia':1.2,'tarde':4,'noche':3}[t]))
    d=Vector({'dia':(.80,.62,-.60),'tarde':(.85,.5,-.2),'noche':(-.4,.75,-.75)}[t]); sun.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    for p in LAMP: light('POINT',p,{'dia':800,'tarde':420,'noche':230}[t],(1,.66,.32),shadow_soft_size=.12)
    for p,w in (): a=light('AREA',p,{'dia':700,'tarde':420,'noche':320}[t],(1,.7,.4),shape='RECTANGLE',size=w,size_y=1.6)
    if t!='dia':
        for p in FAROL: light('POINT',p,{'tarde':70,'noche':110}[t] if p[2]>3.8 else 40,(1,.62,.3),shadow_soft_size=.06)
        # bañador cálido de la fachada, como en los edificios iluminados
        for x in(-5.4,-1.9,1.9,5.4) if not TEMA else (-5.9,5.9): o=light('SPOT',(x,-1.6,5.95),{'tarde':90,'noche':170}[t]*(.45 if TEMA else 1),(1,.66,.34),spot_size=1.7,spot_blend=.9,shadow_soft_size=.15); o.rotation_euler=Vector((0,.42,1)).to_track_quat('-Z','Y').to_euler()
if modo!='masc' and TEMA and TEMA!='nochevieja' and t!='dia':   # de noche, focos cálidos para que se luzca el decorado
    k_={'tarde':.15,'noche':.40}[t]
    def foco(p,a_,en,tam,c=(1,.74,.46)): o=light('AREA',p,en*k_,c,size=tam); o.rotation_euler=(Vector(a_)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False
    foco((-4,-19,2.5),(0,0,12),3000,7); foco((5,-15,1.2),(1,0,17),1900,4); foco((-15,-8,2),(-7,6,10),900,4); foco((13,-12,1.5),(15,0,8),1300,5); foco((28,-12,1.5),(28,0,8),1300,5); foco((-24,-12,1.5),(-24,0,8),1100,5)
    for x_,y_ in((9.9,-4.6),(19.8,-4.6),(-22.3,-4.6),(30,-4.6),(-9.6,15)): foco((x_-.6,y_-.5,.3),(x_,y_+1.4,7),420,.6)
    foco((5.6,-3.6,2.6),(5.7,-2.2,.9),45,.5)
hz={'dia':(.74,.82,.92,.95),'tarde':(.62,.36,.36,.5),'noche':(.055,.065,.15,.6)}[t]
for q in (NIEBLA if modo!='masc' else ()):
    try: q.inputs[0].default_value=(*hz[:3],1); q.inputs[1].default_value=hz[3]
    except ReferenceError: pass
# ================= cámara =================
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
C0=Vector((-20,-45,7.2)); co.location=C0; yaw=math.degrees(math.atan2(20-.3,45)); co.rotation_euler=(math.pi/2,0,-math.radians(yaw))
EX=float(A.get('ex',1)); FW,FH=1.12*EX,.80; W=round(W*EX)   # ex=1.5: la misma vista con más calle a los lados
#     # ancho y alto del encuadre en unidades de tangente
cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36/FW; cam.shift_y=(.45-FH/2)/FW; cam.clip_end=600
sc.render.resolution_x=W; sc.render.resolution_y=round(W*FH/FW); sc.render.film_transparent=True; sc.render.use_persistent_data=False
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=sp; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=modo!='masc'; cy.max_bounces=6; cy.diffuse_bounces=3; cy.glossy_bounces=3; cy.transmission_bounces=4; cy.transparent_max_bounces=10; cy.sample_clamp_indirect=4; cy.sample_clamp_direct=20; cy.caustics_reflective=False; cy.caustics_refractive=False
sc.view_settings.view_transform='Standard' if modo=='masc' else 'AgX'
if modo!='masc':
    try: sc.view_settings.look='AgX - High Contrast'
    except Exception as ex: print(ex)
    sc.view_settings.exposure=float(A.get('e',{'dia':.1,'tarde':.75,'noche':.95}[t]))
BS=[tuple(map(float,b.split(','))) for b in A['b'].split(';')] if 'b' in A else []   # recortes: b=x0,y0,x1,y1;…  (varios → out_0.png, out_1.png…)
def borde(b): x0,y0,x1,y1=b; r=sc.render; r.use_border=True; r.use_crop_to_border=True; r.border_min_x=x0;r.border_max_x=x1;r.border_min_y=1-y1;r.border_max_y=1-y0
if BS: borde(BS[0])
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=out
# proyección de los huecos
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
def P(x,y,z): q=wc(sc,co,Vector((x,y,z))); return [round(q.x,5),round(1-q.y,5)]
H={}
def quad(n,x0,x1,z0,z1,y=.2): H[n]=[P(x0,y,z1),P(x1,y,z1),P(x1,y,z0),P(x0,y,z0)]
for i,x in enumerate((-3.8,0,3.8)):
    k='abc'[i]; quad('p1'+k,x-.8,x+.8,5.76,9.8); quad('p2'+k,x-.8,x+.8,11.08,14.6); quad('p3'+k,x-.8,x+.8,15.98,19.6); quad('b%d'%(i+1),x-.725,x+.725,21.41,23.7,.3)
quad('pu',-.92,.92,.12,3.95); quad('e1',-4.67,-2.93,1.15,4.48); quad('e2',2.93,4.67,1.15,4.48); quad('placa',-1.05,1.05,4.68,5.18,-.1); quad('edificio',-7.5,7,0,27.8); quad('chim',5.6,6.7,27.2,28.2,2.2); quad('tejado',-5,5,25,26,2)
if EX==1: json.dump(H,open('/home/claude/b3d/huecos.json','w'))
if modo=='persona': exec(open('/home/claude/b3d/persona_modo.py').read())
else:
    for i,b in enumerate(BS or [None]):
        if len(BS)>1: borde(b); sc.render.filepath=out.replace('.png',f'_{i}.png')
        a=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-a,flush=True)
