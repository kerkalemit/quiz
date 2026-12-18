# kullanım: [BOSLUK=1] python3 pozlar.py   (BOSLUK=1: askı-gövde arasındaki kapalı lacivert boşlukları da sil; koyu yüz/kıyafeti olan karakterde KULLANMA)
# <id> <kare1> <kare2>  → img/karakter/<id>/<poz>.png + bekle (src/<id>.png)
import sys, os
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage
Q=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','img','karakter')+'/'
def mask(im):
    a=np.asarray(im).astype(int);r,g,b=a[...,0],a[...,1],a[...,2]
    bgc=np.median(a[:30].reshape(-1,3),axis=0);d=np.abs(a-bgc).sum(axis=2)
    strict=d<18
    sl,_=ndimage.label(strict);se=set(np.unique(np.r_[sl[0],sl[-1],sl[:,0],sl[:,-1]]))-{0}
    rows=np.where((~np.isin(sl,list(se))).any(axis=1))[0];y0,y1=rows.min(),rows.max()
    band=np.zeros_like(strict);band[int(y1-0.1*(y1-y0)):]=True   # koyu-gölge kuralı sadece ayak hizasında (siyah kıyafet delinmesin)
    bg=strict|((r+g+b<80)&(b>=r)&(b>=g-2)&band)
    lab,_=ndimage.label(bg);edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    fg=~np.isin(lab,list(edge))
    hl,hn=ndimage.label((d<16)&fg)   # kapalı boşluklar (askı-gövde arası): arka plan renginde ve yeterince büyükse sil
    if hn and os.environ.get('BOSLUK'):hs=ndimage.sum(np.ones_like(d),hl,range(1,hn+1));fg&=~np.isin(hl,1+np.where(hs>120)[0])
    cl=ndimage.binary_closing(fg,iterations=6);fg|=cl&(d>=18)   # koyu gölge kıvrımlarındaki çentikleri kapat (gerçek arka planı geri ekleme)
    fg=ndimage.binary_opening(fg,iterations=2)
    l2,nl=ndimage.label(fg);sz=ndimage.sum(fg,l2,range(1,nl+1));fg=np.isin(l2,1+np.where(sz>300)[0])
    return ndimage.binary_erosion(fg,iterations=1)
def pieces(path,names):
    im=Image.open(path).convert('RGB');fg=mask(im)
    l,n=ndimage.label(fg);sz=ndimage.sum(fg,l,range(1,n+1));ob=ndimage.find_objects(l)
    big=sorted([i for i in range(n) if sz[i]>sz.max()*0.35],key=lambda i:ob[i][1].start)
    if len(big)!=len(names):   # birbirine değen pozlar: sütunlara böl (dikey izdüşümdeki en ince yerlerden)
        W=fg.shape[1];prof=fg.sum(axis=0).astype(float);k=len(names);cuts=[0]
        for j in range(1,k):
            c=round(W*j/k);w=W//(3*k);cuts.append(c-w+int(np.argmin(prof[c-w:c+w])))
        cuts.append(W);out=[]
        for j,nm in enumerate(names):
            m=fg.copy();m[:,:cuts[j]]=0;m[:,cuts[j+1]:]=0
            ll,nn=ndimage.label(m);s2=ndimage.sum(m,ll,range(1,nn+1));m=np.isin(ll,1+np.where(s2>300)[0])
            ys,xs=np.where(m);out.append((nm,im,m,xs.min(),ys.min(),xs.max(),ys.max()))
        print('  sütunla bölündü',path);return out
    cx={i:(ob[i][1].start+ob[i][1].stop)/2 for i in range(n)}
    owner={i:min(big,key=lambda j:abs(cx[i]-cx[j])) for i in range(n)}
    out=[]
    for j,nm in zip(big,names):
        m=np.isin(l,[i+1 for i in range(n) if owner[i]==j]);ys,xs=np.where(m)
        out.append((nm,im,m,xs.min(),ys.min(),xs.max(),ys.max()))
    return out
cid=sys.argv[1];sheets=sys.argv[2:]
N1=['selam','sevin','uzul','dusun','goster','sasir'];N2=['gul','kafa','gurur','dinle','sus','alkis']
P=[]
for p,nm in zip(sheets,[N1,N2]):
    im=Image.open(p);fg=mask(im.convert('RGB'));l,n=ndimage.label(fg);sz=ndimage.sum(fg,l,range(1,n+1))
    P+=pieces(p,nm if (sz>sz.max()*0.35).sum()!=5 or True else nm)
o=Image.open(Q+'src/%s.png'%cid).convert('RGB');m=mask(o);ys,xs=np.where(m);P.append(('bekle',o,m,xs.min(),ys.min(),xs.max(),ys.max()))
H=700;CW,CH=760,940;fl={}
for nm,im,m,x0,y0,x1,y1 in P:
    if nm!='sevin':fl.setdefault(id(im),[]).append((y1,y1-y0))
import os;os.makedirs(Q+cid,exist_ok=True)
for nm,im,m,x0,y0,x1,y1 in P:
    f=np.median([a for a,_ in fl[id(im)]]);hh=np.median([h for _,h in fl[id(im)]]);k=H/hh
    al=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.0))
    rgba=im.convert('RGBA');rgba.putalpha(al);c=rgba.crop((x0,y0,x1+1,y1+1))
    c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    if c.width>CW:c=c.resize((CW,round(c.height*CW/c.width)),Image.LANCZOS)
    cv=Image.new('RGBA',(CW,CH),(0,0,0,0));bottom=min(CH-10,CH-10-round((f-y1)*k))
    cv.paste(c,((CW-c.width)//2,max(bottom-c.height,0)),c);cv.save(Q+cid+'/%s.png'%nm)
ns=['bekle']+[n for n,*_ in P if n!='bekle']
ims=[Image.open(Q+cid+'/%s.png'%n).resize((190,235)) for n in ns]
o=Image.new('RGB',(len(ims)*190,235),(240,200,80))
for i,t in enumerate(ims):o.paste(t,(i*190,0),t)
o.save('pozlar-kontrol.png');print(cid,ns)
