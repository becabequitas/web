import numpy as np,cv2
rng=np.random.default_rng(4); W,H=2000,1100
def fbm(sx,sy,o=7,seed=0):
    r=np.random.default_rng(seed); out=np.zeros((H,W),np.float32); a=1;t=0
    for i in range(o):
        n=r.random((max(2,int(sy*2**i)),max(2,int(sx*2**i)))).astype(np.float32); out+=a*cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC); t+=a; a*=.53
    return out/t
y=np.linspace(0,1,H,dtype=np.float32)[:,None]; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def grad(st): 
    c=np.zeros((H,1,3),np.float32)
    for k in range(3): c[:,0,k]=np.interp(y[:,0],[s[0] for s in st],[s[1][k] for s in st])
    return np.repeat(c,W,1)/255
f=fbm(5,7,8,1); f2=fbm(3,6,8,2); lit=np.clip((f-cv2.GaussianBlur(np.roll(f,(14,-10),(0,1)),(0,0),6))*5+.5,0,1)
def comp(g,cov,cl,sh,dens): 
    d=ss(cov,cov+.16,f)*dens; c=np.array(sh,np.float32)/255*(1-lit[...,None])+np.array(cl,np.float32)/255*lit[...,None]; return g*(1-d[...,None])+c*d[...,None]
D=comp(grad([(0,(92,143,204)),(.5,(158,193,228)),(1,(226,234,240))]),.50,(255,250,243),(176,190,210),.88)
T=comp(grad([(0,(44,46,98)),(.35,(108,78,128)),(.62,(222,122,102)),(.8,(250,176,120)),(1,(255,208,160))]),.50,(255,170,130),(92,66,112),.85)
N=grad([(0,(4,6,28)),(.6,(12,18,58)),(1,(34,40,86))]); st=np.zeros((H,W),np.float32)
for _ in range(900): X,Y=rng.integers(0,W),int(rng.random()**1.4*H*.9); cv2.circle(st,(X,Y),0 if rng.random()<.85 else 1,float(rng.random()**2.5),-1)
N=N+cv2.GaussianBlur(st,(0,0),.6)[...,None]*np.array([1,1,1.05]); N=comp(N,.55,(62,68,112),(18,22,56),.6)
for n,i in(('dia',D),('tarde',T),('noche',N)):
    i=np.clip(i+rng.normal(0,.006,(H,W,1)),0,1); cv2.imwrite(f'cielo-{n}.png',(i[...,::-1]*255).astype(np.uint8))
o=np.concatenate([cv2.resize(cv2.imread(f'cielo-{n}.png'),(660,363)) for n in('dia','tarde','noche')],1); cv2.imwrite('cielos.png',o)
