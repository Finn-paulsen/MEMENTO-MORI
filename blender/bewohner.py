"""Erzeugt eigenständige Blender-Szenen für die Bewohner des Tals."""
import runpy,math
from pathlib import Path
from math import sqrt,exp
base=Path(__file__).resolve().parent
def anfang(role):
    globals().update({k:v for k,v in runpy.run_path(str(base/'basis.py')).items() if not k.startswith('__')})
    bpy.context.scene['typ']=role
def oval(m,x,y,z,w,h,d,n=12,b=1):
    rings(b,m,[(y+h*sin(a),w*cos(a),d*cos(a)) for a in [-1.52,-1.02,-.52,0,.52,1.02,1.52]],n,x,z)
def line(m,points,r,b=1):
    # A tapered oval tube along a contour.
    v=[];f=[];N=7
    for j,p in enumerate(points):
        a=Vector(points[min(j+1,len(points)-1)])-Vector(points[max(0,j-1)])
        u=a.cross(Vector((0,0,1))).normalized();k=a.normalized().cross(u)
        for i in range(N):
            t=i*2*pi/N
            v.append(Vector(p)+(u*cos(t)+k*sin(t))*r*(.28+.72*sin(pi*j/(len(points)-1))**.45))
            if j:
                h=(j-1)*N+i;l=(j-1)*N+(i+1)%N
                f.append((h,l,l+N,h+N))
    add(b,m,v,f)

def kopf(role,bro=False,woman=False,old=False,fein=80,reihen=70,frisur=True,bart=False):
    # fein und reihen steuern die Auflösung des Gesichts
    global hair,face,ear,lid,white,iris,pupil,spark,brow,lip,slit,jacket,wool,seam
    hair=mat('Frisur','48332b' if bro else '6e3c28' if role=='jule' else '898278' if old else '423329')
    face=mat('Teint','cd9474' if not old else 'bf8968')
    ear=mat('Ohr','ae6c53');lid=mat('Lid','794235')
    white=mat('Blick','ded7c6');iris=mat('Iris','375048' if woman else '443528')
    pupil=mat('Pupille','181615');spark=mat('Glanz','eee8d8')
    brow=mat('Braue','473026' if not old else '675649');lip=mat('Lippe','99574b' if woman else '9c6050')
    slit=mat('Mund','411f1c');jacket=mat('Jackenstoff','415866' if bro else '576871')
    wool=mat('Wolle','873324' if bro else '343837');seam=mat('Keder','292c2c')
    # Querschnitt von Kinn über Jochbein zu Schädel. Front als glatte Fläche mit lokaler Anatomie.
    rows=[(.06,.11,.14,-.27),(.10,.19,.23,-.22),(.16,.26,.31,-.15),(.24,.325,.396,-.066),(.36,.368,.46,.012),(.51,.403,.493,.045),(.63,.432,.512,.061),(.78,.422,.514,.065),(.91,.423,.534,.057),(1.08,.416,.501,.055),(1.21,.374,.447,.06),(1.32,.29,.34,.075),(1.39,.16,.2,.08),(1.42,.022,.035,.075)]
    def shape(y):
        for a,b in zip(rows,rows[1:]):
            if y<=b[0]+1e-6:
                w,d,z=[v+(u-v)*(y-a[0])/(b[0]-a[0]) for v,u in zip(a[1:],b[1:])]
                return w*(.92 if woman else 1.055 if bro else 1),d,z
    def front(x,y):
        w,d,z=shape(y);u=abs(x)
        def hill(a,b,c,h):return exp(-((u-a)/c)**2-((y-b)/h)**2)
        return z-d*sqrt(max(0,1-(x/w)**2))-.041*hill(.25,.585,.135,.105)+.043*hill(.183,.748,.124,.074)-.042*hill(.175,.856,.16,.064)-.031*hill(0,.35,.19,.09)-.029*hill(0,.177,.14,.08)-(.115 if woman else .14)*hill(0,.54,.07,.092)-.072*hill(0,.68,.054,.188)-.06*hill(.079,.503,.046,.048)
    N=fein;v=[];f=[]
    for j in range(reihen):
        y=.06+1.36*j/(reihen-1);w,d,z=shape(y)
        for i in range(N):
            a=2*pi*i/N;x=w*cos(a)
            v.append((x,y,front(x,y) if sin(a)<0 else z+d*sin(a)))
            if j:
                h=(j-1)*N+i;l=(j-1)*N+(i+1)%N;f.append((h,h+N,l+N,l))
    add(1,face,v,f)
    for s in [-1,1]:
        x=s*(.39 if woman else .423 if not bro else .443)
        oval(face,x,.62,.034,.077,.148,.089)
        oval(ear,x+s*.031,.627,-.014,.042,.087,.048)
        oval(lid,s*.065,.488,front(.065,.488)-.003,.026,.012,.012)
        # Almond-shaped whites follow the curvature of the orbit.
        center=.175;eyeY=.749
        def eyeZ(x,y):return front(x,y)-.009-.041*max(0,1-((abs(x)-center)/.116)**2-((y-eyeY)/.074)**2)
        upper=[];lower=[];vv=[];ff=[]
        for i in range(21):
            t=i/10-1;x=s*(center+t*.113);m=eyeY+t*.006
            hi=m+.035*(1-t*t);lo=m-.024*(1-t*t)
            upper.append((x,hi,eyeZ(x,hi)-.004));lower.append((x,lo,eyeZ(x,lo)-.004))
            for j in range(7):
                y=lo+(hi-lo)*j/6;vv.append((x,y,eyeZ(x,y)))
                if i*j:
                    k=i*7+j;ids=(k-8,k-7,k,k-1);ff.append(ids if s>0 else ids[::-1])
        add(1,white,vv,ff)
        line(lid,upper,.009);line(ear,lower,.006)
        line(ear,[(x,y+.033,front(x,y+.033)-.004) for x,y,z in upper],.006)
        ze=eyeZ(center,.75)
        oval(iris,s*center,.75,ze-.003,.036,.034,.012,16)
        oval(pupil,s*center,.751,ze-.015,.019,.022,.005)
        oval(spark,s*center-.012,.764,ze-.021,.007,.007,.003,8)
        line(brow,[(s*x,y,front(x,y)-.015) for x,y in [(.063,.829),(.117,.841),(.2,.855),(.266,.851),(.312,.825)]],.018 if woman else .024)
        if old:
            line(ear,[(s*x,y,front(x,y)-.004) for x,y in [(.105,.66),(.18,.646),(.245,.656),(.295,.689)]],.006)
            line(ear,[(s*x,y,front(x,y)-.003) for x,y in [(.118,.478),(.16,.414),(.184,.344),(.174,.29)]],.006)
    for m,y,r in [(lip,.361,.021),(lip,.316,.025),(slit,.34,.008)]:
        pts=[]
        for i in range(-10,11):
            x=i*.015;yy=y+.008*(abs(i)/10)**2+(.009*sin(abs(i)*.45) if y>.35 else 0)
            pts.append((x,yy,front(x,yy)-(.034 if m==slit else .016)))
        line(m,pts,r)
    # Haaransatz, seitlich auslaufende Strähnen und Hinterkopf
    oval(hair,0,1.18,.085,.414,.249,.521,28)
    oval(hair,0,.92,.35,.412,.493,.316,24)
    for s in [-1,1]:
        oval(hair,s*(.37 if woman else .401),.975,.112,.082,.28,.3)
        if woman:
            oval(hair,s*.381,.74,.246,.115,.54,.29)
            for k in range(4):line(hair,[(s*(.22+.025*k),1.27,-.32),(s*.39,1.05,-.21+k*.035),(s*.428,.75,-.112+k*.04),(s*.424,.48,.03+k*.035)],.036)
    if woman:oval(hair,0,.85,.66,.23,.232,.22,20)
    # Durchgehende, asymmetrisch gekämmte Haarkappe mit weichem Scheitel
    if frisur:
        # Unregelmäßige Büschel in drei Größen, zum Scheitel hin flacher
        def furche(a,t):
            return (1-.55*t)*(.021*sin(9*a+2.1*sin(3*a+.6)+4*t)+.013*sin(21*a+3*sin(5*a)-6*t)+.006*sin(43*a+4*sin(7*a)+5*t))
        v=[];f=[];N=150
        for j in range(21):
            t=j/20
            for i in range(N):
                a=2*pi*i/N;fr=max(0,-sin(a));side=cos(a)
                start=.77+.31*fr**3+(.046*side if woman else -.042*side)+.013*sin(7*a+.5)
                phi=(pi/2-.022)*t
                r=cos(phi)*(1+furche(a,t))
                v.append((.477*r*side+(.071 if woman else -.042)*sin(phi),start+(1.51-start)*sin(phi),.066+.631*r*sin(a)))
                if j:
                    h=(j-1)*N+i;l=(j-1)*N+(i+1)%N;f.append((h,h+N,l+N,l))
        add(1,hair,v,f)
        # Strähnen folgen dem Haaransatz und enden unter der Kappe
        for k in range(54):
            pts=[]
            lang=.38+.3*abs(sin(k*2.7));ab=.05*sin(k*4.1)
            for j in range(11):
                t=lang*j/10
                a=1.5*pi+(k-26.5)*.066+ab+((.42 if woman else -.42)+.22*sin(k*1.9))*t
                start=.77+.31*max(0,-sin(a))**3+(.046*cos(a) if woman else -.042*cos(a))+.013*sin(7*a+.5)
                phi=(pi/2-.022)*t
                r=cos(phi)*(1+furche(a,t)+.006)
                pts.append((.477*r*cos(a)+(.071 if woman else -.042)*sin(phi),start+(1.51-start)*sin(phi),.066+.631*r*sin(a)))
            line(hair,pts,.015+.008*sin(k*3.3))
    if bart:
        for s in [-1,1]:
            line(hair,[(s*.395,.702,-.108),(s*.372,.47,-.194),(s*.305,.301,-.306),(s*.176,.186,-.406),(0,.139,-.457)],.072)
            line(hair,[(0,.409,-.501),(s*.062,.416,-.49),(s*.138,.39,-.462),(s*.186,.314,-.432),(s*.196,.232,-.414)],.031)
        oval(hair,0,.137,-.401,.2,.098,.104,20)
    if role=='meister':
        rings(1,fold,[(1.017,.466,.555),(1.12,.496,.602),(1.38,.466,.57),(1.558,.271,.328)],24)
        oval(hide,0,1.034,-.423,.417,.047,.378,20)
    if role=='jule':
        # Bleistift am Ohr und Halstuch der Mechanikerin
        box(1,orange,.443,.703,.069,.036,.038,.503,.009)
        rings(0,hide,[(2.92,.454,.491),(3.04,.512,.483),(3.157,.399,.421)],20)
def scene(role):
    anfang(role)
    bro=role=='bruder';woman=role in ('jule','wirtin');old=role in ('meister','wirtin')
    kopf(role,bro,woman,old,frisur=role!='meister',bart=bro or role=='meister')
    # Arbeitskleidung, Hemd, Weste und Schal
    rings(0,pants,[(-.33,.61,.41),(-.19,.816,.485),(.45,.789,.493)])
    rings(0,jacket,[(.24,.864,.533),(.41,.892,.578),(.65,.778,.521),(.89,.82,.57),(1.13,.77,.518),(1.44,.763 if woman else .838,.546),(1.87,.853,.585),(2.21,.96,.611),(2.54,1.022,.567),(2.7,1.07,.53),(2.8,.98,.5),(2.93,.74,.43),(3.055,.365,.303)],24)
    rings(0,face,[(2.88,.337,.31),(3.14,.287,.27),(3.55,.29,.287)])
    rings(0,hide,[(.46,.886,.565),(.68,.851,.558)])
    box(0,brass,0,.57,-.571,.299,.157,.052)
    box(0,seam,0,1.75,-.571,.061,2.1,.105)
    for j in range(6):box(0,brass,.017,.94+j*.31,-.633,.07,.07,.039,.023)
    for s in [-1,1]:
        if bro:
            box(0,hide,s*.554,1.876,.004,.906,2.013,1.306,.123)
            line(strap,[(s*.185,.975,-.649),(s*.185,1.48,-.658),(s*.185,2.14,-.658),(s*.185,2.79,-.652)],.015,0)
            box(0,strap,s*.626,2.35,-.65,.51,.123,.051)
            box(0,brass,s*.623,2.338,-.687,.062,.063,.029)
            box(0,canvas,s*.644,2.76,.04,.274,.25,1.07,.075)
            box(0,strap,s*.54,1.458,-.659,.64,.636,.192,.076)
            box(0,hide,s*.54,1.648,-.77,.68,.193,.054)
            box(0,brass,s*.54,1.601,-.809,.071,.071,.036)
        else:
            box(0,jacket,s*.49,2.075,-.535,.517,.49,.136,.045)
            box(0,seam,s*.49,2.217,-.604,.541,.111,.044)
            box(0,brass,s*.49,2.181,-.632,.06,.06,.037)
            box(0,fold,s*.265,2.754,-.50,.277,.478,.139,.041,-s*.44)
            line(seam,[(s*.88,2.63,-.305),(s*.58,2.55,-.485),(s*.31,2.53,-.57),(s*.04,2.511,-.615)],.012,0)
        box(0,hide,s*.762,.583,-.244,.256,.396,.367,.044)
    if bro or role=='wirtin':
        rings(0,wool,[(2.723,.429,.534,-.097),(2.913,.679,.604,-.046),(3.006,.598,.546,-.097),(3.082,.616,.521,-.068),(3.177,.504,.463,-.063)],24)
        box(0,wool,-.322,2.508,-.618,.389,.828,.15,.058,-.194)
    for s,i in [(-1,2),(1,7)]:
        glied(i,jacket,[(-1.64,.18,.19),(-1.476,.26,.24),(-1.301,.236,.253),(-1.164,.286,.28),(-1.04,.253,.251),(-.59,.316,.311),(-.2,.342,.349),(-.02,.318,.325),(.1,.245,.255)])
        glied(i+1,jacket,[(-1.293,.189,.189),(-1.181,.244,.24),(-1.086,.211,.22),(-1.017,.252,.263),(-.71,.265,.255),(-.549,.285,.28),(-.416,.25,.251),(-.215,.286,.287),(.106,.212,.211)])
        rings(i+1,fold,[(-1.334,.193,.197),(-1.241,.224,.227),(-1.173,.217,.221)])
        hand=hide if bro or role=='jule' else face
        oval(hand,0,-1.436,0,.132,.224,.18,12,i+1)
        for k in range(4):oval(hand,-s*.026,-1.625+.03*abs(1-k),-.124+.079*k,.074,.158-.012*abs(1-k),.049,8,i+1)
        oval(hand,-s*.109,-1.466,-.145,.077,.131,.071,10,i+1)
        glied(i+2,pants,[(-1.931,.23,.222),(-1.715,.307,.324),(-1.513,.286,.31),(-1.404,.338,.336),(-1.323,.309,.327),(-.701,.375,.385),(-.224,.416,.423),(.13,.351,.38)])
        glied(i+3,pants,[(-1.39,.209,.242),(-1.16,.286,.281),(-1.038,.251,.254),(-.924,.288,.304),(-.714,.309,.344),(-.417,.31,.327),(-.229,.279,.296),(-.111,.31,.309),(.133,.234,.222)])
        rings(i+3,hide,[(-1.672,.243,.254),(-1.36,.27,.273),(-1.147,.269,.291)])
        stiefel(i+4,hide,rub,strap)
    sichern(role)
def sichern(role):
    bpy.context.view_layer.update()
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            a=area.spaces.active;a.shading.color_type='MATERIAL';a.overlay.show_extras=False
            a.region_3d.view_location=(0,0,4);a.region_3d.view_distance=12
            a.region_3d.view_rotation=Vector((3,-10,-1)).to_track_quat('-Z','Y')
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(base/(role+'.blend')),compress=True)
    runpy.run_path(str(base/'export.py'))
if not globals().get('NUR_TEILE'):
    for role in ['bruder','jule','meister','wirtin','arbeiter']:scene(role)
