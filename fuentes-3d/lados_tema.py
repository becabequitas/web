# Temporadas en pantallas anchas: une los recortes de escena.py (tema=… ex=1.6 w=1700 "b=.6,.10,.70625,.31;0,0,.1955,1;.8045,0,1,1" → T_{tema}_{momento}_0/1/2.png)
# con la calle ya publicada: cierra el tejado, funde las uniones y guarda lado-{tema}-{momento}-i/d.webp.  uso: lados_tema.py tema momento
import sys,cv2,numpy as np,post
from PIL import Image
tm,t=sys.argv[1:3]; O=post.O; n=O+f'calle-{tm}-{t}-m.webp'; c=np.array(Image.open(n).convert('RGBA'))[...,[2,1,0,3]].astype(np.float32); h,w=c.shape[:2]; W=round(w*1.6); o0=(W-w)//2
P,I,D=[post.acaba(cv2.imread(f'T_{tm}_{t}_{k}.png',cv2.IMREAD_UNCHANGED),t,False).astype(np.float32) for k in range(3)]; print(c.shape,P.shape,I.shape,D.shape)
pm=lambda x:np.dstack([x[...,:3]*x[...,3:]/255,x[...,3:]]); c,P,I,D=map(pm,(c,P,I,D)); T=np.zeros((h,W,4),np.float32); T[:,o0:o0+w]=c
def pon(q,x,y,m): z=T[y:y+q.shape[0],x:x+q.shape[1]]; q=q[:z.shape[0],:z.shape[1]]; m=m[:z.shape[0]] if m.shape[0]>1 else m; z[:]=z*(1-m)+q*m
g=lambda n:np.clip(np.arange(n)/14.,0,1)
ph,pw=P.shape[:2]; pon(P,round(.6*W),round(.10*h),(np.minimum(g(ph),g(ph)[::-1])[:,None]*np.minimum(g(pw),g(pw)[::-1])[None])[...,None])
if I.shape[0]<h: I=np.pad(I,((0,h-I.shape[0]),(0,0),(0,0)),'edge'); D=np.pad(D,((0,h-D.shape[0]),(0,0),(0,0)),'edge')
n1=I.shape[1]; m=np.clip((n1-1-np.arange(n1))/(n1-o0-3.),0,1)[None,:,None]; m[:,:o0]=1; pon(I,0,0,m)
n2=D.shape[1]; x=W-n2; m=np.clip(np.arange(n2)/(o0+w-x-3.),0,1)[None,:,None]; m[:,o0+w-x:]=1; pon(D,x,0,m)
a=T[...,3:]; T[...,:3]=np.where(a>.5,T[...,:3]*255/np.maximum(a,.5),0); o=Image.fromarray((T.clip(0,255)+.5).clip(0,255).astype(np.uint8)[...,[2,1,0,3]]); o.save('Y.png')
s=round(8*w/2600); [o.crop(b).save(O+f'lado-{tm}-{t}-{k}.webp','WEBP',quality=78,method=5,alpha_quality=78) for k,b in(('i',(0,0,o0+s,h)),('d',(W-o0-s,0,W,h)))]
o.crop((o0,0,o0+w,h)).save(n,'WEBP',quality=82,method=5,alpha_quality=80)
