# a very small path tracer: triangles, a bvh, thin petals that let light through, sky + one sun
import numpy as np
from numba import njit, prange
from math import sqrt, pi, cos, sin

def build_bvh(v0,v1,v2,leaf=4):
    lo=np.minimum(np.minimum(v0,v1),v2); hi=np.maximum(np.maximum(v0,v1),v2); c=(lo+hi)*.5
    return _build(lo,hi,c,leaf)

@njit(cache=True)
def _build(lo,hi,c,leaf):
    n=len(c); idx=np.arange(n); m=2*n+2
    blo=np.zeros((m,3)); bhi=np.zeros((m,3)); a=np.zeros(m,np.int64); b=np.zeros(m,np.int64)  # b>0 leaf count
    st=[(0,0,n)]; nn=1
    while st:
        k,s,e=st.pop()
        l=np.full(3,1e30); h=np.full(3,-1e30); cl=np.full(3,1e30); ch=np.full(3,-1e30)
        for i in range(s,e):
            t=idx[i]
            for d in range(3):
                l[d]=min(l[d],lo[t,d]); h[d]=max(h[d],hi[t,d]); cl[d]=min(cl[d],c[t,d]); ch[d]=max(ch[d],c[t,d])
        blo[k]=l; bhi[k]=h
        if e-s<=leaf: a[k]=s; b[k]=e-s; continue
        ax=int(np.argmax(ch-cl)); ext=ch[ax]-cl[ax]
        if ext<1e-12: mid=(s+e)//2
        else:
            B=16; cnt=np.zeros(B,np.int64); bl=np.full((B,3),1e30); bh=np.full((B,3),-1e30)
            for i in range(s,e):
                t=idx[i]; q=min(B-1,int(B*(c[t,ax]-cl[ax])/ext)); cnt[q]+=1
                for d in range(3): bl[q,d]=min(bl[q,d],lo[t,d]); bh[q,d]=max(bh[q,d],hi[t,d])
            best=1e30; bi=-1
            for sp in range(1,B):
                tot=0.
                for side in range(2):
                    r=range(0,sp) if side==0 else range(sp,B)
                    ll=np.full(3,1e30); hh=np.full(3,-1e30); cc=0
                    for q in r:
                        if cnt[q]:
                            cc+=cnt[q]
                            for d in range(3): ll[d]=min(ll[d],bl[q,d]); hh[d]=max(hh[d],bh[q,d])
                    if cc==0: tot=1e30; break
                    x=hh-ll; tot+=cc*(x[0]*x[1]+x[1]*x[2]+x[2]*x[0])
                if tot<best: best=tot; bi=sp
            if bi<0: mid=(s+e)//2
            else:
                i=s; j=e-1
                while i<=j:
                    if min(B-1,int(B*(c[idx[i],ax]-cl[ax])/ext))<bi: i+=1
                    else:
                        t=idx[i]; idx[i]=idx[j]; idx[j]=t; j-=1
                mid=i
                if mid==s or mid==e: mid=(s+e)//2
        a[k]=nn; b[k]=0; st.append((nn,s,mid)); st.append((nn+1,mid,e)); nn+=2
    return blo[:nn],bhi[:nn],a[:nn],b[:nn],idx

@njit(fastmath=True,cache=True)
def hit(ox,oy,oz,dx,dy,dz,V,E1,E2,blo,bhi,a,b,tmax,anyhit,stack):
    ix=1/(dx if abs(dx)>1e-12 else 1e-12); iy=1/(dy if abs(dy)>1e-12 else 1e-12); iz=1/(dz if abs(dz)>1e-12 else 1e-12)
    sp=1; stack[0]=0; T=tmax; ti=-1; tu=0.; tv=0.
    while sp:
        sp-=1; k=stack[sp]
        x0=(blo[k,0]-ox)*ix; x1=(bhi[k,0]-ox)*ix
        y0=(blo[k,1]-oy)*iy; y1=(bhi[k,1]-oy)*iy
        z0=(blo[k,2]-oz)*iz; z1=(bhi[k,2]-oz)*iz
        n=max(min(x0,x1),min(y0,y1),min(z0,z1),0.); f=min(max(x0,x1),max(y0,y1),max(z0,z1),T)
        if n>f: continue
        if b[k]:
            for t in range(a[k],a[k]+b[k]):
                px=dy*E2[t,2]-dz*E2[t,1]; py=dz*E2[t,0]-dx*E2[t,2]; pz=dx*E2[t,1]-dy*E2[t,0]
                det=E1[t,0]*px+E1[t,1]*py+E1[t,2]*pz
                if abs(det)<1e-14: continue
                inv=1/det; sx=ox-V[t,0]; sy=oy-V[t,1]; sz=oz-V[t,2]
                u=(sx*px+sy*py+sz*pz)*inv
                if u<0 or u>1: continue
                qx=sy*E1[t,2]-sz*E1[t,1]; qy=sz*E1[t,0]-sx*E1[t,2]; qz=sx*E1[t,1]-sy*E1[t,0]
                v=(dx*qx+dy*qy+dz*qz)*inv
                if v<0 or u+v>1: continue
                d=(E2[t,0]*qx+E2[t,1]*qy+E2[t,2]*qz)*inv
                if d>1e-4 and d<T:
                    T=d; ti=t; tu=u; tv=v
                    if anyhit: return T,ti,tu,tv
        else: stack[sp]=a[k]; stack[sp+1]=a[k]+1; sp+=2
    return T,ti,tu,tv

@njit(fastmath=True,cache=True)
def cosdir(nx,ny,nz):
    r1=np.random.random()*2*pi; z=2*np.random.random()-1; r=sqrt(max(0.,1-z*z))
    x=nx+r*cos(r1); y=ny+r*sin(r1); w=nz+z; l=sqrt(x*x+y*y+w*w)+1e-9
    return x/l,y/l,w/l

@njit(fastmath=True,cache=True)
def env(dx,dy,dz,E,ch):
    # E: 0-2 zenith, 3-5 horizon, 6-8 ground, 9-11 rim colour, 12-14 rim dir
    if dy>0: g=dy**.6; c=E[3+ch]*(1-g)+E[ch]*g
    else: g=(-dy)**.5; c=E[3+ch]*(1-g)+E[6+ch]*g
    k=dx*E[12]+dy*E[13]+dz*E[14]
    if k>0: c+=E[9+ch]*k**12
    return c

@njit(parallel=True,fastmath=True,cache=True)
def render(W,H,spp,cam,fov,V,E1,E2,N0,N1,N2,C0,C1,C2,trans,gloss,blo,bhi,a,b,S,SC,ssoft,E,maxb):
    out=np.zeros((H,W,4))
    f=1/np.tan(fov*pi/360)
    for y in prange(H):
        stack=np.zeros(128,np.int64); th=np.zeros(3); L=np.zeros(3); col=np.zeros(3)
        for x in range(W):
            hits=0; acc=np.zeros(3)
            for s in range(spp):
                # tent filter
                jx=np.random.random()+np.random.random()-.5; jy=np.random.random()+np.random.random()-.5
                dx=((x+jx)/W*2-1); dy=(1-(y+jy)/H*2); dz=-f
                l=sqrt(dx*dx+dy*dy+dz*dz); dx/=l;dy/=l;dz/=l
                ox=0.;oy=0.;oz=cam
                th[:]=1.; L[:]=0.
                first=True
                for bnc in range(maxb):
                    T,t,u,v=hit(ox,oy,oz,dx,dy,dz,V,E1,E2,blo,bhi,a,b,1e30,False,stack)
                    if t<0:
                        if first: break
                        for ch in range(3): L[ch]+=th[ch]*env(dx,dy,dz,E,ch)
                        break
                    if first: hits+=1; first=False
                    w=1-u-v
                    nx=N0[t,0]*w+N1[t,0]*u+N2[t,0]*v; ny=N0[t,1]*w+N1[t,1]*u+N2[t,1]*v; nz=N0[t,2]*w+N1[t,2]*u+N2[t,2]*v
                    l=sqrt(nx*nx+ny*ny+nz*nz)+1e-12; nx/=l;ny/=l;nz/=l
                    gx=E1[t,1]*E2[t,2]-E1[t,2]*E2[t,1]; gy=E1[t,2]*E2[t,0]-E1[t,0]*E2[t,2]; gz=E1[t,0]*E2[t,1]-E1[t,1]*E2[t,0]
                    l=sqrt(gx*gx+gy*gy+gz*gz)+1e-20; gx/=l;gy/=l;gz/=l
                    if gx*dx+gy*dy+gz*dz>0: gx=-gx;gy=-gy;gz=-gz
                    if nx*gx+ny*gy+nz*gz<0: nx=-nx;ny=-ny;nz=-nz
                    px=ox+dx*T; py=oy+dy*T; pz=oz+dz*T
                    for ch in range(3): col[ch]=C0[t,ch]*w+C1[t,ch]*u+C2[t,ch]*v
                    tr=trans[t]; gl=gloss[t]
                    cosv=max(0.,-(dx*nx+dy*ny+dz*nz))
                    F=gl*(.04+.96*(1-cosv)**5)
                    # the sun
                    r1=np.random.random()*2*pi; z=2*np.random.random()-1; r=sqrt(max(0.,1-z*z))
                    lx=S[0]+ssoft*r*cos(r1); ly=S[1]+ssoft*r*sin(r1); lz=S[2]+ssoft*z; l=sqrt(lx*lx+ly*ly+lz*lz); lx/=l;ly/=l;lz/=l
                    nl=nx*lx+ny*ly+nz*lz; gg=gx*lx+gy*ly+gz*lz
                    if (nl>0 and gg>0) or (tr>0 and gg<0):
                        sg=1. if gg>0 else -1.
                        T2,t2,_u,_v=hit(px+gx*sg*2e-4,py+gy*sg*2e-4,pz+gz*sg*2e-4,lx,ly,lz,V,E1,E2,blo,bhi,a,b,1e30,True,stack)
                        if t2<0:
                            if gg>0:
                                hx=lx-dx;hy=ly-dy;hz=lz-dz; l=sqrt(hx*hx+hy*hy+hz*hz)+1e-9
                                nh=max(0.,(nx*hx+ny*hy+nz*hz)/l); spec=gl*.05*(nh**28)*30/8
                                for ch in range(3): L[ch]+=th[ch]*SC[ch]*(col[ch]*(1-tr)*(1-F)+spec)*nl
                            else:
                                for ch in range(3): L[ch]+=th[ch]*SC[ch]*(col[ch]**1.25)*tr*abs(nl)
                    # next bounce
                    q=np.random.random()
                    if q<F:
                        k=2*(dx*nx+dy*ny+dz*nz); rx=dx-k*nx;ry=dy-k*ny;rz=dz-k*nz
                        ax,ay,az=cosdir(rx,ry,rz); g=.35
                        dx=rx*(1-g)+ax*g;dy=ry*(1-g)+ay*g;dz=rz*(1-g)+az*g
                        l=sqrt(dx*dx+dy*dy+dz*dz)+1e-9;dx/=l;dy/=l;dz/=l; sg=1.
                        if dx*gx+dy*gy+dz*gz<0: break
                    elif np.random.random()<tr:
                        dx,dy,dz=cosdir(-nx,-ny,-nz); sg=-1.
                        for ch in range(3): th[ch]*=col[ch]**1.25
                    else:
                        dx,dy,dz=cosdir(nx,ny,nz); sg=1.
                        for ch in range(3): th[ch]*=col[ch]
                    ox=px+gx*sg*2e-4;oy=py+gy*sg*2e-4;oz=pz+gz*sg*2e-4
                    if bnc>1:
                        m=max(th[0],th[1],th[2])
                        if np.random.random()>m: break
                        for ch in range(3): th[ch]/=m
                for ch in range(3): acc[ch]+=min(L[ch],6.)
            if hits:
                for ch in range(3): out[y,x,ch]=acc[ch]/hits
                out[y,x,3]=hits/spp
    return out
