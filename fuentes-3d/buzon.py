# Buzón rojo de la acera (portada → Redes). Se renderiza aparte: escena.py con buz=1 y con buz=0; post_buzon.py saca la capa.
from lib import *
BX,BY,BR,BH=-5.95,-2.0,.46,2.35     # posición, radio y alto
def buzon(g,nav):
    g.push(T(BX,BY,0)@RZ(-14)); r=BR; n=64
    g.lathe('hierro',[(0,0),(r*1.13,0),(r*1.13,.20),(r*1.08,.24),(r,.25)],(0,0,0),n)                                   # zócalo negro
    g.lathe('buzon',[(r,.24),(r,1.80),(r*1.03,1.82),(r*1.03,1.86),(r,1.88),(r,1.98)],(0,0,0),n)                       # cuerpo
    g.lathe('buzon',[(r,1.97),(r*1.17,2.00),(r*1.20,2.03),(r*1.20,2.12),(r*1.15,2.15),(r*1.0,2.20),(r*.72,2.28),(r*.36,2.335),(.001,BH)],(0,0,0),n)   # tapa
    def curvo(m,a0,a1,z0,z1,d,k=14):                                                                                   # chapa pegada al cilindro (a en grados, 0 = frente)
        vs=[];fs=[]
        for i in range(k+1):
            a=math.radians(a0+(a1-a0)*i/k); s,c=math.sin(a),-math.cos(a)
            vs+=[((r-.02)*s,(r-.02)*c,z0),((r+d)*s,(r+d)*c,z0),((r+d)*s,(r+d)*c,z1),((r-.02)*s,(r-.02)*c,z1)]
        for i in range(k):
            p=i*4; q=p+4; fs+=[(p+1,q+1,q+2,p+2),(p+2,q+2,q+3,p+3),(p,q,q+1,p+1)]
        e=k*4; fs+=[(0,1,2,3),(e+3,e+2,e+1,e)]; g.add(m,vs,fs)
    curvo('buzon',-44,44,1.50,1.78,.035); curvo('buzon_n',-36,36,1.585,1.665,.042); curvo('buzon',-42,42,1.69,1.735,.085)   # boca con visera
    curvo('buzon_o',-40,40,.50,.525,.022); curvo('buzon_o',-40,40,1.385,1.41,.022); curvo('buzon_o',-41,-38.5,.50,1.41,.022,2); curvo('buzon_o',38.5,41,.50,1.41,.022,2)   # puerta
    curvo('buzon_b',-24,24,.90,1.24,.026)                                                                              # sobre blanco
    for s in(-1,1):
        P=[(s*22*(1-i/8),1.225-.17*i/8) for i in range(9)]; g.tube('buzon_n',[((r+.03)*math.sin(math.radians(a)),-(r+.03)*math.cos(math.radians(a)),z) for a,z in P],.010,6)
    g.lathe('buzon_o',[(0,-.02),(.03,-.02),(.03,.02),(0,.02)],((r+.01)*math.sin(.52),-(r+.01)*math.cos(.52),.72),12)     # cerradura
    if nav:
        k=10; g.lathe('nieve',[(r*1.17,2.10),(r*1.21,2.15),(r*1.12,2.24),(r*.85,2.34),(r*.5,2.41),(.001,2.44)],(0,0,0),40)
    g.pop()
def materiales(mats):
    from mats import simple
    simple('buzon',(.56,.012,.014),.24,0,Coat_Weight=.8,Coat_Roughness=.06); simple('buzon_n',(.012,.01,.012),.6); simple('buzon_o',(.80,.55,.20),.28,.8); simple('buzon_b',(.88,.86,.80),.5)
    from mats import M
    for k in('buzon','buzon_n','buzon_o','buzon_b'): mats[k]=M[k]
