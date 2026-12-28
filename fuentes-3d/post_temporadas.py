# Pasa a la web los renders de temporada (R_*), las figuras animadas, las siluetas de los coches, las máscaras de cristales y la rosa.
import os,glob,json,cv2,numpy as np,post
from PIL import Image
O=post.O; PLACA=post.H['placa']   # con los focos de temporada el rótulo ya se lee de noche
TEMAS=('nochevieja','sanvalentin','primavera','sanjordi','cumple','verano','otono')
ref=np.array(Image.open(O+'calle-normal-dia-m.webp').convert('RGB')).astype(np.int16); V=Image.open(O+'vidrio.webp')
for t in TEMAS:
    for m in('dia','tarde','noche'):
        f=f'gr/R_{t}_{m}.png'; f=f if os.path.exists(f) else f'R_{t}_{m}.png';  d=O+f'calle-{t}-{m}'
        if not os.path.exists(f) or (os.path.exists(d+'-m.webp') and os.path.getmtime(d+'-m.webp')>os.path.getmtime(f)): continue
        w=Image.open(f).width; post.H['placa']=[[.5,.5]]*4 if m=='noche' and t!='nochevieja' else PLACA; post.calle(f,f'calle-{t}-{m}',m)
        if w<=1700: os.remove(d+'.webp')      # prueba: solo tamaño pequeño
    if t!='nochevieja' and os.path.exists(O+f'calle-{t}-dia-m.webp'):   # lo que tapa los cristales no se deja pisar por las escenas de las ventanas
        a=np.array(Image.open(O+f'calle-{t}-dia-m.webp').convert('RGB')).astype(np.int16); df=np.abs(a-ref).max(2); k=(cv2.GaussianBlur((df>46).astype(np.float32),(0,0),1.1)>.42).astype(np.uint8)
        va=np.array(V)[...,3]; h=round(a.shape[0]*.95); k=cv2.resize(k[:h],(va.shape[1],va.shape[0]),interpolation=cv2.INTER_LINEAR); va=np.where(k>0,0,va).astype(np.uint8); Image.fromarray(np.dstack([np.full_like(va,255)]*3+[va])).save(O+f'vidrio-{t}.webp','WEBP',lossless=True)
CAJA={'paseo':(1.9,2.25,.95),'fiesta':(2.1,2.75,1.15),'reyes':(4.7,3.75,1.75),'cupido':(2.3,2.3,1.12)}; F={}
for g,(aw,ah,zc) in CAJA.items():
    for l in('dia','noche'):
        fs=sorted(glob.glob(f'g/{g}_{l}/*.png')); n=sorted({os.path.basename(f)[:-7] for f in fs},key=lambda s:(len(s),s))
        if not fs or len(fs)!=12*len(n): print('faltan',g,l,len(fs)); continue
        im=Image.open(fs[0]); w,h=im.size; s=Image.new('RGBA',(w*12,h*len(n)))
        for j,q in enumerate(n):
            for i in range(12): s.paste(Image.open(f'g/{g}_{l}/{q}_{i:02d}.png'),(i*w,j*h))
        s.save(O+f'gente-{g}-{l}.webp','WEBP',quality=82,method=5,alpha_quality=88); F[g]={'n':n,'w':w,'h':h,'aw':aw,'ah':ah,'pie':round(.5+zc*.989/ah,4)}; print(g,l,s.size,os.path.getsize(O+f'gente-{g}-{l}.webp')//1024,'KB')
open(O+'../../figuras.js','w').write('// generado por fuentes-3d/post_temporadas.py: medidas de las figuras animadas\nwindow.FIGURAS = '+json.dumps(F,separators=(',',':'))+';\n')
for c in 'AB': a=Image.open(f'occ{c}.png').split()[3]; Image.merge('RGBA',[Image.new('L',a.size,0)]*3+[a]).save(O+f'coches-{c}.webp','WEBP',quality=60,method=5,alpha_quality=80)
r=Image.open('rosa.png'); r.crop((70,60,730,1230)).save(O+'../rosa-sant-jordi.webp','WEBP',quality=88,method=5)
