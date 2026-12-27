from lib import *
def sgnpow(v,p): return math.copysign(abs(v)**p,v)
def coche(g,color):
    """utilitario pequeño de diseño propio, 3,5 m de largo (eje x), frente hacia -x"""
    pt='pint_'+color; L=1.76
    def ws(x): return .77*(1-abs(x/ (L+.02))**6)**.28          # semiancho
    def belt(x):                                                # altura de la línea de cintura / capó
        if x<-.75: t=(x+L)/(L-.75); return .60+.23*max(0,t)**.45
        return .86+.02*math.sin((x+.75)*1.2)-(.0 if x<1.35 else .10*((x-1.35)/.41)**2)
    def bot(x): return .20+.10*abs(x/L)**5
    nx=230;ny=60; vs=[];fs=[]
    xs=[-L+2*L*(.5-.5*math.cos(math.pi*i/nx)) for i in range(nx+1)]
    for x in xs:
        w=max(.02,ws(x)); zt=belt(x); zb=bot(x); zm=(zt+zb)/2; hz=(zt-zb)/2
        for j in range(ny*2):
            a=2*math.pi*j/(ny*2); c=sgnpow(math.cos(a),.42); s_=sgnpow(math.sin(a),.5)
            bul=1+.035*math.exp(-((zm+hz*s_-.55)/.14)**2)-.05*max(0,s_)**3
            for wx in(-1.13,1.12): bul+=.035*math.exp(-((x-wx)/.34)**2)*(1 if s_<.4 else .4)
            vs.append((x,w*c*bul,zm+hz*s_))
    m=ny*2
    keep=[]
    for i in range(nx):
        for j in range(m):
            f=(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j); cx=sum(vs[k][0] for k in f)/4; cz=sum(vs[k][2] for k in f)/4; cy=sum(vs[k][1] for k in f)/4
            if any(math.hypot(cx-wx,cz-.30)<.345 for wx in(-1.13,1.12)) and abs(cy)>.4: continue
            keep.append(f)
    
    for e,sg in((0,-1),(nx,1)):   # morro y zaga cerrados con curva suave
        base=[vs[e*m+j] for j in range(m)]; prev=[e*m+j for j in range(m)]; zc=.52
        for sc_,dx in((.95,.03),(.85,.055),(.6,.075),(.3,.083),(.0,.085)):
            st=len(vs); vs+=[(p[0]+sg*dx,p[1]*sc_,zc+(p[2]-zc)*sc_) for p in base]
            for j in range(m): f=(prev[j],prev[(j+1)%m],st+(j+1)%m,st+j); keep.append(f if sg>0 else f[::-1])
            prev=[st+j for j in range(m)]; g.add(pt,vs,keep)
    # techo y cristales
    def gh(u):  # u 0..1 de delante a atrás: x, z del perfil superior
        P=[(-.80,.84),(-.42,1.24),(-.12,1.38),(.35,1.42),(.85,1.40),(1.22,1.28),(1.50,.86)]
        t=u*(len(P)-1); i=min(len(P)-2,int(t)); f=t-i
        p0,p1,p2,p3=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        cr=lambda a,b,c,d:.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
        return cr(p0[0],p1[0],p2[0],p3[0]),cr(p0[1],p1[1],p2[1],p3[1])
    nu=190;nv=96; V=[]
    for i in range(nu+1):
        x,z=gh(i/nu); zb=.80; h=z-zb
        for j in range(nv+1):
            v=j/nv*2-1; a=v*math.pi/2; c=sgnpow(math.sin(a),.62); s_=max(0,math.cos(a))**.48
            zz=zb+h*s_; w=.735-.17*((zz-.8)/.62)**1.3; V.append((x,w*c,zz))
    G={};
    def mat(i,j):
        x=(V[i*(nv+1)+j][0]+V[(i+1)*(nv+1)+j][0])/2; y=(V[i*(nv+1)+j][1]+V[i*(nv+1)+j+1][1])/2; z=(V[i*(nv+1)+j][2]+V[(i+1)*(nv+1)+j+1][2])/2
        u=i/nu
        if abs(y)<.53 and .025<u<.27 and z>.87: return 'luna'
        if abs(y)<.5 and u>.835 and z>.93 and z<1.3: return 'luna'
        if abs(y)>.56 and .90<z<1.29:
            fa=-.62+(z-.88)*.95; fb=1.40-(z-.88)*.62
            if fa<x<fb and not(.38<x<.46): return 'luna'
        return pt
    for i in range(nu):
        for j in range(nv): q=i*(nv+1)+j; G.setdefault(mat(i,j),[]).append((q,q+nv+1,q+nv+2,q+1))
    for k,f in G.items(): g.add(k,V,f)
    # junquillos cromados y juntas de puerta
    for s_ in(-1,1):
        g.tube('cromo',[(x,s_*(ws(x)*1.0+.012),.80) for x in np.linspace(-1.5,1.55,30)],.012,5)
        for x in(-.52,.42): g.tube('plastico',[(x+.03*math.sin(z*3),s_*(.775+.018*math.exp(-((z-.55)/.14)**2)),z) for z in np.linspace(.27,.84,8)],.006,4)
        g.tube('cromo',[(.22,s_*.80,.74),(.24,s_*.825,.745),(.34,s_*.825,.745),(.36,s_*.80,.74)],.013,6)
        g.ball('cromo',(-.55,s_*.88,.93),.062,10); g.tube('cromo',[(-.55,s_*.74,.87),(-.55,s_*.87,.92)],.012,5)
        # faros horizontales y pilotos (diseño propio)
        g.push(T(-1.775,s_*.47,.565)@RZ(-s_*12)); g.box('cromo',-.03,.05,-.16,.16,-.075,.075); g.box('faro',-.045,.05,-.14,.14,-.057,.057); g.pop()
        g.push(T(1.74,s_*.58,.60)@RZ(s_*12)); g.box('cromo',-.05,.022,-.08,.08,-.13,.13); g.box('piloto',-.05,.034,-.062,.062,-.11,.11); g.pop()
    for e,sg in((-1.77,-1),(1.77,1)):
        g.tube('cromo',[(e+sg*(.05-.17*abs(y/.74)**3),y,.36) for y in np.linspace(-.76,.76,24)],.045,8)
        g.box('matricula',e+sg*.09-.01,e+sg*.09+.01,-.24,.24,.31,.41)
    g.box('plastico',-1.86,-1.80,-.26,.26,.45,.64)
    for k in range(5): g.box('cromo',-1.868,-1.80,-.25,.25,.47+k*.036,.478+k*.036)
    for s_ in(-1,1):
        for wx in(-1.13,1.12): g.tube(pt,[(wx+.35*math.cos(a),s_*(ws(wx)*1.045),.30+.35*math.sin(a)) for a in np.linspace(-.25,math.pi+.25,24)],.022,8)
    for wx in(-1.13,1.12):
        for s_ in(-1,1):
            g.push(T(wx,s_*.60,.29)@Matrix.Rotation(-s_*math.pi/2,4,'X'))
            g.lathe('goma',[(.18,-.08),(.27,-.08),(.29,-.05),(.29,.05),(.27,.085),(.19,.09)],(0,0,0),28); g.lathe('llanta',[(.19,.085),(.175,.05),(.12,.04),(.07,.075),(0,.08)],(0,0,0),28)
            for k in range(8): a=k*math.pi/4; g.ball('plastico',(.135*math.cos(a),.135*math.sin(a),.045),.018,6)
            g.pop(); g.push(T(wx,s_*.45,.30)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe('plastico',[(0,0),(.35,0),(.35,.1)],(0,0,0),24) ; g.pop()
    # nieve en techo, capó y maletero
    def cap(u0,u1,ny,h,wm):
        a=[];f=[];n=26
        for i in range(n+1):
            u=u0+(u1-u0)*i/n; x,z=gh(u)
            for j in range(ny+1):
                v=j/ny*2-1; e=(1-abs(v)**5)**.5*min(1,min(i,n-i)/2.5)**.5
                a.append((x,v*wm,z-.02-.09*abs(v)**4+h*e*(.8+.5*ns(x*2.2+SD,v*2)+.2*ns(x*7,v*7,SD))))
        for i in range(n):
            for j in range(ny): q=i*(ny+1)+j; f.append((q,q+ny+1,q+ny+2,q+1))
        g.add('nieve',a,f)
    SD=R.random()*50; cap(.30,.80,14,.11,.55)
    a=[];f=[]
    for i in range(17):
        x=-1.60+.80*i/16
        for j in range(15):
            v=j/14*2-1; e=(1-abs(v)**5)**.5*min(1,min(i,16-i)/2)**.5; a.append((x,v*ws(x)*.86,belt(x)-.035-.05*abs(v)**4+.09*e*(.8+.6*ns(x*3+SD,v*2))))
    for i in range(16):
        for j in range(14): q=i*15+j; f.append((q,q+15,q+16,q+1))
    g.add('nieve',a,f)
