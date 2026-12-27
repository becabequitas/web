# Personas quietas dentro de la calle (castañera, quien asa en la barbacoa)
import math; from persona import persona,pose; from mats import simple,M
def pon(lista,mats):
    simple('piel_c',(.62,.38,.27),.5); simple('pelo_c',(.05,.025,.015),.5); simple('oscuro_c',(.02,.02,.025),.6)
    for i,d in enumerate(lista):
        a,b=d['ropa']; p=persona('fig%d'%i,d['sexo'],mats={'piel':M['piel_c'],'top':mats[a],'bajo':mats[b],'bajo2':M['oscuro_c'],'pelo':M['pelo_c'],'zap':M['oscuro_c']},falda=d.get('falda',False),pelo='largo' if d['sexo']=='f' else 'corto',mangas=d.get('mangas',9),pernera=d.get('pernera',0))
        p.location=d['pos']; p.rotation_euler=(0,0,math.radians(d['rot']))
        pose(p,{'upperarm_l':[('y',-60),('x',-30)],'lowerarm_l':[('y',-50)],'upperarm_r':[('y',-22),('x',-30)],'lowerarm_r':[('x',-30)],'head':[('x',-6),('z',12)]} if d['pose']=='agua' else {'upperarm_l':[('y',34),('x',-34)],'upperarm_r':[('y',-34),('x',-22)],'lowerarm_l':[('x',-52)],'lowerarm_r':[('x',-60)],'head':[('x',9),('z',-10)]})
