# twice the frames while it opens and closes, where the petals move most. 86 in all:
# 0-30 opening, 30-47 turning, 47-77 closing, 77-85 night
from all2 import *
SEQ=[k/2 for k in range(30)]+list(range(15,32))+[32+k/2 for k in range(30)]+list(range(47,56))
def name(f): return f'd/{int(f):02d}.png' if f==int(f) else f'd/{int(f):02d}h.png'
def pack(P,q,out,sharp,cols=11,rows=8):
    S=Image.new('RGBA',(cols*P,rows*P))
    for k,f in enumerate(SEQ): S.paste(small(Image.open(name(f)),P,sharp),((k%cols)*P,(k//cols)*P))
    S.save(out,quality=q,method=6,alpha_quality=85); print(out,len(SEQ),S.size,os.path.getsize(out)//1024,'KB')
if __name__=='__main__':
    t=time.time()
    for f in SEQ:
        if f!=int(f) and not os.path.exists(name(f)): develop(frame(f,252,84,.5)).save(name(f))
    print('in-betweens',round(time.time()-t))
    pack(136,74,'day-small.webp',55); pack(252,80,'day-large.webp',25)
