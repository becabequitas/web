# Figuras animadas de la calle: paseantes, fiesta de Nochevieja, Reyes en camello y Cupido.
# uso: python3 gente_calle.py g=paseo|fiesta|reyes|cupido l=dia|noche [f=0,3] -> g/<grupo>_<luz>/<figura>_<fotograma>.png
import sys,os; A=dict(a.split('=') for a in sys.argv[1:]); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; from mats import *; from persona import *; import temas as TM
gr=A['g']; lz=A.get('l','dia'); mats=make(lz); TM.materiales(); sc=bpy.context.scene; NF=12
PX=float(A.get('px',92))
for n,c in dict(p1=(.70,.42,.32),p2=(.50,.28,.18),p3=(.17,.075,.04),p4=(.78,.52,.42)).items(): simple(n,c,.5)
for n,c in dict(k_neg=(.02,.013,.01),k_cas=(.10,.04,.018),k_rub=(.50,.29,.10),k_roj=(.33,.08,.02),k_gris=(.48,.46,.44),k_bla=(.86,.84,.80)).items(): simple(n,c,.6)
for n,c in dict(c_marino=(.018,.03,.12),c_vaq=(.06,.12,.26),c_gris=(.18,.18,.20),c_camel=(.42,.22,.09),c_vino=(.24,.012,.035),c_pino=(.02,.10,.06),c_oro=(.75,.48,.12),c_negro=(.022,.022,.028)).items(): simple(n,c,.8)
simple('oro',(.90,.58,.16),.22,1); simple('camello',(.44,.25,.115),.9,0,.7,26); simple('camello_c',(.60,.40,.22),.95,0,.8,30); simple('oscuro',(.02,.018,.016),.45); simple('gema_r',(.6,.01,.03),.05,0,Coat_Weight=1.); simple('gema_a',(.01,.06,.5),.05,0,Coat_Weight=1.); simple('manto_m',(.42,.008,.03),.7,0,Sheen_Weight=.6); simple('manto_g',(.02,.17,.10),.7,0,Sheen_Weight=.6); simple('manto_b',(.13,.03,.34),.7,0,Sheen_Weight=.6); simple('pluma',(.93,.91,.88),.7); simple('piel_cu',(.86,.52,.40),.5); simple('rizo',(.62,.34,.09),.6); simple('mejilla',(.88,.30,.26),.6); simple('tunica',(.92,.90,.87),.8)
SM=('oro','camello','camello_c','oscuro','gema_r','gema_a','manto_m','manto_g','manto_b','pluma','piel_cu','rizo','mejilla','tunica','k_bla','k_cas','k_neg','lazo','g_rojo','g_ama','g_azul','g_rosa','bot_ambar','bot_verde','acero','p1','p3')
BR={'upperarm_l':[('y',42)],'upperarm_r':[('y',-42)],'lowerarm_l':[('x',-12)],'lowerarm_r':[('x',-12)]}
AT=[]
def fija(p,b,G):
    for o in G.build(mats,SM): AT.append((p,b,o))
def coloca():
    bpy.context.view_layer.update()
    for p,b,o in AT: pb=p.pose.bones[b]; o.matrix_world=p.matrix_world@pb.matrix@pb.bone.matrix_local.inverted()
def cuerpo(n,sx,top,bajo,piel='p1',pelo='k_cas',**k):
    k.setdefault('holgura',.032 if sx=='m' else .018); k.setdefault('melena',.80)
    return persona(n,sx,mats={'piel':mats[piel],'top':mats[top],'bajo':mats[bajo],'bajo2':mats[k.pop('medias','oscuro')],'pelo':mats[pelo],'zap':mats[k.pop('zap','oscuro')]},pelo='largo' if sx=='f' else 'corto',**k)
def gorro(p,kind,m,m2='g_ama'):
    k=p['h']/1.78; G=Geo(); G.push(S(k,k,k)@T(0,.015,1.66)@Matrix.Rotation(-.16,4,'X'))
    if kind=='fiesta': G.lathe(m,[(.095,0),(.05,.16),(.004,.32)],(0,0,.045),18); [G.ball(m2,((.095-.27*z)*math.cos(z*40),(.095-.27*z)*math.sin(z*40),.045+z),.016,8) for z in (.03,.07,.12,.17,.22,.05,.10,.15)]; G.ball(m2,(0,0,.37),.035,10)
    elif kind=='lana': G.lathe(m,[(.122,-.02),(.128,.04),(.11,.12),(.06,.18),(0,.20)],(0,0,0),20); G.ball(m2,(0,0,.23),.05,10)
    elif kind=='paja': G.lathe('mimbre',[(.25,.0),(.12,.035),(.11,.12),(.05,.15),(0,.15)],(0,0,.02),22); G.lathe(m,[(.122,.035),(.115,.075)],(0,0,.02),22)
    fija(p,'head',G)
def bufanda(p,m):
    k=p['h']/1.78; G=Geo(); G.push(S(k,k,k)); G.tube(m,[(.085*math.cos(a),.015+.085*math.sin(a),1.485) for a in [i*6.283/16 for i in range(16)]],.038,8,True); G.tube(m,[(.04,-.10,1.47),(.05,-.155,1.35),(.05,-.15,1.18)],[.035,.045,.05],8); fija(p,'spine_03',G)
def en_mano(p,s,fn):
    b=p.data.bones['hand_'+s]; c=p.matrix_world.inverted()@(p.matrix_world@b.head_local.lerp(b.tail_local,1.0)); G=Geo(); G.push(T(*c)); fn(G); fija(p,'hand_'+s,G)
def paso(f,a=1.):
    s,c=math.sin(f*6.2832),math.cos(f*6.2832); return {'thigh_l':[('x',-25*s*a)],'thigh_r':[('x',25*s*a)],'calf_l':[('x',(6+42*max(0,c)**1.2)*a)],'calf_r':[('x',(6+42*max(0,-c)**1.2)*a)],'foot_l':[('x',-10*max(0,s)*a)],'foot_r':[('x',-10*max(0,-s)*a)],'upperarm_l':[('x',18+20*s*a)],'upperarm_r':[('x',18-20*s*a)],'spine_02':[('z',5*s*a)]}
FIG=[]   # (nombre, persona u objeto, función(fase))
def anda(n,p,extra={},a=1.):
    p.rotation_euler=(0,0,math.pi/2)
    def f(t): pose(p,suma(BR,paso(t,a),{'lowerarm_l':[('x',-4)],'lowerarm_r':[('x',-4)]},extra)); p.location.z=.018*abs(math.cos(t*6.2832))
    FIG.append((n,p,f))
if gr=='paseo':
    V=[('v1','f','t_ama','t_ama',dict(falda=True,mangas=.075,piel='p1',pelo='k_cas',medias='p1'),'paja','g_rojo'),('v2','m','t_turq','t_crema',dict(mangas=.165,pernera=.27,piel='p2',pelo='k_neg',zap='t_blanco'),None,None),('v3','f','t_blanco','c_vaq',dict(mangas=.10,pernera=.40,piel='p3',pelo='k_neg',zap='t_blanco'),None,None),('v4','m','t_rosa','c_marino',dict(mangas=.165,pernera=.28,piel='p1',pelo='k_gris',edad='old'),'paja','g_azul'),('v5','f','t_rojo','t_blanco',dict(falda=True,mangas=.12,piel='p4',pelo='k_rub',medias='p4'),None,None),('v6','m','t_blanco','t_verde',dict(mangas=.165,pernera=.27,piel='p3',pelo='k_neg',zap='t_blanco'),None,None),('v7','f','t_azul','t_nar',dict(mangas=.12,pernera=.36,piel='p1',pelo='k_roj',edad='child',alto=.74,zap='t_rojo'),None,None),('v8','m','t_nar','t_azul',dict(mangas=.165,pernera=.27,piel='p2',pelo='k_cas',edad='child',alto=.66,zap='t_blanco'),None,None)]
    for n,sx,a,b,k,go,gm in V:
        p=cuerpo(n,sx,a,b,**k); ex={}
        if go: gorro(p,go,gm)
        if n=='v2': en_mano(p,'r',lambda G:(G.lathe('papel',[(.004,-.10),(.045,.06)],(0,-.03,.03),10),G.ball('g_rosa',(0,-.03,.12),.055,12))); ex={'upperarm_r':[('x',-22)],'lowerarm_r':[('x',-78)]}
        if n=='v5': en_mano(p,'l',lambda G:(G.box('mimbre',-.04,.04,-.17,.17,-.42,-.12),G.tube('mimbre',[(0,-.12,-.12),(0,-.06,.02),(0,.06,.02),(0,.12,-.12)],.012,6)))
        if n=='v7': en_mano(p,'l',lambda G:(G.tube('t_blanco',[(0,0,0),(.05,.1,.8)],.006,4),G.ball('g_rojo',(.06,.12,1.0),.19,16))); ex={'upperarm_l':[('y',-34)],'lowerarm_l':[('x',-50)]}
        anda(n,p,ex)
elif gr=='fiesta':
    def copa(G): G.lathe('acrilico',[(.03,-.08),(.006,-.075),(.006,.0),(.026,.03),(.024,.14)],(0,-.03,.04),10); G.lathe('g_ama',[(0,.02),(.021,.03),(.021,.11),(0,.11)],(0,-.03,.04),10)
    def cerveza(G): TM.botella(G,(0,-.03,-.10),'bot_ambar',1.15)
    def matasuegras(G): G.tube('g_rojo',[(0,-.05,.0),(0,-.35,.03)],[.012,.03],8)
    V=[('n1','f','t_rojo','t_rojo',dict(falda=True,piel='p1',pelo='k_cas'),'fiesta','g_azul',None,'brazos',copa),('n2','m','c_marino','c_gris',dict(piel='p2',pelo='k_neg'),'fiesta','g_rojo','t_ama','brinda',cerveza),('n3','f','c_oro','c_marino',dict(falda=True,piel='p3',pelo='k_neg'),'fiesta','g_rosa',None,'gira',None),('n4','m','c_camel','c_vaq',dict(piel='p1',pelo='k_rub'),'lana','c_vino','c_vino','salta',None),('n5','f','c_pino','c_negro',dict(piel='p4',pelo='k_roj'),'lana','t_crema','t_crema','brinda',copa),('n6','m','c_vino','c_negro',dict(piel='p3',pelo='k_neg'),'fiesta','g_verde',None,'brazos',None),('n7','m','t_blanco','c_marino',dict(piel='p1',pelo='k_gris',edad='old'),'fiesta','g_ama',None,'baila',cerveza),('n8','f','t_turq','c_vaq',dict(piel='p1',pelo='k_cas',edad='child',alto=.74),'fiesta','g_rosa','t_rojo','salta',None),('n9','f','t_rosa','c_gris',dict(piel='p2',pelo='k_neg'),'fiesta','g_blanco','t_blanco','baila',copa),('n10','m','c_gris','c_vaq',dict(piel='p4',pelo='k_cas'),'fiesta','g_azul','t_rojo','charla',cerveza)]
    ROT={'n1':15,'n2':50,'n3':-10,'n4':20,'n5':-50,'n6':0,'n7':30,'n8':5,'n9':-25,'n10':-70}
    for n,sx,a,b,k,go,gm,bu,ac,ob in V:
        p=cuerpo(n,sx,a,b,**k); gorro(p,go,gm); 
        if bu: bufanda(p,bu)
        if ob: en_mano(p,'r',ob)
        def f(t,p=p,ac=ac,n=n):
            s,c=math.sin(t*6.2832),math.cos(t*6.2832); s2=math.sin(t*12.566); r=ROT[n]; z=0
            pies=lambda q:{'thigh_l':[('x',-14*max(0,s)*q),('y',4)],'calf_l':[('x',26*max(0,s)*q)],'thigh_r':[('x',-14*max(0,-s)*q),('y',-4)],'calf_r':[('x',26*max(0,-s)*q)]}
            cad={'spine_01':[('y',5*s)],'spine_03':[('y',-6*s)],'head':[('y',6*s),('x',3*s2)]}
            if ac=='brazos': d=suma(pies(1),cad,{'upperarm_l':[('y',-78+12*s),('x',-12)],'lowerarm_l':[('y',-26+14*s)],'upperarm_r':[('y',76+10*s),('x',-12)],'lowerarm_r':[('y',26+12*s)]}); z=.02*abs(s)
            elif ac=='salta': d=suma({'thigh_l':[('x',-18*max(0,c)),('y',5)],'thigh_r':[('x',-18*max(0,c)),('y',-5)],'calf_l':[('x',40*max(0,c))],'calf_r':[('x',40*max(0,c))]},{'upperarm_l':[('y',-70-24*c)],'upperarm_r':[('y',70+24*c)],'lowerarm_l':[('y',-22)],'lowerarm_r':[('y',22)],'head':[('x',-8*c)]}); z=max(0,-c)*.26
            elif ac=='brinda': d=suma(pies(.4),cad,{'upperarm_l':[('y',36),('x',-10+6*s)],'lowerarm_l':[('x',-46+8*s)],'upperarm_r':[('y',34),('x',-46-8*max(0,s))],'lowerarm_r':[('y',34),('x',-34)],'head':[('x',-6)]})
            elif ac=='gira': d=suma(pies(.8),{'upperarm_l':[('y',-8+10*s)],'upperarm_r':[('y',8+10*s)],'lowerarm_l':[('y',-60)],'lowerarm_r':[('y',56)],'head':[('x',-8)]}); r=r+360*t
            elif ac=='baila': d=suma(pies(1.2),cad,cad,{'upperarm_l':[('y',30),('x',-26-16*s)],'lowerarm_l':[('x',-72-10*s)],'upperarm_r':[('y',-26),('x',-28+16*s)],'lowerarm_r':[('x',-74+10*s)]}); z=.015*abs(s2)
            else: d=suma(BR,{'spine_02':[('y',2*s)],'upperarm_r':[('x',-22)],'lowerarm_r':[('x',-70-8*s)],'upperarm_l':[('x',-14+10*s)],'lowerarm_l':[('x',-40+18*s2)],'head':[('x',4*s),('z',6*s)]})
            pose(p,d); p.rotation_euler=(0,0,math.radians(r)); p.location.z=z
        FIG.append((n,p,f))
elif gr=='reyes':
    DIN=[]
    def camello(g,ph,manto):
        b=6.2832*ph; g.push(T(0,0,.03*math.sin(2*b))@Matrix.Rotation(.022*math.sin(2*b+.6),4,'Y')); c='camello'
        g.tube(c,[(-1.10,0,1.40),(-1.0,0,1.48),(-.75,0,1.52),(-.35,0,1.50),(.05,0,1.48),(.45,0,1.47),(.78,0,1.45),(.98,0,1.42)],[.10,.25,.36,.43,.46,.43,.35,.20],18)
        g.push(T(-.12,0,1.92)@S(1.15,.82,1.1)); g.ball(c,(0,0,0),.36,16); g.pop()
        nk=.05*math.sin(2*b+1); g.tube(c,[(.72,0,1.50),(1.02,0,1.32),(1.30,0,1.38),(1.48,0,1.66),(1.58+nk*.4,0,1.98),(1.63+nk*.7,0,2.22)],[.30,.23,.175,.145,.125,.12],14); g.tube('camello_c',[(.95,0,1.16),(1.28,0,1.22),(1.47,0,1.50)],[.10,.13,.06],10)
        H=T(1.63+nk*.7,0,2.24)@Matrix.Rotation(.10+.05*math.sin(2*b),4,'Y'); g.push(H); g.tube(c,[(-.10,0,-.03),(0,0,.05),(.16,0,.06),(.34,0,.01),(.48,0,-.04),(.55,0,-.07)],[.07,.135,.125,.095,.088,.04],14); g.tube('camello_c',[(.30,0,-.08),(.46,0,-.115)],[.06,.045],10); g.ball('camello_c',(-.02,0,.15),.09,10)
        for s in(-1,1): g.tube(c,[(-.05,s*.09,.12),(-.09,s*.14,.20),(-.10,s*.15,.24)],[.03,.035,.008],8); g.ball('oscuro',(.12,s*.112,.09),.024,8); g.tube(manto,[(.0,s*.13,.10),(.12,s*.135,-.02),(.32,s*.105,-.03)],.014,6)
        g.tube(manto,[(.30,.10*math.cos(a),.0+.11*math.sin(a)) for a in [i*.5236 for i in range(12)]],.016,6,True); g.tube('oro',[(.02,.145*math.cos(a),.04+.145*math.sin(a)) for a in [i*.5236 for i in range(12)]],.014,6,True); g.pop()
        g.tube(c,[(-1.12,0,1.45),(-1.24,0,1.25),(-1.24,.05*math.sin(b),.98)],[.045,.035,.025],8); g.ball('camello_c',(-1.24,.05*math.sin(b),.92),.055,8)
        for s in(-1,1):   # ambladura: las dos patas de un lado a la vez
            for fx,dl in((.58,.0),(-.80,.10)):
                f=b+(math.pi if s>0 else 0)+dl*6.28; up=.34*math.sin(f); kn=.10+.62*max(0,math.cos(f))**1.3; back=fx<0; p0=Vector((fx,s*.20,1.36)); L1,L2=.66,.70; a1=up+(.10 if back else .02); a2=a1-(kn if True else 0); p1=p0+Vector((math.sin(a1)*L1,0,-math.cos(a1)*L1)); p2=p1+Vector((math.sin(a2)*L2,0,-math.cos(a2)*L2))
                g.tube(c,[p0+Vector((0,0,.10)),p0.lerp(p1,.35),p0.lerp(p1,.8),p1,p1.lerp(p2,.2),p1.lerp(p2,.6),p2],[.20,.17,.09,.092,.065,.055,.062],10); g.push(T(p2.x+.05,p2.y,p2.z+.0)@S(1.35,1,.55)); g.ball('camello_c',(0,0,0),.095,12); g.pop()
        # manta de gala con flecos
        nx,na=16,22; vs=[];fs=[]; q=lambda x,th:(x,.52*math.sin(th),1.47+(.50+.36*math.exp(-((x+.12)/.36)**2)*max(0,math.cos(th))**2)*math.cos(th))
        for i in range(nx+1):
            for j in range(na+1): vs.append(q(-.88+1.45*i/nx,math.radians(-112+224*j/na)))
        for i in range(nx):
            for j in range(na): k=i*(na+1)+j; fs.append((k,k+na+1,k+na+2,k+1))
        g.add(manto,vs,fs)
        for s in(-1,1):
            g.tube('oro',[q(-.88+1.45*i/16,math.radians(s*108)) for i in range(17)],.026,8)
            for i in range(17): e=Vector(q(-.88+1.45*i/16,math.radians(s*112))); g.tube('oro',[e,e-Vector((0,0,.13))],[.012,.022],6)
            for i in range(5): e=Vector(q(-.72+.28*i,math.radians(s*78))); g.ball('oro',e+Vector((0,s*.012,0)),.04,10)
        for x in(-.88,.57): g.tube('oro',[q(x,math.radians(-112+224*j/20)) for j in range(21)],.024,8)
        g.pop()
    RY=[('r1','manto_m','k_bla','p4','c_oro','gema_r','corona'),('r2','manto_g','k_cas','p1','c_oro','gema_a','corona'),('r3','manto_b','k_neg','p3','t_blanco','gema_r','turbante')]
    for n,ma,ba,pi,tu,ge,co_ in RY:
        p=persona(n,'m',mats={'piel':mats[pi],'top':mats[tu],'bajo':mats[ma],'bajo2':mats[ma],'pelo':mats[ba],'zap':mats['oscuro']},pelo='corto',alto=1.06); k=p['h']/1.78
        G=Geo(); G.push(S(k,k,k)@T(0,.015,1.665)@Matrix.Rotation(-.14,4,'X')); R0=.122
        if co_=='turbante':
            for i in range(5): G.tube('t_blanco' if i%2==0 else ma,[((R0+.012-.012*i)*math.cos(a),(R0+.012-.012*i)*math.sin(a),.0+.042*i+.02*math.sin(a+i*2)) for a in [j*.3142 for j in range(20)]],.036,8,True)
            G.ball('t_blanco',(0,0,.14),.10,14); G.push(T(0,0,.05)); R1=.142; h0=.09
        else: G.ball(ma,(0,0,.07),.112,14); G.push(T(0,0,0)); R1=.128; h0=.13
        G.lathe('oro',[(R1,0),(R1+.012,.02),(R1+.004,.05),(R1+.012,.055)],(0,0,0),28)
        for i in range(8): a=i*.7854; u=lambda d,z:((R1+.012)*math.cos(a+d),(R1+.012)*math.sin(a+d),z); G.add('oro',[u(-.36,.045),u(.36,.045),u(0,.05+h0)],[(0,1,2)]); G.ball('oro',u(0,.06+h0),.018,8); G.ball(ge,u(0,.055),.018,8)
        G.pop(); G.pop(); G.push(S(k,k,k))
        for x,y,z,r in [(0,-.105,1.525,.052),(.045,-.085,1.55,.042),(-.045,-.085,1.55,.042),(.026,-.128,1.572,.02),(-.026,-.128,1.572,.02),(.07,-.05,1.575,.03),(-.07,-.05,1.575,.03)]+([(0,-.115,1.46,.05),(0,-.118,1.40,.034)] if n!='r3' else []): G.ball(ba,(x,y,z),r,12)
        fija(p,'head',G); G=Geo(); G.push(S(k,k,k)); G.tube('pluma',[(.125*math.cos(a),.01+.115*math.sin(a),1.44+.02*math.sin(a)) for a in [i*.3927 for i in range(16)]],.05,10,True)   # cuello de armiño
        G.tube('oro',[(.19*math.cos(a),.0+.16*math.sin(a),1.03) for a in [i*.3927 for i in range(16)]],.028,8,True); fija(p,'spine_03',G)
        def regalo(G,n=n):
            G.push(T(0,-.05,.06)); 
            if n=='r1': G.box('oro',-.12,.12,-.09,.09,0,.12); G.tube('oro',[(-.12,.09*math.cos(a),.12+.07*math.sin(a)) for a in [0,.8,1.57,2.34,3.14]],.02,6); G.box('gema_r',-.03,.03,-.10,-.09,.05,.10)
            elif n=='r2': G.lathe('oro',[(0,0),(.07,0),(.03,.05),(.09,.12),(.08,.18),(.03,.24),(.0,.28)],(0,0,0),16)
            else: G.lathe('oro',[(0,0),(.05,0),(.095,.09),(.05,.18),(.035,.24),(.055,.26),(0,.28)],(0,0,0),16)
            G.pop()
        en_mano(p,'r',regalo); E_=bpy.data.objects.new('cam_'+n,None); sc.collection.objects.link(E_)
        def f(t,p=p,ma=ma,n=n):
            for o in DIN: bpy.data.objects.remove(o)
            DIN.clear(); G=Geo(); camello(G,t,ma); b=6.2832*t; z0=.03*math.sin(2*b)
            # capa que cae sobre la grupa
            vs=[];fs=[]; nu,nv=14,14
            for i in range(nu+1):
                u=i/nu
                for j in range(nv+1):
                    v=j/nv*2-1; w=.20+.42*u; vs.append((-.27-.62*u**1.5-.02*math.sin(b+u*3),v*w*(1+.03*math.sin(v*16)),3.0+z0-1.12*u-.40*u*v*v-.03*abs(math.sin(v*7))*u-(.06*v*v)))
            for i in range(nu):
                for j in range(nv): k_=i*(nv+1)+j; fs.append((k_,k_+1,k_+nv+2,k_+nv+1))
            G.add(ma,vs,fs); G.tube('pluma',[vs[nu*(nv+1)+j] for j in range(nv+1)],.05,8); [G.tube('pluma',[vs[i*(nv+1)+j] for i in range(nu+1)],.035,8) for j in(0,nv)]
            G.tube('oro',[(1.75,-.13,2.18),(1.1,-.16,2.30),(.30,-.12,2.78)],.013,5)
            DIN.extend(G.build(mats,SM)); p.rotation_euler=(0,0,math.pi/2); p.location=(-.12,0,1.33+z0); s=math.sin(2*b)
            pose(p,{'thigh_l':[('x',-68),('y',-22)],'thigh_r':[('x',-68),('y',22)],'calf_l':[('x',58)],'calf_r':[('x',58)],'upperarm_l':[('y',36),('x',-34)],'lowerarm_l':[('x',-44+3*s)],'upperarm_r':[('y',-36),('x',-34+2*s)],'lowerarm_r':[('x',-66)],'spine_01':[('x',4+2*s)],'head':[('x',-2-2*s)]})
        FIG.append((n,[p,DIN],f))
elif gr=='cupido':
    DIN=[]
    def f(t):
        for o in DIN: bpy.data.objects.remove(o)
        DIN.clear(); g=Geo(); b=6.2832*t; s=math.sin(b); g.push(T(0,0,1.0+.03*math.cos(b))@Matrix.Rotation(-.16,4,'Y'))
        # túnica, cinturón, cabeza rizada, piernas y brazos (personaje propio, mira a la izquierda de la pantalla)
        g.lathe('tunica',[(.0,-.42),(.335,-.42),(.30,-.30),(.235,-.05),(.215,.12),(.17,.27),(.07,.33),(0,.34)],(0,0,0),30)
        for i in range(15): a=i*.4189; g.ball('tunica',(.315*math.cos(a),.315*math.sin(a),-.41),.055,10)
        g.tube('lazo',[(.236*math.cos(a),.236*math.sin(a),-.06) for a in [i*.2618 for i in range(24)]],.026,8,True); g.tube('lazo',[(.10,-.20,.27),(-.06,-.245,.10),(-.20,-.13,-.05)],.03,8)
        g.push(T(-.03,0,.55)); g.push(S(1,1.02,.97)); g.ball('piel_cu',(0,0,0),.245,28); g.pop()
        for i in range(60):
            y=1-1.35*(i+.5)/60; r=math.sqrt(1-y*y); a=i*2.4; q=Vector((r*math.cos(a),r*math.sin(a),y)); 
            if q.x*-.62+q.y*-.78>.30 and q.z<.62: continue
            g.ball('rizo',q*.235+Vector((.012,.012,.02)),.068,10)
        F=lambda an,z:(math.cos(an)*.24*math.sqrt(1-z*z),math.sin(an)*.24*math.sqrt(1-z*z),z*.24); c0=math.radians(231)
        for d in(-.36,.36): g.ball('oscuro',F(c0+d,.02),.030,12); g.ball('mejilla',tuple(v*.93 for v in F(c0+d*1.65,-.30)),.047,12)
        g.ball('piel_cu',tuple(v*1.04 for v in F(c0,-.14)),.03,10); g.tube('manto_m',[tuple(v*1.01 for v in F(c0+d,-.42-.10*(1-(d/.26)**2))) for d in(-.26,-.13,0,.13,.26)],.011,6); g.pop()
        for k,ph in((-1,0),(1,.8)): sw=.07*math.sin(b+ph); g.tube('piel_cu',[(.02+.03*k,k*.13,-.38),(.12+sw,k*.14,-.58),(.30+sw*1.5,k*.13,-.70)],[.095,.082,.05],12); g.push(T(.35+sw*1.6,k*.13,-.72)@S(1.3,.8,.8)); g.ball('piel_cu',(0,0,0),.058,12); g.pop()
        # arco, cuerda y flecha con punta de corazón
        bx=-.60; g.tube('piel_cu',[(-.12,-.17,.18),(-.34,-.20,.16),(bx+.02,-.16,.15)],[.07,.058,.05],12); g.ball('piel_cu',(bx,-.16,.15),.062,12); g.tube('piel_cu',[(.10,-.18,.20),(.16,-.34,.13),(-.14,-.27,.15)],[.07,.06,.05],12); g.ball('piel_cu',(-.16,-.25,.15),.056,12)
        A_=[(bx+.26*(1-math.cos(u))-.02,-.16,.15+.46*math.sin(u)) for u in [(-1.35+2.7*i/16) for i in range(17)]]; g.tube('oro',A_,.022,8); g.tube('pluma',[A_[0],(-.17,-.24,.15),A_[-1]],.007,5); g.tube('oro',[(-.12,-.235,.15),(bx-.20,-.16,.15)],.012,6); g.push(T(bx-.27,-.16,.15)@Matrix.Rotation(math.radians(90),4,'Y')); TM.corazon(g,'g_rojo',(0,0,0),.10,.35); g.pop()
        for d in(-1,1): g.push(T(.10,-.15,.10)@Matrix.Rotation(.3,4,'Y')); g.pop()
        g.tube('manto_m',[(.16,-.14,-.10),(.30,-.12,.26)],[.07,.075],12); [g.tube('pluma',[(.29+.02*i,-.12+.03*(i-1),.26),(.33+.025*i,-.12+.04*(i-1),.40)],[.008,.02],5) for i in range(3)]
        # alas: tres filas de plumas que baten
        fl=.55*s
        for k in(-1,1):
            g.push(T(.17,k*.07,.16)@RZ(-k*(28))@Matrix.Rotation(k*(.25+fl),4,'X'))
            for fila,(nn,L_,wd) in enumerate(((9,.78,.10),(8,.54,.09),(6,.33,.08))):
                for i in range(nn):
                    u=i/(nn-1); a=math.radians(100-118*u); l=L_*(1-.42*u); e0=Vector((.05+.02*fila,k*(.10+.26*(1-u)*.9),.10+.30*(1-u))); d=Vector((.45*(1-u)+.30,k*math.sin(a)*.9+k*.25,math.cos(math.radians(20+100*u))*1.0)).normalized(); sd=d.cross(Vector((1,0,0))).normalized(); vs=[];fs=[]
                    for q_ in range(7): w=wd*math.sin(math.pi*min(1,(q_/6)*.86+.14))**.6*.62; c=e0+d*l*q_/6+Vector((-.012*fila-.02*math.sin(q_/6*3.14),0,0)); vs+=[tuple(c-sd*w),tuple(c+Vector((-.014,0,0))),tuple(c+sd*w)]
                    for q_ in range(6): o=q_*3; fs+=[(o,o+3,o+4,o+1),(o+1,o+4,o+5,o+2)]
                    g.add('pluma',vs,fs)
            g.tube('pluma',[(.02,0,0),(.06,k*.18,.22),(.08,k*.38,.44)],[.05,.045,.03],10); g.pop()
        g.pop(); DIN.extend(g.build(mats,SM))
    FIG.append(('cupido',DIN,f))
# ---------- cámara y luz, como en la calle ----------
CAJA={'paseo':(1.9,2.25,.95),'fiesta':(2.1,2.75,1.15),'reyes':(4.7,3.75,1.75),'cupido':(2.3,2.3,1.12)}[gr]; aw,ah,zc=CAJA
if gr=='cupido': PX=130
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; yaw=math.radians(23.6 if gr!='cupido' else 12); pit=math.radians(8.5 if gr!='cupido' else 0)
d=Vector((math.sin(yaw)*math.cos(pit),math.cos(yaw)*math.cos(pit),-math.sin(pit))); co.location=Vector((0,0,zc))-d*20; co.rotation_euler=(math.pi/2-pit,0,-yaw); r=sc.render; r.resolution_x=round(aw*PX); r.resolution_y=round(ah*PX); cam.sensor_fit='HORIZONTAL'; cam.ortho_scale=aw
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; bg=wd.node_tree.nodes['Background']
def luz(k,loc,e,c,**kw):
    l=bpy.data.lights.new('l',k); l.energy=e; l.color=c; [setattr(l,a,b) for a,b in kw.items()]; o=bpy.data.objects.new('l',l); o.location=loc; sc.collection.objects.link(o); return o
if lz=='dia': bg.inputs[0].default_value=(.60,.70,.86,1); bg.inputs[1].default_value=.62; o=luz('SUN',(0,0,9),5.0,(1,.86,.68),angle=.02); o.rotation_euler=Vector((.80,.62,-.60)).to_track_quat('-Z','Y').to_euler(); ex=.1
else: bg.inputs[0].default_value=(.07,.085,.20,1); bg.inputs[1].default_value=.75; luz('AREA',(-4,-5,5),190,(1,.66,.36),size=2.); luz('AREA',(4,3,4.5),150,(1,.58,.28),size=1.5); luz('AREA',(3,-6,2),30,(.5,.6,1),size=3.); ex=1.2
r.engine='CYCLES'; cy=sc.cycles; cy.samples=int(A.get('s',24)); cy.use_denoising=True; cy.max_bounces=4; r.film_transparent=True; r.use_persistent_data=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=ex; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
od=f'/home/claude/b3d/g/{gr}_{lz}'; os.makedirs(od,exist_ok=True)
def visible(o,v): o.hide_render=not v
for i,(n,p,f) in enumerate(FIG):
    if 'n' in A and n not in A['n'].split(','): continue
    for m,q,_ in FIG:
        if hasattr(q,'children'): [visible(o,m==n) for o in q.children]
        elif isinstance(q,list) and q and hasattr(q[0],'children'): [visible(o,m==n) for o in q[0].children]
    for q,b,o in AT: visible(o,q.name.split('.')[0]==n)
    for k in ([int(x) for x in A['f'].split(',')] if 'f' in A else range(NF)): f(k/NF); coloca(); r.filepath=f'{od}/{n}_{k:02d}.png'; bpy.ops.render.render(write_still=True)
    print('HECHO',n,flush=True)
