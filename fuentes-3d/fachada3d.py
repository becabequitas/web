from lib import *
def railing(g,x0,x1,y,z,h=1.05,mat='hierro',orn=True,ret=None):
    """barandilla de forja; ret = profundidad de los retornos laterales"""
    g.box(mat,x0,x1,y-.025,y+.025,z+h-.05,z+h); g.box(mat,x0,x1,y-.015,y+.015,z+.08,z+.12); g.box(mat,x0,x1,y-.012,y+.012,z+h-.2,z+h-.175)
    n=max(1,round((x1-x0)/.95)); w=(x1-x0)/n
    for i in range(n+1): x=x0+i*w; g.box(mat,x-.022,x+.022,y-.022,y+.022,z,z+h+.03); 
    for i in range(n):
        a=x0+i*w; c=a+w/2
        k=max(3,round(w/.115))
        for j in range(1,k): x=a+j*w/k; g.box(mat,x-.009,x+.009,y-.009,y+.009,z+.1,z+h-.18)
        for j in range(k): x=a+(j+.5)*w/k; g.tube(mat,[(x+.042*math.cos(t),y,z+h-.115+.05*math.sin(t)) for t in [i_*6.283/10 for i_ in range(10)]],.007,4,True)
        if orn:   # volutas
            for s_ in(-1,1):
                pts=[(c+s_*(.02+.15*(1-t)*math.cos(t*7.5)+.17),y-.02,z+.42+.2*(1-t)*math.sin(t*7.5)) for t in [i_/22 for i_ in range(20)]]; g.tube(mat,pts,.013,5)
                pts=[(c+s_*.17*math.sin(t*3.14),y-.02,z+.13+.62*t) for t in [i_/12 for i_ in range(13)]]; g.tube(mat,pts,.013,5)
            g.ball(mat,(c,y-.025,z+.45),.035,8)
    if ret:
        for x in(x0,x1): 
            g.box(mat,x-.025,x+.025,y,y+ret,z+h-.05,z+h); g.box(mat,x-.015,x+.015,y,y+ret,z+.08,z+.12)
            for j in range(1,int(ret/.12)): g.box(mat,x-.009,x+.009,y+j*.12-.009,y+j*.12+.009,z+.1,z+h-.05)
def console(g,x,y,z,w=.26,p=.6,h=.7,mat='piedra'):
    """ménsula en S bajo un balcón (cuelga desde z hacia abajo)"""
    pr=[(0,z),( -p,z),(-p,z-.12*h)]
    for i in range(1,11):
        t=i/10; pr.append((-p*(1-t)**1.0*(.86+.18*math.sin(t*9))-.07*(1-t)-.05,z-.12*h-.88*h*t))
    pr.append((0,z-h)); g.exx(mat,[(y+a,b) for a,b in pr],x-w/2,x+w/2)
    g.exx(mat,[(y+a*1.06-.01,b) for a,b in pr[1:9]]+[(y,z-.5*h)],x-w/6,x+w/6)
    g.push(T(x-w/2-.01,y-p*.72,z-.27*h)@Matrix.Rotation(math.pi/2,4,'Y')); g.lathe(mat,[(.0,0),(.1,0),(.1,w+.02),(0,w+.02)],(0,0,0),12); g.pop()
def molding(g,x0,x1,z,prof,mat='piedra',ret=0):
    """moldura: perfil [(saliente,z)] ; con retornos en los extremos"""
    g.exx(mat,[(.02,z+prof[0][1])]+[(-p,z+q) for p,q in prof]+[(.02,z+prof[-1][1])],x0,x1)
CORN=[(.05,0),(.08,.06),(.08,.14),(.2,.2),(.26,.3),(.5,.34),(.56,.36),(.56,.5),(.62,.53),(.7,.62),(.72,.7),(0,.76)]
CORN2=[(.04,0),(.06,.05),(.14,.08),(.2,.16),(.34,.19),(.34,.28),(.4,.32),(.42,.38),(0,.42)]
BAND=[(.03,0),(.07,.03),(.07,.12),(.11,.16),(.11,.2),(0,.23)]
def arch(cx,hw,zs,rise,n=12):  # puntos del arco de izquierda a derecha
    r=(hw*hw+rise*rise)/(2*rise); zc=zs+rise-r; a0=math.asin(min(1,hw/r))
    return [(cx+r*math.sin(-a0+2*a0*i/n),zc+r*math.cos(-a0+2*a0*i/n)) for i in range(n+1)]
def wallband(g,mat,x0,x1,z0,z1,ops,t=.5):
    """paño de muro con huecos ops=[(ox0,ox1,oz0,oz1,flecha)]"""
    if not ops: g.box(mat,x0,x1,0,t,z0,z1); return
    ops=sorted(ops); lo=min(o[2] for o in ops); hi=max(o[3] for o in ops)
    x=x0
    for a,b,c,d,rs in ops:
        g.box(mat,x,a,0,t,z0,z1); g.box(mat,a,b,0,t,z0,c); g.box(mat,a,b,0,t,d,z1)
        if rs:
            A=arch((a+b)/2,(b-a)/2,d-rs,rs)
            g.exy(mat,[(a,d)]+A[:7]+[((a+b)/2,d)],0,t); g.exy(mat,[((a+b)/2,d)]+A[6:]+[(b,d)],0,t)
        x=b
    g.box(mat,x,x1,0,t,z0,z1)
def rustic(g,mat,x0,x1,z0,z1,ops,course=.42,pr=.055,gap=.05):
    n=round((z1-z0)/course); c=(z1-z0)/n
    for i in range(n):
        a,b=z0+i*c+gap/2,z0+(i+1)*c-gap/2; segs=[(x0,x1)]
        for ox0,ox1,oz0,oz1,rs in ops:
            if b<oz0-.02 or a>oz1+.24: continue
            m=.2; ns_=[]
            for p,q in segs:
                if ox0-m>p: ns_.append((p,min(q,ox0-m)))
                if ox1+m<q: ns_.append((max(p,ox1+m),q))
                if ox0-m>=q or ox1+m<=p: ns_=[s_ for s_ in ns_ if s_!=(p,min(q,ox0-m)) and s_!=(max(p,ox1+m),q)]+[(p,q)]
            segs=ns_
        for p,q in segs: g.exx(mat,[(0.01,a-.02),(-pr,a),(-pr,b),(0.01,b+.02)],p,q)
def window(g,x0,x1,z0,z1,name=None,rs=0,y=.26,lit=False,det=True,curt=True,arc=False,rows=3,mirror=False,ancho=True):
    fr='madera_b'; w=x1-x0; cx=(x0+x1)/2; f=.07
    g.box(fr,x0,x0+f,y-.03,y+.06,z0,z1); g.box(fr,x1-f,x1,y-.03,y+.06,z0,z1); g.box(fr,x0,x1,y-.03,y+.06,z0,z0+.1)
    g.box(fr,x0,x1,y-.03,y+.06,z1-f,z1) if not rs else g.exy(fr,arch(cx,w/2,z1-rs,rs)+[(p[0]*.93+cx*.07,p[1]-.09) for p in reversed(arch(cx,w/2,z1-rs,rs))],y-.03,y+.06)
    g.box(fr,cx-.055,cx+.055,y-.05,y+.05,z0,z1-.02); g.box(fr,cx-.018,cx+.018,y-.075,y,z0+.1,z1-.1)
    for s_ in(0,1):
        a,b=(x0+f,cx-.05) if s_==0 else (cx+.05,x1-f)
        g.box(fr,a,a+.045,y-.02,y+.04,z0+.1,z1-.05); g.box(fr,b-.045,b,y-.02,y+.04,z0+.1,z1-.05)
        for k in range(1,rows): zz=z0+.1+(z1-z0-.15)*k/rows; g.box(fr,a,b,y-.02,y+.035,zz-.022,zz+.022)
    gl='vidrio'
    if rs: g.exy(gl,arch(cx,w/2-.02,z1-rs,rs-.01)+[(x1-.02,z0+.05),(x0+.02,z0+.05)],y+.01,y+.016)
    else: g.box(gl,x0+.03,x1-.03,y+.01,y+.016,z0+.05,z1-.03)
    if det:
        # habitación
        d=2.8 if ancho else 1.9; mr=.8 if ancho else .06; rm='cuarto_luz' if lit else 'cuarto'
        a,b=x0-mr,x1+mr; Z0=z0-.05; Z1=z1+(.35 if ancho else .04); yb=.5
        for (vs,fc) in [ ([(a,yb+d,Z0),(b,yb+d,Z0),(b,yb+d,Z1),(a,yb+d,Z1)],(0,1,2,3)), ([(a,yb,Z0),(a,yb+d,Z0),(a,yb+d,Z1),(a,yb,Z1)],(0,1,2,3)), ([(b,yb+d,Z0),(b,yb,Z0),(b,yb,Z1),(b,yb+d,Z1)],(0,1,2,3)), ([(a,yb,Z1),(a,yb+d,Z1),(b,yb+d,Z1),(b,yb,Z1)],(0,1,2,3)) ]: g.add(rm,vs,[fc])
        g.add('parquet',[(a,yb,Z0),(b,yb,Z0),(b,yb+d,Z0),(a,yb+d,Z0)],[(0,1,2,3)])
        if curt:
            for s_ in(0,1):
                p,q=(x0-.1,x0+w*.27) if s_==0 else (x1-w*.27,x1+.1); n=26; vs=[];fs=[]
                for i in range(n+1):
                    u=i/n; xx=p+(q-p)*u; yy=y+.2+.05*math.sin(u*28)
                    pinch=(1-u if s_==0 else u)
                    for zz,k in((z0+.02,.0),(z0+(z1-z0)*.35,.55),(z1-.02,0)): vs.append((xx+(k*.18*(-1 if s_==0 else 1)*(1-pinch)),yy,zz))
                for i in range(n):
                    for k in(0,1): c=i*3+k; fs.append((c,c+3,c+4,c+1))
                g.add('cortina_l' if lit else 'cortina',vs,fs)
        if lit:   # bombilla colgada
            lx,ly,lz=cx+.0,1.25,z1-1.05
            g.tube('hierro',[(lx,ly,Z1),(lx,ly,lz+.16)],.012,5); g.ball('bombilla',(lx,ly,lz),.11,12); g.lathe('laton',[(.03,.22),(.05,.1),(.045,.08)],(lx,ly,lz),10)
            LAMP.append(tuple(g.M@Vector((lx,ly-.05,lz-.18))))
LAMP=[]
def surround(g,x0,x1,z0,z1,kind=1,mat='piedra2'):
    w=.2
    for a,b in((x0-w,x0),(x1,x1+w)): g.box(mat,a,b,-.07,.02,z0,z1+w); g.box(mat,a+.05,b-.05,-.1,.02,z0,z1+w*.8)
    g.box(mat,x0-w,x1+w,-.07,.02,z1,z1+w); g.box(mat,x0-w+.05,x1+w-.05,-.1,.02,z1+.05,z1+w-.05)
    if kind==1:   # entablamento con ménsulas, friso de guirnalda
        cx=(x0+x1)/2
        molding(g,x0-.42,x1+.42,z1+.72,CORN2,mat)
        g.box(mat,x0-.25,x1+.25,-.04,.02,z1+.2,z1+.74)
        for s_ in(-1,1): console(g,cx+s_*((x1-x0)/2+.17),-.02,z1+.74,.22,.24,.78,mat)
        for i in range(-9,10): # guirnalda de piedra en relieve
            t=i/9; g.ball(mat,(cx+t*(x1-x0)*.42,-.06,z1+.56-.17*(1-t*t)+.03*math.sin(i*2)),.052+.028*(1-abs(t)),8)
        for s_ in(-1,1): g.ball(mat,(cx+s_*(x1-x0)*.44,-.06,z1+.58),.09,10)
        g.lathe(mat,[(0,-.0),(.13,0),(.15,.04),(0,.12)],(0,0,0),4) if False else g.ball(mat,(cx,-.07,z1+.4),.13,12)
    if kind==2:   # dintel plano con clave
        molding(g,x0-.34,x1+.34,z1+.34,BAND,mat); cx=(x0+x1)/2; g.exy(mat,[(cx-.11,z1),(cx+.11,z1),(cx+.17,z1+.36),(cx-.17,z1+.36)],-.17,0)
    if kind==3:
        molding(g,x0-.42,x1+.42,z1+.32,CORN2,mat); g.box(mat,x0-.3,x1+.3,-.05,.02,z1+.2,z1+.34)
def dormer(g,cx,z,w=1.45,h=2.35,lit=False,det=True,mat='piedra',name=None):
    x0,x1=cx-w/2,cx+w/2; y=.12
    g.push(T(0,y,0))
    for a,b in((x0-.42,x0),(x1,x1+.42)): g.box(mat,a,b,0,2.4,z-.05,z+h+.1); g.box(mat,a+.1,b-.1,-.05,.02,z+.15,z+h-.05)
    g.box(mat,x0,x1,0,2.4,z+h,z+h+.1); g.box(mat,x0-.42,x1+.42,-.06,.3,z-.12,z+.06)
    molding(g,x0-.6,x1+.6,z+h+.1,CORN2,mat)
    zt=z+h+.5; a=w/2+.62; ap=1.0
    g.exy(mat,[(cx-a+.12,zt),(cx+a-.12,zt),(cx,zt+ap-.1)],0,2.3)
    for s_ in(-1,1): g.exy(mat,[(cx+s_*a,zt-.02),(cx+s_*a,zt+.12),(cx,zt+ap+.12),(cx,zt+ap-.06)] ,-.38,2.3)
    g.push(T(cx,0,zt+.36)@Matrix.Rotation(math.pi/2,4,'X')); g.lathe(mat,[(.0,.05),(.15,.05),(.17,.13),(.24,.13),(.27,.0)],(0,0,0),20); g.pop()
    # nieve sobre el frontón
    for s_ in(-1,1):
        vs=[];fs=[];n=14
        for i in range(n+1):
            t=i/n; x=cx+s_*a*(1.04-t*1.04); zz=zt+.12+ap*t
            hh=.10*(.8+.5*ns(x*2.1,z,s_))
            for (yy,k) in((-.42,.0),(-.40,.75),(-.2,1),(.6,1),(2.2,.8)): vs.append((x,yy,zz+hh*k-.01))
        for i in range(n):
            for k in range(4): q=i*5+k; fs.append((q,q+5,q+6,q+1))
        g.add('nieve',vs,fs)
    window(g,x0,x1,z+.06,z+h,name,lit=lit,det=det,y=.18,rows=3,ancho=False)
    g.pop()
def chimney(g,x0,x1,y0,y1,z0,z1,mat='piedra'):
    g.box(mat,x0,x1,y0,y1,z0,z1); g.box(mat,x0-.08,x1+.08,y0-.08,y1+.08,z1-.3,z1-.18); g.box(mat,x0-.12,x1+.12,y0-.12,y1+.12,z1-.1,z1+.04)
    snow(g,x0-.12,x1+.12,y0-.12,y1+.12,z1+.04,.14)
    n=max(2,int((y1-y0)/.55))
    for i in range(n): g.lathe('barro',[(.16,0),(.13,.1),(.12,.5),(.15,.55),(.15,.6),(.1,.6),(.1,.3)],((x0+x1)/2,y0+(i+.5)*(y1-y0)/n,z1+.03),14)
def roof(g,w,z,depth,hip_l=True,hip_r=True,h1=3.8,h2=.8,run=1.7,huecos=()):
    """mansarda: faldón empinado de pizarra + cubierta baja de zinc con nieve"""
    a=-w/2;b=w/2; al=a+(.35 if hip_l else 0); bl=b-(.35 if hip_r else 0); at=a+(run if hip_l else 0); bt=b-(run if hip_r else 0); y0=.35;y1=run; zt=z+h1
    if not huecos: g.add('pizarra',[(al,y0,z),(bl,y0,z),(bt,y1,zt),(at,y1,zt)],[(0,1,2,3)])
    else:   # faldón abierto tras las buhardillas, para que dentro haya habitación
        zc=z+2.75; yc=y0+(y1-y0)*(zc-z)/h1; hh=[(c-.8,c+.8) for c in huecos]; ab=[al]+[q for p in hh for q in p]+[bl]; ar=[at]+[q for p in hh for q in p]+[bt]
        for i in range(0,len(ab),2): g.add('pizarra',[(ab[i],y0,z),(ab[i+1],y0,z),(ar[i+1],y1,zt),(ar[i],y1,zt)],[(0,1,2,3)])
        for p,q in hh: g.add('pizarra',[(p,yc,zc),(q,yc,zc),(q,y1,zt),(p,y1,zt)],[(0,1,2,3)])
    if hip_l: g.add('pizarra',[(al,depth-.3,z),(al,y0,z),(at,y1,zt),(at,depth-run,zt)],[(0,1,2,3)])
    if hip_r: g.add('pizarra',[(bl,y0,z),(bl,depth-.3,z),(bt,depth-run,zt),(bt,y1,zt)],[(0,1,2,3)])
    ym=(y1+depth-run)/2
    for on,x in((hip_l,a+.02),(hip_r,b-.02)):
        if not on: g.add('pB2',[(x,y0,z),(x,y1,zt),(x,ym,zt+h2),(x,depth-run,zt),(x,depth-.3,z)],[(0,1,2,3,4)])
    g.add('zinc_n',[(at-.1,y1-.12,zt+.02),(bt+.1,y1-.12,zt+.02),(bt-(1 if hip_r else 0),ym,zt+h2),(at+(1 if hip_l else 0),ym,zt+h2),(at-.1,depth-run,zt+.02),(bt+.1,depth-run,zt+.02)],[(0,1,2,3),(4,3,2,5),(0,3,4),(1,5,2)])
    g.box('zinc',at-.12,bt+.12,y1-.18,y1+.1,zt-.1,zt+.06); snow(g,at-.1,bt+.1,y1-.18,y1+.5,zt+.06,.17)
def facade(g,w=14,bays=(-3.8,0,3.8),ww=1.6,front=True,lit=(),det=True,mat='piedra',mat2='piedra2',dorm=True,shop=None,ids=False,snowq=1,rail=True,ends=True):
    a,b=-w/2,w/2; H=ww/2
    E=lambda k: ids and k in lit
    # --- planta baja ---
    ops=[]
    if front and len(bays)==3 and not shop:
        ops=[(bays[0]-.87,bays[0]+.87,1.15,4.48,.62),(-.92,.92,.12,3.95,0),(bays[2]-.87,bays[2]+.87,1.15,4.48,.62)]
    elif shop: ops=[(a+.9,b-.9,.1,3.7,0)]
    else: ops=[(x-.87,x+.87,1.15,4.48,.62) for x in bays]
    wallband(g,mat,a,b,0,5.35,ops); rustic(g,mat,a,b,1.0,5.0,ops)
    if not shop:
        ed=[a]+[q for o in ops for q in (o[0],o[1])]+[b]
        for i in range(0,len(ed),2): g.exx(mat,[(0.01,0),(-.14,0),(-.14,.8),(-.08,.9),(-.08,.98),(0.01,1.02)],ed[i]+(0 if i==0 else (.2 if ops[i//2-1][2]<.5 else -.001)),ed[i+1]-(0 if i==len(ed)-2 else (.2 if ops[i//2][2]<.5 else -.001)))
    if front and not shop:
        # portal
        for s_ in(-1,1): g.box(mat2,s_*.92-(.24 if s_<0 else 0),s_*.92+(.24 if s_>0 else 0),-.2,.3,0,4.05); g.box(mat2,s_*1.04-.07,s_*1.04+.07,-.25,-.1,.5,3.85)
        g.box(mat2,-1.16,1.16,-.2,.3,3.95,4.2); molding(g,-1.4,1.4,4.2,CORN2,mat2)
        g.box('placa',-1.05,1.05,-.1,.0,4.68,5.18); g.box('laton',-1.09,1.09,-.085,-.0,4.64,5.22)
        door(g,lit='pu' in lit); g.box(mat2,-1.5,1.5,-.55,.3,0,.12); g.box(mat2,-1.75,1.75,-.95,-.5,0,.0601)
        for s_ in(-1,1): farol(g,(s_*1.85,-.1,3.0))
    if shop: escaparate(g,a+.9,b-.9,shop)
    else:
        for i,o in enumerate(ops):
            if o[2]<.5: continue
            k='e1' if i==0 else 'e2'
            n=11; A=arch((o[0]+o[1])/2,.87,o[3]-.62,.62,n); A2=arch((o[0]+o[1])/2,.87+.2,o[3]-.62,.80,n)
            for j in range(n): 
                q=.012; g.exy(mat2,[(A[j][0]+q,A[j][1]),(A2[j][0]+q,A2[j][1]),(A2[j+1][0]-q,A2[j+1][1]),(A[j+1][0]-q,A[j+1][1])],-.09,.02)
            for x,y_ in((o[0]-.2,o[0]),(o[1],o[1]+.2)): g.box(mat2,x,y_,-.09,.02,1.15,o[3]-.62)
            g.box(mat2,o[0]-.28,o[1]+.28,-.2,.3,1.0,1.15); snow(g,o[0]-.28,o[1]+.28,-.2,.02,1.15,.07)
            g.box(mat2,o[0]-.05,o[1]+.05,-.17,0,.25,.75); g.box(mat,o[0]+.05,o[1]-.05,-.19,0,.33,.67)
            window(g,o[0],o[1],1.15,o[3],k,rs=.62,lit=E(k),det=det,rows=3)
            for j in range(1,0): pass
    # --- balcón corrido 1ª planta ---
    bx0,bx1=bays[0]-1.75,bays[-1]+1.75
    molding(g,a,b,5.15,BAND,mat); 
    g.exx(mat2,[(0,5.42),(-.8,5.46),(-.86,5.52),(-.86,5.6),(-.95,5.64),(-.95,5.72),(0,5.74)],bx0-.1,bx1+.1)
    cs=[x+s_*1.12 for x in bays for s_ in(-1,1)]
    for x in cs: console(g,x,0,5.46,.26,.72,.95,mat2)
    g.box(mat,a,b,0,.5,5.35,5.75)
    rng=[(x-H,x+H,5.76,9.8,0) for x in bays]; wallband(g,mat,a,b,5.75,10.75,rng)
    for i,x in enumerate(bays): k='p1'+'abcd'[i]; surround(g,x-H,x+H,5.76,9.8,1,mat2); window(g,x-H,x+H,5.76,9.8,k,lit=E(k),det=det,rows=3)
    if rail: railing(g,bx0,bx1,-.85,5.74,1.05,ret=.85)
    snow(g,bx0-.1,bx1+.1,-.95,-.1,5.74,.17*snowq,ov=.05,step=.15); 
    # --- 2ª planta ---
    wallband(g,mat,a,b,10.75,15.2,[(x-H,x+H,11.08,14.6,0) for x in bays])
    for i,x in enumerate(bays):
        k='p2'+'abcd'[i]; surround(g,x-H,x+H,11.08,14.6,2,mat2); window(g,x-H,x+H,11.08,14.6,k,lit=E(k),det=det,rows=3)
        g.exx(mat2,[(0,10.7),(-.4,10.78),(-.44,10.86),(-.52,10.9),(-.52,11.02),(0,11.06)],x-1.38,x+1.38)
        if rail: railing(g,x-1.28,x+1.28,-.45,11.05,.98,ret=.45)
        snow(g,x-1.38,x+1.38,-.52,-.05,11.05,.16*snowq,ov=.05)
    # --- cornisa balcón 3ª ---
    molding(g,a-.0,b+.0,15.2,CORN,mat2)
    n=int(w/.34)
    for i in range(n): x=a+(i+.5)*w/n; g.box(mat2,x-.07,x+.07,-.22,0,15.22,15.4)
    wallband(g,mat,a,b,15.2,20.5,[(x-H,x+H,15.98,19.6,0) for x in bays])
    for i,x in enumerate(bays): k='p3'+'abcd'[i]; surround(g,x-H,x+H,15.98,19.6,3,mat2); window(g,x-H,x+H,15.98,19.6,k,lit=E(k),det=det,rows=3)
    if rail: railing(g,a+.35,b-.35,-.62,15.96,1.05,orn=False)
    snow(g,a,b,-.72,-.02,15.95,.22*snowq,ov=.06); icicles(g,a,b,-.7,15.82,1.6,.3)
    # pilastras acanaladas en las esquinas (3ª y 2ª)
    if ends:
        for s_ in(-1,1):
            x=s_*(w/2-.55)
            for z0,z1 in((5.8,10.4),(10.9,15.0),(16,19.9)):
                m=int((z1-z0)/.42)
                for j in range(m): zz=z0+j*(z1-z0)/m; g.exx(mat,[(0.01,zz),(-.07,zz+.025),(-.07,zz+(z1-z0)/m-.03),(0.01,zz+(z1-z0)/m-.005)],x-.45,x+.45)
                molding(g,x-.52,x+.52,z1,BAND,mat2)
    # --- cornisa superior ---
    molding(g,a,b,20.45,CORN,mat2); n=int(w/.42)
    for i in range(n): x=a+(i+.5)*w/n; g.exx(mat2,[(0,20.62),(-.42,20.76),(-.42,20.64),(-.12,20.5)],x-.07,x+.07)
    snow(g,a,b,-.72,.35,21.2,.30*snowq,ov=.07); icicles(g,a,b,-.7,21.06,2.4,.42)
    g.box('zinc',a,b,-.66,-.6,21.0,21.22)
    if dorm:
        for i,x in enumerate(bays): dormer(g,x,21.35,lit=E('b'+'123 '[i]),det=det,mat=mat2,name='b'+'1234'[i])
def door(g,lit=False):
    y=.22
    for s_ in(-1,1):
        x0,x1=(-.92,-.01) if s_<0 else (.01,.92)
        g.box('puerta',x0,x1,y,y+.08,.12,.95); g.box('puerta',x0,x0+.14,y,y+.08,.95,3.95); g.box('puerta',x1-.14,x1,y,y+.08,.95,3.95); g.box('puerta',x0,x1,y,y+.08,3.3,3.45); g.box('puerta',x0,x1,y,y+.08,3.83,3.95)
        for z0,z1 in((.22,.85),): g.box('puerta',x0+.12,x1-.12,y-.035,y,z0,z1); g.box('puerta',x0+.19,x1-.19,y-.055,y,z0+.07,z1-.07)
        g.box('puerta',x0+.1,x1-.1,y-.03,y+.02,1.0,1.12)
        g.box('vidrio',x0+.14,x1-.14,y+.03,y+.036,1.12,3.3); g.box('vidrio',x0+.14,x1-.14,y+.03,y+.036,3.45,3.83)
        for k in range(1,4): xx=x0+.14+(x1-x0-.28)*k/4; g.box('hierro',xx-.01,xx+.01,y+.0,y+.02,1.12,3.3)
        for zz in(1.7,2.7): g.tube('hierro',[((x0+x1)/2+.17*math.cos(t),y+.01,zz+.17*math.sin(t)) for t in [i*6.283/16 for i in range(16)]],.012,5,True)
        g.tube('laton',[(s_*.09,y-.02,1.5),(s_*.09,y-.09,1.55),(s_*.09,y-.09,2.05),(s_*.09,y-.02,2.1)],.018,8)
    # vestíbulo iluminado
    a,b,Z0,Z1,Y0,Y1=-1.3,1.3,.12,4.1,.5,4
    g.add('cuarto_luz' if lit else 'cuarto',[(a,Y1,Z0),(b,Y1,Z0),(b,Y1,Z1),(a,Y1,Z1),(a,Y0,Z0),(b,Y0,Z0),(b,Y0,Z1),(a,Y0,Z1)],[(0,1,2,3),(4,0,3,7),(1,5,6,2),(7,3,2,6),(4,5,1,0)])
    if lit: g.ball('bombilla',(0,1.3,3.2),.13,12); LAMP.append(tuple(g.M@Vector((0,1.2,2.9))))
def farol(g,c):
    x,y,z=c
    g.tube('hierro',[(x,y+.1,z-.35),(x,y-.1,z-.42),(x,y-.28,z-.3),(x,y-.28,z-.1)],.022,6); g.box('hierro',x-.05,x+.05,y+.04,y+.1,z-.55,z+.1)
    g.push(T(x,y-.28,z)); 
    for i in range(6): a=i*math.pi/3; b_=a+math.pi/3; g.tube('hierro',[(.1*math.cos(a),.1*math.sin(a),-.08),(.16*math.cos(a),.16*math.sin(a),.3)],.01,4)
    g.lathe('cristal_farol',[(.09,-.07),(.15,.29)],(0,0,0),6); g.lathe('hierro',[(.0,-.14),(.06,-.1),(.11,-.08),(.1,-.06)],(0,0,0),6); g.lathe('hierro',[(.2,.29),(.19,.32),(.07,.44),(.05,.5),(.02,.52),(.02,.58),(0,.6)],(0,0,0),6)
    g.ball('luz_farol',(0,0,.08),.055,10); g.lathe('nieve',[(.19,.325),(.13,.4),(.075,.45),(0,.47)],(0,0,0),10); g.pop(); FAROL.append(tuple(g.M@Vector((x,y-.28,z+.08))))
FAROL=[]
def escaparate(g,x0,x1,sh):
    col=sh; m='tienda_'+col; n=4; w=(x1-x0)
    g.box(m,x0,x1,-.12,.3,.1,.6); g.box(m,x0-.1,x1+.1,-.18,.3,3.7,4.5); molding(g,x0-.2,x1+.2,4.5,CORN2,m); g.box('laton',x0+w*.3,x1-w*.3,-.2,-.17,4.0,4.2)
    for i in range(n+1): x=x0+w*i/n; g.box(m,x-.13,x+.13,-.16,.3,.1,3.7)
    g.box('vidrio2',x0,x1,.1,.106,.6,3.7); g.box('madera_b',x0,x1,.06,.13,2.95,3.02)
    g.add('cuarto_tienda',[(x0,3,.1),(x1,3,.1),(x1,3,3.8),(x0,3,3.8),(x0,.3,.1),(x1,.3,.1),(x1,.3,3.8),(x0,.3,3.8)],[(0,1,2,3),(4,0,3,7),(1,5,6,2),(7,3,2,6),(4,5,1,0)])
    for i in range(14): xx=R.uniform(x0+.4,x1-.4); g.box(R.choice(['regalo1','regalo2','regalo3','laton','madera']),xx-.2,xx+.2,R.uniform(.5,1.2),R.uniform(1.3,2),.6,R.uniform(.9,2.0))
    # toldo
    vs=[];fs=[];k=int(w/.32); tm=('toldo_'+col+'a','toldo_'+col+'b')
    for i in range(k):
        a=x0-.1+(w+.2)*i/k; b=x0-.1+(w+.2)*(i+1)/k
        g.add(tm[i%2],[(a,-.18,3.95),(b,-.18,3.95),(b,-1.55,3.05),(a,-1.55,3.05),(a,-1.56,2.82),(b,-1.56,2.82)],[(0,1,2,3),(3,2,5,4)])
    g.push(T(0,0,0)); vs=[];fs=[]
    for i in range(41):
        x=x0-.1+(w+.2)*i/40
        for j in range(7):
            t=j/6; vs.append((x,-.2-1.36*t,3.97-.9*t+.09*(.6+.7*ns(x*.9,t*2,x0))*(.25 if j in(0,6) else 1)))
    for i in range(40):
        for j in range(6): q=i*7+j; fs.append((q,q+7,q+8,q+1))
    g.add('nieve',vs,fs); g.pop()
    TIENDA.append((tuple(g.M@Vector(((x0+x1)/2,1.2,3.3))),w))
    garland(g,swag(x0,(x0+x1)/2,-.24,4.45,.35)+swag((x0+x1)/2,x1,-.24,4.45,.35)[1:],.11,200,14,1)
TIENDA=[]
