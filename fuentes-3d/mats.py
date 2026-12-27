import bpy
from lib import *
NIEBLA=[]; M={}; HUM=[1.]   # HUM: suelo mojado (1) o seco (0)
class N:
    def __init__(s,name):
        m=bpy.data.materials.new(name); m.use_nodes=True; s.m=m; s.t=m.node_tree; s.t.nodes.clear(); s.out=s.n('ShaderNodeOutputMaterial'); M[name]=m
    def n(s,t,inp={},**k):
        x=s.t.nodes.new(t)
        for a,b in k.items(): setattr(x,a,b)
        for a,b in inp.items(): s.set(x,a,b)
        return x
    def set(s,x,a,b):
        i=x.inputs[a]
        if hasattr(b,'links') and hasattr(b,'node'): s.t.links.new(b,i)
        else: i.default_value=b
    def noise(s,scale,detail=4,vec=None,rough=.55):
        x=s.n('ShaderNodeTexNoise',{'Scale':scale,'Detail':detail,'Roughness':rough}); s.t.links.new(vec or s.pos(),x.inputs['Vector']); return x.outputs[0]
    def pos(s):
        if not hasattr(s,'_p'): s._p=s.n('ShaderNodeNewGeometry')
        return s._p.outputs['Position']
    def nor(s): s.pos(); return s._p.outputs['Normal']
    def ramp(s,f,stops):
        x=s.n('ShaderNodeValToRGB'); s.t.links.new(f,x.inputs[0]); e=x.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=(*c,1) if hasattr(c,'__len__') else (c,c,c,1)
        return x.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=mode); I=[i for i in x.inputs if i.enabled]
        for i,v in zip(I,(f,a,b)):
            if hasattr(v,'node'): s.t.links.new(v,i)
            else: i.default_value=(*v,1) if hasattr(v,'__len__') and len(v)==3 else v
        return [o for o in x.outputs if o.enabled][0]
    def math(s,op,a,b=0,c=0,clamp=False):
        x=s.n('ShaderNodeMath',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b,c)):
            if hasattr(v,'node'): s.t.links.new(v,x.inputs[i])
            else: x.inputs[i].default_value=v
        return x.outputs[0]
    def sep(s,v): x=s.n('ShaderNodeSeparateXYZ',{0:v}); return x.outputs
    def comb(s,a,b,c): x=s.n('ShaderNodeCombineXYZ',{0:a,1:b,2:c}); return x.outputs[0]
    def bump(s,h,st=.4,d=.02): return s.n('ShaderNodeBump',{'Height':h,'Strength':st,'Distance':d}).outputs[0]
    def pbr(s,col,rough=.7,metal=0,normal=None,**k):
        x=s.n('ShaderNodeBsdfPrincipled'); s.set(x,'Base Color',(*col,1) if isinstance(col,tuple) else col); s.set(x,'Roughness',rough); s.set(x,'Metallic',metal)
        if normal: s.set(x,'Normal',normal)
        for a,b in k.items(): s.set(x,a.replace('_',' '),b)
        return x.outputs[0]
    def end(s,sh,fog=True):
        if fog:
            cd=s.n('ShaderNodeCameraData').outputs['View Distance']; lp=s.n('ShaderNodeLightPath').outputs['Is Camera Ray']
            f=s.math('SUBTRACT',1,s.math('EXPONENT',s.math('MULTIPLY',s.math('MAXIMUM',s.math('SUBTRACT',cd,58),0),-.0055))); f=s.math('MULTIPLY',f,lp)
            e=s.n('ShaderNodeEmission',{'Color':(.7,.8,.95,1),'Strength':1}); NIEBLA.append(e); a=s.n('ShaderNodeMixShader',{0:f}); s.t.links.new(sh,a.inputs[1]); s.t.links.new(e.outputs[0],a.inputs[2]); sh=a.outputs[0]
        s.t.links.new(sh,s.out.inputs[0]); return s.m
def emis(name,col,st):
    q=N(name); e=q.n('ShaderNodeEmission',{'Color':(*col,1),'Strength':st}); q.end(e.outputs[0],False); return q.m
def stone(name,c,joints=True,dirt=1.0):
    q=N(name); p=q.pos(); x,y,z=q.sep(p)[:3]
    big=q.noise(.55,5); fine=q.noise(9,6); streak=q.noise(1.0,5,q.comb(q.math('MULTIPLY',x,1.1),q.math('MULTIPLY',y,1.1),q.math('MULTIPLY',z,.22)))
    c1=tuple(v*.80 for v in c); c2=tuple(min(1,v*1.10) for v in c); col=q.mix(q.ramp(big,[(.3,0.),(.7,1.)]),c1,c2)
    col=q.mix(q.math('MULTIPLY',q.ramp(streak,[(.5,0.),(.78,1.)]),.32*dirt),col,tuple(v*.45 for v in c)); col=q.mix(q.math('MULTIPLY',fine,.3),col,tuple(v*.7 for v in c))
    ao=q.n('ShaderNodeAmbientOcclusion',{'Distance':.35},samples=4).outputs['AO']; col=q.mix(q.math('MULTIPLY',q.math('SUBTRACT',1,ao),.75*dirt,clamp=True),col,(c[0]*.28,c[1]*.24,c[2]*.2))
    h=q.math('MULTIPLY',fine,.35)
    if joints:
        b=q.n('ShaderNodeTexBrick',{'Scale':1,'Mortar Size':.008,'Brick Width':1.05,'Row Height':.42,'Color1':(1,1,1,1),'Color2':(.8,.8,.8,1),'Mortar':(0,0,0,1)}); q.t.links.new(q.comb(q.math('ADD',x,y),z,0),b.inputs['Vector'])
        col=q.mix(.16,col,b.outputs[0],'MULTIPLY'); h=q.math('ADD',h,q.math('MULTIPLY',b.outputs[1],-1.2))
    return q.end(q.pbr(col,.82,normal=q.bump(h,.5,.015)))
def simple(name,c,r=.6,m=0,b=0,bs=20,snowtop=0,**k):
    q=N(name); col=(*c,)
    nrm=q.bump(q.noise(bs,4),b,.01) if b else None
    if snowtop:
        nz=q.sep(q.nor())[2]; f=q.ramp(q.math('ADD',nz,q.math('MULTIPLY',q.math('SUBTRACT',q.noise(3,4),.5),.7)),[(snowtop,0.),(min(1,snowtop+.12),1.)]); col=q.mix(f,c,(.86,.9,.96))
    return q.end(q.pbr(col,r,m,nrm,**k))
def make(t,nav=1):
    dia=t=='dia'; noche=t=='noche'
    stone('piedra',(.74,.64,.50)); stone('piedra2',(.78,.70,.58),False)
    stone('pA',(.66,.50,.36)); stone('pA2',(.72,.60,.47),False); stone('pB',(.60,.58,.54)); stone('pB2',(.66,.64,.60),False)
    stone('pC',(.70,.56,.44)); stone('pC2',(.76,.66,.54),False); stone('pD',(.55,.30,.22)); stone('pD2',(.72,.64,.54),False)
    q=N('nieve'); n=q.noise(5,6); n2=q.noise(60,3); q.end(q.pbr(q.mix(n,(.80,.85,.93),(.93,.95,.98)),.6,normal=q.bump(q.math('ADD',n,q.math('MULTIPLY',n2,.25)),.35,.04),Subsurface_Weight=.12,Subsurface_Radius=(.05,.07,.1)))
    q=N('pizarra'); x,y,z=q.sep(q.pos())[:3]; b=q.n('ShaderNodeTexBrick',{'Scale':1,'Mortar Size':.012,'Brick Width':.26,'Row Height':.17,'Color1':(.055,.065,.085,1),'Color2':(.12,.135,.165,1),'Mortar':(.015,.017,.02,1),'Bias':-.1}); q.t.links.new(q.comb(q.math('ADD',x,y),z,0),b.inputs['Vector'])
    f=q.ramp(q.noise(.9,7),[(.52,0.),(.62,1.)]); f2=q.ramp(q.noise(7,5),[(.35,0.),(.6,1.)]); f=q.math('MULTIPLY',q.math('MULTIPLY',f,f2),nav); col=q.mix(q.math('MULTIPLY',f,.85),b.outputs[0],(.82,.87,.94))
    q.end(q.pbr(col,q.math('ADD',.42,q.math('MULTIPLY',f,.4)),normal=q.bump(q.math('MULTIPLY',b.outputs[1],-1),.8,.02)))
    simple('zinc',(.30,.33,.37),.45,.7,.2); simple('zinc_n',(.32,.35,.4),.55,.2,.3,3,.3*nav); simple('hierro',(.012,.013,.016),.38,.4); simple('laton',(.72,.47,.16),.28,1)
    simple('madera_b',(.80,.78,.72),.45); simple('puerta',(.10,.035,.02),.3,0,.25,14,Coat_Weight=.6); simple('madera',(.24,.12,.06),.5); simple('parquet',(.20,.11,.06),.4); simple('placa',(.012,.012,.05),.3); simple('barro',(.42,.17,.09),.8,0,.3)
    import glob
    for i in range(1,5):
        q=N('obra%d'%i); im=q.n('ShaderNodeTexImage'); im.image=bpy.data.images.load('/home/claude/web/assets/img/cuadros/qui-soc-%d.jpg'%i); s_=q.pbr(im.outputs[0],.5); a=q.n('ShaderNodeAddShader'); q.t.links.new(s_,a.inputs[0]); q.t.links.new(q.n('ShaderNodeEmission',{'Color':im.outputs[0],'Strength':{'dia':.35,'tarde':.2,'noche':.15}[t]}).outputs[0],a.inputs[1]); q.end(a.outputs[0],False)
    simple('cuarto',(.16,.15,.15),.9); simple('cuarto_luz',(.80,.55,.24),.9,Emission_Color=(1,.50,.10,1),Emission_Strength={'dia':.62,'tarde':.7,'noche':.5}[t])
    simple('cortina_l',(.92,.80,.62),.9,Emission_Color=(1,.58,.18,1),Emission_Strength={'dia':.55,'tarde':.55,'noche':.4}[t]); simple('cortina',(.55,.53,.5),.9)
    q=N('vidrio'); g=q.n('ShaderNodeBsdfGlossy',{'Roughness':.02,'Color':(.9,.95,1,1),'Normal':q.bump(q.noise(1.3,1),.05,.05)}); tr=q.n('ShaderNodeBsdfTransparent',{'Color':(.93,.95,.95,1)}); fr=q.n('ShaderNodeFresnel',{'IOR':1.5}).outputs[0]; a=q.n('ShaderNodeMixShader',{0:q.math('ADD',q.math('MULTIPLY',fr,1.1),.05,clamp=True)}); q.t.links.new(tr.outputs[0],a.inputs[1]); q.t.links.new(g.outputs[0],a.inputs[2]); q.end(a.outputs[0])
    M['vidrio2']=M['vidrio']; 
    q=N('cristal_farol'); a=q.n('ShaderNodeMixShader',{0:.2}); q.t.links.new(q.n('ShaderNodeBsdfTransparent').outputs[0],a.inputs[1]); q.t.links.new(q.n('ShaderNodeEmission',{'Color':(1,.72,.38,1),'Strength':{'dia':.5,'tarde':4,'noche':5}[t]}).outputs[0],a.inputs[2]); q.end(a.outputs[0],False)
    q=N('hielo'); q.end(q.pbr((.85,.93,1),.08,Transmission_Weight=.6,IOR=1.31))
    simple('abeto',(.022,.075,.028),.6); simple('abeto2',(.045,.13,.05),.6); simple('corteza',(.11,.085,.07),.9,0,.6,12)
    simple('lazo',(.50,.008,.018),.33,0,Sheen_Weight=.5); simple('lazo_o',(.75,.48,.14),.3,.8); simple('lazo_b',(.85,.83,.8),.35)
    simple('bola_r',(.55,.01,.02),.13,.45,Coat_Weight=1.); simple('bola_o',(.85,.55,.17),.16,1); simple('bola_b',(.82,.84,.88),.15,1); simple('maceta',(.05,.055,.07),.5,0,.2); 
    q=N('estrella'); a=q.n('ShaderNodeAddShader'); q.t.links.new(q.pbr((.9,.6,.2),.2,1),a.inputs[0]); q.t.links.new(q.n('ShaderNodeEmission',{'Color':(1,.7,.25,1),'Strength':{'dia':.6,'tarde':1.6,'noche':1.6}[t]}).outputs[0],a.inputs[1]); q.end(a.outputs[0],False)
    for i,c in enumerate([(.45,.02,.03),(.03,.16,.09),(.75,.68,.55),(.02,.03,.22),(.62,.40,.13)]): simple('regalo%d'%(i+1),c,.32,.0 if i<4 else .7,Coat_Weight=.3)
    emis('luz',(1,.62,.26),{'dia':14,'tarde':16,'noche':14}[t]); emis('luz_farol',(1,.7,.36),{'dia':3,'tarde':40,'noche':45}[t]); emis('bombilla',(1,.72,.38),{'dia':60,'tarde':45,'noche':35}[t]); emis('luz_lejos',(1,.65,.3),{'dia':.6,'tarde':2.4,'noche':2.6}[t])
    simple('cuarto_tienda',(.05,.045,.04),.9)
    for n,c in {'verde':(.012,.06,.035),'granate':(.16,.01,.018),'azul':(.012,.025,.09)}.items(): simple('tienda_'+n,c,.32,Coat_Weight=.4); simple('toldo_'+n+'a',tuple(v*1.8 for v in c),.85); simple('toldo_'+n+'b',(.72,.68,.6),.85)
    # suelo
    q=N('acera'); x,y,z=q.sep(q.pos())[:3]; b=q.n('ShaderNodeTexBrick',{'Scale':1,'Mortar Size':.012,'Brick Width':1.1,'Row Height':.7,'Color1':(.24,.235,.23,1),'Color2':(.31,.30,.29,1),'Mortar':(.06,.06,.06,1)}); q.t.links.new(q.comb(x,y,0),b.inputs['Vector'])
    f=q.ramp(q.math('ADD',q.math('MULTIPLY',q.noise(.45,6),.75),q.math('MULTIPLY',q.noise(4,6),.3)),[(.42,0.),(.56,1.)]); f=q.math('MULTIPLY',f,nav); wet=q.mix(.45*HUM[0],b.outputs[0],(.05,.055,.065)); col=q.mix(f,wet,(.80,.85,.92)); q.end(q.pbr(col,q.math('ADD',.28+.42*(1-HUM[0]),q.math('MULTIPLY',f,.45)),normal=q.bump(q.math('ADD',q.math('MULTIPLY',b.outputs[1],-.4),q.math('MULTIPLY',f,1.2)),.6,.03)))
    q=N('asfalto'); x,y,z=q.sep(q.pos())[:3]
    # adoquín mojado con rodadas y nieve pisada entre ellas
    b=q.n('ShaderNodeTexBrick',{'Scale':1,'Mortar Size':.014,'Brick Width':.24,'Row Height':.15,'Color1':(.05,.052,.058,1),'Color2':(.095,.095,.10,1),'Mortar':(.02,.02,.022,1)}); q.t.links.new(q.comb(x,q.math('ADD',y,q.math('MULTIPLY',q.noise(.3,2),.0)),0),b.inputs['Vector'])
    yy=q.math('ADD',y,q.math('MULTIPLY',q.math('SUBTRACT',q.noise(.22,2),.5),.7)); tr=None
    for c in(-7.6,-9.1,-10.8,-12.3):
        d=q.math('ABSOLUTE',q.math('SUBTRACT',yy,c)); k=q.math('SUBTRACT',1,q.math('DIVIDE',d,.42),clamp=True); tr=k if tr is None else q.math('MAXIMUM',tr,k)
    s_=q.math('ADD',q.math('MULTIPLY',q.noise(.8,7),.6),q.math('MULTIPLY',q.noise(9,6),.35)); f=q.ramp(q.math('SUBTRACT',s_,q.math('MULTIPLY',tr,.42)),[(.34,0.),(.5,1.)])
    f=q.math('MULTIPLY',f,nav); snowc=q.mix(q.noise(2.5,6),(.50,.54,.60),(.84,.88,.94)); col=q.mix(f,b.outputs[0],snowc); q.end(q.pbr(col,q.math('ADD',.12+.48*(1-HUM[0]),q.math('MULTIPLY',f,.55)),normal=q.bump(q.math('ADD',q.math('MULTIPLY',b.outputs[1],-.5),q.math('MULTIPLY',f,1.4)),.6,.03)))
    simple('bordillo',(.33,.32,.31),.6,0,.4,8,.55*nav)
    # coches
    for n,c in {'crema':(.72,.66,.50),'verde':(.02,.085,.06),'rojo':(.38,.012,.018),'azul':(.10,.22,.34)}.items(): simple('pint_'+n,c,.25,.05,Coat_Weight=1.,Coat_Roughness=.04)
    simple('goma',(.012,.012,.013),.8); simple('llanta',(.55,.56,.58),.25,1); simple('cromo',(.8,.8,.82),.08,1); simple('plastico',(.02,.02,.022),.5); simple('luna',(.015,.02,.025),.04,0,Coat_Weight=1.); simple('piloto',(.35,.01,.01),.15,Coat_Weight=1.); simple('faro',(.8,.85,.9),.08,.5); simple('matricula',(.8,.8,.78),.4)
    # cristales encendidos lejanos: ventanas simples con luz
    simple('ventana_osc',(.03,.035,.045),.06,0); 
    return M
