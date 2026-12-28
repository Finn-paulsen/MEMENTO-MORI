# Bausteine für Autos, gemeinsam für truck.py und wagen.py. Braucht basis.py, orig und groups davor
from math import sqrt
_add=add
def add(b,m,vs,fs,smooth=True):
    o=orig[b];return _add(b,m,[(v[0]-o[0],v[1]-o[1],v[2]-o[2]) for v in vs],fs,smooth)
def box(b,m,x,y,z,w,h,d,r=.025,tilt=0):
    # Wie in basis.py, aber mit einfacher Fase, das spart bei den vielen Kleinteilen die meisten Punkte
    v=[(x+a*w/2,y+c*h/2,z+k*d/2) for k in (-1,1) for a,c in ((-1,-1),(1,-1),(1,1),(-1,1))]
    ob=add(b,m,v,[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)],False)
    if r>=.03:mod=ob.modifiers.new('Fase','BEVEL');mod.width=min(r,w*.4,h*.4,d*.4);mod.segments=1
lack=mat('Autolack','2a6a96');lack2=mat('Autolack.creme','cfc3a4');glas=mat('Autoglas','8fa9a8');chrom=mat('Chrom','b9bec2');stahl=mat('Chrom.matt','6f757a')
licht=mat('Scheinwerfer','fff1d0');brems=mat('Bremslicht','a81712');blink=mat('Blinker','d9791c');rueck=mat('Rueckfahrlicht','dedbd0')
uhr=mat('Tacho','e9e2c8');nadel=mat('Tacho.nadel','ff5a24');gummi=mat('Reifen','19191b');holz=mat('Ladeholz','7d6243');holz2=mat('Ladeholz.b','6c5439')
kst=mat('Kunststoff','26272a');kst2=mat('Kunststoff.hell','4a4237');leder=mat('Polster','5b3a26');himmel=mat('Polster.himmel','9d9481');dunkel=mat('Kunststoff.schwarz','0d0d0f');seil=mat('Kunststoff.seil','55504a');ocker=mat('Autolack.ocker','a8661c')
def feld(b,m,P,aus,dick=.08,offen=True):
    """Fläche aus einem Punktraster, aus zeigt grob nach außen"""
    nj,ni=len(P),len(P[0]);v=[p for r in P for p in r];f=[]
    for j in range(1,nj):
        for i in range(1,ni):
            q=[(j-1)*ni+i-1,j*ni+i-1,j*ni+i,(j-1)*ni+i]
            f.append(tuple(q))
    c=Vector((0,0,0))
    for q in f:
        a,b2,d=[Vector(v[k]) for k in (q[0],q[1],q[2])];c+=(b2-a).cross(d-a).normalized()*(1 if not callable(aus) else 0)
    if c.dot(Vector(aus))<0:f=[tuple(reversed(q)) for q in f]
    ob=add(b,m,v,f)
    if dick:md=ob.modifiers.new('Dicke','SOLIDIFY');md.thickness=dick;md.offset=-1;md.use_even_offset=False
    return ob
def lin(a,b,n):return [a+(b-a)*i/n for i in range(n+1)]
def quader(b,m,x0,x1,y0,y1,z0,z1,r=.06):box(b,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,abs(x1-x0),abs(y1-y0),abs(z1-z0),r)
def X(s,w):return 5+s*w
def rohr(b,m,P,r,n=8):
    # Rundrohr entlang einer Punktfolge
    P=[Vector(p) for p in P];S=[];u=None
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        if u is None:u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized()
        u=(u-d*u.dot(d)).normalized();w=d.cross(u);S.append([tuple(p+(u*cos(2*pi*k/n)+w*sin(2*pi*k/n))*r) for k in range(n)])
    return huelle(b,m,S)
def drehteil(b,m,cx,cy,cz,s,prof,n=36,rund=True):
    # Drehkörper um die x-Achse, prof: (x nach außen, Radius), geschlossen
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*pi*i/n
        for x,r in prof:v.append((cx+s*x,cy+r*cos(a),cz+r*sin(a)))
    for i in range(n):
        for j in range(k):
            p,q=i*k,((i+1)%n)*k;l=(j+1)%k;f.append((p+j,q+j,q+l,p+l))
    ob=add(b,m,v,f,rund);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
    if rund:kanten(ob)
    return ob
def kanten(ob,grad=38):
    # Harte Kanten dort, wo die Fläche stark knickt
    bm=bmesh.new();bm.from_mesh(ob.data)
    for e in bm.edges:
        if len(e.link_faces)==2 and e.calc_face_angle(0)>grad*pi/180:e.smooth=False
    bm.to_mesh(ob.data);bm.free()
def schrift(b,m,text,mitte,hoehe,achse,tiefe=.03):
    # achse: 'h' von hinten lesbar, 'v' von vorn lesbar, Fahrersicht ist 'h'
    c=bpy.data.curves.new('t','FONT');c.body=text;c.size=hoehe;c.align_x='CENTER';c.align_y='CENTER';c.extrude=tiefe;c.resolution_u=1
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
    me=o.to_mesh();q=1 if achse=='h' else -1;v=[(mitte[0]+q*p.co.x,mitte[1]+p.co.y,mitte[2]+q*p.co.z) for p in me.vertices];f=[tuple(p.vertices) for p in me.polygons]
    o.to_mesh_clear();bpy.data.objects.remove(o);ob=add(b,m,v,f,False);bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(ob.data);bm.free()
