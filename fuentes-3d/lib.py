import bpy, math, random, numpy as np
from mathutils import Matrix, Vector, noise
R=random.Random(5)
class Geo:
    """acumula geometría por material"""
    def __init__(s): s.d={}; s.M=Matrix(); s.st=[]
    def push(s,m): s.st.append(s.M.copy()); s.M=s.M@m
    def pop(s): s.M=s.st.pop()
    def add(s,mat,vs,fs):
        V,F=s.d.setdefault(mat,([],[])); n=len(V); M=s.M
        flip=M.determinant()<0
        V.extend([tuple(M@Vector(v)) for v in vs])
        F.extend([tuple(n+i for i in (reversed(f) if flip else f)) for f in fs])
    def box(s,m,x0,x1,y0,y1,z0,z1):
        if x1<=x0 or y1<=y0 or z1<=z0: return
        s.add(m,[(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],
          [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    def exx(s,m,prof,x0,x1):   # perfil (y,z) a lo largo de x
        n=len(prof); vs=[(x0,y,z) for y,z in prof]+[(x1,y,z) for y,z in prof]
        s.add(m,vs,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
    def exy(s,m,poly,y0,y1):   # polígono (x,z) extruido en y
        n=len(poly); vs=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly]
        s.add(m,vs,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
    def lathe(s,m,prof,c=(0,0,0),n=16):
        vs=[];fs=[];k=len(prof)
        for i in range(n):
            a=2*math.pi*i/n
            for r,z in prof: vs.append((c[0]+r*math.cos(a),c[1]+r*math.sin(a),c[2]+z))
        for i in range(n):
            j=(i+1)%n
            for q in range(k-1): fs.append((i*k+q,j*k+q,j*k+q+1,i*k+q+1))
        s.add(m,vs,fs)
    def ball(s,m,c,r,n=8):
        s.lathe(m,[(max(1e-4,r*math.sin(math.pi*i/(n//2+1))),-r*math.cos(math.pi*i/(n//2+1))) for i in range(n//2+2)],c,n)
    def tube(s,m,pts,r,n=6,closed=False,flat=1.0):
        P=[Vector(p) for p in pts]; k=len(P); vs=[];fs=[]
        rr=r if hasattr(r,'__len__') else [r]*k
        for i,p in enumerate(P):
            t=(P[(i+1)%k]-P[i-1]) if closed else (P[min(k-1,i+1)]-P[max(0,i-1)])
            if t.length<1e-9: t=Vector((0,0,1))
            t.normalize(); u=t.cross(Vector((0,0,1)))
            if u.length<.05: u=t.cross(Vector((0,1,0)))
            u.normalize(); v=t.cross(u)
            for j in range(n):
                a=2*math.pi*j/n; vs.append(tuple(p+u*(rr[i]*math.cos(a))+v*(rr[i]*flat*math.sin(a))))
        for i in range(k if closed else k-1):
            q=(i+1)%k
            for j in range(n): fs.append((i*n+j,i*n+(j+1)%n,q*n+(j+1)%n,q*n+j))
        s.add(m,vs,fs)
    def build(s,mats,smooth=()):
        out=[]
        for m,(V,F) in s.d.items():
            me=bpy.data.meshes.new(m); me.from_pydata(V,[],F); me.materials.append(mats[m])
            if m in smooth or m.split('.')[0] in smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
            me.update(); o=bpy.data.objects.new(m,me); bpy.context.scene.collection.objects.link(o); out.append(o)
        return out
def T(x=0,y=0,z=0): return Matrix.Translation((x,y,z))
def RZ(a): return Matrix.Rotation(math.radians(a),4,'Z')
def S(x,y,z): return Matrix.Diagonal((x,y,z,1))
def ns(x,y=0,z=0): return noise.noise(Vector((x,y,z)))

# ---------------- nieve ----------------
def snow(g,x0,x1,y0,y1,z,h=.12,ov=.03,step=.13,cut=0.0,mat='nieve'):
    """capa de nieve acumulada sobre un rectángulo horizontal"""
    x0-=ov;x1+=ov;y0-=ov;y1+=ov
    nx=max(3,int((x1-x0)/step)); ny=max(4,min(40,int((y1-y0)/min(step,(y1-y0)/4)))) ; sd=R.random()*99
    P=g.M@Vector((x0,y0,z)); vs=[];fs=[]
    for i in range(nx+1):
        for j in range(ny+1):
            u=i/nx; v=j/ny; x=x0+(x1-x0)*u; y=y0+(y1-y0)*v
            e=min(1,min(u,1-u)*(x1-x0)/.09)*min(1,min(v,1-v)*(y1-y0)/.09); e=max(0,e)**.45
            n=.72+.55*ns(x*.55+sd,y*.6,P.z)+.28*ns(x*2.3+sd,y*2.6,1.7)
            hh=h*max(.05,n-cut)*e
            wob=.02*ns(x*3+sd,5) if j in(0,ny) else 0
            vs.append((x,y+wob,z-.015*(1-e)+hh))
    for i in range(nx):
        for j in range(ny):
            a=i*(ny+1)+j; fs.append((a,a+ny+1,a+ny+2,a+1))
    g.add(mat,vs,fs)
def mound(g,cx,cy,rx,ry,h,z=0,n=22):
    sd=R.random()*50; vs=[(cx,cy,z+h*(1+.3*ns(sd)))];fs=[]
    rings=9
    for k in range(1,rings+1):
        for i in range(n):
            a=2*math.pi*i/n; q=k/rings; w=1+.25*ns(math.cos(a)*1.5+sd,math.sin(a)*1.5)
            hh=h*(1-q*q)**1.3*(1+.5*ns(cx+math.cos(a)*q*2.2+sd,math.sin(a)*q*2.2,3))+.03*ns(a*4+sd,q*6)*(1-q)
            vs.append((cx+rx*w*q*math.cos(a),cy+ry*w*q*math.sin(a),z+max(-.02,hh)-(.03 if k==rings else 0)))
    for i in range(n): fs.append((0,1+i,1+(i+1)%n))
    for k in range(rings-1):
        for i in range(n): a=1+k*n; fs.append((a+i,a+n+i,a+n+(i+1)%n,a+(i+1)%n))
    g.add('nieve',vs,fs)
def icicles(g,x0,x1,y,z,dens=2.2,L=.35):
    x=x0
    while x<x1:
        x+=R.expovariate(dens)
        if x>x1 or ns(x*.7,z)<-.1: continue
        l=L*R.uniform(.25,1); g.lathe('hielo',[(.022,0),(.013,-l*.5),(.001,-l)],(x,y,z),5)

# ---------------- abeto ----------------
def needles(g,p,d,n,L=.075,rad=.03,mat='abeto'):
    V,F=[],[]
    d=Vector(d).normalized()
    for _ in range(n):
        w=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))); w=(w-d*w.dot(d)); 
        if w.length<1e-3: continue
        w.normalize(); q=Vector(p)+w*rad*R.random(); t=(w*.9+d*R.uniform(.1,.9)).normalized()*L*R.uniform(.6,1.2)
        s_=t.cross(d); s_.normalize(); s_*=.007
        k=len(V); V+= [tuple(q-s_),tuple(q+s_),tuple(q+t)]; F.append((k,k+1,k+2))
    g.add(mat+('' if R.random()<.6 else '2'),V,F)
LUCES=[]
def garland(g,pts,rad=.14,dens=520,lights=11,balls=2.6,snowy=.25):
    P=[Vector(p) for p in pts]
    for a,b in zip(P,P[1:]):
        L=(b-a).length; d=(b-a); st=max(1,int(L/.04))
        for i in range(st):
            p=a+d*(i/st); needles(g,p,d,max(2,int(dens*L/st)),L=rad*.8,rad=rad*.55)
            if R.random()<snowy*.5: g.ball('nieve',p+Vector((R.uniform(-.05,.05),R.uniform(-.06,.02),rad*.75)),R.uniform(.02,.05),6)
        for _ in range(int(L*lights+R.random())):
            t=R.random(); th=R.uniform(0,6.28); q=a+d*t+Vector((0,math.cos(th)*rad*.95-.02,math.sin(th)*rad*.95)); g.ball('luz',q,.017,6)
        for _ in range(int(L*balls+R.random())):
            q=a+d*R.random()+Vector((0,-rad*.75,R.uniform(-.09,.03))); g.ball(R.choice(['bola_r','bola_r','bola_o']),q,R.uniform(.035,.055),12)
def swag(x0,x1,y,z,sag,n=14): return [(x0+(x1-x0)*i/n,y,z-sag*(1-(2*i/n-1)**2)) for i in range(n+1)]
def bow(g,c,s=.28,mat='lazo'):
    """lazo de raso: dos lazadas con volumen y pliegues, nudo y colas"""
    x,y,z=c; s*=.92
    for k in(-1,1):
        n=16;m=18; vs=[];fs=[]
        for i in range(n+1):
            t=i/n; hh=s*(.10+.40*math.sin(min(1,t*1.12)*math.pi*.62)); dp=s*.30*math.sin(math.pi*min(1,t*.96+.04))**.7+.01
            for j in range(m):
                a=2*math.pi*j/m; pl=1+.10*math.cos(a*7)*(1-t*.55)
                vs.append((x+k*s*(.07+.92*t-.05*math.cos(a)**2*t),y-.05-dp*math.cos(a)*pl*.8,z+s*.16*math.sin(t*2.4)+hh*math.sin(a)*pl))
        for i in range(n):
            for j in range(m): fs.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
        cc=len(vs); vs.append((x+k*s*.90,y-.05,z+s*.1)); fs+=[(n*m+j,n*m+(j+1)%m,cc) for j in range(m)]
        g.add(mat,vs,fs)
        vs=[];fs=[]; n=12; w=s*.17
        for i in range(n+1):
            t=i/n; cx=x+k*s*(.05+.52*t+.05*math.sin(t*7)); cz=z-s*(.08+1.25*t); yy=y-.06-.045*math.sin(t*8+k)
            ww=w*(.55+.75*t); e=.0
            for q in(-1,-.33,.33,1): vs.append((cx+q*ww,yy-.02*math.cos(q*3),cz-(s*.14*(1-abs(q)*2) if i==n and False else 0)+(s*.12*(1-abs(q)) if i==n else 0)))
        for i in range(n):
            for q in range(3): p=i*4+q; fs.append((p,p+1,p+5,p+4))
        g.add(mat,vs,fs)
    g.push(T(x,y-.10,z)@S(1,.8,1.25)); g.ball(mat,(0,0,0),s*.17,12); g.pop()
def bank(g,x0,x1,y,w,h,z=-.02,ax='x'):
    """cordón de nieve apartada, continuo e irregular"""
    n=max(4,int((x1-x0)/.14)); m=12; vs=[];fs=[]; sd=R.random()*90
    for i in range(n+1):
        x=x0+(x1-x0)*i/n; H=h*max(.12,.75+.75*ns(x*.33+sd)+.35*ns(x*1.1+sd,3)); W=w*(.8+.5*ns(x*.4+sd,7)); c=y+.25*w*ns(x*.5+sd,11); en=min(1,min(i,n-i)/4)**.5
        for j in range(m+1):
            v=j/m*2-1; hh=H*en*(1-v*v)**.8*(1+.45*ns(x*2.6+sd,v*2.2)+.25*ns(x*7,v*5,sd)); p=(x,c+v*W*(1+.15*ns(x*3,v*2,sd)),z-.03+max(0,hh)); vs.append(p if ax=='x' else (p[1],p[0],p[2]))
    for i in range(n):
        for j in range(m): q=i*(m+1)+j; f=(q,q+m+1,q+m+2,q+1); fs.append(f if ax=='x' else f[::-1])
    g.add('nieve',vs,fs)
def ribbon(g,pts,w,mat):
    vs=[];fs=[]
    for p in pts: vs+=[(p[0],p[1]-w*.32,p[2]-w*.05),(p[0],p[1]+w*.32,p[2]+w*.05)]
    # cinta ancha vista de frente: añade grosor en z
    vs=[]; 
    for i,p in enumerate(pts):
        q=pts[min(i+1,len(pts)-1)]; o=pts[max(i-1,0)]; dx=q[0]-o[0]; dz=q[2]-o[2]; l=math.hypot(dx,dz) or 1
        nx,nz=-dz/l*w/2,dx/l*w/2; vs+=[(p[0]-nx,p[1]-.02,p[2]-nz),(p[0]+nx,p[1]+.02,p[2]+nz)]
    for i in range(len(pts)-1): a=i*2; fs.append((a,a+1,a+3,a+2))
    g.add(mat,vs,fs)
def firtree(g,c,h=2.6,r=.95,pot=True,dens=1.0,star=True,snowy=.5,lights=170):
    x,y,z=c; z0=z+(.55 if pot else .15)
    if pot:
        g.lathe('maceta',[(.0,0),(.3,0),(.36,.5),(.4,.52),(.4,.6),(.34,.6),(.32,.5),(0,.5)],(x,y,z),24)
        bow(g,(x,y-.37,z+.36),.2)
    g.tube('corteza',[(x,y,z0-.1),(x,y,z0+h*.95)],[.05,.01],8)
    nb=int(260*dens)
    for i in range(nb):
        t=(i+.5)/nb; t=1-(1-t)**1.35 if False else t**1.15; zz=z0+.05+t*h*.95; L=r*(1-t)**.85*R.uniform(.82,1.08)+.05; a=i*2.39996+R.uniform(-.2,.2)
        dr=Vector((math.cos(a),math.sin(a),0)); n=max(3,int(L/.07)); prev=None
        for k in range(n+1):
            q=k/n; p=Vector((x,y,zz))+dr*L*q+Vector((0,0,-.22*L*math.sin(q*2.2)+.02*q))
            if prev: 
                needles(g,p,(p-prev),int(13*dens)+3,L=.085,rad=.02)
                if q>.35 and R.random()<.5*dens:
                    sd=Vector((-dr.y,dr.x,0))*R.choice((-1,1))*.13+dr*.08; needles(g,p+sd*.6,sd,int(10*dens)+2,L=.075,rad=.02)
                if R.random()<snowy*.33 and q>.4: g.ball('nieve',p+Vector((0,0,.035)),R.uniform(.03,.06),6)
            prev=p
    for i in range(lights):
        t=(i/lights); zz=z0+.05+t*h*.93; a=i*.62; L=r*(1-t)**.85*.97+.06; g.ball('luz',(x+math.cos(a)*L,y+math.sin(a)*L,zz-.12*L),.016,6)
    for i in range(int(46*h/2.6)):
        t=R.random()**1.3; zz=z0+.05+t*h*.85; a=R.uniform(0,6.28); L=r*(1-t)**.85*.92+.05; g.ball(R.choice(['bola_r','bola_o','bola_o','bola_r','bola_b']),(x+math.cos(a)*L,y+math.sin(a)*L,zz-.16*L),R.uniform(.035,.055),12)
    if star:
        ps=[]; 
        for i in range(10): a=math.pi/2+i*math.pi/5; q=.16 if i%2==0 else .065; ps.append((x+q*math.cos(a),z0+h+.05+q*math.sin(a)))
        g.exy('estrella',ps,y-.02,y+.02)
def gift(g,c,sx,sy,sz,rot,mat,rb='lazo'):
    g.push(T(*c)@RZ(rot)); w=.05*max(1,sx/.45)
    g.box(mat,-sx/2,sx/2,-sy/2,sy/2,0,sz); g.box(mat,-sx/2-.012,sx/2+.012,-sy/2-.012,sy/2+.012,sz*.8,sz+.012)
    g.box(rb,-w/2,w/2,-sy/2-.018,sy/2+.018,-.001,sz+.018); g.box(rb,-sx/2-.018,sx/2+.018,-w/2,w/2,-.001,sz+.018)
    for a in range(0,360,60):
        g.push(T(0,0,sz+.02)@RZ(a)); L=.13*max(.8,sx/.45)
        ribbon(g,[(L*math.sin(t)*1.0*(0.2+.8*math.sin(t/1)),0,L*.75*math.sin(t*2)*.5+L*.5*math.sin(t)) for t in [math.pi*i/8 for i in range(9)]],.05,rb)
        g.pop()
    snow(g,-sx/2,sx/2,-sy/2,sy/2,sz+.012,.035,.0,.07,cut=.35)
    g.pop()

# ---------------- árbol de invierno ----------------
def tree(g,c,h=9,seed=1,lights=False):
    rr=random.Random(seed)
    def br(p,d,L,r,lv):
        n=6; pts=[p];rs=[r];q=Vector(p);dd=Vector(d)
        for i in range(n):
            dd=(dd+Vector((rr.gauss(0,.13),rr.gauss(0,.13),rr.gauss(0,.08)+(.06 if lv else 0)))).normalized(); q=q+dd*L/n; pts.append(q.copy()); rs.append(r*(1-.45*(i+1)/n))
        g.tube('corteza',pts,rs,10 if lv<2 else 5)
        if lv>=1:   # nieve sobre la rama
            up=[Vector(a)+Vector((0,0,b*.75)) for a,b in zip(pts,rs)]; g.tube('nieve',up,[b*.72 for b in rs],5)
        if lights and lv<=2:
            for i in range(int(L*(26 if lv==0 else 13))):
                t=rr.random()*n; k=min(n-1,int(t)); a=rr.uniform(0,6.28); pp=pts[k].lerp(pts[k+1],t-k) if hasattr(pts[k],'lerp') else Vector(pts[k]); rad=rs[k]+.015
                g.ball('luz',pp+Vector((math.cos(a)*rad,math.sin(a)*rad,0)),.015,5)
        if lv<5:
            m=[4,3,3,3,2][lv]
            for i in range(m):
                k=n if i==0 else rr.randint(max(2,n-3),n); a=rr.uniform(0,6.28) if lv else i*6.28/m+rr.uniform(-.3,.3); sp=rr.uniform(.45,.85)
                dn=(dd+Vector((math.cos(a)*sp,math.sin(a)*sp,rr.uniform(.0,.35)))).normalized()
                br(pts[k],dn,L*rr.uniform(.62,.8) if lv else L*rr.uniform(.55,.7),rs[k]*.68,lv+1)
    br(Vector(c),(0,0,1),h*.33,.15*h/9,0)
