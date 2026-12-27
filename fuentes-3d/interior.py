import sys,time; A=dict(a.split('=') for a in sys.argv[1:]); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; import fachada3d as F; from fachada3d import *; from mats import *
W3='/home/claude/web/assets/img/'; t='noche'; mats=make('noche'); sc=bpy.context.scene; g=Geo()
stone('crema',(.80,.74,.64),False,.5); simple('techo',(.86,.82,.74),.8,0,.1,30); simple('oro',(.80,.52,.18),.28,1); simple('marmol0',(.8,.78,.75),.2)
q=N('marino'); q.end(q.pbr(q.mix(q.noise(1.2,4),(.003,.004,.12),(.006,.008,.19)),.42,normal=q.bump(q.noise(90,3),.12,.004)),False)
q=N('marmol'); n=q.noise(1.6,8,rough=.65); v=q.ramp(q.math('ABSOLUTE',q.math('SUBTRACT',n,.5)),[(0,(.30,.29,.30)),(.035,(.72,.70,.68)),(.12,(.86,.84,.81))]); q.end(q.pbr(v,.14,Coat_Weight=.4),False)
for i,c in enumerate([(.24,.115,.05),(.30,.15,.068),(.20,.09,.038),(.27,.135,.058),(.34,.18,.085)]):
    q=N('tabla%d'%i); x,y,z=q.sep(q.pos())[:3]; nn=q.noise(3.2,6,q.comb(q.math('MULTIPLY',q.math('ADD',x,y),6),q.math('MULTIPLY',q.math('SUBTRACT',x,y),1.2),i)); q.end(q.pbr(q.mix(nn,tuple(v*.62 for v in c),tuple(v*1.18 for v in c)),q.math('ADD',.16,q.math('MULTIPLY',nn,.16)),normal=q.bump(nn,.12,.004),Coat_Weight=.25,Coat_Roughness=.12),False)
q=N('terciopelo'); q.end(q.pbr((.16,.004,.012),.75,Sheen_Weight=.8,Sheen_Roughness=.35),False)
q=N('vidrio_verde'); q.end(q.pbr((.16,.50,.20),.10,Transmission_Weight=.75,IOR=1.45,Emission_Color=(.25,.8,.25,1),Emission_Strength=.10),False)
emis('fuego',(1,.36,.06),16); emis('brasa',(1,.12,.01),5); simple('negro',(.01,.01,.011),.7); simple('lenio',(.10,.05,.025),.9,0,.6,20); simple('musgo',(.05,.12,.03),.8); simple('disco',(.008,.008,.009),.22,Coat_Weight=.6); simple('etiqueta',(.9,.62,.0),.5); simple('calcetin',(.42,.01,.02),.95,0,.5,60); simple('lana',(.86,.84,.8),1,0,.6,60)
def imagen(n,path,r=.5,em=0,gl=True):
    q=N(n); im=q.n('ShaderNodeTexImage'); im.image=bpy.data.images.load(path)
    if em: e=q.n('ShaderNodeEmission',{'Color':im.outputs[0],'Strength':em}); q.end(e.outputs[0],False)
    else: q.end(q.pbr(im.outputs[0],r),False)
for i in(1,2,3): imagen('fav%d'%i,W3+'favoritos/favorito-%d.jpg'%i,.35)
for i in(1,2,3,4): imagen('qs%d'%i,W3+'cuadros/qui-soc-%d.jpg'%i,.5)
imagen('alfombra',W3+'alfombra-sala-1.jpg',.95); imagen('calle_ext','/home/claude/b3d/ext.png',1,1.5)
CU=[]
def lamina(m,p,ux,uy): CU.append((m,[Vector(p),Vector(p)+Vector(ux),Vector(p)+Vector(ux)+Vector(uy),Vector(p)+Vector(uy)],g.M.copy()))
X,Y0,Y1,H=5.8,-5.2,5.2,5.29     # semiancho, fondo, alto
# ------ parqué en espiga (punto de Hungría) ------
lw,ll=.12,.72; a45=ll*math.sin(math.pi/4); x=-X; col=0
g.box('negro',-X,X,Y0,Y1,-.1,-.012)
while x<X:
    y=Y0-1
    while y<Y1+1:
        s_=1 if col%2==0 else -1; y0=y; h_=lw/math.cos(math.pi/4)-.004; d=a45*s_
        xa,xb=x+.002,x+a45-.002; ya=[y0 if s_>0 else y0+a45, y0+a45 if s_>0 else y0]
        if xb<=X+.3: e=R.uniform(0,.0015); g.add('tabla%d'%R.choice([0,1,1,2,3,3,4]),[(xa,ya[0],e),(xb,ya[1],e),(xb,ya[1]+h_,e),(xa,ya[0]+h_,e)],[(0,1,2,3)])
        y+=lw/math.cos(math.pi/4)
    x+=a45; col+=1
# ------ paredes ------
def marco(m,x0,x1,z0,z1,w,p,ins=0):
    for k,(ww,pp) in enumerate(((w,p*.55),(w*.55,p))):
        o=(w-ww)/2; g.box(m,x0+o,x1-o,-pp,.0,z0+o,z0+o+ww); g.box(m,x0+o,x1-o,-pp,0,z1-o-ww,z1-o); g.box(m,x0+o,x0+o+ww,-pp,0,z0+o,z1-o); g.box(m,x1-o-ww,x1-o,-pp,0,z0+o,z1-o)
def panel(x0,x1,z0,z1):
    marco('marino',x0,x1,z0,z1,.075,.05); marco('oro',x0+.085,x1-.085,z0+.085,z1-.085,.016,.02)
    if z1-z0>1.5: 
        for cx,sx in((x0+.2,1),(x1-.2,-1)):   # rosetas de esquina
            for zz in(z0+.2,z1-.2): g.push(T(cx,-.02,zz)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('oro',[(.0,.035),(.02,.03),(.045,.012),(.06,.0)],(0,0,0),12); g.pop()
ZC=4.35    # arranque del entablamento
def pared(L,huecos=(),pil=(),anc=1.7):
    """pared en coords locales: x de -L a L, cara en y=0 mirando a -y"""
    g_=sorted(huecos); x=-L
    for a,b,z0,z1 in g_: g.box('marino',x,a,0,.3,0,H); g.box('marino',a,b,0,.3,z1,H); g.box('marino',a,b,0,.3,0,z0); x=b
    g.box('marino',x,L,0,.3,0,H)
    ed=[-L]+[q for o in g_ for q in(o[0]-.16,o[1]+.16)]+[L]
    for i in range(0,len(ed),2):
        a,b=ed[i],ed[i+1]
        if b-a<.05: continue
        g.exx('crema',[(0,0),(-.075,0),(-.075,.2),(-.06,.23),(-.045,.25),(-.03,.29),(0,.30)],a,b); g.exx('crema',[(0,.98),(-.03,.99),(-.05,1.02),(-.075,1.05),(-.075,1.09),(-.04,1.115),(0,1.13)],a,b)
        ps=[p for p in pil if a<p<b]; xs=[a]+ps+[b]
        for u,v in zip(xs,xs[1:]):
            c=u+(.24 if u in ps else .10); d=v-(.24 if v in ps else .10); n=max(1,round((d-c)/anc)); w=(d-c)/n
            if d-c<.4: continue
            for k in range(n): panel(c+k*w+.05,c+(k+1)*w-.05,.38,.90); panel(c+k*w+.05,c+(k+1)*w-.05,1.24,ZC-.16)
    for p in pil:   # pilastra acanalada con capitel
        g.box('crema',p-.20,p+.20,-.13,0,0,.34); g.box('crema',p-.155,p+.155,-.07,0,.34,ZC-.36)
        for k in range(5): xx=p-.12+k*.06; g.box('crema',xx-.011,xx+.011,-.10,-.06,.44,ZC-.46)
        g.box('crema',p-.18,p+.18,-.10,0,ZC-.40,ZC-.36); g.box('crema',p-.22,p+.22,-.16,0,ZC-.06,ZC)
        for s_ in(-1,1):
            g.push(T(p+s_*.15,-.0,ZC-.15)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('crema',[(0,.15),(.03,.155),(.04,.13),(.085,.14),(.09,.0)],(0,0,0),18); g.pop()
        for k in range(-2,3): g.push(T(p+k*.055,-.08,ZC-.27)@S(.028,.05,.10)); g.ball('oro' if k==0 else 'crema',(0,0,0),1,10); g.pop()
    # entablamento: arquitrabe, friso, dentículos, ménsulas y cornisa
    g.box('crema',-L,L,-.06,0,ZC,ZC+.14); g.box('crema',-L,L,-.08,0,ZC+.14,ZC+.17); g.box('marino',-L,L,-.045,0,ZC+.17,ZC+.46)
    n=int(2*L/.62)
    for i in range(n):
        x=-L+(i+.5)*2*L/n; g.push(T(x,-.05,ZC+.315)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('oro',[(.0,.045),(.03,.04),(.04,.02),(.075,.028),(.085,0)],(0,0,0),14); g.pop()
        pts=[(x+.1+(2*L/n-.2)*j/10,-.05,ZC+.35-.09*math.sin(math.pi*j/10)) for j in range(11)]; 
        if i<n-1: g.tube('oro',pts,[.008+.014*math.sin(math.pi*j/10) for j in range(11)],7)
    molding(g,-L,L,ZC+.46,[(.05,0),(.09,.03),(.09,.10),(.16,.13),(.18,.17),(.34,.20),(.38,.22),(.38,.30),(.44,.33),(.50,.40),(.50,.44),(0,.46)],'crema')
    n=int(2*L/.105)
    for i in range(n): x=-L+(i+.5)*2*L/n; g.box('crema',x-.032,x+.032,-.135,0,ZC+.49,ZC+.56)
    n=int(2*L/.42)
    for i in range(n): x=-L+(i+.5)*2*L/n; g.exx('crema',[(0,ZC+.60),(-.12,ZC+.61),(-.2,ZC+.625),(-.33,ZC+.65),(-.33,ZC+.68),(0,ZC+.69)],x-.05,x+.05)
def en(m,f,*a,**k): g.push(m); f(*a,**k); g.pop()
en(T(0,Y1,0),pared,X,(),(-X+.35,-2.0,2.0,X-.35),9)
en(T(-X,0,0)@RZ(90),pared,5.2,((-3.55,-1.75,.06,4.0),(1.35,3.15,.06,4.0)),(-4.6,-.2,4.6))
en(T(X,0,0)@RZ(-90),pared,5.2,(),(-4.6,-1.95,1.95,4.6)); en(T(0,Y0,0)@RZ(180),pared,X,((-1.2,1.2,0,3.7),),(-X+.35,-3.4,3.4,X-.35))
# ------ techo de casetones ------
g.box('techo',-X,X,Y0,Y1,H+.42,H+.5)
nx,ny=4,4; bx=[-X+.42+(2*X-.84)*i/nx for i in range(nx+1)]; by=[Y0+.42+(Y1-Y0-.84)*i/ny for i in range(ny+1)]
def viga(x0,x1,y0,y1): g.box('techo',x0,x1,y0,y1,H-.02-(.006 if x1-x0>3 else 0),H+.44-(.006 if x1-x0>3 else 0))
for x in bx: viga(x-.13,x+.13,Y0,Y1)
for y in by: viga(-X,X,y-.13,y+.13)
g.box('techo',-X,-X+.42,Y0,Y1,H-.02,H+.44); g.box('techo',X-.42,X,Y0,Y1,H-.02,H+.44); g.box('techo',-X,X,Y0,Y0+.42,H-.02,H+.44); g.box('techo',-X,X,Y1-.42,Y1,H-.02,H+.44)
for i in range(nx):
    for j in range(ny):
        x0,x1,y0,y1=bx[i]+.13,bx[i+1]-.13,by[j]+.13,by[j+1]-.13; cen=(i in(1,2) and j in(1,2))
        for k,(o,z0,z1,m) in enumerate(((0,H+.0,H+.10,'techo'),(.07,H+.10,H+.20,'techo'),(.16,H+.20,H+.30,'crema'),(.23,H+.30,H+.36,'techo'))):
            w=.10
            for a,b,c,d in((x0+o-.05*(k>0),x1-o+.05*(k>0),y0+o-.05*(k>0),y0+o+w),(x0+o-.05*(k>0),x1-o+.05*(k>0),y1-o-w,y1-o+.05*(k>0)),(x0+o-.05*(k>0),x0+o+w,y0+o+w,y1-o-w),(x1-o-w,x1-o+.05*(k>0),y0+o+w,y1-o-w)): g.box(m,a,b,c,d,z0,H+.43-k*.004)
        for a,b,c,d in((x0+.34,x1-.34,y0+.34,y0+.355),(x0+.34,x1-.34,y1-.355,y1-.34),(x0+.34,x0+.355,y0+.34,y1-.34),(x1-.355,x1-.34,y0+.34,y1-.34)): g.box('oro',a,b,c,d,H+.395,H+.43)
        g.box('marino',x0+.36,x1-.36,y0+.36,y1-.36,H+.41,H+.425)
        cx,cy_=(x0+x1)/2,(y0+y1)/2; g.lathe('oro',[(.0,H+.27),(.05,H+.28),(.08,H+.33),(.07,H+.36),(.16,H+.36),(.20,H+.395),(.23,H+.42)],(cx,cy_,0),20)
        for k in range(10): a=k*.628; g.push(T(cx+.30*math.cos(a),cy_+.30*math.sin(a),H+.405)@Matrix.Rotation(a,4,'Z')@S(.115,.05,.035)); g.ball('crema',(0,0,0),1,10); g.pop()
for x in bx:
    for y in by: g.lathe('oro',[(0,-.03),(.03,-.025),(.05,-.005),(.075,.0)],(x,y,H-.02),14)
# plafón central con la lámpara
g.lathe('crema',[(.0,-.18),(.10,-.17),(.16,-.12),(.30,-.11),(.34,-.07),(.52,-.06),(.56,-.02),(.62,0)],(0,0,H-.02),40)
for k in range(16): a=k*math.pi/8; g.push(T(.42*math.cos(a),.42*math.sin(a),H-.09)@Matrix.Rotation(a,4,'Z')@S(.10,.05,.04)); g.ball('oro' if k%2 else 'crema',(0,0,0),1,10); g.pop()
g.tube('laton',[(0,0,H-.1),(0,0,4.3)],.018,8)
for (r_,z0,h_,n) in((.62,3.92,.36,26),(.46,3.66,.34,20),(.30,3.42,.32,14)):
    g.tube('laton',[(r_*math.cos(a),r_*math.sin(a),z0+h_) for a in [i*6.283/40 for i in range(40)]],.014,6,True)
    for k in range(n): a=k*6.2832/n; w=6.2832*r_/n/2; g.push(T(r_*math.cos(a),r_*math.sin(a),z0)@Matrix.Rotation(a,4,'Z')@S(.6,1,1)); g.lathe('vidrio_verde',[(w*.92,0),(w*1.0,h_*.5),(w*.95,h_),(w*.8,h_),(w*.84,h_*.5),(w*.78,0.0)],(0,0,0),10); g.pop()
    for k in range(4): a=k*1.5708; g.tube('laton',[(0,0,z0+h_+.08),(r_*math.cos(a),r_*math.sin(a),z0+h_)],.009,5)
for k in range(5): a=k*1.257; g.ball('bombilla',(.2*math.cos(a),.2*math.sin(a),3.98),.045,10)
# ------ balcones con vistas a la calle ------
def balcon(cx):
    x0,x1=cx-.9,cx+.9
    marco_=[(x0-.17,x0,0,4.17),(x1,x1+.17,0,4.17)]
    for a,b,c,d in marco_: g.box('crema',a,b,-.07,0,c,d); g.box('crema',a+.04,b-.04,-.10,0,c,d-.04)
    g.box('crema',x0-.17,x1+.17,-.08,0,4.0,4.17); molding(g,x0-.26,x1+.26,4.17,[(.05,0),(.09,.03),(.15,.06),(.17,.11),(0,.14)],'crema')
    for a,b in((x0,cx-.0),(cx+.0,x1)):
        g.box('madera_b',a,a+.07,.10,.16,.06,4.0); g.box('madera_b',b-.07,b,.10,.16,.06,4.0); g.box('madera_b',a,b,.10,.16,3.92,4.0); g.box('madera_b',a,b,.10,.16,.06,.75); g.box('madera_b',a+.12,b-.12,.08,.1,.18,.62)
        for z in(1.8,2.85): g.box('madera_b',a,b,.105,.155,z-.022,z+.022)
    g.box('laton',cx-.03,cx-.01,.02,.08,1.55,1.75); g.box('vidrio',x0,x1,.13,.133,.7,3.95)
    snow(g,x0,x1,.17,.42,.06,.12); 
    # cortinas de terciopelo
    g.tube('laton',[(x0-.62,-.2,4.42),(x1+.62,-.2,4.42)],.03,10); g.ball('laton',(x0-.66,-.2,4.42),.06,12); g.ball('laton',(x1+.66,-.2,4.42),.06,12)
    for s_ in(-1,1):
        n=60;m=30; vs=[];fs=[]
        for i in range(n+1):
            for j in range(m+1):
                u=i/n; z=.02+4.38*j/m; k=1-.52*math.exp(-((z-1.45)/.55)**2)*(1 if True else 0); w=.72*k; 
                xe=(x0-.60) if s_<0 else (x1+.60); xx=xe-s_*w*u; vs.append((xx,-.17-.055*math.sin(u*38+z*.3)*(.5+.5*k)-.015*math.sin(u*91),z))
        for i in range(n):
            for j in range(m): q_=i*(m+1)+j; fs.append((q_,q_+m+1,q_+m+2,q_+1))
        g.add('terciopelo',vs,fs); xm=(x0-.42) if s_<0 else (x1+.42); g.tube('oro',[(xm+.23*math.cos(a),-.17+.10*math.sin(a),1.45+.02*math.cos(a)) for a in [i*6.283/20 for i in range(20)]],.02,8,True); g.lathe('oro',[(.012,.0),(.03,-.04),(.045,-.2),(0,-.21)],(xm+s_*.05,-.28,1.42),10)
    garland(g,swag(x0-.12,cx,-.13,4.16,.16)+swag(cx,x1+.12,-.13,4.16,.16)[1:],.085,520,16,4,.1); bow(g,(cx,-.24,4.14),.2)
wn=T(-X,0,0)@RZ(90); en(wn,balcon,-2.65); en(wn,balcon,2.25)
# ------ chimenea ------
def chim():
    g.box('marmol',-1.05,1.05,-.75,0,0,.045); 
    for s_ in(-1,1):
        g.box('marmol',s_*.80-.17,s_*.80+.17,-.34,0,0,1.12); g.box('marmol',s_*.80-.20,s_*.80+.20,-.37,0,0,.16); g.box('marmol',s_*.8-.10,s_*.8+.10,-.37,0,.24,.92); console(g,s_*.80,-.34,1.12,.24,.12,.34,'marmol')
    g.box('marmol',-.97,.97,-.34,0,.92,1.12); g.box('marmol',-1.12,1.12,-.50,0,1.12,1.19); g.box('marmol',-1.08,1.08,-.45,0,1.08,1.12)
    g.box('negro',-.63,.63,-.05,.0,0,.92); g.box('oro',-.65,.65,-.345,-.33,.90,.935)
    for s_ in(-1,1): g.box('oro',s_*.64-.012,s_*.64+.012,-.345,-.33,0,.92)
    g.box('negro',-.63,.63,-.33,-.05,.04,.06)
    for k,(a,b,z) in enumerate(((-.36,.34,.13),(-.3,.38,.15),(-.22,.24,.24))): g.tube('lenio',[(a,-.14-.08*(k%2),z),(0,-.16,z+.02),(b,-.2+.06*(k%2),z)],[.055,.06,.05],9)
    for i in range(34):
        x=R.gauss(0,.17); h_=R.uniform(.12,.42)*(1-abs(x)*1.5); y=-.17+R.uniform(-.08,.08); 
        if h_>.04: g.lathe('fuego',[(.0,0),(.028,h_*.18),(.022,h_*.45),(.008,h_*.8),(0,h_)],(x,y,.16),8)
    for i in range(26): g.ball('brasa',(R.uniform(-.36,.36),-.17+R.uniform(-.1,.1),.08),R.uniform(.015,.035),6)
    garland(g,swag(-1.08,0,-.40,1.24,.10)+swag(0,1.08,-.40,1.24,.10)[1:],.12,900,20,6,.15)
    for s_ in(-1,1): garland(g,[(s_*1.08,-.42,1.22),(s_*1.10,-.42,.95),(s_*1.08,-.42,.72)],.09,800,18,5,.15); bow(g,(s_*1.05,-.56,1.24),.2)
    for i,x in enumerate((-.45,-.15,.15,.45)):   # calcetines
        zz=1.10-.10*(1-abs(abs(x)/.54*2-1))*0; P_=[(x,-.50,zz),(x,-.50,zz-.12),(x,-.50,zz-.24),(x+.01,-.50,zz-.30),(x+.05,-.50,zz-.345),(x+.11,-.50,zz-.355)]; g.tube('calcetin',P_,[.055,.052,.05,.055,.05,.03],12); g.tube('lana',[(x,-.50,zz+.02),(x,-.50,zz-.05)],[.066,.066],14); g.ball('oro',(x,-.56,zz-.02),.012,8)
    for x,h_ in((-.86,.34),(-.70,.24),(.78,.3)): g.lathe('laton',[(.06,0),(.055,.02),(.015,.04),(.015,.1),(.03,.12)],(x,-.18,1.19),14); g.lathe('lana',[(.0,.12),(.02,.12),(.02,.12+h_*.6),(0,.12+h_*.6)],(x,-.18,1.19),12); g.lathe('fuego',[(0,0),(.009,.015),(.004,.04),(0,.05)],(x,-.18,1.33+h_*.6),8); VEL.append(g.M@Vector((x,-.2,1.37+h_*.6)))
    # espejo dorado
    marco('oro',-.92,.92,1.42,3.75,.16,.12); marco('oro',-.80,.80,1.54,3.63,.05,.07); g.box('cromo',-.8,.8,-.03,-.02,1.54,3.63)
    for s_ in(-1,1): g.tube('oro',[(s_*.75*(1-t_)+s_*.12*math.sin(t_*9)*(1-t_),-.10,3.76+.34*math.sin(t_*1.6)) for t_ in [i/20 for i in range(21)]],[.045*(1-.5*i/20) for i in range(21)],8)
    g.push(T(0,-.1,4.08)@S(1,.5,1)); g.ball('oro',(0,0,0),.13,16); g.pop()
VEL=[]
en(T(X,0,0)@RZ(-90),chim)
# ------ los favoritos en la pared del fondo ------
def cuadro(m,cx,cz,w,h):
    f=.13; marco('oro',cx-w/2-f,cx+w/2+f,cz-h/2-f,cz+h/2+f,f,.11); marco('oro',cx-w/2-.03,cx+w/2+.03,cz-h/2-.03,cz+h/2+.03,.035,.075); g.box('negro',cx-w/2-.05,cx+w/2+.05,-.04,-.0,cz-h/2-.05,cz+h/2+.05); lamina(m,(cx-w/2,-.045,cz-h/2),(w,0,0),(0,0,h))
    k=int(2*(w+h)/.07); per=[(cx-w/2-f*.5+(w+f)*i/int(w/.07),z) for z in(cz-h/2-f*.5,cz+h/2+f*.5) for i in range(int(w/.07)+1)]+[(x,cz-h/2-f*.5+(h+f)*i/int(h/.07)) for x in(cx-w/2-f*.5,cx+w/2+f*.5) for i in range(int(h/.07)+1)]
    for x,z in per: g.ball('oro',(x,-.115,z),.017,8)
    zt=cz+h/2+f; g.tube('laton',[(cx,-.02,zt+.03),(cx,-.18,zt+.16),(cx,-.27,zt+.15)],.011,6); g.tube('laton',[(cx-.2,-.28,zt+.14),(cx+.2,-.28,zt+.14)],.025,10); SPOT.append((g.M@Vector((cx,-.30,zt+.10)),g.M@Vector((cx,-.03,cz-.1)),w))
SPOT=[]
def fondo():
    cuadro('fav1',-3.75,2.55,1.12,1.40); cuadro('fav2',-1.05,2.62,1.25,.97); cuadro('fav3',.95,2.55,.79,1.40)
    g.push(T(3.0,-.03,2.6)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('disco',[(.0,.03),(.62,.03),(.64,.02),(.64,0)],(0,0,0),64); [g.lathe('disco',[(r_,.03),(r_+.006,.0325),(r_+.012,.03)],(0,0,0),64) for r_ in np.arange(.25,.6,.022)]; g.lathe('etiqueta',[(0,.034),(.21,.034),(.215,.03)],(0,0,0),40); g.lathe('negro',[(0,.037),(.018,.037),(.02,.03)],(0,0,0),12); g.pop(); SPOT.append((g.M@Vector((3.0,-.9,4.0)),g.M@Vector((3.0,0,2.6)),1))
    garland(g,swag(-1.8,0,-.10,4.18,.28)+swag(0,1.8,-.10,4.18,.28)[1:],.12,700,15,4,.12); 
    for x in(-1.8,0,1.8): bow(g,(x,-.28,4.18),.26)
en(T(0,Y1,0),fondo)
# ------ árbol, regalos, banco, alfombra ------
firtree(g,(4.72,3.85,0),3.4,.98,True,1.5,True,.06,260)
for i,(x,y,a,b,h_,r_,m,rb) in enumerate(((3.65,2.75,.5,.42,.36,12,1,'lazo_o'),(4.3,2.45,.42,.42,.5,-20,4,'lazo_o'),(3.35,3.35,.38,.34,.28,40,3,'lazo'),(4.95,2.4,.46,.38,.3,8,2,'lazo'),(3.8,2.2,.3,.3,.22,-30,5,'lazo'),(3.63,2.75,.3,.28,.2,33,3,'lazo'))): gift(g,(x,y,.36 if i==5 else 0),a,b,h_,r_,'regalo%d'%m,rb)
mats.setdefault('x',None); lamina('alfombra',(-2.3,-1.55,.012),(4.6,0,0),(0,3.1,0)); g.box('terciopelo',-2.3,2.3,-1.55,1.55,.0,.010)
q=N('tartan'); x,y,z=q.sep(q.pos())[:3]; w1=q.n('ShaderNodeTexWave',{'Scale':1.6},bands_direction='X'); w2=q.n('ShaderNodeTexWave',{'Scale':1.6},bands_direction='Y'); q.t.links.new(q.pos(),w1.inputs[0]); q.t.links.new(q.pos(),w2.inputs[0]); cc=q.mix(q.ramp(w1.outputs[1],[(.42,0.),(.5,1.)]),(.17,.12,.065),(.09,.06,.035)); cc=q.mix(q.ramp(w2.outputs[1],[(.42,0.),(.5,1.)]),cc,(.24,.18,.10)); q.end(q.pbr(cc,.95,normal=q.bump(q.noise(160,2),.4,.004)),False); mats['tartan']=q.m
def cojin(x0,x1,y0,y1,z0,z1,m):
    vs=[];fs=[];n=26;k=12
    for i in range(n+1):
        for j in range(k+1):
            u=i/n*2-1;v=j/k*2-1; e=(1-abs(u)**14)**.5*(1-abs(v)**8)**.5; vs.append(((x0+x1)/2+(x1-x0)/2*u,(y0+y1)/2+(y1-y0)/2*v,z0+(z1-z0)*(.45+.55*max(0,e))))
    for i in range(n):
        for j in range(k): q_=i*(k+1)+j; fs.append((q_,q_+k+1,q_+k+2,q_+1))
    g.add(m,vs,fs); g.box(m,x0,x1,y0,y1,z0,z0+(z1-z0)*.47)
cojin(-1.15,1.15,-.35,.35,.42,.60,'tartan'); g.box('madera',-1.15,1.15,-.35,.35,.36,.42)
for sx in(-1.05,1.05):
    for sy in(-.27,.27): g.lathe('madera',[(.02,0),(.028,.03),(.022,.08),(.045,.26),(.05,.36)],(sx,sy,0),14)
cojin(-1.05,-.62,-.2,.22,.60,.74,'calcetin')
# ------ montaje ------
obs=g.build(mats,('nieve','bola_r','bola_o','bola_b','oro','laton','terciopelo','calcetin','lana','vidrio_verde','bombilla','lazo','maceta','corteza','fuego','marmol0','disco','tartan','luz','lenio'))
for m,P,mw in CU:
    me=bpy.data.meshes.new('im'); me.from_pydata([tuple(mw@p) for p in P],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for k,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[k].uv=c
    me.materials.append(mats[m]); o=bpy.data.objects.new('im',me); sc.collection.objects.link(o)
# calle por los balcones: plano lejano curvado
me=bpy.data.meshes.new('ext'); me.from_pydata([(-12,-13,-8.5),(-12,15.5,-8.5),(-12,15.5,11.8),(-12,-13,11.8)],[],[(0,1,2,3)]); uv=me.uv_layers.new()
for k,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[k].uv=c
me.materials.append(mats['calle_ext']); sc.collection.objects.link(bpy.data.objects.new('ext',me))
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.30,.36,.62,1); b.inputs[1].default_value=.55
def L(kind,p,e,c,to=None,**k):
    l=bpy.data.lights.new('l',kind); l.energy=e; l.color=c
    for a,v in k.items(): setattr(l,a,v)
    o=bpy.data.objects.new('l',l); o.location=p; sc.collection.objects.link(o)
    if to is not None: o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    return o
cal=(1,.72,.42)
L('POINT',(0,0,3.75),330,cal,shadow_soft_size=.35); L('POINT',(0,0,4.75),70,cal,shadow_soft_size=.3)
for x,y in((-3.4,-2.6),(3.4,-2.6),(-3.4,2.6),(3.2,2.4)): L('AREA',(x,y,4.4),42,cal,(x,y,9),size=1.6)   # luz rasante al techo, oculta en la cornisa
for p,to,w in SPOT: L('SPOT',tuple(p),60 if w!=1 else 120,(1,.80,.56),tuple(to),spot_size=1.9 if w!=1 else .9,spot_blend=.8,shadow_soft_size=.08)
L('POINT',(X-.75,0,.45),75,(1,.42,.12),shadow_soft_size=.18); L('AREA',(-X-.9,-2.65,2.3),110,(.55,.68,1),(0,-2,1),size=2); L('AREA',(-X-.9,2.25,2.3),110,(.55,.68,1),(0,2,1),size=2)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.clip_start=.02
v=A.get('v','general'); r=sc.render; r.engine='CYCLES'; cy=sc.cycles
VI={'general':((-.55,-4.75,1.75),(.25,3,2.45),17),'chimenea':((-3.9,-3.2,1.65),(4.6,1.6,1.95),21),'techo':((.6,-3.9,1.3),(-.5,2.0,4.6),16),'balcon':((3.6,-3.3,1.65),(-5.0,1.2,2.2),20)}
if v=='pano': cam.type='PANO'; cam.panorama_type='EQUIRECTANGULAR'; co.location=(0,-1.9,1.75); co.rotation_euler=(math.pi/2,0,0); r.resolution_x=int(A.get('w',1200)); r.resolution_y=r.resolution_x//2
else: p,to,ln=VI[v]; co.location=p; co.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.lens=ln; r.resolution_x=int(A.get('w',960)); r.resolution_y=int(r.resolution_x*.625)
cy.samples=int(A.get('s',40)); cy.use_denoising=True; cy.max_bounces=8; cy.diffuse_bounces=4; cy.sample_clamp_indirect=5; cy.caustics_reflective=False; cy.caustics_refractive=False; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(A.get('e',.75))
r.image_settings.file_format='PNG'; r.filepath=A.get('o','/home/claude/b3d/i.png'); print('polys',sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH')); a=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',time.time()-a)
