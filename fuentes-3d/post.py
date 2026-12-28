import sys,json,os,cv2,numpy as np
from PIL import Image
H=json.load(open('huecos.json')); O='/home/claude/web/assets/img/fachada/'
def calle(src,dst,t,nav=True):
    im=acaba(cv2.imread(src,cv2.IMREAD_UNCHANGED),t); h,w=im.shape[:2]; o=Image.fromarray(im[...,[2,1,0,3]])
    if w>2600:   # render ancho: el centro es la imagen de siempre y los lados van aparte (solo los cargan las pantallas anchas)
        x=(w-2600)//2; [o.crop(b).save(O+dst.replace('calle','lado')+f'-{k}.webp','WEBP',quality=78,method=5,alpha_quality=80) for k,b in(('i',(0,0,x+8,h)),('d',(w-x-8,0,w,h)))]; o=o.crop((x,0,w-x,h)); w=2600
    o.save(O+dst+'.webp','WEBP',quality=80,method=5,alpha_quality=80); o.resize((1700,round(1700*h/w)),Image.LANCZOS).save(O+dst+'-m.webp','WEBP',quality=78,method=5,alpha_quality=75)
    print(dst,w,h,os.path.getsize(O+dst+'.webp')//1024,os.path.getsize(O+dst+'-m.webp')//1024); return o
def acaba(im,t,placa=True):
    im=im.astype(np.float32)/255; h,w=im.shape[:2]; a=im[...,3:]; c=im[...,:3]
    if t!='dia' and placa:   # placa iluminada por los faroles
        q=np.array(H['placa']); dx=(w-2600)//2; x0,y0,x1,y1=[int(v) for v in (dx+q[:,0].min()*2600,q[:,1].min()*h-3,dx+q[:,0].max()*2600,q[:,1].max()*h+3)]; r=c[y0:y1,x0:x1]; lum=r.max(2,keepdims=True); k=np.clip((lum-.10)/.10,0,1); c[y0:y1,x0:x1]=np.clip(r*(1+1.9*k)+k*np.array([.02,.07,.10]),0,1)
    s=cv2.resize(c*a,(w//4,h//4),interpolation=cv2.INTER_AREA); br=np.clip(s.max(2,keepdims=True)-{'dia':.965,'tarde':.80,'noche':.70}[t],0,1)*s*{'dia':2.5,'tarde':2.2,'noche':2.4}[t]
    if t=='dia': br*=(s[...,2:3]-s[...,0:1]>.06)   # solo luces cálidas, no la nieve
    g=sum(cv2.GaussianBlur(br,(0,0),q)*p for q,p in((3,.55),(10,.5),(28,.5))); g=cv2.resize(g,(w,h),interpolation=cv2.INTER_LINEAR)
    c=1-(1-c)*(1-np.clip(g,0,1)); a2=np.maximum(a,np.clip(g.max(2,keepdims=True)*1.0,0,1)); 
    out=np.dstack([c,a2]); 
    v=out[...,:3]; m=v.mean(2,keepdims=True); out[...,:3]=np.clip(m+(v-m)*1.06,0,1)
    return (np.clip(out,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__' and len(sys.argv)>2:   # post.py {1|0} {dia|tarde|noche}: solo la calle, desde el render ancho
    calle(f'X_{sys.argv[1]}_{sys.argv[2]}.png',f"calle-{'navidad' if sys.argv[1]=='1' else 'normal'}-{sys.argv[2]}",sys.argv[2])
elif __name__=='__main__':
    for t in('noche','dia','tarde'):
        for n,p in(('navidad','F_'),('normal','N_')):
            if os.path.exists(f'{p}{t}.png') and (len(sys.argv)<2 or sys.argv[1]==t): calle(f'{p}{t}.png',f'calle-{n}-{t}',t)
        Image.open(f'cielo-{t}.png').save(O+f'cielo-{t}.webp','WEBP',quality=78,method=5)
    # máscara de cristales
    vA=.95
    if os.path.exists('F_masc.png'):
        m=cv2.imread('F_masc.png',cv2.IMREAD_UNCHANGED); g=(m[...,:3].max(2).astype(np.float32)); h,w=g.shape; g[int(h*vA):]=0; keep=np.zeros_like(g)
        for k,q in H.items():
            if k in('placa','edificio','chim','tejado'): continue
            q=np.array(q); x0,y0,x1,y1=q[:,0].min()*w-3,q[:,1].min()*h-3,q[:,0].max()*w+3,q[:,1].max()*h+3; keep[int(y0):int(y1),int(x0):int(x1)]=1
        g=(g*keep)[:int(h*vA)].astype(np.uint8); Image.fromarray(np.dstack([np.full_like(g,255)]*3+[g])).save(O+'vidrio.webp','WEBP',lossless=True); print('vidrio',os.path.getsize(O+'vidrio.webp')//1024)
    # escenas
    E={}; import glob
    for d in sorted(glob.glob('g/*/info.json')):
        n=d.split('/')[1]; i=json.load(open(d)); f=sorted(glob.glob(f'g/{n}/*.png'))
        if len(f)<i['n']: continue
        im=[Image.open(x).convert('RGB') for x in f]; w,h=im[0].size; col=12; s=Image.new('RGB',(w*col,h*((len(im)+col-1)//col)))
        for k,x in enumerate(im): s.paste(x,(k%col*w,k//col*h))
        s.save(O+f'escena-{n}.webp','WEBP',quality=82,method=5); E[n]={'v':i['v'],'caja':[round(v,5) for v in i['caja']],'w':w,'h':h,'col':col,'n':len(im)}
        if n=='bombilla': E[n]['cola']=4
        print(n,w,h,os.path.getsize(O+f'escena-{n}.webp')//1024)
    # trineo
    T={'w':1,'h':1,'n':1,'pie':1,'quieto':0}; S={'w':1,'pie':1}
    f=sorted(glob.glob('g/vuelo/*.png'))
    if len(f)==13:
        im=[Image.open(x) for x in f]; w,h=im[0].size; s=Image.new('RGBA',(w*13,h)); [s.paste(x,(k*w,0)) for k,x in enumerate(im)]; s=s.resize((s.width*2//3,s.height*2//3),Image.LANCZOS); s.save(O+'trineo.webp','WEBP',quality=84,method=5)
        al=np.array(im[0])[...,3]; sl=al[:,:int(w*.35)]; T={'w':s.width/13,'h':s.height,'n':12,'pie':round(float(np.where(sl.max(1)>60)[0].max()/h),4),'quieto':12}; print('trineo',T)
    f=sorted(glob.glob('g/santa/*.png'))
    if len(f)==13:
        im=[Image.open(x) for x in f]; w=im[0].width; s=Image.new('RGBA',(w*13,w)); [s.paste(x,(k*w,0)) for k,x in enumerate(im)]; s.save(O+'santa.webp','WEBP',quality=84,method=5); al=np.array(im[9])[...,3]; S={'w':w,'pie':round(float(np.where(al.max(1)>60)[0].max()/w),4)}; print('santa',S)
    # lucecitas: máximos brillantes cálidos de la imagen de noche en la casa
    L=[]
    if os.path.exists('F_noche.png'):
        n=cv2.imread('F_noche.png')[...,:3].astype(np.float32); h,w=n.shape[:2]; v=n.min(2)*.3+n.max(2)*.7; mx=cv2.dilate(v,np.ones((9,9))); lo=cv2.GaussianBlur(v,(0,0),7)
        if os.path.exists(O+'vidrio.webp'): vm=cv2.dilate(np.array(Image.open(O+'vidrio.webp'))[...,3],np.ones((5,5))); v[:vm.shape[0]][vm>30]=0
        ys,xs=np.where((v==mx)&(v>205)&(v-lo>45)); r=np.random.default_rng(2).permutation(len(xs))[:520]; L=[round(float(q),4) for i in r for q in(xs[i]/w,ys[i]/h)]; print('luces',len(xs))
    hk={k:H[k] for k in H if k!='placa'}; tj=np.array(H['tejado']); ch=np.array(H['chim'])
    w_,h_=2600,1857; metro=abs(H['e2'][1][0]-H['e1'][0][0])/9.34
    D={'ar':round(w_/h_,5),'vidrioAlto':vA,'huecos':hk,'escenas':E,'trineo':T,'santa':S,'metro':round(metro,5),'tejado':[round(float(tj[:,0].mean()),4),round(float(tj[:,1].mean()),4)],'chimenea':[round(float(ch[:,0].mean()),4),round(float(ch[2:,1].mean()),4)],'luces':L}
    open('/home/claude/web/assets/fachada-datos.js','w').write('// generado al renderizar la calle: posiciones de ventanas, tejado, chimenea y lucecitas (fracción de la imagen)\nwindow.FACHADA = '+json.dumps(D,separators=(',',':'))+';\n'); print(D['tejado'],D['chimenea'],D['metro'],H['edificio'])
