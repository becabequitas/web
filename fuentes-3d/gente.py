import sys,json,os
A=dict(a.split('=') for a in sys.argv[1:]); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; from mats import *; from persona import *
from bpy_extras.object_utils import world_to_camera_view as wc
mats=make('noche'); sc=bpy.context.scene; g=Geo()
simple('piel',(.62,.38,.27),.5); simple('pelo',(.035,.018,.012),.45); simple('rojo',(.42,.02,.03),.8); simple('marino',(.02,.03,.12),.8); simple('crudo',(.72,.64,.5),.85); simple('verde',(.03,.12,.07),.8); simple('oscuro',(.02,.02,.025),.6); simple('vaquero',(.05,.08,.16),.8); simple('mostaza',(.5,.27,.03),.8); simple('blanco',(.85,.85,.85),.8)
q=N('visillo'); a=q.n('ShaderNodeMixShader',{0:.90}); q.t.links.new(q.n('ShaderNodeBsdfTransparent').outputs[0],a.inputs[1]); q.t.links.new(q.n('ShaderNodeBsdfTranslucent',{'Color':(.95,.86,.70,1)}).outputs[0],a.inputs[2]); q.end(a.outputs[0],False)
WIN={'p1b':(0,1.6,5.76,9.8),'p1c':(3.8,1.6,5.76,9.8),'p2a':(-3.8,1.6,11.08,14.6),'p2b':(0,1.6,11.08,14.6),'p3c':(3.8,1.6,15.98,19.6),'p3a':(-3.8,1.6,15.98,19.6),'b1':(-3.8,1.45,21.41,23.7),'b2':(0,1.45,21.41,23.7),'b3':(3.8,1.45,21.41,23.7)}
# cámara idéntica a la de la calle
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(-20,-45,7.2); yaw=math.atan2(19.7,45); co.rotation_euler=(math.pi/2,0,-yaw); FW,FH=1.12,.80; cam.sensor_fit='HORIZONTAL'; cam.sensor_width=36; cam.lens=36/FW; cam.shift_y=(.45-FH/2)/FW; cam.clip_end=200
RW=3400; sc.render.resolution_x=RW; sc.render.resolution_y=round(RW*FH/FW)
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=int(A.get('s',28)); cy.use_denoising=True; cy.max_bounces=5; cy.sample_clamp_indirect=3; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=.05
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.03,.04,.08,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.5
esc=A['e']
ESC={'bombilla':'b2','asoma':'p1b','charla':'p2a','arbol':'p2b','baile':'p1c','taza':'p3c','pasa':'b1','pinta':'p3a'}
win=ESC[esc]; X,WW,Z0,Z1=WIN[win]; H=WW/2; Y0=.5; D=3.0; dz=.12 if win[0]=='b' else 0
def room(x0,x1,z0,z1,m='cuarto_luz'):
    for vs in ([(x0,Y0+D,z0),(x1,Y0+D,z0),(x1,Y0+D,z1),(x0,Y0+D,z1)],[(x0,-.2,z0),(x0,Y0+D,z0),(x0,Y0+D,z1),(x0,-.2,z1)],[(x1,-.2,z0),(x1,Y0+D,z0),(x1,Y0+D,z1),(x1,-.2,z1)],[(x0,-.2,z1),(x0,Y0+D,z1),(x1,Y0+D,z1),(x1,-.2,z1)]): g.add(m,vs,[(0,1,2,3)])
    g.add('parquet',[(x0,-.2,z0),(x1,-.2,z0),(x1,Y0+D,z0),(x0,Y0+D,z0)],[(0,1,2,3)])
fl=Z0-(.55 if win[0]!='b' else .75)   # suelo de la habitación
K=1.0 if win[0]=='b' else 1.36
fl=Z0+.22 if win[0]!='b' else Z0-.62
room(X-2.6,X+3.4,fl,Z1+.7,'cuarto' if esc in('charla','pasa') else 'cuarto_luz')
def cort(x0,x1,y,m,z0=Z0-.3,z1=Z1+.2,k=17,amp=.04):
    n=int((x1-x0)/.02); vs=[];fs=[]
    for i in range(n+1): x=x0+(x1-x0)*i/n; yy=y+amp*math.sin(x*k)+amp*.4*math.sin(x*k*2.3+1); vs+=[(x,yy,z0),(x,yy,z1)]
    for i in range(n): fs.append((2*i,2*i+2,2*i+3,2*i+1))
    g.add(m,vs,fs)
if win[0]!='b': g.box('crudo',X-1.2,X+1.6,.4,.48,Z0-.5,fl-.01)
def lamp(p,e,c=(1,.62,.28),r=.12):
    l=bpy.data.lights.new('l','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); o.location=p; sc.collection.objects.link(o); return l
def ropa(top,bajo,pelo='pelo'): return {'piel':mats['piel'],'top':mats[top],'bajo':mats[bajo],'bajo2':mats['oscuro'],'pelo':mats[pelo],'zap':mats['oscuro']}
BR={'upperarm_l':[('y',42)],'upperarm_r':[('y',-42)],'lowerarm_l':[('x',-12)],'lowerarm_r':[('x',-12)]}   # brazos caídos
def paso(f,amp=1): s=math.sin(f*6.283); return {'thigh_l':[('x',-26*s*amp)],'thigh_r':[('x',26*s*amp)],'calf_l':[('x',30*max(0,math.cos(f*6.283))*amp)],'calf_r':[('x',30*max(0,-math.cos(f*6.283))*amp)],'upperarm_l':[('x',20*s*amp)],'upperarm_r':[('x',-20*s*amp)]}
def tramo(t,a,b): return max(0,min(1,(t-a)/(b-a)))
sm=lambda t:t*t*(3-2*t)
objs=[]
def adj(name,mat,make_):   # objeto suelto que se puede mover por fotograma
    G=Geo(); make_(G); o=G.build(mats,('bombilla','laton','lazo','blanco','piel','crudo'))
    e=bpy.data.objects.new(name,None); sc.collection.objects.link(e)
    for q in o: q.parent=e
    return e
def mano(ao,s='r',k=1.0): b=ao.pose.bones['hand_'+s]; return ao.matrix_world@(b.head.lerp(b.tail,k))
N_=int(A.get('n',56)); upd=None
BX=X+.45  # el interior se ve desplazado a la derecha por la perspectiva
if esc=='bombilla':
    p=persona('A','m',alto=K,mats=ropa('mostaza','vaquero'),pelo='corto'); L=lamp((BX,1.35,Z1-.1),150); L2=lamp((BX+1.6,2.7,Z0+.2),26)
    bul=adj('b','bombilla',lambda G:(G.ball('bombilla',(0,0,0),.085,12),G.lathe('laton',[(.03,.14),(.035,.06)],(0,0,0),8))); g.tube('hierro',[(BX,1.35,Z1+.7),(BX,1.35,Z1+.08)],.012,5)
    for s_ in(-1,1): g.box('madera',BX+s_*.32-.03,BX+s_*.32+.03,1.55,1.62,fl,fl+1.2)
    for k in range(4): g.box('madera',BX-.34,BX+.34,1.5,1.66,fl+.25+k*.28,fl+.29+k*.28)
    def upd(t):
        up=sm(tramo(t,.10,.24))-sm(tramo(t,.84,.96)); x=BX-2.1*(1-sm(tramo(t,0,.14)))-2.2*sm(tramo(t,.90,1)); p.location=(x+.02,1.5,fl+.62*up-.0)
        tw=math.sin(t*70)*14*(1 if .30<t<.74 else 0)
        A1=suma(BR,paso(t*7) if (t<.14 or t>.9) else {}); A2={'upperarm_l':[('y',-88),('x',-28)],'upperarm_r':[('y',88),('x',-28)],'lowerarm_l':[('y',-34)],'lowerarm_r':[('y',34)],'head':[('x',-32)],'hand_r':[('z',tw)],'hand_l':[('z',-tw)],'spine_02':[('y',tw*.12)]}
        pose(p,mezcla(A1,A2,tramo(t,.20,.32)-tramo(t,.80,.90)))
        on=t>.66; fk=(0 if t<.60 else (1 if on else (1 if int(t*90)%2 else .1))); L.energy=170*fk; L2.energy=30+0*fk; bul.location=(BX,1.35,Z1-.02)
        mats['bombilla'].node_tree.nodes['Emission'].inputs[1].default_value=.15+34*fk
elif esc=='asoma':
    p=persona('A','f',alto=K,mats=ropa('rojo','crudo'),falda=False); lamp((BX+.6,2.3,Z1-.7),150); lamp((BX-.6,.45,Z1-1.0),9)
    def upd(t):
        a=sm(tramo(t,0,.22)); b=sm(tramo(t,.82,1)); x=BX-2.1+1.75*a-1.9*b; mov=(t<.22 or t>.82); p.location=(x-.05,1.7-1.05*a+.9*b,fl); p.rotation_euler=(0,0,math.radians(55*(1-a)-65*b))
        w=math.sin(t*62)*17*(1 if .5<t<.74 else 0)
        look={'head':[('z',-32*math.sin(tramo(t,.24,.48)*6.283)),('x',7)],'spine_02':[('x',7)],'lowerarm_l':[('x',-60)],'upperarm_l':[('x',-14)]}
        wave={'upperarm_r':[('y',62),('x',-24)],'lowerarm_r':[('y',62+w)],'head':[('x',5),('y',6)],'spine_02':[('x',4)]}
        P=suma(BR,paso(t*8)) if mov else suma(BR,look); P=mezcla(P,suma({'upperarm_l':[('y',42)]},wave),tramo(t,.46,.54)-tramo(t,.76,.82)); pose(p,P)
elif esc=='charla':
    p=persona('A','f',alto=K,mats=ropa('marino','oscuro'),falda=True); q_=persona('B','m',alto=K,mats=ropa('oscuro','oscuro'),pelo='corto'); lamp((X+.35,3.3,Z0+1.7),900,(1,.56,.2),.04); cort(X-1.4,X+1.8,.42,'visillo')
    def upd(t):
        e=sm(tramo(t,0,.16))-sm(tramo(t,.88,1)); p.location=(X-.40-1.5*(1-e),.95,fl); q_.location=(X+.50+1.6*(1-e),.95,fl); p.rotation_euler=(0,0,math.radians(80)); q_.rotation_euler=(0,0,math.radians(-80))
        s1=math.sin(t*34); s2=math.sin(t*27+1); h1=1 if .2<t<.5 else .15; h2=1 if .48<t<.84 else .15; mv=t<.16 or t>.88
        pose(p,suma(BR,paso(t*9) if mv else {},{'lowerarm_l':[('x',-62*h1-16*s1*h1)],'lowerarm_r':[('x',-48*h1+18*s2*h1)],'upperarm_l':[('x',-18*h1)],'head':[('x',6*s1*(1-h1)),('y',4*s2)],'spine_02':[('x',3*s2)]}))
        pose(q_,suma(BR,paso(t*9+.3) if mv else {},{'lowerarm_r':[('x',-70*h2-18*s2*h2)],'lowerarm_l':[('x',-40*h2+16*s1*h2)],'upperarm_r':[('x',-24*h2)],'head':[('x',7*s2*(1-h2)-5*h2)],'spine_02':[('x',-4*h2*s1)]}))
elif esc=='arbol':
    p=persona('A','f',alto=K,mats=ropa('verde','crudo'),falda=True); lamp((BX-.7,2.2,Z1-.6),130); lamp((BX+.2,.6,Z1-.6),14); firtree(g,(BX+.50,1.6,fl),2.7,.66,True,.8,True,0,110)
    bo=adj('bo','lazo',lambda G:G.ball('bola_o',(0,0,-.06),.065,12))
    def upd(t):
        a=sm(tramo(t,0,.2)); b=sm(tramo(t,.84,1)); p.location=(BX-2.0+1.5*a-1.7*b,1.15,fl); p.rotation_euler=(0,0,math.radians(62 if t<.84 else -70)); mv=t<.2 or t>.84
        k1=sm(tramo(t,.26,.38))-sm(tramo(t,.48,.56)); k2=sm(tramo(t,.58,.68))-sm(tramo(t,.76,.83))
        pose(p,suma(BR,paso(t*8) if mv else {},{'upperarm_l':[('x',-112*k1-62*k2)],'lowerarm_l':[('x',-22*k1-34*k2)],'upperarm_r':[('x',-34*k2-20*k1)],'lowerarm_r':[('x',-50*k2-30*k1)],'head':[('x',-14*k1+10*k2)],'spine_02':[('x',4*k1+10*k2)]}))
        bpy.context.view_layer.update(); bo.location=mano(p,'l') if t<.47 or (.56<t<.74) else (0,0,-50)
elif esc=='baile':
    p=persona('A','f',alto=K,mats=ropa('mostaza','marino'),falda=True); q_=persona('B','m',alto=K,mats=ropa('crudo','vaquero'),pelo='corto'); lamp((BX+.3,2.7,Z1-.8),190); lamp((BX,.3,Z0+2),16)
    def upd(t):
        e=sm(tramo(t,0,.15))-sm(tramo(t,.87,1)); c=Vector((BX+.0-2.1*(1-e),1.65,fl)); an=t*6.283*2.2+.4; r=.26*K
        for o,sg in((p,1),(q_,-1)): o.location=c+Vector((sg*r*math.cos(an),sg*r*math.sin(an),.018*abs(math.sin(t*50)))); o.rotation_euler=(0,0,an-math.pi/2*1 + (0 if sg>0 else math.pi))
        sw=math.sin(t*25)*7; pose(p,suma(paso(t*8,.35),{'upperarm_l':[('y',-10),('x',-58)],'lowerarm_l':[('x',-26)],'upperarm_r':[('y',-26),('x',-62)],'lowerarm_r':[('x',-40)],'spine_01':[('y',sw)],'head':[('y',-sw*1.4),('x',4)]})); pose(q_,suma(paso(t*8+.5,.35),{'upperarm_r':[('y',12),('x',-52)],'lowerarm_r':[('x',-26)],'upperarm_l':[('y',34),('x',-38)],'lowerarm_l':[('x',-52)],'spine_01':[('y',-sw)],'head':[('x',12),('y',sw)]}))
elif esc=='taza':
    p=persona('A','m',alto=K,mats=ropa('marino','vaquero'),pelo='corto'); lamp((BX+.7,2.4,Z1-.8),140); lamp((BX-.3,.45,Z1-1.3),5)
    tz=adj('tz','blanco',lambda G:(G.lathe('blanco',[(.0,-.05),(.04,-.05),(.045,.05),(.04,.05)],(0,0,0),14)))
    def gorro(G): G.lathe('rojo',[(.115,0),(.11,.07),(.07,.2),(.02,.31),(0,.32)],(0,0,0),18); G.tube('blanco',[(.115*math.cos(a),.115*math.sin(a),0) for a in [i*6.283/16 for i in range(16)]],.028,8,True); G.ball('blanco',(0,0,.33),.045,10)
    go=adj('go','rojo',gorro)
    def upd(t):
        a=sm(tramo(t,0,.2)); b=sm(tramo(t,.85,1)); p.location=(BX+2.3-2.45*a+2.6*b,1.5-.75*a+.6*b,fl); p.rotation_euler=(0,0,math.radians(-62*(1-a)+70*b)); mv=t<.2 or t>.85
        k=sm(tramo(t,.32,.42))-sm(tramo(t,.50,.58))+sm(tramo(t,.68,.75))-sm(tramo(t,.79,.85))
        pose(p,suma(BR,paso(t*8,.8) if mv else {},{'upperarm_r':[('x',-20-26*k)],'lowerarm_r':[('x',-78-36*k),('z',-20)],'lowerarm_l':[('x',-30)],'head':[('z',24*math.sin(t*13)*(1-k)),('x',4-9*k)]}))
        bpy.context.view_layer.update(); tz.location=mano(p,'r',.9)+Vector((0,-.03,.05)); b_=p.pose.bones['head']; m=p.matrix_world@b_.matrix; go.matrix_world=m@b_.bone.matrix_local.inverted()@T(0,.012*K,1.625*K)@S(K,K,K)@Matrix.Rotation(math.radians(-14),4,'X')
elif esc=='pasa':
    p=persona('A','m',alto=K,mats=ropa('oscuro','oscuro'),pelo='corto'); lamp((X+.3,3.3,Z0+1.2),800,(1,.56,.2),.04); cort(X-1.4,X+1.8,.42,'visillo')
    def upd(t):
        s=sm(tramo(t,0,.36))*1.0; b=sm(tramo(t,.68,1)); p.location=(X+.1-2.0+2.0*s+2.2*b,.95,fl); st=.36<t<.68; p.rotation_euler=(0,0,math.radians(80 if not st else 15)); k=sm(tramo(t,.40,.48))-sm(tramo(t,.60,.67))
        pose(p,suma(BR,{} if st else paso(t*6),{'upperarm_l':[('y',-120*k)],'upperarm_r':[('y',120*k)],'lowerarm_l':[('y',-30*k)],'lowerarm_r':[('y',30*k)],'spine_02':[('y',10*math.sin(t*20)*k)],'head':[('x',-10*k)]}))
elif esc=='pinta':
    p=persona('A','f',alto=K,mats=ropa('crudo','vaquero')); lamp((BX-.5,2.3,Z1-.2),130); lamp((BX+.0,.4,Z1-.5),14)
    for x0,x1 in((.45,.68),(1.0,.76)): g.tube('madera',[(BX+x0,1.35,fl),(BX+x1,1.45,fl+2.9)],.022,6)
    g.push(T(BX+.72,1.38,fl+1.75)@RZ(28)@S(1.2,1.2,1.2)); g.box('crudo',-.42,.42,0,.03,-.42,.5); 
    for i in range(16): cx_,cz_=R.uniform(-.34,.34),R.uniform(-.34,.42); g.box(R.choice(['lazo','marino','mostaza','lazo_o','verde']),cx_-.09,cx_+.09,-.004,0,cz_-.05,cz_+.05)
    g.pop(); pi=adj('pi','madera',lambda G:G.tube('madera',[(0,0,-.08),(0,0,.14)],.008,5))
    def upd(t):
        a=sm(tramo(t,0,.18)); b=sm(tramo(t,.88,1)); p.location=(BX-2.0+1.75*a-1.9*b,.95,fl); mv=t<.18 or t>.88; p.rotation_euler=(0,0,math.radians(68 if t<.88 else -70)); k=(sm(tramo(t,.2,.3))-sm(tramo(t,.80,.88))); back=sm(tramo(t,.52,.58))-sm(tramo(t,.66,.72))
        pose(p,suma(BR,paso(t*8) if mv else {},{'upperarm_l':[('x',-66*k*(1-.7*back)+12*math.sin(t*46)*k)],'lowerarm_l':[('x',-30*k+14*math.sin(t*31)*k)],'lowerarm_r':[('x',-72*k)],'head':[('y',12*back),('x',5)],'spine_02':[('x',4*k-9*back)]})); bpy.context.view_layer.update(); pi.location=mano(p,'l')
if win[0]!='b' and esc!='charla': cort(X-H-.1,X-H+.30,.42,'cortina_l'); cort(X+H-.30,X+H+.1,.42,'cortina_l')
g.build(mats,('bola_r','bola_o','laton','cortina_l','lazo','maceta'))
bpy.context.view_layer.update()
cs=[wc(sc,co,Vector((x,.28+dz,z))) for x in(X-H,X+H) for z in(Z0,Z1)]; x0=min(c.x for c in cs);x1=max(c.x for c in cs);y0=min(c.y for c in cs);y1=max(c.y for c in cs)
r=sc.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0;r.border_max_x=x1;r.border_min_y=y0;r.border_max_y=y1
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGB'
od=f'/home/claude/b3d/g/{esc}'; os.makedirs(od,exist_ok=True)
json.dump({'v':win,'caja':[x0,1-y1,x1,1-y0],'n':N_},open(od+'/info.json','w'))
for i in (range(N_) if 'f' not in A else [int(q) for q in A['f'].split(',')]):
    upd(i/(N_-1)); r.filepath=f'{od}/{i:03d}.png'; bpy.ops.render.render(write_still=True)
