import sys,os; A=dict(a.split('=') for a in sys.argv[1:]); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; from mats import *; from persona import *
mats=make('dia'); sc=bpy.context.scene
simple('piel',(.70,.42,.32),.5); simple('rojo',(.50,.012,.02),.75); simple('blanco',(.88,.88,.88),.95,0,.8,40); simple('oscuro',(.02,.018,.016),.45); simple('reno',(.20,.105,.05),.85,0,.5,30); simple('reno_c',(.50,.38,.26),.9); simple('asta',(.42,.30,.18),.6); simple('trineo',(.33,.01,.015),.22,0,Coat_Weight=1.); simple('oro',(.85,.55,.17),.2,1); simple('saco',(.32,.19,.08),.9,0,.6,18); simple('cuero',(.10,.035,.012),.5)
modo=A.get('m','vuelo')
def reno(g,x,y,ph):
    """reno a galope mirando a +x; ph fase 0..1"""
    quieto=ph<0; b=2*math.pi*ph; bob=0 if quieto else .05*math.sin(b); g.push(T(x,y,bob)@Matrix.Rotation(0 if quieto else -.10+.07*math.sin(b+.8),4,'Y'))
    P=[(-.78,0,1.12),(-.70,0,1.13),(-.45,0,1.12),(-.1,0,1.08),(.25,0,1.09),(.48,0,1.17),(.62,0,1.32),(.76,0,1.52),(.88,0,1.66)]
    g.tube('reno',P,[.06,.19,.235,.235,.25,.235,.165,.115,.10],16)
    g.tube('reno',[(.82,0,1.62),(.92,0,1.72),(1.05,0,1.69),(1.22,0,1.60),(1.30,0,1.565),(1.34,0,1.56)],[.07,.115,.10,.062,.052,.02],12); g.ball('oscuro',(1.335,0,1.575),.028,8)
    g.tube('reno_c',[(.50,0,1.02),(.66,0,1.20),(.80,0,1.44)],[.10,.13,.07],10); g.tube('reno_c',[(-.82,0,1.20),(-.90,0,1.10),(-.90,0,1.00)],[.03,.05,.02],8)
    for s in(-1,1):
        g.tube('reno',[(.88,s*.08,1.78),(.84,s*.17,1.83),(.78,s*.24,1.82)],[.03,.045,.01],8); g.ball('oscuro',(1.0,s*.085,1.735),.017,6)
        b0=Vector((.90,s*.05,1.80)); C=[b0,b0+Vector((-.10,s*.10,.16)),b0+Vector((-.20,s*.20,.34)),b0+Vector((-.12,s*.27,.54)),b0+Vector((.06,s*.26,.68))]; g.tube('asta',C,[.026,.023,.02,.016,.006],7)
        for q,v in((C[1],(.20,s*.03,.10)),(C[2],(-.12,s*.08,.14)),(C[3],(-.13,s*.05,.12)),(C[3],(.05,s*.08,.14)),(C[2],(.10,s*.04,.13))): g.tube('asta',[q,q+Vector(v)*.6,q+Vector(v)+Vector((0,0,.03))],[.015,.012,.004],6)
        for fx,k,hind in((.42,0.0,0),(-.62,.5,1)):
            a=math.sin(b+k*6.283+(.45 if s>0 else 0)); up=.62*a+(.15 if not hind else -.15); kn=(.95*max(0,math.cos(b+k*6.283+(.45 if s>0 else 0)))+.18)*(-1 if not hind else 1)
            if hind: kn=-abs(kn)*.0+ .55*max(0,-math.cos(b+k*6.283))+.25
            else: kn=-(.9*max(0,math.cos(b+(.45 if s>0 else 0)))+.1)
            if quieto: up,kn=(.02+.05*s,-.06) if not hind else (-.12+.05*s,.10)
            L1,L2=.50,.56; p0=Vector((fx,s*.12,1.03)); p1=p0+Vector((math.sin(up)*L1,0,-math.cos(up)*L1)); an=up+(kn if not hind else -kn); p2=p1+Vector((math.sin(an)*L2,0,-math.cos(an)*L2))
            g.tube('reno',[p0+Vector((0,0,.05)),p0.lerp(p1,.4),p1,p1.lerp(p2,.5),p2],[.115 if not hind else .135,.085 if not hind else .10,.045,.033,.036],10); g.tube('oscuro',[p2,p2+(p2-p1).normalized()*.08],[.042,.045],8)
    for xx in(.30,.60): 
        r_=.262 if xx<.5 else .20; zc=1.11 if xx<.5 else 1.29; g.tube('lazo',[(xx+(.0 if xx<.5 else -.10*math.sin(t)),r_*math.cos(t),zc+r_*math.sin(t)) for t in [i*6.283/20 for i in range(20)]],.022,6,True)
        for i in range(9): t=i*.698; g.ball('oro',(xx,(r_+.02)*math.cos(t),zc+(r_+.02)*math.sin(t)),.024,8)
    g.pop(); return bob
def trineo(g):
    pr=[(-1.35,.42),(-1.45,.75),(-1.50,1.25),(-1.42,1.52),(-1.28,1.50),(-1.15,1.18),(-.80,.98),(-.20,.90),(.35,.92),(.78,1.05),(1.02,1.30),(1.15,1.33),(1.18,1.18),(1.05,.85),(.78,.52),(.5,.42)]
    for s in(-1,1): g.exy('trineo',pr,s*.52-.03,s*.52+.03); g.tube('oro',[(x,s*.555,z) for x,z in pr[1:13]],.026,8)
    g.box('trineo',-1.40,.9,-.5,.5,.42,.50); g.exy('trineo',[(-1.42,.45),(-1.52,1.4),(-1.42,1.46),(-1.30,.45)],-.5,.5); g.exy('trineo',[(.6,.45),(1.0,.8),(1.16,1.2),(1.10,1.22),(.92,.85),(.55,.5)],-.5,.5)
    g.box('cuero',-.55,.10,-.48,.48,.50,.82)
    for s in(-1,1):
        g.tube('oro',[(-1.45,s*.46,.12),(-.6,s*.46,.08),(.5,s*.46,.08),(1.2,s*.46,.14),(1.55,s*.46,.34),(1.62,s*.46,.58),(1.48,s*.46,.70),(1.36,s*.46,.60)],.035,8)
        for x in(-1.0,-.2,.6): g.tube('oro',[(x,s*.46,.09),(x+.04,s*.48,.28),(x,s*.46,.44)],.026,8)
        for i in range(3): x=-.9+i*.62; g.tube('oro',[(x+.17*(1-t)*math.cos(t*9),s*.555,.70+.17*(1-t)*math.sin(t*9)) for t in [q/24 for q in range(22)]],.014,6)
    g.push(T(-.98,0,1.18)@S(.52,.50,.72)); g.lathe('saco',[(.0,-.95),(.75,-.85),(1.0,-.3),(.92,.35),(.5,.85),(.22,1.0),(.34,1.18),(.1,1.1)],(0,0,0),26); g.pop()
    for x,y,z,a,m,rb in((-.98,-.22,1.62,.30,1,'lazo_o'),(-1.12,.16,1.66,.26,2,'lazo'),(-.72,.02,1.55,.24,4,'lazo_b'),(-.62,-.33,.95,.26,3,'lazo')): gift(g,(x,y,z),a,a,a,20*m,'regalo%d'%m,rb)
def santa(alto=1.0):
    M_={'piel':mats['piel'],'top':mats['rojo'],'bajo':mats['rojo'],'bajo2':mats['rojo'],'pelo':mats['blanco'],'zap':mats['oscuro']}
    p=persona('S','m',mats=M_,pelo='corto',peso='maxweight',alto=alto)
    for o in p.children:
        for md in o.modifiers:
            if md.type=='DISPLACE' and o.name.startswith('Stop'): md.strength=.055
    return p
def attach(p,bone,geo,sm_=()):
    ob=geo.build(mats,sm_); 
    for o in ob: o['hb']=bone; AT.append((p,bone,o))
AT=[]
def upd_at():
    bpy.context.view_layer.update()
    for p,b,o in AT: pb=p.pose.bones[b]; o.matrix_world=p.matrix_world@pb.matrix@pb.bone.matrix_local.inverted()
def vestir(p):
    k=p['h']/1.78; G=Geo(); G.push(S(k,k,k)); hz=1.655
    G.push(T(0,.015,hz)@Matrix.Rotation(-.22,4,'X')); G.lathe('rojo',[(.118,0),(.115,.06),(.09,.15),(.05,.23),(.02,.28)],(0,0,0),20); G.tube('rojo',[(0,0,.22),(.05,.04,.27),(.13,.08,.24),(.19,.09,.15)],[.055,.045,.03,.02],10); G.ball('blanco',(.20,.09,.13),.05,12); G.tube('blanco',[(.118*math.cos(a),.122*math.sin(a),.0) for a in [i*6.283/20 for i in range(20)]],.036,9,True); G.pop()
    # barba y bigote
    for (x,y,z,r) in [(0,-.105,1.53,.062),(.05,-.09,1.555,.05),(-.05,-.09,1.555,.05),(0,-.115,1.47,.062),(0,-.12,1.41,.045),(.035,-.10,1.50,.055),(-.035,-.10,1.50,.055),(.075,-.05,1.58,.036),(-.075,-.05,1.58,.036),(.028,-.135,1.575,.024),(-.028,-.135,1.575,.024)]: G.ball('blanco',(x,y,z),r,12)
    attach(p,'head',G,('rojo','blanco')); G=Geo(); G.push(S(k,k,k))
    G.tube('oscuro',[(.215*math.cos(a),-.02+.225*math.sin(a),1.02) for a in [i*6.283/24 for i in range(24)]],.035,8,True); G.box('oro',-.05,.05,-.29,-.265,.98,1.06); G.tube('blanco',[(.225*math.cos(a),-.01+.215*math.sin(a),.90) for a in [i*6.283/24 for i in range(24)]],.045,8,True); G.tube('blanco',[(0,-.235,1.38),(0,-.255,1.2),(0,-.25,1.08)],.035,8); attach(p,'spine_01',G,('oscuro','blanco'))
def luces():
    wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.62,.74,.95,1); b.inputs[1].default_value=.75
    l=bpy.data.lights.new('s','SUN'); l.energy=4.2; l.color=(1,.86,.7); l.angle=.03; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=Vector((.80,.62,-.60)).to_track_quat('-Z','Y').to_euler()
luces(); r=sc.render; r.engine='CYCLES'; sc.cycles.samples=int(A.get('s',40)); sc.cycles.use_denoising=True; sc.cycles.max_bounces=4; r.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=.15
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sm_=('reno','reno_c','asta','lazo','oro','saco','oscuro','laton')
if modo=='vuelo':
    p=santa(); vestir(p); p.location=(-.22,0,.02); p.rotation_euler=(0,0,math.pi/2)
    G=Geo(); trineo(G); G.build(mats,('oro','saco'))
    co.location=(2.9,-20,4.6); co.rotation_euler=(math.radians(80),0,0); cam.ortho_scale=9.4; r.resolution_x=int(A.get('w',760)); r.resolution_y=int(r.resolution_x*.36)
    N_=12; os.makedirs('g/vuelo',exist_ok=True)
    for i in (range(N_) if 'f' not in A else [int(A['f'])]):
        ph=i/N_; G=Geo(); par=i>=12
        if par: p.location.z=-50; ph=-9; hd=[]
        for k,(x,y) in enumerate(((3.6,-.42),(3.6,.42),(6.05,-.42),(6.05,.42))): b=reno(G,x,y,(ph+k*.17)%1 if not par else -1); hd.append((x,y,b))
        for s in(-1,1): G.tube('cuero',[(.05,s*.12,1.27),(1.2,s*.3,1.40),(3.55,s*.62,1.30),(4.2,s*.60,1.33),(6.0,s*.62,1.30),(6.5,s*.58,1.35)],.016,6); G.tube('cuero',[(1.3,s*.42,.55),(3.0,s*.66,.95),(3.9,s*.66,1.05),(6.4,s*.66,1.05)],.02,6)
        ob=G.build(mats,sm_)
        w=8*math.sin(ph*6.283); pose(p,{'thigh_l':[('x',-84)],'thigh_r':[('x',-84)],'calf_l':[('x',72)],'calf_r':[('x',72)],'upperarm_l':[('y',34),('x',-42)],'upperarm_r':[('y',-34),('x',-42)],'lowerarm_l':[('x',-46+w)],'lowerarm_r':[('x',-46+w)],'head':[('x',-4+w*.3)]}); p.location.z=.02-.06 if not par else -60; upd_at()
        r.filepath=f'/home/claude/b3d/g/vuelo/{i:02d}.png'; bpy.ops.render.render(write_still=True)
        for o in ob: bpy.data.objects.remove(o)
else:   # papá noel de pie, andando con el saco (hacia +x) + pose de bajar
    p=santa(); vestir(p); os.makedirs('g/santa',exist_ok=True)
    G=Geo(); G.push(T(0,.34,1.18)@S(.30,.27,.42)); G.lathe('saco',[(.0,-.95),(.75,-.85),(1.0,-.3),(.92,.35),(.5,.85),(.22,1.0),(.30,1.15)],(0,0,0),22); G.pop(); attach(p,'spine_03',G,('saco',))
    co.location=(0,-20,3.2); co.rotation_euler=(math.radians(84.5),0,0); cam.ortho_scale=2.5; r.resolution_x=r.resolution_y=200
    for i in range(13):
        f=i/8; s=math.sin(f*6.283); c=math.cos(f*6.283); ar={'upperarm_l':[('y',34),('x',-30)],'lowerarm_l':[('x',-110)],'upperarm_r':[('y',-38)],'lowerarm_r':[('x',-20)]}
        if i<8: d={'thigh_l':[('x',-28*s)],'thigh_r':[('x',28*s)],'calf_l':[('x',34*max(0,c))],'calf_r':[('x',34*max(0,-c))],'spine_01':[('x',9)]}; p.rotation_euler=(0,0,math.radians(66))
        else: k=(i-8)/4; d={'upperarm_l':[('y',-70*k)],'upperarm_r':[('y',70*k)],'lowerarm_l':[('y',-40*k)],'lowerarm_r':[('y',40*k)]}; ar={}; p.rotation_euler=(0,0,math.radians(20))
        pose(p,suma(ar,d)); upd_at(); r.filepath=f'/home/claude/b3d/g/santa/{i:02d}.png'; bpy.ops.render.render(write_still=True)
