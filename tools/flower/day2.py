# a day in 56 frames: 0-15 opens facing east, 16-31 follows the sun, 32-47 closes facing west, 48-55 swings back overnight
from flower2 import *
import os
N=56
def at(f):
    f=f%N
    if f<16:   o=f/15; yaw=lerp(-36,-32,o); d=-1+.12*o
    elif f<32: k=(f-15)/17; o=1.; yaw=lerp(-32,32,k); d=lerp(-.88,.88,k)
    elif f<48: k=(f-32)/15; o=1-k; yaw=lerp(32,36,k); d=.88+.12*k
    else:      k=float(ss(0,1,(f-47)/9)); o=0.; yaw=lerp(36,-36,k); d=lerp(1,-1,k)
    return o,yaw,d
def frame(f,size=252,spp=80,detail=.5):
    o,yaw,d=at(f); low=abs(d)**3; night=float(1-ss(0,.35,o))
    sun=(.85*d-.30*(1-abs(d)),lerp(.82,.42,low),.52)
    col=(np.array([3.5,3.12,2.5])*(1-low)+np.array([3.7,3.0,2.05])*low)*lerp(1,.62,night)
    return shoot(size,spp,yaw,-16,8,lens=.16,focus=.12,scale=lerp(1.74,2.86,float(ss(0,.95,o))),sun=sun,suncol=col,sky=lerp(1.+.35*low,1.0,night),lift=lerp(-.08,.07,o),slide=-.62*np.sin(np.radians(yaw))*(1-o),say=False,o=o,detail=detail)
if __name__=='__main__':
    t=time.time(); F=[0,8,10,24]; I=[develop(frame(f,240,36,.4)) for f in F]; print(round(time.time()-t,1),[np.array(i.getchannel('A').point(lambda v:255*(v>40)).getbbox()).tolist() for i in I])
    sheet(I,pad=6).save('k.png')
