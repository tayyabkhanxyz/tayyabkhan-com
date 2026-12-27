from day2 import *
from PIL import ImageFilter
from scipy.ndimage import gaussian_filter as gf
os.makedirs('d',exist_ok=True); t0=time.time()
def small(i,P,sharp):   # shrink premultiplied, carry petal colour past the edge, sharpen a touch
    f=np.asarray(i,float)/255; f[...,:3]*=f[...,3:]; ch=[np.asarray(Image.fromarray(f[...,k].astype(np.float32)).resize((P,P),Image.LANCZOS)) for k in range(4)]
    A=np.clip(ch[3],0,1); rgb=np.stack(ch[:3],-1)/np.maximum(A,1e-3)[...,None]; sol=(A>.92).astype(float); w=gf(sol,2.)+1e-4
    fill=np.stack([gf(rgb[...,k]*sol,2.)/w for k in range(3)],-1); fill[w<.004]=(.6,.42,.06); rgb=np.where(sol[...,None]>0,rgb,fill)
    q=Image.fromarray((np.clip(rgb,0,1)*255+.5).astype(np.uint8),'RGB').filter(ImageFilter.UnsharpMask(1.0,sharp,0)); q.putalpha(Image.fromarray((A*255+.5).astype(np.uint8))); return q
def strip(P,q,out,sharp):
    S=Image.new('RGBA',(8*P,7*P))
    for k in range(N): S.paste(small(Image.open(f'd/{k:02d}.png'),P,sharp),((k%8)*P,(k//8)*P))
    S.save(out,quality=q,method=6,alpha_quality=88); print(out,S.size,os.path.getsize(out)//1024,'KB')
if __name__=='__main__':
    if 'pack' not in sys.argv:
        for k in range(N): develop(frame(k,252,84,.5)).save(f'd/{k:02d}.png')
        print('frames',round(time.time()-t0))
    strip(144,78,'day-small.webp',55); strip(252,82,'day-large.webp',25)
