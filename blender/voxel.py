# Unsichtbares Voxelgerüst zu einem Modell: gleiche Maße, wird als komprimierte Folge an die Modelldatei gehängt
import numpy as np,zlib
HAUT,KAB,HOLM,SITZ,FGLAS,FAHRW,TRIEB,KLICHT=57,58,59,60,61,62,63,64
class Vox:
    def __init__(s,w,h,d):
        s.g=np.zeros((h,d,w),np.uint8);s.y,s.z,s.x=np.meshgrid(np.arange(h)+.5,np.arange(d)+.5,np.arange(w)+.5,indexing='ij')
    def box(s,x0,x1,y0,y1,z0,z1,m):
        """halboffen: x0<=x<x1 in ganzen Voxeln"""
        s.g[y0:y1,z0:z1,x0:x1]=m
    def wo(s,maske,m):s.g[maske]=m
    def schreibe(s,pfad,name,**mehr):
        h,d,w=s.g.shape;f=s.g.reshape(-1);k=np.flatnonzero(np.diff(f))+1;a=np.concatenate(([0],k));e=np.concatenate((k,[len(f)]));o=bytearray()
        for i,j in zip(a,e):
            n=int(j-i);m=int(f[i])
            while n>0:q=min(n,65535);o+=bytes((m,q&255,q>>8));n-=q
        c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(bytes(o))+c.flush()
        t=pfad.read_text(encoding='utf8').rstrip()+'\nconst '+name+'_VOX='+json.dumps(dict(w=w,h=h,d=d,**mehr,z=base64.b64encode(z).decode()),separators=(',',':'))+';\n'
        pfad.write_text(t,encoding='utf8',newline='\n');print(name,'Voxel',int((s.g>0).sum()),'Text',len(z))
