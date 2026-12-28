# Temporadas en pantallas anchas. Parte de los recortes de escena.py (tema=… ex=1.6 w=1700 "b=.6,.10,.70625,.31;0,0,.1955,1;.8045,0,1,1" → T_{tema}_{momento}_0/1/2.png)
# y guarda lado-{tema}-{momento}-i/d.webp y tejado-{tema}-{momento}.webp (la pared del vecino gris, que en la imagen central tiene un hueco). No toca calle-….webp.
# uso: lados_tema.py tema momento
import sys,cv2,numpy as np,post,os
from PIL import Image
tm,t=sys.argv[1:3]; O=post.O; w,h=1700,1214; W=2720; o0=510; s=round(8*w/2600)
P,I,D=[post.acaba(cv2.imread(f'T_{tm}_{t}_{k}.png',cv2.IMREAD_UNCHANGED),t,False)[...,[2,1,0,3]] for k in range(3)]; print(tm,t,P.shape,I.shape,D.shape)
g=lambda n:np.clip(np.arange(n)/14.,0,1); ph,pw=P.shape[:2]; P=P.copy(); P[...,3]=P[...,3]*np.minimum(g(ph),g(ph)[::-1])[:,None]*np.minimum(g(pw),g(pw)[::-1])[None]
Image.fromarray(P).save(O+f'tejado-{tm}-{t}.webp','WEBP',quality=82,method=5)
for k,a in(('i',I[:,:o0+s]),('d',D[:,D.shape[1]-o0-s:])): Image.fromarray(a).save(O+f'lado-{tm}-{t}-{k}.webp','WEBP',quality=78,method=5,alpha_quality=78)
print('tejado en la imagen central:',[(round(.6*W)-o0)/w,round(.10*h)/h,pw/w,ph/h],[os.path.getsize(O+f)//1024 for f in(f'tejado-{tm}-{t}.webp',f'lado-{tm}-{t}-i.webp',f'lado-{tm}-{t}-d.webp')])
