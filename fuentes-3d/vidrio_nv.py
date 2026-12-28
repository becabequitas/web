# máscara de cristales de Nochevieja: el cartel y los banderines tapan parte de las ventanas
import numpy as np,cv2; from PIL import Image
O='/home/claude/web/assets/img/fachada/'; r=lambda n:np.array(Image.open(O+n).convert('RGB')).astype(np.int16)
a=r('calle-nochevieja-dia-m.webp'); df=np.abs(a-r('calle-navidad-dia-m.webp')).max(2); k=(cv2.GaussianBlur((df>40).astype(np.float32),(0,0),1.1)>.42).astype(np.uint8); k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((5,5)))
va=np.array(Image.open(O+'vidrio.webp'))[...,3]; h=round(a.shape[0]*.95); k=cv2.resize(k[:h],(va.shape[1],va.shape[0])); print((va>99).sum(),((va>99)&(k>0)).sum()); va=np.where(k>0,0,va).astype(np.uint8); Image.fromarray(np.dstack([np.full_like(va,255)]*3+[va])).save(O+'vidrio-nochevieja.webp','WEBP',lossless=True)
