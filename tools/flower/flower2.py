import numpy as np, sys, time
from trace2 import build_bvh, render2
from flower import ss, lerp, rot, tone, sheet, GA
from PIL import Image
pi=np.pi
class Mesh:
    def __init__(s): s.P=[];s.F=[];s.C=[];s.U=[];s.T=[];s.G=[];s.M=[];s.S=[];s.n=0
    def grid(s,P,C,tr,gl,mat=2,seed=0,uv=None):
        nu,nv=P.shape[:2]; i=np.arange(nu*nv).reshape(nu,nv); a,b,c,d=i[:-1,:-1].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(),i[:-1,1:].ravel()
        F=np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]); k=len(F)
        s.P.append(P.reshape(-1,3)); s.C.append(np.broadcast_to(C,P.shape).reshape(-1,3)); s.F.append(F+s.n); s.n+=nu*nv
        s.U.append(np.zeros((nu*nv,2)) if uv is None else uv.reshape(-1,2)); s.T.append(np.full(k,tr)); s.G.append(np.full(k,gl)); s.M.append(np.full(k,mat)); s.S.append(np.full(k,seed))
    def done(s,R,lift=0.,slide=0.):
        P=np.concatenate(s.P)@R.T+np.array([slide,lift,0]); F,C,U,T,G,M,S=[np.concatenate(x) for x in (s.F,s.C,s.U,s.T,s.G,s.M,s.S)]
        fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); ok=np.linalg.norm(fn,axis=1)>1e-13; F,T,G,M,S,fn=F[ok],T[ok],G[ok],M[ok],S[ok],fn[ok]
        N=np.stack([sum(np.bincount(F[:,k],fn[:,d],len(P)) for k in range(3)) for d in range(3)],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
        blo,bhi,a,b,ix=build_bvh(P[F[:,0]],P[F[:,1]],P[F[:,2]]); F=F[ix]; v0,v1,v2=P[F[:,0]],P[F[:,1]],P[F[:,2]]
        t=lambda A:[np.ascontiguousarray(A[F[:,k]]) for k in range(3)]
        return dict(V=v0,E1=v1-v0,E2=v2-v0,N=t(N),C=t(C),U=t(U),T=T[ix],G=G[ix],M=M[ix].astype(np.int64),S=S[ix].astype(np.int64),b=(blo,bhi,a,b))

def ray(g,rad0,z0,ang,L,W,phi0,curl,twist,cup,pleat,side,wav,nu,nv,kind):
    u=np.linspace(0,1,nu); v=np.linspace(-1,1,nv); ph=phi0+curl*u**1.4+.10*np.sin(u*5+wav[0]*6)*u
    du=1/(nu-1); r=rad0+np.concatenate([[0],np.cumsum((np.cos(ph)*du*L)[:-1])]); z=z0+np.concatenate([[0],np.cumsum((np.sin(ph)*du*L)[:-1])])
    if kind=='petal':
        pk=.44+.10*wav[1]
        w=(.34+.66*ss(0,pk,u))*np.clip(1-np.clip((u-pk)/(1-pk),0,1)**(2.0+.5*wav[2]),0,1)**.80
    else: w=(1-.1*u)*np.clip(1-u**1.5,0,1)
    w=np.maximum(w*W,.001); U,V=np.meshgrid(u,v,indexing='ij'); w=w[:,None]
    # uneven margins
    edge=1+.045*np.sin(U*19+wav[3]*9)*np.abs(V)+.05*np.sin(U*8+wav[4]*9+V*2)*np.abs(V); X=V*w*edge
    lift=cup*w*(V**2-.3)-pleat*w*np.cos(V*pi*2.1)*np.sin(np.clip(U*1.05,0,1)*pi)**.6      # the two long folds a sunflower petal has
    lift=lift+w*np.abs(V)**2.5*(.20*np.sin(U*(9+3*wav[5])+wav[3]*7+(V>0)*2.1)+.10*np.sin(U*21+wav[4]*11+(V>0)*1.3))*ss(.1,.5,U)
    lift=lift+.028*L*np.sin(U*6.5+wav[1]*8+V*.8)*U
    tw=(twist*u**1.2)[:,None]; tx=X*np.cos(tw)-lift*np.sin(tw); nn=X*np.sin(tw)+lift*np.cos(tw)
    R=r[:,None]-np.sin(ph)[:,None]*nn; Z=z[:,None]+np.cos(ph)[:,None]*nn; Tn=tx+(side*u**1.7)[:,None]*L
    ca,sa=np.cos(ang),np.sin(ang); return np.stack([R*ca-Tn*sa,R*sa+Tn*ca,Z],-1),U,V

def tube(m,pts,rad,C,k=5,**kw):
    pts=np.asarray(pts); t=np.gradient(pts,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9
    ref=np.array([.31,.77,.55]); a=np.cross(t,ref); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; b=np.cross(t,a); q=np.linspace(0,2*pi,k+1)
    P=pts[:,None]+(np.asarray(rad)*np.ones(len(pts)))[:,None,None]*(a[:,None]*np.cos(q)[None,:,None]+b[:,None]*np.sin(q)[None,:,None]); m.grid(P,np.asarray(C)[:,None] if np.ndim(C)==2 else C,0.12,.4,**kw)

def flower(o=1.,seed=3,R0=.88,LL=1.66,detail=1.):
    """o: 0 asleep .. 1 fully open"""
    R0=R0*lerp(.76,1,o); Lk=lerp(.93,1,float(ss(0,.8,o)))
    g=np.random.default_rng(seed); m=Mesh(); nu=int(54*detail)+8; nv=int(22*detail)+7; sd=1
    for wh,(n,zz,L,W,ph) in enumerate([(9,.05,LL*.86,.225,24),(19,.0,LL*.98,.262,13),(20,-.09,LL*1.06,.285,3)]):
        for i in range(n):
            j=np.clip(g.normal(size=8),-1.8,1.8); wav=g.random(6); ang=2*pi*(i+.5*(wh%2)+.23*wh)/n+j[0]*.075
            oo=float(ss(0,1,np.clip(o*1.28-.14-j[1]*.022-(2-wh)*.0+(-.05,0.,-.05)[wh],0,1))); q=1-oo     # each one wakes in its own time
            P,U,V=ray(g,R0*(.98-.045*wh),zz+.02*j[7]*oo,ang,L*(1+.085*j[1]*lerp(.4,1,oo))*Lk*(1.06 if wh==0 else 1)**q,W*(1+.13*j[2])*lerp(.80,1,oo),np.radians(lerp(72+j[3]*3-(4 if wh==2 else 0)+(3 if wh==0 else 0),ph+j[3]*8,oo)),np.radians(lerp(128+j[4]*3,-26+j[4]*17,oo)+34*np.sin(pi*oo)),np.radians(j[5]*17*oo+15*q),lerp(.62,.22+.10*j[6],oo),(.10+.05*wav[0])*lerp(.5,1,oo),lerp(.10,j[7]*.055,oo),wav,nu,nv,'petal')
            base=np.array([.80,.36,.003]); mid=np.array([.89,.490,.003]); tip=np.array([.90,.550,.006])
            c=base+(mid-base)*ss(.0,.30,U)[...,None]; c=c+(tip-c)*ss(.5,1,U)[...,None]; c=c*(1+.045*j[1]); c[...,1]*=1+.045*j[3]
            m.grid(P,np.clip(c,0,.95),.40,.50,0,sd,np.stack([U,V],-1)); sd+=11
    for i in range(24):
        j=np.clip(g.normal(size=8),-1.8,1.8); wav=g.random(6)
        bo=float(ss(.05,.95,o)); P,U,V=ray(g,R0*.93,-.17-.05*(i%2),2*pi*(i+.3)/24+j[0]*.06,1.12*(1+.12*j[1])*lerp(1.22,1,bo),.225,np.radians(lerp(56+j[2]*5-7*(i%2),-6+j[2]*9,bo)),np.radians(lerp(46+j[3]*10,-20+j[3]*18,bo)),np.radians(j[4]*12),.4,.03,.03*j[5],wav,24,11,'bract')
        c=np.array([.085,.165,.026])+(np.array([.17,.27,.045])-np.array([.085,.165,.026]))*U[...,None]; m.grid(P,c,.2,.5,1,sd,np.stack([U,V],-1)); sd+=11
    t=np.linspace(0,1,10); a=np.linspace(0,2*pi,41); rr=R0*np.cos(t*pi/2)**.55
    m.grid(np.stack([rr[:,None]*np.cos(a),rr[:,None]*np.sin(a),(-.10-.55*np.sin(t*pi/2))[:,None]*np.ones_like(a)],-1),np.array([.10,.18,.035]),0.,.4)
    dome=lambda q:.20*(1-q**2.6)-.17*np.exp(-(q/.34)**2)
    q=np.linspace(0,1.02,16); m.grid(np.stack([(q*R0)[:,None]*np.cos(a),(q*R0)[:,None]*np.sin(a),(dome(q)-.09)[:,None]*np.ones_like(a)],-1),np.array([.030,.015,.006]),0.,.1)
    n=980; s0=R0/np.sqrt(n); aa=np.linspace(0,2*pi,6)
    for i in range(n):
        qq=((i+.5)/n)**.5; an=i*GA+g.normal()*.012; j=g.normal(size=6); er=np.array([np.cos(an),np.sin(an),0]); et=np.array([-er[1],er[0],0]); ez=np.array([0,0,1.])
        c0=er*qq*R0*.985*(1+.004*j[4])+ez*(dome(qq)-.09); age=qq+.030*j[0]
        lean=er*lerp(-.35,.42,ss(.25,1,qq))+et*.06*j[1]; ax=ez+lean; ax/=np.linalg.norm(ax)
        e1=np.cross(ax,et); e1/=np.linalg.norm(e1); e2=np.cross(ax,e1)
        if age<.60:      # still shut: five-sided buds, green in the heart, bronze further out
            h=s0*lerp(2.6,3.9,ss(.1,.6,age))*(1+.12*j[2]); tt=np.array([0,.35,.62,.84,1]); pr=s0*np.array([.88,.90,.70,.38,.03]); tw=np.array([0,.1,.25,.45,.6])
            hv=float(1-ss(.20,.46,age)); lo=lerp(np.array([.045,.022,.007]),np.array([.105,.115,.022]),hv); hi=lerp(np.array([.30,.150,.030]),np.array([.33,.37,.075]),hv)*(1+.16*j[3])
            P=c0+ax*(tt*h)[:,None,None]+(pr[:,None]*np.cos(aa+tw[:,None]))[...,None]*e1+(pr[:,None]*np.sin(aa+tw[:,None]))[...,None]*e2
            C=lo+(hi-lo)*(np.array([0,.12,.45,.9,1.0])**1.2)[:,None,None]; m.grid(P,np.clip(C,0,.9),.08,.35)
        else:            # in flower: a gold tube with five lobes, a dark anther column, two curled stigmas
            op=float(ss(.60,.74,age)); h=s0*lerp(2.8,3.5,op)*(1+.13*j[2]); tt=np.array([0,.4,.75,1]); pr=s0*np.array([.50,.52,.60,.78])
            gold=np.array([.74,.36,.012])*(1+.12*j[3]); P=c0+ax*(tt*h)[:,None,None]+(pr[:,None]*np.cos(aa))[...,None]*e1+(pr[:,None]*np.sin(aa))[...,None]*e2
            m.grid(P,np.array([.10,.045,.010])+(gold-np.array([.10,.045,.010]))*(tt**2)[:,None,None],.2,.35)
            top=c0+ax*h
            for k in range(5):
                b=k*2*pi/5+j[5]; d=e1*np.cos(b)+e2*np.sin(b); w=np.cross(ax,d); r1=s0*.76; ln=s0*.95*op+.004
                P=np.stack([np.stack([top+d*r1+w*s0*.40*x for x in(-1,0,1)]),np.stack([top+d*(r1+ln*.55)+ax*s0*.25+w*s0*.30*x for x in(-1,0,1)]),np.stack([top+d*(r1+ln)+ax*s0*.02+w*s0*.03*x for x in(-1,0,1)])]); m.grid(P,gold*1.12,.3,.35)
            H=s0*lerp(1.2,2.5,op); tt=np.linspace(0,1,4); P=top+ax*(tt*H-.3*s0)[:,None,None]+(s0*np.array([.36,.38,.33,.12])[:,None]*np.cos(aa))[...,None]*e1+(s0*np.array([.36,.38,.33,.12])[:,None]*np.sin(aa))[...,None]*e2
            m.grid(P,np.array([.050,.020,.010])+(np.array([.24,.105,.018])-np.array([.050,.020,.010]))*(tt**2)[:,None,None],0.,.5)
            if g.random()<.30+.65*op:
                b0=g.random()*6.3
                for sgn in(-1,1):
                    d=(e1*np.cos(b0)+e2*np.sin(b0))*sgn; th=np.linspace(0,lerp(1.5,4.3,op*g.random()**.5),8); rc=s0*(.62+.16*j[4]*.5)
                    pts=top+ax*(H-.25*s0)+ (d[None]*(1-np.cos(th))[:,None]+ax[None]*np.sin(th)[:,None])*rc
                    tube(m,pts,s0*np.linspace(.17,.09,8),np.array([.86,.50,.03])*(1+.08*j[0]),5)
    # pollen dropped on the petals and the head
    for i in range(int(420*detail)):
        r=R0*(1.0+abs(g.normal())*.14)*(1 if g.random()<.5 else .82); an=g.random()*2*pi; p=np.array([r*np.cos(an),r*np.sin(an),.16+.12*g.random()]) if r<R0 else np.array([r*np.cos(an),r*np.sin(an),.085+.22*(r-R0)])
        s=.0062*(1+g.random())
        if o<.97: continue
        oc=np.array([[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[1,0,0]])*s; m.grid(np.stack([p+np.zeros((5,3))+[0,0,s],p+oc,p+np.zeros((5,3))-[0,0,s]]),np.array([.88,.55,.03]),.1,.1)
    return m
def shoot(size=500,spp=48,yaw=-20,pitch=-15,roll=8,lens=.34,focus=.12,scale=2.86,sun=(-.62,.70,.50),suncol=(3.5,3.12,2.5),lift=.10,slide=0.,sky=1.,say=True,**k):
    t0=time.time(); M=flower(**k).done(rot(np.radians(yaw),np.radians(pitch),np.radians(roll)),lift,slide); t1=time.time()
    S=np.array(sun,float); S/=np.linalg.norm(S); rim=np.array([.80,.45,-.40]); rim/=np.linalg.norm(rim)
    E=np.array([.44,.56,.80, .50,.52,.54, .13,.15,.075, 1.3,1.25,1.15, *rim])*np.array([sky]*12+[1]*3); cam=15.; fov=2*np.degrees(np.arctan(scale/cam)); b=M['b']
    im=render2(size,size,spp,cam,fov,lens,focus,*M['U'],M['M'],M['S'],M['V'],M['E1'],M['E2'],*M['N'],*M['C'],M['T'],M['G'],*b,S,np.array(suncol,float),.055,E,7)
    if say: print(len(M['V']),'tris, mesh %.1fs, render %.1fs'%(t1-t0,time.time()-t1),flush=True)
    return im
def develop(im,ex=.70):
    """a photograph's curve: open shadows, firm middle, bright yellows roll towards paler yellow"""
    x=np.clip(im[...,:3]*ex,0,None); x=x@np.array([[.94,.03,.01],[.05,.94,.05],[.01,.03,.94]])
    a,b,c,d,e=2.51,.03,2.43,.59,.14; y=np.clip((x*.78*(a*x*.78+b))/(x*.78*(c*x*.78+d)+e),0,1); s=np.where(y<=.0031308,12.92*y,1.055*y**(1/2.4)-.055)
    return Image.fromarray((np.clip(np.concatenate([s,im[...,3:]],-1),0,1)*255+.5).astype(np.uint8),'RGBA')
if __name__=='__main__':
    im=shoot(560,40,detail=.7); np.save('h1.npy',im); sheet([develop(im)],bgs=((17,17,17),)).save('h1.png')
