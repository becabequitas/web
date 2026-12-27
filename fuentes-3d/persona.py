import json,gzip,zipfile,bpy,math,numpy as np
from mathutils import Vector,Matrix,Quaternion
Z=zipfile.ZipFile('/tmp/anny/anny-0.6.2-py3-none-any.whl'); MD='anny/data/mpfb2/targets/macrodetails/'
_v=[];_f=[];_g=None;GF={}
for l in open('/home/claude/b3d/mh/base.obj'):
    if l.startswith('v '): _v.append([float(q) for q in l.split()[1:4]])
    elif l.startswith('g '): _g=l.split()[1]
    elif l.startswith('f '): f=[int(q.split('/')[0])-1 for q in l.split()[1:]]; GF.setdefault(_g,[]).append(f)
V0=np.array(_v); RIG=json.load(open('/home/claude/b3d/mh/rig.game_engine.json')); RIG=RIG.get('bones',RIG); WG=json.load(open('/home/claude/b3d/mh/weights.game_engine.json'))['weights']
CUB={k:v for k,v in json.load(open('/home/claude/b3d/mh/basemesh_vertex_groups.json')).items() if k.startswith('joint')}
def target(n):
    d=np.zeros_like(V0)
    for l in gzip.decompress(Z.read(MD+n)).decode().splitlines():
        if l and l[0]!='#': a=l.split(); d[int(a[0])]=[float(x) for x in a[1:4]]
    return d
def persona(name,sexo='f',ropa=None,mats=None,peso=None,falda=False,alto=1.0,pelo='largo',mangas=9,pernera=0,edad='young',holgura=.012,melena=0):
    s='female' if sexo=='f' else 'male'; V=V0+target(f'caucasian-{s}-{edad}.target.gz')
    for n in Z.namelist():
        if n.endswith(f'universal-{s}-{edad}-averagemuscle-{peso or "averageweight"}.target.gz'): V=V+target(n[len(MD):])
    P=np.stack([V[:,0],-V[:,2],V[:,1]],1)*.1; 
    base=P[:13380,2].min(); P[:,2]-=base; k=(1.66 if sexo=='f' else 1.78)*alto/P[:13380,2].max(); P*=k
    def J(b):
        if b.get('cube_name') in CUB: i=[q for a,c in CUB[b['cube_name']] for q in range(a,c+1)]; return Vector(P[i].mean(0))
        x=b['default_position']; return Vector((x[0]*k,x[1]*k,(x[2]-base)*k))
    ar=bpy.data.armatures.new(name); ao=bpy.data.objects.new(name,ar); bpy.context.scene.collection.objects.link(ao); bpy.context.view_layer.objects.active=ao
    bpy.ops.object.mode_set(mode='EDIT')
    for n,b in RIG.items():
        e=ar.edit_bones.new(n); e.head=J(b['head']); e.tail=J(b['tail'])
        if (e.tail-e.head).length<.01: e.tail=e.head+Vector((0,0,.05))
    for n,b in RIG.items():
        if b.get('parent'): ar.edit_bones[n].parent=ar.edit_bones[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    zs=P[:,2]; h=P[:13380,2].max()
    def part(nm,faces,mat,infl=0,smooth=1):
        idx=sorted({q for f in faces for q in f}); m={a:i for i,a in enumerate(idx)}
        me=bpy.data.meshes.new(nm); me.from_pydata([tuple(P[i]) for i in idx],[],[[m[q] for q in f] for f in faces]); me.materials.append(mat); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
        o=bpy.data.objects.new(name+nm,me); bpy.context.scene.collection.objects.link(o); o.parent=ao
        for bn,w in WG.items():
            it=[(m[i],x) for i,x in w if i in m]
            if it: 
                vg=o.vertex_groups.new(name=bn)
                for i,x in it: vg.add([i],x,'REPLACE')
        if infl: d=o.modifiers.new('d','DISPLACE'); d.strength=infl; d.mid_level=0
        a=o.modifiers.new('a','ARMATURE'); a.object=ao
        if smooth: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=1
        return o
    cz=lambda f: sum(zs[q] for q in f)/len(f)
    cx=lambda f: abs(sum(P[q][0] for q in f)/len(f)); cy=lambda f: sum(P[q][1] for q in f)/len(f)
    part('piel',GF['body'],mats['piel'])
    ti=[f for f in GF['helper-tights']]; waist=.60*h
    part('top',[f for f in ti if cz(f)>waist and not(cz(f)>.875*h) and cx(f)<mangas*h],mats['top'],.018); 
    if falda: part('falda',GF['helper-skirt'],mats['bajo'],.01)
    part('pant',[f for f in ti if pernera*h<cz(f)<=waist+.02],mats['bajo2' if falda else 'bajo'],holgura if not falda else .003)
    part('zap',[f for f in GF['body'] if cz(f)<.045*h],mats['zap'],.012)
    if pelo=='largo': part('pelo',[f for f in GF['helper-hair'] if cz(f)>melena*h and not(cy(f)<.012*h and cz(f)<.952*h and cx(f)<.040*h) and not(cy(f)<-.012*h and cz(f)<.90*h)],mats['pelo'],.006)
    else: part('pelo',[f for f in GF['body'] if cz(f)>.925*h and (cy(f)>-.02*h-(cz(f)-.93*h)*1.1 or cz(f)>.968*h) and not (cx(f)>.036*h and cz(f)<.945*h and cy(f)<.0)],mats['pelo'],.02)
    ao['h']=h; return ao
AX={'x':Vector((1,0,0)),'y':Vector((0,1,0)),'z':Vector((0,0,1))}
def pose(ao,d):
    """d: hueso -> [(eje,grados),...] en ejes del cuerpo (x derecha del espectador, -y al frente, z arriba)"""
    for pb in ao.pose.bones:
        pb.rotation_mode='QUATERNION'; q=Quaternion()
        for ax,g in d.get(pb.name,()):
            if ax=='x' and pb.name.startswith('lowerarm'): q=Quaternion(Vector((-.707,0,-.707 if pb.name[-1]=='l' else .707)),math.radians(-g))@q
            else: q=Quaternion(AX[ax],math.radians(g))@q
        r=pb.bone.matrix_local.to_quaternion(); pb.rotation_quaternion=r.inverted()@q@r
def lerp(a,b,t): return a+(b-a)*t
def mezcla(A,B,t):
    t=max(0,min(1,t)); t=t*t*(3-2*t); o={}
    for k in set(A)|set(B):
        a=dict(A.get(k,()));b=dict(B.get(k,())); o[k]=[(x,lerp(a.get(x,0),b.get(x,0),t)) for x in 'xyz']
    return o
def suma(*D):
    o={}
    for d in D:
        for k,v in d.items():
            q=dict(o.get(k,()))
            for a,g in v: q[a]=q.get(a,0)+g
            o[k]=[(x,q.get(x,0)) for x in 'xyz']
    return o
