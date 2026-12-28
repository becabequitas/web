# Une los lados y el arreglo del tejado con el render central: X_{F|N}_{t}.png de 4160 px (central en 780..3380)
import cv2,numpy as np,sys
nav,t=sys.argv[1:3]; c=cv2.imread(f"{'F' if nav=='1' else 'N'}_{t}.png",cv2.IMREAD_UNCHANGED).astype(np.float32); h,w=c.shape[:2]; W=round(w*1.6); o0=(W-w)//2
P,I,D=[cv2.imread(f'L_{nav}_{t}_{k}.png',cv2.IMREAD_UNCHANGED).astype(np.float32) for k in range(3)]; print(c.shape,P.shape,I.shape,D.shape)
pm=lambda x:np.dstack([x[...,:3]*x[...,3:]/255,x[...,3:]]); c,P,I,D=map(pm,(c,P,I,D))
T=np.zeros((h,W,4),np.float32); T[:,o0:o0+w]=c
def pon(q,x,y,m): z=T[y:y+q.shape[0],x:x+q.shape[1]]; z[:]=z*(1-m)+q[:z.shape[0],:z.shape[1]]*m
g=lambda n:np.clip(np.arange(n)/20.,0,1)
ph,pw=P.shape[:2]; yy=np.minimum(g(ph),g(ph)[::-1])[:,None]; xx=np.minimum(g(pw),g(pw)[::-1])[None]; import os
q=f'Q_{t}_0.png'
if nav=='1' and os.path.exists(q): P=pm(cv2.imread(q,cv2.IMREAD_UNCHANGED).astype(np.float32)); print('Q')
pon(P,round(.6*W),round(.10*h),(yy*xx)[...,None])
n=I.shape[1]; m=np.clip((n-1-np.arange(n))/(n-o0-4.),0,1)[None,:,None]; m[:,:o0]=1; pon(I,0,0,m)
n=D.shape[1]; x=W-n; m=np.clip(np.arange(n)/(o0+w-x-4.),0,1)[None,:,None]; m[:,o0+w-x:]=1; pon(D,x,0,m)
if nav=='1' and os.path.exists(q):
    R=pm(cv2.imread(f'Q_{t}_1.png',cv2.IMREAD_UNCHANGED).astype(np.float32)); rh,rw=R.shape[:2]; pon(R,round(.86*W),round(.18*h),(np.minimum(g(rh),g(rh)[::-1])[:,None]*np.minimum(g(rw),g(rw)[::-1])[None])[...,None])
a=T[...,3:]; T[...,:3]=np.where(a>.5,T[...,:3]*255/np.maximum(a,.5),0); cv2.imwrite(f'X_{nav}_{t}.png',T.clip(0,255).astype(np.uint8))
