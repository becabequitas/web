# Capa transparente del buzón (con su sombra y su reflejo): compara la calle con y sin buzón. Archivos Z_{nav}_{t}_{0|1}.png
import cv2,numpy as np,os,sys
from PIL import Image
O=sys.argv[1] if len(sys.argv)>1 else '/home/claude/web/assets/img/fachada/'
for n,k in(('navidad',1),('normal',0)):
    for t in('dia','tarde','noche'):
        s,c=[cv2.imread(f'Z_{k}_{t}_{i}.png')[...,:3].astype(np.float32)/255 for i in(0,1)]
        cl=lambda x:cv2.GaussianBlur(x,(0,0),2.2)
        m=cv2.imread(f'M_{k}.png',cv2.IMREAD_UNCHANGED)[...,3:].astype(np.float32)/255   # silueta exacta (sil.py)
        S,C=cl(s),cl(c); a=np.clip((1-(C+.004)/(S+.004)).max(2,keepdims=True),0,1); a=np.clip((a-.05)/.95,0,1)              # fuera: solo sombra
        h,w=m.shape[:2]; y,x=np.mgrid[0:h,0:w]; b=np.minimum.reduce([x,y,w-1-x,h-1-y])/16.; a*=np.clip(b,0,1)[...,None]          # borde fundido
        F=np.clip(C-S*(1-a),0,1)*(a>0); A=m+(1-m)*a; P=c*m+F*(1-m); rgb=np.where(A>1e-3,P/np.maximum(A,1e-3),0)
        v=rgb.mean(2,keepdims=True); rgb=np.clip(v+(rgb-v)*1.06,0,1); o=np.dstack([rgb[...,::-1],A])
        Image.fromarray((o*255+.5).astype(np.uint8)).save(O+f'buzon-{n}-{t}.webp','WEBP',quality=86,method=5); print(n,t,w,h,os.path.getsize(O+f'buzon-{n}-{t}.webp')//1024,'KB')
