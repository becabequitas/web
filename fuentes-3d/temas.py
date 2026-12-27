# Decorados de temporada para la calle (escena.py tema=...). Todo de diseño propio.
import lib as L
from lib import *
from fachada3d import arch
from mats import simple, emis, N, M
A7=np.random.default_rng(7); RT=random.Random(11)
TEXTOS=[]; GENTE=[]; TARDE=[False]
HUMEDO={'verano':0.,'primavera':.35,'sanjordi':.2,'cumple':.2,'otono':.75,'sanvalentin':.8}
I=Matrix.Identity(4)
CASAS=[('front',I,14,(-3.8,0,3.8)),('lado',T(-7,6.5,0)@RZ(-90),13,(-3.6,0,3.6)),('A',T(13.8,0,0)@S(1,1,.9),13.6,(-3.7,0,3.7)),('B',T(28.6,0,0)@S(1,1,1.03),16,(-5.4,-1.8,1.8,5.4)),('C',T(43.4,0,0)@S(1,1,.88),13.6,(-3.7,0,3.7)),('izq',T(-26.3,0,0)@S(1,1,.97),13.6,(-3.7,0,3.7))]
def balcones(w,b): return [(b[0]-1.75,b[-1]+1.75,-.85,5.74,1.05)]+[(x-1.28,x+1.28,-.45,11.05,.98) for x in b]+[(-w/2+.35,w/2-.35,-.62,15.96,1.05)]
def materiales():
    def hoja(n,c,tr=.35):
        q=N(n); v=q.noise(3.1,3); col=q.mix(q.ramp(v,[(.3,0.),(.7,1.)]),tuple(x*.62 for x in c),tuple(min(1,x*1.35) for x in c)); a=q.n('ShaderNodeMixShader',{0:tr}); q.t.links.new(q.pbr(col,.55),a.inputs[1]); q.t.links.new(q.n('ShaderNodeBsdfTranslucent',{'Color':col}).outputs[0],a.inputs[2]); q.end(a.outputs[0])
    for n,c in dict(h_verde=(.055,.17,.03),h_claro=(.16,.30,.05),h_osc=(.025,.095,.025),h_nar=(.62,.17,.02),h_ama=(.72,.40,.04),h_mar=(.24,.09,.03),h_gra=(.38,.045,.02),f_rosa=(.86,.22,.38),f_fucsia=(.72,.03,.25),f_blanca=(.92,.88,.84),f_ama=(.95,.62,.05),f_lila=(.42,.20,.68),f_coral=(.92,.23,.10),f_roja=(.62,.006,.015),f_azul=(.10,.20,.72),cerezo=(.93,.52,.62)).items(): hoja(n,c)
    for n,c in dict(g_rojo=(.62,.01,.02),g_rosa=(.88,.25,.38),g_blanco=(.9,.86,.84),g_ama=(.95,.60,.04),g_azul=(.03,.14,.62),g_verde=(.05,.38,.16),g_lila=(.40,.18,.66),g_nar=(.90,.25,.03),g_turq=(.03,.48,.55)).items(): simple(n,c,.22,0,Coat_Weight=.7,Coat_Roughness=.08)
    for n,c in dict(t_rojo=(.55,.012,.02),t_rosa=(.85,.30,.40),t_crema=(.85,.78,.62),t_ama=(.90,.52,.04),t_azul=(.02,.10,.42),t_turq=(.03,.42,.46),t_verde=(.03,.20,.09),t_blanco=(.88,.87,.84),t_mar=(.25,.10,.035),t_nar=(.80,.24,.03),t_negro=(.012,.012,.014),papel=(.86,.80,.66),mimbre=(.42,.24,.10),calabaza=(.80,.22,.02),tarta=(.93,.80,.74),chapa=(.55,.57,.60),pizarrin=(.02,.03,.025)).items(): simple(n,c,.75)
    simple('acero',(.6,.62,.65),.25,.9); simple('nevera_b',(.86,.86,.84),.2,0,Coat_Weight=1.); simple('nevera_v',(.02,.17,.10),.2,0,Coat_Weight=1.)
    simple('bot_ambar',(.25,.075,.01),.08,0,Coat_Weight=1.); simple('bot_verde',(.02,.18,.05),.08,0,Coat_Weight=1.); simple('bot_te',(.62,.20,.03),.1,0,Coat_Weight=1.); simple('tapon',(.75,.08,.03),.4)
    emis('brasa',(1,.16,.02),9); emis('letra',(1,.66,.22),1.15); emis('llama',(1,.58,.16),14); emis('luz_nevera',(.82,.92,1),2.2); emis('luz_t',(1,.62,.26),12)
    q=N('agua'); n=q.bump(q.noise(3.2,3),.9,.12); caus=q.ramp(q.noise(8.5,2),[(.42,(.01,.27,.38)),(.52,(.03,.42,.52)),(.60,(.35,.80,.84))]); a=q.n('ShaderNodeAddShader'); q.t.links.new(q.pbr(caus,.05,normal=n,Coat_Weight=1.),a.inputs[0]); q.t.links.new(q.n('ShaderNodeEmission',{'Color':(.05,.50,.62,1),'Strength':.12}).outputs[0],a.inputs[1]); q.end(a.outputs[0])
    q=N('acrilico'); a=q.n('ShaderNodeMixShader',{0:.13}); q.t.links.new(q.n('ShaderNodeBsdfTransparent',{'Color':(.88,.97,.98,1)}).outputs[0],a.inputs[1]); q.t.links.new(q.n('ShaderNodeBsdfGlossy',{'Roughness':.03}).outputs[0],a.inputs[2]); q.end(a.outputs[0])
SUAVE=('g_rojo','g_rosa','g_blanco','g_ama','g_azul','g_verde','g_lila','g_nar','g_turq','calabaza','tarta','acero','bot_ambar','bot_verde','bot_te','mimbre','brasa','llama')
# ---------- hojas y flores ----------
def _u(v): return v/np.maximum(1e-6,np.linalg.norm(v,axis=1,keepdims=True))
def hojas(g,mat,P,s,sesgo=(0,-1,.5),caos=.8):
    P=np.asarray(P,float).reshape(-1,3); k=len(P)
    if not k: return
    n=_u(np.array(sesgo)*1.+A7.normal(0,caos,(k,3))); d=A7.normal(0,1,(k,3))+np.array([0,0,-.35]); d=_u(d-n*(d*n).sum(1,keepdims=True)); b=np.cross(n,d); z=(s*A7.uniform(.65,1.25,k))[:,None]
    V=np.stack([P,P+d*z*.45+b*z*.30+n*z*.08,P+d*z,P+d*z*.45-b*z*.30+n*z*.08],1).reshape(-1,3); j=np.arange(k)*4
    g.add(mat,V.tolist(),np.concatenate([np.stack([j,j+1,j+2],1),np.stack([j,j+2,j+3],1)]).tolist())
def mezcla(g,mats,P,s,**k):
    P=np.asarray(P,float).reshape(-1,3); w=A7.integers(0,len(mats),len(P))
    for i,m in enumerate(mats): hojas(g,m,P[w==i],s,**k)
def flores(g,mats,P,r,sesgo=(-.25,-1,.45)):
    P=np.asarray(P,float).reshape(-1,3); w=A7.integers(0,len(mats),len(P))
    for i,m in enumerate(mats):
        Q=P[w==i]
        for p in Q:
            n=Vector(sesgo)+Vector(A7.normal(0,.35,3)); n.normalize(); u=n.cross(Vector((0,0,1))).normalized(); v=n.cross(u); rr=r*A7.uniform(.7,1.25); p=Vector(p); a0=A7.uniform(0,6)
            if m=='f_roja' and r<.2:   # rosa: capullo redondo con pétalos
                g.ball(m,p+n*rr*.35,rr*.72,8); 
            vs=[tuple(p)]
            for j in range(10): a=a0+j*.6283; q=rr*(1. if j%2 else .62); vs.append(tuple(p+u*q*math.cos(a)+v*q*math.sin(a)+n*rr*.34))
            g.add(m,vs,[(0,1+j,1+(j+1)%10) for j in range(10)])
            if m not in('f_roja','f_ama'): g.add('f_ama',[tuple(p+n*rr*.2+u*rr*.24*math.cos(t)+v*rr*.24*math.sin(t)) for t in np.arange(5)*1.2566],[(0,1,2,3,4)])
def jardinera(g,b,hs,fl,cae=1.1,dens=1.,r=.10,s=.19):
    x0,x1,y,z,h=b; w=x1-x0; n=int(170*w*dens); x=A7.uniform(x0,x1,n); P=np.stack([x,y-.10+A7.normal(0,.10,n),z+h-.02+A7.normal(0,.13,n)],1); F=[P[:int(26*w*dens)]+[0,-.10,.05]]
    for _ in range(int(w*3.0)):
        cx=A7.uniform(x0,x1); l=cae*A7.uniform(.25,1.15)*(.55+.7*abs(ns(cx*.8,z))*1.6); m=int(l*46*dens)+3; t=np.sort(A7.uniform(0,1,m)); Q=np.stack([cx+.10*np.sin(t*5+cx)+A7.normal(0,.07,m),y-.13-.05*np.sin(t*3)+A7.normal(0,.05,m),z+h-t*l],1); P=np.concatenate([P,Q]); F.append(Q[A7.uniform(0,1,m)<.22]+[0,-.09,0])
    mezcla(g,hs,P,s); flores(g,fl,np.concatenate(F),r)
def ysurf(x,z,w):
    y=.10
    if 5.1<z<5.85 and abs(x)<w/2-1.35: y=1.02
    elif 5.1<z<5.4: y=.18
    if 15.15<z<16.05: y=.12+.68*min(1,(z-15.15)/.3)
    if 20.4<z<21.3: y=.12+.68*min(1,(z-20.4)/.3)
    return -y
def enredadera(g,w,pil,hs,fl,alto=19.5,dens=1.,r=.10,s=.21):
    """pil=[(x0,x1,x_salida)] franjas de muro por las que trepa"""
    P=[];F=[]
    for a,b,xs in pil:
        for k in range(3):
            x=xs+RT.uniform(-.25,.25); z=0; H=alto*RT.uniform(.72,1.) if k else alto; ph=RT.uniform(0,9); tr=[]
            while z<H:
                z+=.10; x+=.055*math.sin(z*.9+ph)+RT.gauss(0,.035); x=min(b-.1,max(a+.1,x)); y=ysurf(x,z,w); tr.append((x,y-.02,z)); an=(.20+.17*math.sin(z*.55+ph*2))*(1.25-.6*z/alto)
                for _ in range(int(9*dens*(1.15-.6*z/H))): q=(min(b,max(a,x+RT.gauss(0,an))),y-RT.uniform(.02,.16),z+RT.gauss(0,.12)); P.append(q)
                if RT.random()<.42*dens: F.append((min(b,max(a,x+RT.gauss(0,an))),y-.19,z+RT.gauss(0,.1)))
            g.tube('corteza',tr[::3],.022,5)
    mezcla(g,hs,P,s,sesgo=(0,-1,.35),caos=.5); flores(g,fl,F,r)
def friso(g,x0,x1,z,y,hs,fl,cae=.5,dens=1.,r=.10,s=.20,salta=None):
    n=int((x1-x0)*75*dens); x=A7.uniform(x0,x1,n); 
    if salta: x=x[(x<salta[0])|(x>salta[1])]
    n=len(x); d=np.abs(A7.normal(0,1,n))*cae*(.35+.65*np.abs(np.sin(x*2.1))); P=np.stack([x,y+A7.normal(0,.06,n),z-d],1); mezcla(g,hs,P,s); flores(g,fl,P[A7.uniform(0,1,n)<.17]+[0,-.1,0],r)
PIL=[(5.05,6.95,6.2),(-6.95,-5.05,-6.2),(1.32,2.62,2.45),(-2.62,-1.32,-2.45)]
def arbol(g,c,h,seed,hs,dens=1.,s=.30,copa=1.,colgantes=None):
    """mismo árbol que lib.tree, con hojas"""
    rr=random.Random(seed); P=[]; far=c[1]>5 or c[0]>25; nl=int((5 if far else 13)*dens)
    def br(p,d,Lg,r,lv):
        n=6; pts=[p];rs=[r];q=Vector(p);dd=Vector(d)
        for i in range(n):
            dd=(dd+Vector((rr.gauss(0,.13),rr.gauss(0,.13),rr.gauss(0,.08)+(.06 if lv else 0)))).normalized(); q=q+dd*Lg/n; pts.append(q.copy()); rs.append(r*(1-.45*(i+1)/n))
        g.tube('corteza',pts,rs,10 if lv<2 else 5)
        if lv>=3:
            for k in range(1,n+1):
                for _ in range(max(1,int(nl*(1.5 if lv>3 else .7)/3)) if dens>0 else 0): P.append(tuple(Vector(pts[k])+Vector(A7.normal(0,.24*copa,3))))
        if colgantes and lv==4 and RT.random()<.16: colgantes(pts[-1])
        if lv<5:
            m=[4,3,3,3,2][lv]
            for i in range(m):
                k=n if i==0 else rr.randint(max(2,n-3),n); a=rr.uniform(0,6.28) if lv else i*6.28/m+rr.uniform(-.3,.3); sp=rr.uniform(.45,.85); dn=(dd+Vector((math.cos(a)*sp,math.sin(a)*sp,rr.uniform(.0,.35)))).normalized()
                br(pts[k],dn,Lg*rr.uniform(.62,.8) if lv else Lg*rr.uniform(.55,.7),rs[k]*.68,lv+1)
    br(Vector(c),(0,0,1),h*.33,.15*h/9,0)
    if hs: mezcla(g,hs,P,s*(1.5 if far else 1),sesgo=(-.3,-.5,.8),caos=.8)
def suelo(g,mats,n,s,zona=(-19,45,-22,-.2),pega=None):
    x0,x1,y0,y1=zona; x=A7.uniform(x0,x1,n); y=A7.uniform(y0,y1,n) if pega is None else np.clip(A7.normal(pega[0],pega[1],n),y0,y1)
    z=np.where((y<-4.35)&(y>-14.2),-.145,.01)+A7.uniform(0,.03,n); mezcla(g,mats,np.stack([x,y,z],1),s,sesgo=(0,0,1.),caos=.22)
# ---------- objetos ----------
def corazon(g,mat,c,s,gr=.32,giro=0,n=30):
    pts=[]; 
    for i in range(n): t=2*math.pi*i/n; pts.append((16*math.sin(t)**3/17,(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2.4)/17))
    vs=[];fs=[]; K=7
    for k in range(K+1):
        a=math.pi*k/K; q=max(.02,math.sin(a))**.62; vs+=[(x*q*s,-math.cos(a)*gr*s,z*q*s) for x,z in pts]
    for k in range(K): fs+=[(k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i) for i in range(n)]
    fs+=[tuple(range(n))[::-1],tuple(range(K*n,K*n+n))]; g.push(T(*c)@RZ(giro)@Matrix.Rotation(RT.uniform(-.16,.16),4,'Y')); g.add(mat,vs,fs); g.pop()
def corazon_flor(g,x,y,z,e,fl=('f_roja','f_roja','f_rosa')):
    P=[]
    for i in range(150): t=6.2832*i/150; P+=[(x+e*(16*math.sin(t)**3)/17,y,z+e*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t)+2.4)/17)]*3
    P=np.array(P)+A7.normal(0,.055,(450,3)); mezcla(g,['h_verde','h_osc'],P,.17); flores(g,list(fl),P[::3]+[0,-.09,0],.12)
def globo(g,mat,c,r,hilo=None):
    g.push(T(*c)@S(1,1,1.16)); g.ball(mat,(0,0,0),r,18); g.pop()
    if hilo: g.tube('t_blanco',[(c[0],c[1],c[2]-r),((c[0]+hilo[0])/2,(c[1]+hilo[1])/2+.03,(c[2]+hilo[2])/2),hilo],.008,4)
def racimo(g,mats,base,n=9,r=.26,alto=1.5,corazones=False):
    for i in range(n):
        a=i*2.4; q=.13*math.sqrt(i)*r/.2; c=(base[0]+q*math.cos(a),base[1]+q*math.sin(a)*.8,base[2]+alto+.34*(n-i)*r/.5+RT.uniform(-.06,.06)); m=mats[i%len(mats)]
        if corazones: corazon(g,m,c,r*1.05,.42,RT.uniform(-25,25)); g.tube('t_blanco',[(c[0],c[1],c[2]-r),base],.008,4)
        else: globo(g,m,c,r*RT.uniform(.85,1.1),base)
def arco_globos(g,pts,mats,r=.24,dens=6.5):
    P=[Vector(p) for p in pts]
    for a,b in zip(P,P[1:]):
        for _ in range(max(1,int((b-a).length*dens+RT.random()))): q=a.lerp(b,RT.random())+Vector((RT.gauss(0,.14),RT.gauss(0,.10),RT.gauss(0,.14))); g.push(T(*q)); g.ball(RT.choice(mats),(0,0,0),r*RT.uniform(.5,1.15),16); g.pop()
def banderines(g,a,b,sag,mats,tam=.34):
    a,b=Vector(a),Vector(b); n=max(4,int((b-a).length/(tam*1.15))); f=lambda t:a.lerp(b,t)-Vector((0,0,sag*(1-(2*t-1)**2))); g.tube('t_blanco',[f(i/24) for i in range(25)],.012,4)
    for i in range(n): p=f((i+.12)/n); q=f((i+.88)/n); m=(p+q)/2-Vector((0,.03*math.sin(i*2),tam)); g.add(mats[i%len(mats)],[tuple(p),tuple(q),tuple(m)],[(0,1,2)])
def bombillas(g,a,b,sag,paso=.45):
    a,b=Vector(a),Vector(b); n=int((b-a).length/paso); f=lambda t:a.lerp(b,t)-Vector((0,0,sag*(1-(2*t-1)**2))); g.tube('hierro',[f(i/20) for i in range(21)],.012,4)
    for i in range(1,n): g.ball('luz_t',f(i/n)-Vector((0,0,.08)),.055,8)
def libro(g,c,w,d,h,rot,mat):
    g.push(T(*c)@RZ(rot)); g.box(mat,-w/2,w/2,-d/2,d/2,0,h*.13); g.box(mat,-w/2,w/2,-d/2,d/2,h*.87,h); g.box(mat,-w/2,w/2,-d/2,-d/2+.012,0,h); g.box('papel',-w/2+.01,w/2-.012,-d/2+.012,d/2-.012,h*.13,h*.87); g.pop()
LIB=('t_rojo','t_azul','t_verde','t_ama','t_crema','t_mar','t_turq','t_nar','t_negro','t_rosa')
def pila(g,x,y,z,n,e=1.):
    for i in range(n): h=RT.uniform(.055,.10)*e; libro(g,(x+RT.uniform(-.03,.03),y+RT.uniform(-.02,.02),z),RT.uniform(.36,.48)*e,RT.uniform(.24,.30)*e,h,RT.uniform(-16,16),RT.choice(LIB)); z+=h
    return z
def fila(g,x0,x1,y,z,e=1.):
    x=x0
    while x<x1: w=RT.uniform(.05,.10)*e; h=RT.uniform(.32,.46)*e; m=RT.choice(LIB); g.box(m,x,x+w,y-.13*e,y+.13*e,z,z+h); g.box('papel',x+.008,x+w-.008,y-.12*e,y+.12*e,z+h-.002,z+h+.004); x+=w+.004
def cubo_flores(g,c,fl,n=26,e=1.,mat='chapa'):
    x,y,z=c; g.lathe(mat,[(0,0),(.15*e,0),(.20*e,.36*e),(.215*e,.37*e),(.19*e,.36*e),(0,.30*e)],c,18); a=A7.uniform(0,6.28,n); r=.25*e*np.sqrt(A7.uniform(0,1,n)); P=np.stack([x+r*np.cos(a),y+r*np.sin(a),z+.62*e-r*r*1.6/e+A7.normal(0,.03,n)],1); mezcla(g,['h_verde','h_osc'],np.repeat(P,5,0)-[0,0,.12]+A7.normal(0,.07,(n*5,3)),.16*e); flores(g,fl,P,.095*e,(0,-.6,.9))
def maceton(g,c,fl,hs=('h_verde','h_claro'),e=1.,n=60):
    x,y,z=c; g.lathe('barro',[(0,0),(.26*e,0),(.36*e,.5*e),(.41*e,.52*e),(.41*e,.62*e),(.35*e,.62*e),(0,.52*e)],c,22); P=A7.normal(0,1,(n*9,3)); P=_u(P)*A7.uniform(.55,1,(n*9,1))*[.55*e,.5*e,.55*e]+[x,y,z+1.0*e]; mezcla(g,hs,P,.2*e); Q=_u(A7.normal(0,1,(n,3))); Q=Q*[.60*e,.55*e,.60*e]+[x,y,z+1.0*e]; flores(g,fl,Q,.115*e)
def puesto(g,x,y,w,mats,cartel,tela='t_crema',alto=2.35,fondo=1.0):
    for sx in(-1,1):
        for sy in(-1,1): g.box('madera',x+sx*w/2-.035,x+sx*w/2+.035,y+sy*fondo/2-.035,y+sy*fondo/2+.035,0,alto+(.28 if sy>0 else 0))
    n=int(w/.24); 
    for i in range(n):
        a=x-w/2-.12+i*(w+.24)/n; b=a+(w+.24)/n; m=mats[i%2]; zf=alto-.12; zt=alto+.40; g.add(m,[(a,y-fondo/2-.38,zf),(b,y-fondo/2-.38,zf),(b,y+fondo/2,zt),(a,y+fondo/2,zt)],[(0,1,2,3)]); g.add(m,[(a,y-fondo/2-.38,zf),(b,y-fondo/2-.38,zf),(b,y-fondo/2-.39,zf-.2),((a+b)/2,y-fondo/2-.39,zf-.27),(a,y-fondo/2-.39,zf-.2)],[(0,1,2,3,4)])
    g.box(tela,x-w/2,x+w/2,y-fondo/2-.02,y+fondo/2,.05,.86); g.box('madera',x-w/2-.05,x+w/2+.05,y-fondo/2-.08,y+fondo/2+.02,.86,.92)
    if cartel: g.box('pizarrin',x-w*.55,x+w*.55,y-fondo/2-.30,y-fondo/2-.26,alto+.10,alto+.62); TEXTOS.append((cartel,(x,y-fondo/2-.315,alto+.35),2.0*w/len(cartel)*.75,'t_crema','n'))
def tarta(g,c,e=1.):
    x,y,z=c; g.lathe('madera',[(0,0),(.55*e,0),(.55*e,.06*e),(.12*e,.10*e),(.10*e,.62*e),(1.0*e,.68*e),(1.0*e,.74*e),(0,.74*e)],c,36); q=z+.74*e
    for r,h,m,m2 in((.86,.55,'tarta','g_rosa'),(.62,.48,'g_blanco','g_turq'),(.38,.42,'tarta','g_ama')):
        g.lathe(m,[(0,0),(r*e,0),(r*e,h*e-.05*e),(r*e-.05*e,h*e),(0,h*e)],(x,y,q),40); 
        for i in range(int(r*30)): a=6.2832*i/int(r*30); g.ball(m2,(x+r*e*math.cos(a),y+r*e*math.sin(a),q+.05*e),.055*e,8); g.ball(m2,(x+(r-.05)*e*math.cos(a),y+(r-.05)*e*math.sin(a),q+h*e),.045*e,8)
        for i in range(int(r*14)): a=6.2832*i/int(r*14); flores(g,['f_rosa','f_fucsia','f_ama','f_lila'],[(x+r*1.02*e*math.cos(a),y+r*1.02*e*math.sin(a),q+h*e*.55)],.075*e,(math.cos(a),math.sin(a),.2))
        q+=h*e
    for i in range(7): a=.9*i; b=(x+.26*e*math.cos(a),y+.26*e*math.sin(a),q); g.tube(('g_azul','g_rojo','g_ama')[i%3],[b,(b[0],b[1],q+.26*e)],.018*e,6); g.push(T(b[0],b[1],q+.33*e)@S(1,1,1.9)); g.ball('llama',(0,0,0),.028*e,8); g.pop()
def piscina(g,x,y0,y1,z,w,h,borde=('g_nar','g_blanco')):
    """piscina de balcón con frente transparente"""
    a,b=x-w/2,x+w/2; g.box('agua',a+.05,b-.05,y0+.05,y1,z+.04,z+h-.10); g.box('acrilico',a,b,y0,y0+.04,z,z+h); g.box('acrilico',a,a+.04,y0,y1,z,z+h); g.box('acrilico',b-.04,b,y0,y1,z,z+h)
    P=[(a,y1,z+h),(a,y0,z+h),(b,y0,z+h),(b,y1,z+h)]
    for p,q in zip(P,P[1:]):
        p,q=Vector(p),Vector(q); m=max(2,int((q-p).length/.32))
        for i in range(m): g.tube(borde[i%2],[p.lerp(q,i/m),p.lerp(q,(i+1)/m)],.075,12)
def flotador(g,c,r,mats,incl=0.):
    g.push(T(*c)@Matrix.Rotation(incl,4,'X'))
    for i in range(12): g.tube(mats[i%2],[(r*math.cos(a),r*math.sin(a),0) for a in [6.2832*(i+j/4)/12 for j in range(5)]],r*.32,12)
    g.pop()
def sombrilla(g,c,r,mats,h=2.3,incl=.12):
    g.push(T(*c)@Matrix.Rotation(incl,4,'Y')); g.tube('t_blanco',[(0,0,0),(0,0,h)],.03,8); n=16
    for i in range(n):
        a,b=6.2832*i/n,6.2832*(i+1)/n; m=mats[i%2]; q=lambda t,k:(r*k*math.cos(t),r*k*math.sin(t),h-.42*r*k*k); g.add(m,[(0,0,h+.02),q(a,.5),q(b,.5)],[(0,1,2)]); g.add(m,[q(a,.5),q(a,1),q(b,1),q(b,.5)],[(0,1,2,3)]); e=q(a,1);f=q(b,1); g.add(m,[e,f,(f[0],f[1],f[2]-.13),(e[0],e[1],e[2]-.13)],[(0,1,2,3)])
    g.pop()
def toalla(g,x,y,z,w,l,mats):
    n=8
    for i in range(n): a=x-w/2+i*w/n; g.box(mats[i%2],a,a+w/n,y-.055,y-.035,z-l,z+.015)
def tumbona(g,c,rot,m):
    g.push(T(*c)@RZ(rot)); g.box('madera',-.32,.32,-.9,.4,.28,.33); g.add(m,[(-.29,-.88,.35),(.29,-.88,.35),(.29,.35,.35),(-.29,.35,.35),(.29,.88,.86),(-.29,.88,.86)],[(0,1,2,3),(3,2,4,5)])
    for x in(-.28,.28):
        for y in(-.8,.3): g.box('madera',x-.03,x+.03,y-.03,y+.03,0,.3)
    g.pop()
def calabaza(g,c,r):
    x,y,z=c
    for i in range(9): a=i*.698; g.push(T(x+r*.42*math.cos(a),y+r*.42*math.sin(a),z+r*.72)@S(1,1,1.25)); g.ball('calabaza',(0,0,0),r*.60,12); g.pop()
    g.tube('h_osc',[(x,y,z+r*1.3),(x+.05*r,y,z+r*1.6),(x+.25*r,y,z+r*1.75)],[r*.13,r*.09,r*.07],7)
def botella(g,c,m,e=1.): g.lathe(m,[(0,0),(.034*e,0),(.036*e,.15*e),(.014*e,.20*e),(.013*e,.255*e)],c,8); g.lathe('tapon',[(.016*e,.25*e),(.016*e,.27*e),(0,.27*e)],c,8)
def nevera(g,x,y,mat,bot,rotulo,etq):
    w,d,h=.98,.75,2.25; a,b=x-w/2,x+w/2; f=y-d/2; g.box(mat,a,a+.07,f,y+d/2,.08,h); g.box(mat,b-.07,b,f,y+d/2,.08,h); g.box(mat,a,b,f,y+d/2,h-.40,h); g.box(mat,a,b,f,y+d/2,.08,.26); g.box(mat,a,b,y+d/2-.06,y+d/2,.08,h); g.box('t_negro',a+.05,b-.05,f+.05,y+d/2-.05,0,.08)
    g.box('luz_nevera',a+.09,b-.09,y+d/2-.075,y+d/2-.062,.30,h-.44); g.box('acero',b-.12,b-.085,f-.06,f-.02,.75,1.5); g.box('acrilico',a+.06,b-.06,f-.012,f,.26,h-.40)
    for k in range(4):
        z=.30+k*.385; g.box('acero',a+.07,b-.07,f+.06,y+d/2-.08,z-.015,z)
        for i in range(8):
            for j in range(2): botella(g,(a+.135+i*.101,f+.14+j*.17,z),bot,1.22); g.box(etq,a+.135+i*.101-.032,a+.135+i*.101+.032,f+.14+j*.17-.047,f+.14+j*.17-.04,z+.05,z+.13)
    TEXTOS.append((rotulo,(x,f-.012,h-.21),.21,'t_blanco' if mat!='nevera_b' else 't_mar','n'))
def barbacoa(g,x,y):
    for sx in(-1,1):
        for sy in(-1,1): g.tube('t_negro',[(x+sx*.62,y+sy*.26,.55),(x+sx*.70,y+sy*.32,-.15)],.026,6)
    n=14; vs=[];fs=[]
    for i in range(n+1): a=math.pi*i/n; vs+=[(x-.8,y-.36*math.cos(a),.86-.36*math.sin(a)),(x+.8,y-.36*math.cos(a),.86-.36*math.sin(a))]
    for i in range(n): fs.append((2*i,2*i+1,2*i+3,2*i+2))
    g.add('t_negro',vs,fs); g.add('t_negro',[v for v in vs if v[0]<x],[tuple(range(n+1))]); g.add('t_negro',[v for v in vs if v[0]>x],[tuple(range(n+1))]); g.box('brasa',x-.76,x+.76,y-.30,y+.30,.70,.76)
    for i in range(20): xx=x-.76+i*.08; g.box('acero',xx-.007,xx+.007,y-.35,y+.35,.875,.89)
    for i in range(9):
        for j in(-1,1): xx=x-.62+i*.155; m='t_mar' if (i+j)%3 else 't_rojo'; g.tube(m,[(xx,y+j*.17-.10,.93),(xx+.02,y+j*.17,.94),(xx,y+j*.17+.10,.93)],[.028,.036,.028],8)
def mesa(g,x,y,w,tela='t_rojo',z0=-.15):
    g.box(tela,x-w/2,x+w/2,y-.42,y+.42,z0+.30,z0+.86); g.box('t_blanco',x-w/2-.03,x+w/2+.03,y-.45,y+.45,z0+.86,z0+.89)
    for i in range(int(w*7)):
        p=(x-w/2+.12+RT.random()*(w-.24),y+RT.uniform(-.33,.33),z0+.89); k=RT.random()
        if k<.55: botella(g,p,RT.choice(['bot_ambar','bot_verde','bot_te']),1.15)
        elif k<.8: g.lathe(RT.choice(['g_rojo','g_ama','g_blanco']),[(0,0),(.035,0),(.05,.13),(.045,.13),(.03,.02)],p,10)
        else: g.lathe('t_blanco',[(0,0),(.14,.01),(.17,.03),(0,.03)],p,14); g.ball(RT.choice(['t_nar','t_mar','t_ama']),(p[0],p[1],p[2]+.06),.08,8)
def petalos_puerta(g,mats,n=900): suelo(g,mats,n,.10,(-3.4,3.4,-4.1,-.95),(-2.1,.9))
ARB=[((9.9,-3.2,0),13.5,3),((19.8,-3.2,0),14.5,11),((30,-3.2,0),14,8),((41,-3.2,0),14,5),((-22.3,-3.2,0),14,21)]+[((-8.35,y,0),12,30+i) for i,y in enumerate((17,29,42,56))]
def arboles(g,hs,**k):
    for c,h,s in ARB: arbol(g,c,h,s,hs,**k)
FAR=[(7.35,-3.35),(-8.3,-3.35),(24.8,-3.35),(-18.3,-3.35)]
# ================= temporadas =================
def sanvalentin(g):
    R3=('g_rojo','g_rosa','g_blanco')
    for n,Mx,w,b in CASAS:
        g.push(Mx); B=balcones(w,b)
        if n in('front','lado'):
            for q in B: jardinera(g,q,['h_verde','h_osc'],['f_roja','f_roja','f_rosa','f_blanca'],.55,.75,.105)
        if n=='front':
            for q in(B[0],B[-1]):
                x0,x1,y,z,h=q; m=8 if q is B[0] else 10; P=[(x0+(x1-x0)*i/m) for i in range(m+1)]
                for i in range(m):
                    for t in(.2,.5,.8): corazon(g,RT.choice(R3),(P[i]+(P[i+1]-P[i])*t,y-.30,z+h-.42-.42*(1-(2*t-1)**2)),.25,.3)
            for x in b: corazon(g,'g_rojo',(x,-.72,11.42),.50,.3)
            for x,z,e in((-1.9,13.1,.95),(1.9,13.1,.95),(-1.9,8.2,.95),(1.9,8.2,.95),(-1.9,18.0,.85),(1.9,18.0,.85)): corazon_flor(g,x,-.16,z,e)
            for x in(-6.1,6.1):
                for i,z in enumerate((7.6,8.7,9.8,12.0,13.1,14.2,17.4,18.5)): corazon(g,R3[i%2],(x+.12*(-1)**i,-.32,z),.34,.3)
        elif n in 'AB' or n=='izq':
            q=B[0]; k=int((q[1]-q[0])/.75)
            for i in range(k+1): corazon(g,R3[i%3],(q[0]+(q[1]-q[0])*i/k,q[2]-.12,q[3]+.55),.24,.3)
        g.pop()
    arco_globos(g,[(-1.75,-.75,.2),(-1.8,-.75,1.6),(-1.72,-.75,3.1),(-1.35,-.8,4.15),(-.6,-.85,4.55)],['g_rojo','g_rosa','g_blanco','g_rosa'],.25,8); arco_globos(g,[(1.75,-.75,.2),(1.8,-.75,1.6),(1.72,-.75,3.1),(1.35,-.8,4.15),(.6,-.85,4.55)],['g_rojo','g_rosa','g_blanco','g_rosa'],.25,8)
    corazon(g,'g_rojo',(0,-1.0,4.36),.42,.35); racimo(g,['g_rojo','g_rosa'],(-5.0,-1.3,0),9,.30,1.7,True); racimo(g,['g_rosa','g_rojo','g_blanco'],(5.0,-1.3,0),9,.30,1.7,True)
    for x in(-2.5,2.5): maceton(g,(x,-1.3,0),['f_roja','f_roja','f_rosa'],e=.95)
    for x,y in FAR[:3]: corazon(g,'g_rojo',(x,y-.25,3.15),.36,.3); banderas=None
    arboles(g,None,dens=0,colgantes=lambda p:(corazon(g,RT.choice(('g_rojo','g_rosa')),(p[0],p[1]-.05,p[2]-.42),.17,.3),g.tube('t_blanco',[tuple(p),(p[0],p[1]-.05,p[2]-.25)],.006,4)))
    petalos_puerta(g,['f_roja','f_rosa','f_roja'],1500)
PF=['f_rosa','f_fucsia','f_blanca','f_ama','f_lila','f_coral']
def flora(g,fl,hs=('h_verde','h_claro','h_verde'),dens=1.,cae=1.2,vecinos=True,r=.11):
    hs=list(hs)
    for n,Mx,w,b in CASAS:
        if n=='C' or (not vecinos and n not in('front','lado')): continue
        k=dens if n in('front','lado') else .55*dens; g.push(Mx)
        for q in balcones(w,b): jardinera(g,q,hs,fl,cae,k,r)
        if n=='front':
            enredadera(g,w,PIL,hs,fl,20.3,dens,r); friso(g,-6.9,6.9,5.05,-.24,hs,fl,.28,dens,r,salta=(-1.7,1.7)); friso(g,-6.9,6.9,20.35,-.30,hs,fl,.42,dens,r); friso(g,-6.9,6.9,15.12,-.26,hs,fl,.34,dens,r)
            for x in(-3.8,3.8): Q=np.array([(p,-.14,q) for p,q in arch(x,1.02,3.92,.76,60)]); Q=np.repeat(Q,7,0)+A7.normal(0,.09,(len(Q)*7,3)); mezcla(g,hs,Q,.17); flores(g,fl,Q[::9]+[0,-.1,0],r*.95)
        elif n=='lado': enredadera(g,w,[(4.6,6.4,5.6),(-6.4,-4.6,-5.6),(1.3,2.4,1.9)],hs,fl,18,.7*dens,r)
        elif n in 'AB': enredadera(g,w,[(-w/2+.05,-w/2+1.2,-w/2+.6)],hs,fl,17,.6,r)
        g.pop()
    Q=np.array([(-1.35,-.36,z) for z in np.arange(.1,4.2,.045)]+[(1.35,-.36,z) for z in np.arange(.1,4.2,.045)]+[(x,-.56,4.42) for x in np.arange(-1.4,1.4,.035)]); Q=np.repeat(Q,8,0)+A7.normal(0,.10,(len(Q)*8,3)); mezcla(g,hs,Q,.18); flores(g,fl,Q[::8]+[0,-.13,0],r)
def primavera(g):
    flora(g,PF); arboles(g,['cerezo','cerezo','f_blanca','h_claro'],dens=1.,s=.24)
    for x,e in((-2.45,1.05),(2.45,1.05),(-5.4,.85),(5.5,.85),(-4.6,.62),(4.7,.62)): maceton(g,(x,-1.25-(e<.7)*.35,0),PF,e=e)
    suelo(g,['cerezo','f_blanca','cerezo'],5200,.11,(-21,42,-13,-.3),(-3.6,2.6))
    for x,y in FAR: cesta(g,x,y,PF)
def cesta(g,x,y,fl):
    for s in(-1,1): P=_u(A7.normal(0,1,(150,3)))*[.30,.28,.26]+[x+s*.42,y-.05,2.95]; mezcla(g,['h_verde','h_claro'],P,.16); flores(g,fl,P[::6]+[0,-.05,0],.10); g.tube('hierro',[(x,y,3.35),(x+s*.42,y,3.35),(x+s*.42,y,3.1)],.018,5)
def sanjordi(g):
    RO=['f_roja']; flora(g,RO,('h_verde','h_osc','h_verde'),.72,1.0,r=.13); arboles(g,['h_claro','h_verde'],dens=1.,s=.27)
    for n,Mx,w,b in CASAS[:4]+CASAS[5:]:
        g.push(Mx)
        for i,(x0,x1,y,z,h) in enumerate(balcones(w,b)):
            x=x0+.25
            while x<x1-.2:
                if n!='front' and RT.random()<.45: x+=.6; continue
                zt=pila(g,x,y-.12,z+h+.02,RT.randint(3,7),1.9 if n=='front' else 1.7); 
                if RT.random()<.3: g.push(T(x,y-.12,zt)@RZ(RT.uniform(-30,30))@S(1.6,1.6,1.6)); g.add('papel',[(-.24,-.15,.10),(0,-.15,.02),(0,.15,.02),(-.24,.15,.10),(.24,-.15,.10),(.24,.15,.10)],[(0,1,2,3),(1,4,5,2)]); g.add(RT.choice(LIB),[(-.26,-.16,.085),(0,-.16,0),(0,.16,0),(-.26,.16,.085),(.26,-.16,.085),(.26,.16,.085)],[(0,1,2,3),(1,4,5,2)]); g.pop()
                x+=RT.uniform(.95,1.5)
            if y<-.5 and n=='front': fila(g,x0+.1,x1-.1,y+.32,z+.02,1.7)
        g.pop()
    puesto(g,5.75,-2.35,2.3,('t_rojo','t_ama'),'LIBROS Y ROSAS','t_crema')
    fila(g,4.75,6.1,-2.05,.92,1.05); [pila(g,4.85+i*.42,-2.6,.92,RT.randint(2,5),.85) for i in range(4)]; cubo_flores(g,(6.55,-2.45,.92),RO,26,.85)
    for x,y in((4.3,-2.9),(4.75,-3.15),(5.25,-3.2),(-2.5,-1.2),(2.5,-1.2),(-3.1,-1.45),(-5.2,-1.2),(3.1,-1.5)): cubo_flores(g,(x,y,0),RO,34,1.35)
    for x,y,n in((-1.75,-1.45,9),(1.8,-1.5,7),(-3.8,-1.3,11),(-4.35,-1.5,6),(-2.0,-1.9,4),(3.75,-1.2,8)): pila(g,x,y,0,n,1.5)
    suelo(g,RO,900,.11,(-8,8,-4.1,-.4))
def cumple(g):
    G5=['g_rojo','g_ama','g_azul','g_rosa','g_verde','g_nar','g_lila','g_turq']; TX=('t_rojo','t_ama','t_azul','t_rosa','t_verde','t_nar'); flora(g,PF,dens=.95,cae=.75,r=.135); arboles(g,['cerezo','h_claro','f_blanca','cerezo'],dens=1.,s=.24)
    for a,b,s in(((-6.8,-1.1,20.2),(6.8,-1.1,20.2),.8),((-6.8,-1.0,15.0),(0,-1.0,15.0),.6),((0,-1.0,15.0),(6.8,-1.0,15.0),.6),((-8.3,-3.4,4.6),(-1.6,-1.2,5.3),.5),((1.6,-1.2,5.3),(7.35,-3.4,4.6),.5),((7.0,-1.0,15.0),(20.4,-1.0,14.0),1.2),((7.35,-3.4,4.6),(24.8,-3.4,4.8),1.1)): banderines(g,a,b,s,TX,.42)
    g.box('t_blanco',-4.7,4.7,-1.42,-1.38,5.62,6.72); TEXTOS.append(('¡Feliz cumple, Beca!',(0,-1.44,6.18),1.0,'t_rojo','i'))
    for x in(-4.95,4.95): racimo(g,G5,(x,-1.0,6.75),11,.28,.7)
    for x in(-3.8,0,3.8): racimo(g,G5[(int(x)%3):],(x+1.2,-.55,12.0),6,.22,.45)
    for x in(-6.3,-2.0,2.0,6.3): racimo(g,G5[::-1],(x,-.75,17.0),7,.25,.5)
    arco_globos(g,[(-1.8,-.8,.2),(-1.85,-.8,1.7),(-1.7,-.8,3.2),(-1.3,-.85,4.25),(-.55,-.9,4.6)],G5,.25,8); arco_globos(g,[(1.8,-.8,.2),(1.85,-.8,1.7),(1.7,-.8,3.2),(1.3,-.85,4.25),(.55,-.9,4.6)],G5,.25,8)
    tarta(g,(4.0,-2.35,0),1.05)
    for i,(x,y,a,h,m,rb) in enumerate(((-2.7,-1.5,.62,.5,1,'g_ama'),(-3.4,-1.35,.7,.7,2,'g_rosa'),(-3.05,-2.1,.5,.4,4,'g_ama'),(-4.2,-1.6,.6,.5,5,'g_rojo'),(-3.4,-1.35,.45,.4,1,'g_blanco'),(-2.35,-2.2,.36,.34,3,'g_rojo'),(2.55,-1.4,.5,.5,4,'g_rosa'))): regalo(g,(x,y,.70 if i==4 else 0),a,h,i*23,'regalo%d'%m,rb)
    maceton(g,(-5.6,-1.3,0),PF,e=1.); maceton(g,(6.1,-1.3,0),PF,e=1.); suelo(g,['f_rosa','f_ama','f_azul','f_lila','f_coral','cerezo'],3000,.10,(-14,20,-12,-.4),(-3,2.6))
    for x,y in FAR: cesta(g,x,y,PF); racimo(g,G5,(x,y,3.4),5,.24,1.0)
def regalo(g,c,a,h,rot,mat,rb):
    g.push(T(*c)@RZ(rot)); g.box(mat,-a/2,a/2,-a/2,a/2,0,h); g.box(mat,-a/2-.015,a/2+.015,-a/2-.015,a/2+.015,h*.8,h+.015); w=.05*a/.45; g.box(rb,-w,w,-a/2-.022,a/2+.022,0,h+.022); g.box(rb,-a/2-.022,a/2+.022,-w,w,0,h+.022); g.pop(); L.bow(g,(c[0],c[1]-a*.2,c[2]+h+.08),a*.45,rb)
def verano(g):
    VF=['f_fucsia','f_coral','f_blanca','f_ama']
    for n,Mx,w,b in CASAS:
        if n=='C': continue
        g.push(Mx); B=balcones(w,b)
        if n in('front','lado'): jardinera(g,B[-1],['h_verde','h_osc'],VF,.9,.7,.105)
        else: jardinera(g,B[0],['h_verde','h_osc'],VF,.6,.45,.105)
        g.pop()
    hs=['h_verde','h_osc','h_verde']; enredadera(g,14,[PIL[0],PIL[1]],hs,['f_fucsia','f_fucsia','f_coral'],15,.95,.115)
    # piscinas en los balcones
    piscina(g,-3.75,-1.55,-.06,5.76,3.3,1.22,('g_nar','g_blanco')); piscina(g,3.75,-1.55,-.06,5.76,3.3,1.22,('g_azul','g_blanco')); piscina(g,0,-1.15,-.06,11.07,2.5,1.1,('g_rosa','g_blanco'))
    for x in(-5.2,-2.3,2.3,5.2):
        L_=Vector((x,0,5.5)); g.exx('piedra2',[(0,5.1),(-1.5,5.62),(-1.5,5.74),(0,5.74)],x-.10,x+.10)
    g.box('piedra2',-1.3,1.3,-1.2,0,10.98,11.07)
    flotador(g,(-4.55,-1.15,6.98),.34,('g_rojo','g_blanco'),.35); flotador(g,(4.5,-1.2,6.98),.34,('g_ama','g_blanco'),.3); g.ball('g_rojo',(2.75,-1.2,7.08),.2,16)
    sombrilla(g,(-1.35,-.5,5.74),1.05,('t_ama','t_blanco'),2.45,-.08); sombrilla(g,(5.75,-.35,16),1.15,('t_rojo','t_blanco'),2.5,.1); sombrilla(g,(-2.0,-.35,16),1.15,('t_turq','t_blanco'),2.5,-.1)
    toalla(g,1.35,-.87,6.80,.8,.95,('t_turq','t_blanco')); toalla(g,-4.4,-.49,12.03,.75,.9,('t_nar','t_crema')); toalla(g,3.4,-.49,12.03,.7,.85,('t_rosa','t_blanco')); toalla(g,4.35,-.49,12.03,.6,.7,('t_azul','t_blanco')); toalla(g,.2,-.66,17.0,.8,.9,('t_ama','t_blanco'))
    g.push(CASAS[2][1]); piscina(g,-2.4,-1.5,-.06,5.76,4.2,1.25,('g_turq','g_blanco')); sombrilla(g,(4.3,-.5,5.74),1.1,('t_nar','t_blanco'),2.5); toalla(g,2.2,-.87,6.8,.8,.9,('t_rojo','t_blanco')); piscina(g,3.7,-1.2,-.06,11.07,2.5,1.1,('g_ama','g_blanco')); toalla(g,-3.7,-.49,12.03,.8,.9,('t_turq','t_blanco'))
    for x,m in((-4.5,('t_rosa','t_blanco')),(0,('t_ama','t_blanco')),(4.0,('t_turq','t_blanco'))): sombrilla(g,(x,1.2,21.9),1.5,m,2.6,.06)
    g.pop(); g.push(CASAS[3][1]); piscina(g,-3.6,-1.5,-.06,5.76,3.6,1.25,('g_rosa','g_blanco')); sombrilla(g,(1.8,-.5,5.74),1.1,('t_azul','t_blanco'),2.5); piscina(g,5.4,-1.2,-.06,11.07,2.4,1.1,('g_nar','g_blanco')); g.pop()
    g.push(CASAS[5][1]); piscina(g,3.7,-1.5,-.06,5.76,3.0,1.25,('g_verde','g_blanco')); sombrilla(g,(0.5,-.5,5.74),1.1,('t_rojo','t_blanco'),2.5); g.pop()
    arboles(g,['h_verde','h_osc','h_verde','h_claro'],dens=1.35,s=.30,copa=1.2)
    for x,y,z,sx,m,ro in((-3.1,-.75,5.85,'f','t_rojo',-15),(3.2,-.75,5.72,'m','t_azul',20),(4.4,-.7,5.82,'f','t_ama',-25),(.35,-.62,11.06,'f','t_rosa',10),(12.1,-.75,5.1,'m','t_rojo',15),(10.7,-.75,5.22,'f','t_verde',-10)): GENTE.append(dict(sexo=sx,ropa=(m,m),pos=(x,y,z+.27),rot=ro,pose='agua',mangas=.075,pernera=.44))
    # helados y terraza
    x,y=5.35,-2.3; g.box('t_blanco',x-.95,x+.95,y-.42,y+.42,.35,1.12); g.box('t_rosa',x-.96,x+.96,y-.43,y+.43,.35,.55); g.box('acero',x-1.0,x+1.0,y-.47,y+.47,1.12,1.17); TEXTOS.append(('HELADOS',(x,y-.435,.83),.34,'t_rosa','n'))
    for s in(-1,1): g.push(T(x+s*.6,y-.45,.32)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('t_negro',[(.24,-.03),(.31,-.03),(.31,.03),(.24,.03),(.24,-.03)],(0,0,0),24); g.pop()
    for i,m in enumerate(('g_rosa','tarta','g_verde','t_mar','g_ama')): g.ball(m,(x-.66+i*.33,y,1.22),.15,12)
    sombrilla(g,(x,y+.25,.9),1.35,('t_rosa','t_blanco'),1.9,0)
    for x in(-2.5,2.5): palmera(g,(x,-1.25,0))
    maceton(g,(-5.7,-1.3,0),VF,('h_verde','h_osc'),.95); sombrilla(g,(-4.4,-2.5,0),1.35,('t_ama','t_blanco'),2.5,.05); tumbona(g,(-5.2,-2.5,0),28,'t_turq'); tumbona(g,(-3.7,-2.5,0),20,'t_nar')
def palmera(g,c,h=2.6):
    x,y,z=c; g.lathe('mimbre',[(0,0),(.3,0),(.38,.5),(.36,.55),(0,.5)],c,20); g.tube('corteza',[(x,y,.5),(x+.04,y,1.3),(x,y,h-.3)],[.09,.075,.06],9)
    for i in range(17):
        a=i*2.4; l=RT.uniform(.95,1.25); up=RT.uniform(.25,.95); pr=None
        for k in range(10):
            t=k/9; p=Vector((x+l*t*math.cos(a),y+l*t*math.sin(a),h-.3+up*math.sin(t*2.5)*.8-.55*t*t)); 
            if pr:
                d=(p-pr); sd=Vector((-math.sin(a),math.cos(a),-.25))
                for s in(-1,1): ww=.30*math.sin(min(1,t+.12)*3.0)+.04; g.add('h_verde' if i%2 else 'h_osc',[tuple(pr),tuple(p),tuple(p+sd*s*ww*(1 if s>0 else 1)+d*.8-Vector((0,0,.08+(.0 if s<0 else sd.z*0))))],[(0,1,2)])
            pr=p
def otono(g):
    HO=['h_nar','h_ama','h_mar','h_gra','h_nar']; FO=['f_coral','f_ama','h_gra']
    for n,Mx,w,b in CASAS:
        if n=='C': continue
        g.push(Mx)
        for x0,x1,y,z,h in balcones(w,b):
            m=max(1,round((x1-x0)/2.3)); X=[x0+(x1-x0)*i/m for i in range(m+1)]; de=1. if n in('front','lado') else .55
            for a,c in zip(X,X[1:]):
                t=A7.uniform(0,1,int((c-a)*230*de)); P=np.stack([a+(c-a)*t,y-.13+A7.normal(0,.07,len(t)),z+h-.05-.42*(1-(2*t-1)**2)+A7.normal(0,.085,len(t))],1); mezcla(g,HO,P,.22); 
                for p in P[:int((c-a)*7*de)]: g.ball(RT.choice(['g_rojo','calabaza','g_ama']),(p[0],p[1]-.13,p[2]),RT.uniform(.045,.075),10)
            if n=='front':
                for x in X: L.bow(g,(x,y-.28,z+h),.32,'t_nar')
                for x in(x0+.4,x1-.4)+((0.5,) if y<-.5 else ()): calabaza(g,(x,y+.33,z),.30)
        if n=='front': enredadera(g,w,PIL[:2],['h_gra','h_nar','h_gra','h_mar'],['h_ama'],18,.95,.05)
        g.pop()
    Q=np.array([(-1.35,-.36,z) for z in np.arange(.1,4.2,.045)]+[(1.35,-.36,z) for z in np.arange(.1,4.2,.045)]+[(x,-.56,4.42) for x in np.arange(-1.4,1.4,.035)]); Q=np.repeat(Q,9,0)+A7.normal(0,.10,(len(Q)*9,3)); mezcla(g,HO,Q,.20)
    for p in Q[::55]: g.ball(RT.choice(['g_rojo','calabaza','g_ama']),(p[0],p[1]-.12,p[2]),.06,10)
    L.bow(g,(0,-.8,4.45),.46,'t_nar'); arboles(g,HO,dens=.62,s=.29,copa=1.05)
    for x,y,r in((-2.4,-1.3,.52),(-3.1,-1.15,.36),(-2.75,-1.85,.30),(2.4,-1.3,.46),(2.95,-1.6,.32),(-5.6,-1.2,.42),(-5.05,-1.45,.28),(3.4,-1.15,.40)): calabaza(g,(x,y,0),r)
    suelo(g,HO,9000,.21,(-24,45,-4.15,-.25),(-2.6,1.3)); suelo(g,HO,6500,.21,(-30,45,-22,-4.4)); suelo(g,HO,2600,.21,(-19,-7.4,.3,40))
    for cx,cy in((9.9,-2.7),(19.8,-2.7),(-22.3,-2.8),(-6.2,-3.3)): P=np.stack([cx+A7.normal(0,.75,900),cy+A7.normal(0,.45,900),np.zeros(900)],1); P[:,2]=.02+.42*np.exp(-((P[:,0]-cx)**2/.7+(P[:,1]-cy)**2/.25))*A7.uniform(.2,1,900); mezcla(g,HO,P,.22,sesgo=(0,-.3,1),caos=.5)
    # puesto de castañas
    x,y=5.6,-2.35; puesto(g,x,y,2.1,('t_mar','t_crema'),'CASTAÑAS','t_mar'); g.lathe('t_negro',[(0,0),(.36,0),(.38,.34),(.40,.36),(.40,.42),(.33,.42),(.33,.36),(0,.36)],(x-.45,y-.05,.92),24); g.lathe('brasa',[(.385,.10),(.385,.14)],(x-.45,y-.05,.92),12); g.tube('t_negro',[(x-.78,y+.32,.95),(x-.78,y+.32,2.95)],.055,10); g.lathe('t_negro',[(.0,.14),(.12,.0),(.05,.0)],(x-.78,y+.32,2.98),12)
    for i in range(90): a=RT.uniform(0,6.28); r=.31*math.sqrt(RT.random()); g.push(T(x-.45+r*math.cos(a),y-.05+r*math.sin(a),1.34+.07*(1-r/.31)+RT.uniform(0,.03))@S(1,1,.8)); g.ball('t_mar' if i%5 else 't_crema',(0,0,0),.052,8); g.pop()
    for i in range(4):   # cucuruchos
        c=(x+.18+i*.2,y-.28,.92); g.lathe('papel',[(.02,0),(.085,.25),(.075,.25)],c,10); [g.ball('t_mar',(c[0]+RT.uniform(-.045,.045),c[1]+RT.uniform(-.045,.045),1.17+RT.uniform(0,.05)),.042,8) for _ in range(7)]
    g.lathe('mimbre',[(0,0),(.24,0),(.31,.3),(.29,.3),(0,.2)],(x+.55,y+.15,.92),18); [g.ball('t_mar',(x+.55+RT.uniform(-.2,.2),y+.15+RT.uniform(-.2,.2),1.18+RT.uniform(0,.06)),.05,8) for _ in range(45)]
    GENTE.append(dict(sexo='f',ropa=('t_verde','t_mar'),pos=(x+.12,y+.95,0),rot=0,falda=True,pose='tiende'))
def nochevieja(g):
    TX=('g_ama','g_blanco','g_ama','g_azul')
    nevera(g,5.45,-1.0,'nevera_v','bot_ambar','CERVEZA','t_crema'); nevera(g,6.5,-1.0,'nevera_b','bot_te','TÉ FRÍO','t_ama'); 
    barbacoa(g,5.9,-5.6); mesa(g,2.6,-5.35,2.9,'t_rojo'); mesa(g,-5.2,-5.35,2.6,'t_azul')
    for a,b,c in(((-8.3,-3.4,4.75),(-5.6,-1.0,5.65),.25),((5.6,-1.0,5.65),(7.35,-3.4,4.75),.2),((-8.3,-3.4,4.75),(7.35,-3.4,4.75),1.0),((7.35,-3.4,4.75),(24.8,-3.4,4.8),1.1),((-18.3,-3.4,4.75),(-8.3,-3.4,4.75),.9),((-6.8,-.9,20.2),(6.8,-.9,20.2),.9),((-18.3,-3.2,9.5),(-7.2,-.6,10.4),1.3)): bombillas(g,a,b,c)
    banderines(g,(-6.8,-1.05,15.0),(6.8,-1.05,15.0),.7,TX,.42)
    g.box('t_azul',-3.2,3.2,-1.38,-1.34,5.78,6.64); TEXTOS.append(('¡Feliz Año Nuevo!',(0,-1.40,6.21),.76,'letra','i'))
    for x in(-5.2,5.2): racimo(g,['g_ama','g_blanco','g_azul'],(x,-1.05,6.8),8,.26,.6)
    n=3000; x=A7.uniform(-16,24,n); y=np.clip(A7.normal(-7,3.6,n),-16,-.4); P=np.stack([x,y,np.where((y<-4.35)&(y>-14.2),-.10,.05)+A7.uniform(0,.05,n)],1); mezcla(g,['t_rojo','t_ama','t_azul','t_rosa','t_turq'],P,.10,sesgo=(0,0,1),caos=.3)
    GENTE.append(dict(sexo='m',ropa=('t_blanco','t_azul'),pos=(5.9,-4.75,-.15),rot=0,pose='tiende',delantal=True))
def decora(g,tema):
    globals()[tema](g)
    if tema!='nochevieja' and TARDE[0]:   # guirnaldas de bombillas de farola a farola, al caer el sol
        for a,b,c in(((-8.3,-3.4,4.75),(7.35,-3.4,4.75),.9),((7.35,-3.4,4.75),(24.8,-3.4,4.8),1.1),((-18.3,-3.4,4.75),(-8.3,-3.4,4.75),.9)): bombillas(g,a,b,c)
