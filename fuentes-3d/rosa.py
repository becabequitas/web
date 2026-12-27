# La rosa roja que regala Beks el 23 de abril -> rosa.png
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
from lib import *; from mats import *; mats=make('dia'); sc=bpy.context.scene; g=Geo(); R2=random.Random(3)
q=N('petalo'); lw=q.n('ShaderNodeLayerWeight',{'Blend':.25}).outputs[1]; col=q.mix(q.ramp(lw,[(.2,0.),(.95,1.)]),(.30,.001,.006),(.55,.006,.016)); q.end(q.pbr(col,.62,normal=q.bump(q.noise(26,3),.12,.01),Sheen_Weight=.05,Subsurface_Weight=.08,Subsurface_Radius=(.1,.02,.02)),False)
simple('tallo',(.05,.16,.04),.5,0,.3,30); simple('hojar',(.035,.15,.035),.42,0,.35,18)
def petalo(a0,ap,h,r0,r1,ab,curl,z0,n=34,m=20):
    vs=[];fs=[]; s0=R2.uniform(0,9)
    for i in range(n+1):
        u=1-(1-i/n)**1.9
        for j in range(m+1):
            v=j/m*2-1; w=min(1,.42+u*1.5)*math.sqrt(max(0,1-max(0,(u-.45)/.55)**3.2)); a=a0+v*ap*w; hh=u*h*(1-.06*v*v); r=r0+(r1-r0)*u**.7+ab*max(0,u-.55)**2*3.2+curl*max(0,abs(v)-.55)*u*.32+.018*ns(v*2+s0,u*3,s0); z=z0+hh-curl*max(0,u-.80)**1.5*2.0+.02*ns(v*3+s0,u*2)
            vs.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(m): k=i*(m+1)+j; fs.append((k,k+m+1,k+m+2,k+1))
    g.add('petalo',vs,fs)
g.push(T(0,0,2.1)@Matrix.Rotation(.42,4,'X')@Matrix.Rotation(-.14,4,'Y'))
for i in range(34):
    t=i/33; petalo(i*2.39996,1.25-.38*t,.50+.13*math.sin(t*2.6)+.02*t,.02+.12*t,.03+.33*t**.95,.02+.55*t**2.2,.03+.40*t**1.6,.05-.07*t)
for i in range(5):
    a=i*1.2566; g.tube('hojar',[(.08*math.cos(a),.08*math.sin(a),-.0),(.25*math.cos(a),.25*math.sin(a),-.07),(.38*math.cos(a),.38*math.sin(a),-.22)],[.05,.04,.004],8,flat=.35)
g.lathe('tallo',[(.05,-.16),(.12,-.06),(.13,.03),(.05,.08)],(0,0,0),18); g.pop()
C=[Vector((.0+.05*math.sin(t*3),.05*t,2.0-2.75*t)) for t in [i/24 for i in range(25)]]; g.tube('tallo',C,[.045+.008*math.sin(i*1.3)**2 for i in range(25)],12)
for i in(5,9,14,18): p=C[i]; s=1 if i%2 else -1; g.tube('tallo',[p,p+Vector((s*.07,-.02,.0)),p+Vector((s*.12,-.02,.05))],[.028,.014,.002],8)
def hojag(p,d,L,w):
    d=Vector(d).normalized(); up=Vector((0,-.75,.65)); sd=d.cross(up).normalized(); up=sd.cross(d); n,m=16,10; vs=[];fs=[]
    for i in range(n+1):
        u=i/n; ww=w*math.sin(math.pi*u**.8)**.8*(1+.07*(i%2))
        for j in range(m+1): v=j/m*2-1; vs.append(tuple(Vector(p)+d*L*u+sd*v*ww+up*(.10*abs(v)*ww/w*w*1.6-.20*u*u*L)))
    for i in range(n):
        for j in range(m): k=i*(m+1)+j; fs.append((k,k+1,k+m+2,k+m+1))
    g.add('hojar',vs,fs); g.tube('tallo',[Vector(p)+d*L*u-up*.20*u*u*L for u in (0,.3,.6,.9)],[.018,.013,.009,.003],6)
for i,s,L in((8,1,.62),(13,-1,.72)):
    p=C[i]; b=p+Vector((s*.28,-.06,.16)); g.tube('tallo',[p,p.lerp(b,.5)+Vector((0,0,.03)),b],.02,8); hojag(b,(s*.9,-.2,.32),L,.21*L/.6); hojag(p.lerp(b,.72),(s*.35,-.2,.8),L*.72,.16*L/.6); hojag(p.lerp(b,.72),(s*.6,-.3,-.62),L*.72,.16*L/.6)
for o in g.build(mats,('petalo','tallo','hojar')):
    if o.name.startswith(('petalo','hojar')): d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.008
cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(0,-10,3.6); co.rotation_euler=(math.radians(76),0,0); r=sc.render; r.resolution_x,r.resolution_y=800,1290; cam.sensor_fit='VERTICAL'; cam.ortho_scale=4.25; cam.shift_y=.0
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.75,.80,.95,1); b.inputs[1].default_value=.35
for loc,e,c,s in(((-4,-5,7),620,(1,.90,.78),2.5),((4,-3,3),130,(.8,.88,1),3),((1,4,5),160,(1,.8,.8),2)): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.color=c; l.size=s; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector((0,0,1.6))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
r.engine='CYCLES'; sc.cycles.samples=40; sc.cycles.use_denoising=True; r.film_transparent=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; r.image_settings.color_mode='RGBA'; r.filepath='/home/claude/b3d/rosa.png'; bpy.ops.render.render(write_still=True)
