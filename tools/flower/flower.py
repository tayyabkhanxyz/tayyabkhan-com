import numpy as np, sys, time
from math import pi
from trace import build_bvh, render
from PIL import Image
GA=pi*(3-5**.5)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lerp(a,b,t): return a+(b-a)*t

class Mesh:
    def __init__(s): s.P=[];s.F=[];s.C=[];s.T=[];s.G=[];s.n=0
    def grid(s,P,C,tr,gl):   # P (nu,nv,3)
        nu,nv=P.shape[:2]; i=np.arange(nu*nv).reshape(nu,nv)
        a,b,c,d=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()
        F=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)])
        s.P.append(P.reshape(-1,3)); s.C.append(C.reshape(-1,3)); s.F.append(F+s.n); s.n+=nu*nv
        s.T.append(np.full(len(F),tr)); s.G.append(np.full(len(F),gl))
    def done(s,R,lift=0.,slide=0.):
        P=np.concatenate(s.P)@R.T+np.array([slide,lift,0]); F=np.concatenate(s.F); C=np.concatenate(s.C); T=np.concatenate(s.T); G=np.concatenate(s.G)
        v0,v1,v2=P[F[:,0]],P[F[:,1]],P[F[:,2]]; fn=np.cross(v1-v0,v2-v0)
        ok=np.linalg.norm(fn,axis=1)>1e-12; F,T,G,fn=F[ok],T[ok],G[ok],fn[ok]
        N=np.zeros_like(P)
        for k in range(3): np.add.at(N,F[:,k],fn)
        N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        v0,v1,v2=P[F[:,0]],P[F[:,1]],P[F[:,2]]
        blo,bhi,a,b,ix=build_bvh(v0,v1,v2)
        F=F[ix]; v0,v1,v2=v0[ix],v1[ix],v2[ix]
        return dict(V=v0,E1=v1-v0,E2=v2-v0,N=[N[F[:,k]] for k in range(3)],C=[C[F[:,k]] for k in range(3)],T=T[ix],G=G[ix],b=(blo,bhi,a,b))

def blade(rad0,z0,ang,L,W,phi0,curl,twist,cup,sweep,ridge,nu,nv,shape,rng_off):
    """a petal: a centre line that leaves the rim at phi0 (0 = flat out, 90 = straight at you) and curls."""
    u=np.linspace(0,1,nu); v=np.linspace(-1,1,nv)
    ph=phi0+curl*(u**1.3)
    du=np.gradient(u); r=rad0+np.concatenate([[0],np.cumsum((np.cos(ph)*du*L)[:-1])]); z=z0+np.concatenate([[0],np.cumsum((np.sin(ph)*du*L)[:-1])])
    if shape=='petal':
        w=(.42+.58*ss(0,.42,u))*np.clip(1-np.clip((u-.42)/.58,0,1)**2.3,0,1)**.78
    else: w=(1-.15*u)*np.clip(1-u**1.7,0,1)**.95
    w=np.maximum(w*W,.0015)
    tw=twist*u
    V=v[None,:]*w[:,None]
    lift=cup*w[:,None]*(v[None,:]**2-.3) + ridge*w[:,None]*np.cos(v[None,:]*pi*3.2+rng_off)*np.sin(np.clip(u*1.08,0,1)*pi)[:,None]**.5
    lift=lift + .05*w[:,None]*np.sin(u[:,None]*9+rng_off*3+v[None,:]*2.2)      # not quite flat
    tx=V*np.cos(tw)[:,None]-lift*np.sin(tw)[:,None]; nn=V*np.sin(tw)[:,None]+lift*np.cos(tw)[:,None]
    # local frame: radial, tangent, forward. normal of the centre line = (-sin, cos)
    R=r[:,None]-np.sin(ph)[:,None]*nn; Z=z[:,None]+np.cos(ph)[:,None]*nn; Tn=tx+(sweep*u**1.4)[:,None]*L
    ca,sa=np.cos(ang),np.sin(ang)
    return np.stack([R*ca-Tn*sa,R*sa+Tn*ca,Z],-1),u,v

def flower(o,seed=7,np1=17,np2=18,disc=.86,LL=1.62):
    """o: 0 closed .. 1 open"""
    g=np.random.default_rng(seed); m=Mesh()
    R0=disc*lerp(.76,1,o)
    Lk=lerp(.93,1,ss(0,.8,o))
    for wh,(n,zz,L,W) in enumerate([(np1,.02,LL,.27),(np2,-.07,LL*1.06,.285)]):
        for i in range(n):
            j=g.normal(size=8); ang=2*pi*(i+.5*wh)/n+j[0]*.045
            oo=float(ss(0,1,np.clip((o*1.28-.14-j[1]*.022-(0 if wh else .05)),0,1)))
            opened=np.radians(11-8*wh+j[2]*6); shut=np.radians(70+j[2]*3+(4 if wh==0 else -2))
            phi=lerp(shut,opened,oo)
            curl=lerp(np.radians(127+j[3]*3),np.radians(-20+j[3]*13),oo) + np.radians(34)*np.sin(pi*oo)
            w=W*(1+.07*j[4])*lerp(.74,1,oo); l=L*(1+.055*j[5])*Lk
            P,u,v=blade(R0*(.97-.05*wh),zz,ang,l,w,phi,curl,np.radians(j[6]*11)*oo+np.radians(16)*(1-oo),lerp(.65,.24,oo),lerp(.10,.012*j[7],oo),.085,34,17,'petal',j[7])
            U=u[:,None]*np.ones_like(v)[None,:]; VV=np.ones_like(u)[:,None]*v[None,:]
            base=np.array([.80,.33,.004]); mid=np.array([.93,.555,.006]); tip=np.array([.95,.655,.014])
            c=base+(mid-base)*ss(.0,.40,U)[...,None]; c=c+(tip-c)*ss(.5,1,U)[...,None]
            vein=1-.17*(.5+.5*np.cos(VV*pi*6.4+j[7]))*(1-.55*U)-.10*np.exp(-(VV/.10)**2)*(1-U)
            c=c*vein[...,None]*(1+.05*j[1]); c[...,1]*=1+.035*j[3]
            m.grid(P,np.clip(c,0,.97),.36,.55)
    # green bracts behind
    nb=22
    for i in range(nb):
        j=g.normal(size=6); ang=2*pi*(i+.25)/nb+j[0]*.05; k=i%2
        oo=float(ss(.05,.95,o))
        phi=lerp(np.radians(58+j[1]*4-8*k),np.radians(-4+j[1]*7-9*k),oo); curl=lerp(np.radians(52+j[2]*8),np.radians(-22+j[2]*16),oo)
        P,u,v=blade(R0*.93,-.13-.05*k,ang,(1.02+.10*j[3])*lerp(1.42,1.08,oo),.215*lerp(1,.95,oo),phi,curl,np.radians(j[4]*9),.35,.02*j[5],.04,18,9,'bract',j[5])
        U=u[:,None]*np.ones_like(v)[None,:]
        c=np.array([.085,.175,.028])+(np.array([.19,.31,.05])-np.array([.085,.175,.028]))*U[...,None]
        c=c*(1+.12*j[2]*.5-.18*np.exp(-(v/.14)**2)[None,:,None]); m.grid(P,np.clip(c,0.01,.9),.22,.6)
    # back of the head
    t=np.linspace(0,1,10); a=np.linspace(0,2*pi,41)
    rr=R0*np.cos(t*pi/2)**.55; zz=-.05-.62*np.sin(t*pi/2)
    P=np.stack([rr[:,None]*np.cos(a),rr[:,None]*np.sin(a),zz[:,None]*np.ones_like(a)],-1); m.grid(P,np.ones(P.shape)*np.array([.11,.20,.04]),0.,.5)
    # the seed head: a phyllotaxis spiral, green heart, dark ring, golden rim of open florets
    n=430
    dome=lambda q:.17*(1-q**2.4)-.13*np.exp(-(q/.30)**2)
    q=np.linspace(0,1.0,14); P=np.stack([(q*R0)[:,None]*np.cos(a),(q*R0)[:,None]*np.sin(a),(dome(q)-.05)[:,None]*np.ones_like(a)],-1)
    m.grid(P,np.ones(P.shape)*np.array([.035,.016,.006]),0.,.2)
    for i in range(n):
        q=((i+.5)/n)**.5; an=i*GA; j=g.normal(size=4)
        x,y=q*R0*.97*np.cos(an),q*R0*.97*np.sin(an); z=dome(q)-.05
        rim=float(ss(.70,.84,q)); heart=float(1-ss(.18,.42,q))
        s=R0*1.0/np.sqrt(n)*lerp(.92,.80,rim); h=s*lerp(1.5,3.0,rim)*(1+.16*j[0])
        tt=np.linspace(0,1,6); pr=np.array([1,1.02,.92,.80,.50,.02]) if rim<.5 else np.array([.75,.70,.72,.95,.80,.02])
        aa=np.linspace(0,2*pi,8)
        lean=np.array([np.cos(an),np.sin(an)])*lerp(-.02,.055,rim)*(1+.5*j[1])+j[2:4]*.008
        P=np.stack([x+(pr*s)[:,None]*np.cos(aa)+(tt*lean[0])[:,None],y+(pr*s)[:,None]*np.sin(aa)+(tt*lean[1])[:,None],z+(tt*h)[:,None]*np.ones_like(aa)],-1)
        dark=np.array([.040,.014,.005]); brown=np.array([.105,.038,.010]); gold=np.array([.80,.36,.022]); green=np.array([.24,.235,.045])
        body=dark+(brown-dark)*(.5+.25*j[0]); top=body*1.9
        body=lerp(body,green*.55,heart); top=lerp(top,green*1.25,heart)
        body=lerp(body,np.array([.28,.095,.012]),rim); top=lerp(top,gold*(1+.12*j[1]),rim)
        C=body+(top-body)*(tt**1.6)[:,None,None]*np.ones((1,8,1)); m.grid(P,np.clip(C,0,.95),0.,.45)
    return m

def rot(yaw,pitch,roll=0):
    cy,sy,cp,sp,cr,sr=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch),np.cos(roll),np.sin(roll)
    return np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])@np.array([[cr,-sr,0],[sr,cr,0],[0,0,1]])

def shoot(o,yaw=0,pitch=-16,roll=0,size=512,spp=128,sun=(-.45,.72,.62),suncol=(2.5,2.3,1.95),sky=1.,scale=3.02,lift=0.,slide=0.,**k):
    M=flower(o,**k).done(rot(np.radians(yaw),np.radians(pitch),np.radians(roll)),lift,slide)
    S=np.array(sun,float); S/=np.linalg.norm(S)
    rim=np.array([.75,.35,-.55]); rim/=np.linalg.norm(rim)
    E=np.array([.80,.88,1.02, .72,.72,.74, .30,.27,.24, 1.6,1.55,1.5, *rim])*np.array([sky]*12+[1]*3)
    cam=16.; fov=2*np.degrees(np.arctan(scale/cam))
    b=M['b']; N=M['N']; C=M['C']
    im=render(size,size,spp,cam,fov,M['V'],M['E1'],M['E2'],N[0],N[1],N[2],C[0],C[1],C[2],M['T'],M['G'],b[0],b[1],b[2],b[3],S,np.array(suncol,float),.16,E,6)
    return im

def tone(im,ex=.80):
    x=np.clip(im[...,:3]*ex,0,None)
    # soft shoulder that holds on to the hue: compress luminance-ish peak, not each channel
    p=x.max(-1,keepdims=True)+1e-9; q=np.where(p<.6,p,.6+.4*(1-np.exp(-(p-.6)/.4))); y=x*q/p
    y=y+(1-y)*np.clip((p-1.6)/8,0,.12)
    s=np.where(y<=.0031308,12.92*y,1.055*y**(1/2.4)-.055)
    return Image.fromarray((np.clip(np.concatenate([s,im[...,3:]],-1),0,1)*255+.5).astype(np.uint8),'RGBA')

def sheet(ims,bgs=((10,10,10),(245,241,240)),pad=12):
    w,h=ims[0].size; S=Image.new('RGB',((w+pad)*len(ims)+pad,(h+pad)*len(bgs)+pad),(90,90,90))
    for r,bg in enumerate(bgs):
        for c,i in enumerate(ims):
            t=Image.new('RGB',(w,h),bg); t.paste(i,(0,0),i); S.paste(t,(pad+c*(w+pad),pad+r*(h+pad)))
    return S
